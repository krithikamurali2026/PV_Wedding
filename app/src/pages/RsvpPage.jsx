import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Users, Sparkles, Camera, Heart, Filter, CheckCircle2, Clock, Share2, LayoutGrid } from 'lucide-react';
import { CONFIG, ENV, isWeddingDayActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchRsvps, submitRsvp, checkInGuest, IS_LIVE_BACKEND } from '../utils/api.js';
import {
  getGuestProfile,
  saveGuestProfile,
  recordActivity,
  getSavedLocalRsvps,
  upsertLocalRsvp,
} from '../utils/storage.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { OonjalSwayVignette } from '../components/rituals/RitualVignettes.jsx';
import { AvatarRenderer } from '../components/art/AvatarRenderer.jsx';
import { RsvpNetworkView } from '../components/rsvp/RsvpNetworkView.jsx';
import { compressImageFile } from '../utils/imageUtils.js';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

const STATUS_META = {
  reached: { label: 'Reached', cls: 'bg-[#17684A] text-[#E6FFF5]', icon: CheckCircle2 },
  yes: { label: 'Joining', cls: 'bg-[#15636E] text-[#E5FAFD]', icon: Sparkles },
  maybe: { label: 'Checking plans', cls: 'bg-[#9E6B13] text-[#FFF8E6]', icon: Clock },
  blessings: { label: 'Sending blessings', cls: 'bg-[#7A1833] text-[#FFEBF1]', icon: Heart },
};

/**
 * RSVP + Visual Guest Portrait Tracker (NO India map!).
 * Displays celebratory milestone counts, Team spirit bars, filter chips,
 * and rich visual guest cards with photos/avatars saved locally + synced live.
 */
export function RsvpPage({ guestName = '', onUpdateGuestName }) {
  const { t } = useI18n();
  const profile = getGuestProfile();

  const [step, setStep] = useState(profile.rsvpId ? 3 : 1);
  const [team, setTeam] = useState(profile.team || 'bride');
  const [name, setName] = useState(guestName || profile.name || '');
  const [guests, setGuests] = useState(profile.guests || 1);
  const [attending, setAttending] = useState(profile.rsvpStatus || 'yes');
  const [foodNote, setFoodNote] = useState(profile.note || '');
  const [photoPreview, setPhotoPreview] = useState(profile.selfieData || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [rsvpId, setRsvpId] = useState(profile.rsvpId || '');
  const [checkedIn, setCheckedIn] = useState(Boolean(profile.checkedIn));

  const [rsvps, setRsvps] = useState(() => getSavedLocalRsvps());
  const [filter, setFilter] = useState('all'); // 'all' | 'bride' | 'groom' | 'reached' | 'yes' | 'blessings'
  const [viewMode, setViewMode] = useState('network'); // 'network' | 'cards'

  const weddingDay = isWeddingDayActive();

  useEffect(() => {
    if (!IS_LIVE_BACKEND) return;
    fetchRsvps()
      .then((rows) => {
        if (Array.isArray(rows) && rows.length) {
          const local = getSavedLocalRsvps();
          const merged = [...rows];
          local.forEach((loc) => {
            if (!merged.some((m) => m.rsvpId === loc.rsvpId || (m.name && m.name === loc.name))) {
              merged.push(loc);
            }
          });
          setRsvps(merged);
        }
      })
      .catch(() => {});
  }, []);

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file, 360, 0.78);
      setPhotoPreview(dataUrl);
      saveGuestProfile({ selfieData: dataUrl });
      haptic(8);
    } catch {
      // ignore invalid file
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);

    const id = rsvpId || `r_${Date.now()}`;
    const entry = {
      rsvpId: id,
      accountId: profile.accountId || '',
      name: cleanedName,
      team,
      guests: Number(guests) || 1,
      attending,
      foodNote: foodNote.trim(),
      selfieData: photoPreview || '',
      avatarUrl: profile.avatarUrl || '',
      avatar: profile.avatar || null,
      checkedIn,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (IS_LIVE_BACKEND) {
        const res = await submitRsvp({
          name: cleanedName,
          team,
          guests: Number(guests) || 1,
          attending,
          foodNote: foodNote.trim(),
        });
        if (res?.rsvpId || res?.id) entry.rsvpId = res.rsvpId || res.id;
      }

      const updatedLocal = upsertLocalRsvp(entry);
      setRsvps(updatedLocal);
      setRsvpId(entry.rsvpId);
      saveGuestProfile({
        name: cleanedName,
        team,
        guests: Number(guests) || 1,
        rsvpId: entry.rsvpId,
        rsvpStatus: attending,
        note: foodNote.trim(),
        selfieData: photoPreview || '',
      });
      recordActivity('rsvp', `RSVP saved (${attending}, ${entry.guests} guest${entry.guests > 1 ? 's' : ''})`);
      onUpdateGuestName?.(cleanedName);
      sound.playBell?.();
      haptic(20);
      setStep(3);
    } catch (err) {
      // Save locally so user never loses their entry
      const updatedLocal = upsertLocalRsvp(entry);
      setRsvps(updatedLocal);
      setRsvpId(entry.rsvpId);
      saveGuestProfile({ name: cleanedName, team, guests: Number(guests) || 1, rsvpId: entry.rsvpId, rsvpStatus: attending });
      recordActivity('rsvp', 'RSVP saved on this device');
      setStep(3);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async () => {
    if (!rsvpId || checkedIn) return;
    try {
      if (IS_LIVE_BACKEND) await checkInGuest(rsvpId);
    } catch {
      // keep local check-in
    }
    setCheckedIn(true);
    saveGuestProfile({ checkedIn: true });
    recordActivity('checkin', 'Checked in to the celebration');
    const updated = upsertLocalRsvp({ rsvpId, checkedIn: true, updatedAt: new Date().toISOString() });
    setRsvps(updated);
    sound.playKettimelam?.();
    haptic(30);
  };

  const stats = useMemo(() => {
    let totalGuests = 0;
    let joining = 0;
    let reached = 0;
    let blessings = 0;
    let brideCount = 0;
    let groomCount = 0;
    rsvps.forEach((r) => {
      const g = Number(r.guests) || 1;
      totalGuests += g;
      if (r.team === 'groom') groomCount += g;
      else brideCount += g;
      if (String(r.checkedIn) === 'true' || r.checkedIn === true) reached += g;
      else if (r.attending === 'blessings') blessings += g;
      else joining += g;
    });
    return { totalGuests, joining, reached, blessings, brideCount, groomCount, families: rsvps.length };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    return rsvps.filter((r) => {
      if (filter === 'all') return true;
      if (filter === 'bride') return r.team !== 'groom';
      if (filter === 'groom') return r.team === 'groom';
      if (filter === 'reached') return String(r.checkedIn) === 'true' || r.checkedIn === true;
      if (filter === 'yes') return !(String(r.checkedIn) === 'true' || r.checkedIn === true) && r.attending !== 'blessings';
      if (filter === 'blessings') return r.attending === 'blessings';
      return true;
    });
  }, [rsvps, filter]);

  const totalTeam = stats.brideCount + stats.groomCount;
  const bridePct = totalTeam ? Math.round((stats.brideCount / totalTeam) * 100) : 50;

  return (
    <div className="min-h-screen bg-transparent silk-bg-pattern pb-28">
      <MandapamScene variant="rsvp" showMotes={false} className="pt-5 pb-10 px-4 text-center">
        <div className="max-w-lg mx-auto flex flex-col items-center">
          <OonjalSwayVignette size="md" className="mb-3" />
          <h1
            className="font-serif text-3xl sm:text-4xl font-bold"
            style={{ color: '#FFF9EC', textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
          >
            Are You Coming?
          </h1>
          <p className="mt-1.5 text-sm sm:text-base max-w-sm" style={{ color: '#FCEFC8' }}>
            Please tap below to let {CONFIG.brideName} &amp; {CONFIG.groomName} know if you can join the wedding — simple &amp; takes 10 seconds!
          </p>
        </div>
      </MandapamScene>

      <div className="max-w-lg mx-auto px-4 -mt-4 space-y-5 relative z-10">
        {/* 3-Step RSVP Card */}
        <div className="rounded-3xl bg-white border-2 border-[#D4AF37]/45 p-5 shadow-xl">
          {step === 1 && (
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E6B13] font-semibold">Easy 2-step reply</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#3D0D1A]">Whose side are you joining from?</h2>
              <p className="mt-0.5 text-xs text-[#6B4A3A]">Tap either side to confirm your attendance</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setTeam('bride'); setStep(2); haptic(12); }}
                  className="min-h-[112px] rounded-2xl p-4 text-[#FFF8EB] border-2 border-[#E6C76B]/70 flex flex-col items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
                  style={{ background: 'linear-gradient(135deg, #7A1833 0%, #4E0C1E 100%)' }}
                >
                  <span className="font-serif text-xl font-bold">{CONFIG.brideName}&apos;s Side</span>
                  <span className="text-[11px] text-[#FBE9B2]">Bride&apos;s family &amp; friends</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setTeam('groom'); setStep(2); haptic(12); }}
                  className="min-h-[112px] rounded-2xl p-4 text-[#FFF8EB] border-2 border-[#E6C76B]/70 flex flex-col items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
                  style={{ background: 'linear-gradient(135deg, #15636E 0%, #0D3C43 100%)' }}
                >
                  <span className="font-serif text-xl font-bold">{CONFIG.groomName}&apos;s Side</span>
                  <span className="text-[11px] text-[#D2F0F4]">Groom&apos;s family &amp; friends</span>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => setStep(1)} className="text-xs text-[#7A1833] font-semibold">
                  ← {t('common.back')}
                </button>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#9E6B13] font-semibold">
                  {team === 'bride' ? t('rsvp.teamBride') : t('rsvp.teamGroom')}
                </span>
              </div>

              <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">Add yourself to the tracker</h2>

              {/* Optional photo portrait */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF4E8] border border-[#D4AF37]/35">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#E6C76B] bg-[#7A1833]/12 shrink-0 flex items-center justify-center">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Guest preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-serif text-xl font-bold text-[#7A1833]">
                      {(name || '?').trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <label className="flex-1 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#D4AF37]/55 text-xs font-semibold text-[#3D0D1A]">
                    <Camera className="w-3.5 h-3.5 text-[#9E6B13]" />
                    {photoPreview ? 'Change photo' : 'Add your photo (optional)'}
                  </span>
                  <input type="file" accept="image/*" onChange={handlePhotoPick} className="hidden" />
                </label>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5A392C]">{t('rsvp.nameLabel')}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="mt-1 w-full min-h-[48px] px-4 rounded-xl border border-[#D4AF37]/50 text-base focus:outline-none focus:border-[#7A1833]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'yes', label: t('rsvp.yes') },
                  { id: 'maybe', label: t('rsvp.maybe') },
                  { id: 'blessings', label: t('rsvp.blessings') },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAttending(opt.id)}
                    className={`min-h-[54px] px-2 py-2 rounded-xl border text-[11px] font-medium leading-tight transition ${
                      attending === opt.id
                        ? 'bg-[#15636E] text-white border-[#15636E]'
                        : 'bg-[#FAF4E8] text-[#3D0D1A] border-[#D4AF37]/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#D4AF37]/40 px-4 py-2.5">
                <span className="text-sm font-medium text-[#3D0D1A] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#9E6B13]" />
                  {t('rsvp.guestsLabel')}
                </span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="w-9 h-9 rounded-full bg-[#FAF4E8] font-bold">−</button>
                  <span className="w-6 text-center font-bold">{guests}</span>
                  <button type="button" onClick={() => setGuests((g) => Math.min(12, g + 1))} className="w-9 h-9 rounded-full bg-[#FAF4E8] font-bold">+</button>
                </div>
              </div>

              <input
                type="text"
                value={foodNote}
                onChange={(e) => setFoodNote(e.target.value)}
                placeholder="Optional note or blessing"
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#D4AF37]/40 text-sm"
              />

              {errorMsg && <p className="text-xs text-[#A0162D] font-medium">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[54px] rounded-full bg-gradient-to-r from-[#7A1833] to-[#9E2244] text-[#FFF8EB] font-semibold text-base shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-5 h-5" />
                {submitting ? 'Saving…' : 'Join celebration tracker'}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-3">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#15636E]/12 text-[#15636E] flex items-center justify-center mb-3">
                <Check className="w-8 h-8" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">You're in the celebration wall!</h2>
              <p className="mt-1 text-sm text-[#6B4A3A]">
                Thank you, {name || guestName || 'Friend'}! Your card is saved on the visual tracker below.
              </p>

              {(weddingDay || ENV.isDev) && (
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={checkedIn}
                  className="mt-5 w-full min-h-[54px] rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-bold text-base shadow-lg flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  {checkedIn ? t('rsvp.checkedInMsg') : t('rsvp.checkInBtn')}
                </button>
              )}

              <button
                type="button"
                onClick={() => setStep(2)}
                className="mt-4 text-xs text-[#7A1833] font-semibold underline underline-offset-4"
              >
                {t('rsvp.editAgain')}
              </button>
            </div>
          )}
        </div>

        {/* Visual Milestone Tracker & Team Spirit */}
        <div className="rounded-3xl bg-gradient-to-br from-[#1A332A] via-[#142921] to-[#1D1216] text-[#FAF3E3] p-5 border border-[#D4AF37]/45 shadow-xl space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-white/8 border border-[#E6C76B]/25 p-2.5">
              <div className="font-serif text-2xl font-bold text-[#FFE393] tabular-nums">{stats.totalGuests}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#FAF3E3]/75">Total guests</div>
            </div>
            <div className="rounded-2xl bg-white/8 border border-[#E6C76B]/25 p-2.5">
              <div className="font-serif text-2xl font-bold text-[#8FE0D2] tabular-nums">{stats.joining}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#FAF3E3]/75">Joining</div>
            </div>
            <div className="rounded-2xl bg-white/8 border border-[#E6C76B]/25 p-2.5">
              <div className="font-serif text-2xl font-bold text-[#F7B2C4] tabular-nums">{stats.reached}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#FAF3E3]/75">Reached</div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-medium text-[#FBE9B2] mb-1.5">
              <span>{t('rsvp.teamBride')}: {stats.brideCount}</span>
              <span>{t('rsvp.teamGroom')}: {stats.groomCount}</span>
            </div>
            <div className="h-3 rounded-full bg-black/35 overflow-hidden flex">
              <div className="bg-gradient-to-r from-[#8F1D3D] to-[#C24567] transition-all duration-500" style={{ width: `${bridePct}%` }} />
              <div className="bg-gradient-to-r from-[#217C89] to-[#4FB5C4] transition-all duration-500" style={{ width: `${100 - bridePct}%` }} />
            </div>
          </div>
        </div>

        {/* Interactive Linked Network & Visual Portrait Celebration Tracker */}
        <div className="rounded-3xl bg-white border-2 border-[#D4AF37]/45 p-4 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#3D0D1A]">Celebration Tracker</h2>
              <p className="text-xs text-[#7A5B4B]">{stats.families} family response{stats.families === 1 ? '' : 's'} linked</p>
            </div>
            <div className="inline-flex items-center p-1 rounded-full bg-[#F6EBCE] border border-[#D4AF37]/45">
              <button
                type="button"
                onClick={() => { setViewMode('network'); haptic(6); }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition ${
                  viewMode === 'network' ? 'bg-[#7A1833] text-[#FFF8EB] shadow-sm' : 'text-[#5A392C]'
                }`}
              >
                <Share2 className="w-3 h-3" /> Network
              </button>
              <button
                type="button"
                onClick={() => { setViewMode('cards'); haptic(6); }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition ${
                  viewMode === 'cards' ? 'bg-[#7A1833] text-[#FFF8EB] shadow-sm' : 'text-[#5A392C]'
                }`}
              >
                <LayoutGrid className="w-3 h-3" /> Cards
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'bride', label: `Team ${CONFIG.brideName}` },
              { id: 'groom', label: `Team ${CONFIG.groomName}` },
              { id: 'reached', label: 'Reached' },
              { id: 'yes', label: 'Joining' },
              { id: 'blessings', label: 'Blessings' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
                  filter === chip.id
                    ? 'bg-[#7A1833] text-[#FFF8EB] border-[#7A1833]'
                    : 'bg-[#FAF4E8] text-[#5A392C] border-[#D4AF37]/35'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Interactive Linked Network View OR Classic Cards Grid */}
          {viewMode === 'network' ? (
            <RsvpNetworkView rsvps={filteredRsvps} stats={stats} />
          ) : filteredRsvps.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {filteredRsvps.map((g, idx) => {
                const isReached = String(g.checkedIn) === 'true' || g.checkedIn === true;
                const statusKey = isReached ? 'reached' : g.attending || 'yes';
                const meta = STATUS_META[statusKey] || STATUS_META.yes;
                const StatusIcon = meta.icon;
                const isGroom = g.team === 'groom';

                return (
                  <motion.div
                    key={g.rsvpId || idx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.04, 0.25) }}
                    className={`rounded-2xl p-3 border-2 flex flex-col items-center text-center shadow-sm ${
                      isGroom ? 'bg-[#F2FAFB] border-[#217C89]/30' : 'bg-[#FDF4F6] border-[#7A1833]/25'
                    }`}
                  >
                    <div
                      className={`w-16 h-16 rounded-full overflow-hidden border-[3px] flex items-center justify-center shadow-md ${
                        isGroom ? 'border-[#217C89] bg-[#15636E]' : 'border-[#D4AF37] bg-[#7A1833]'
                      }`}
                    >
                      {g.selfieData || g.avatarUrl ? (
                        <img src={g.selfieData || g.avatarUrl} alt={g.name} className="w-full h-full object-cover object-top" />
                      ) : g.avatar ? (
                        <AvatarRenderer config={g.avatar} size={58} />
                      ) : (
                        <span className="font-serif text-2xl font-bold text-[#FFF8EB]">
                          {(g.name || '?').trim().charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 font-serif text-base font-bold text-[#3D0D1A] leading-tight line-clamp-1">
                      {g.name}
                    </div>
                    <div className="text-[10px] font-medium text-[#7A5B4B] mt-0.5">
                      {isGroom ? `Team ${CONFIG.groomName}` : `Team ${CONFIG.brideName}`} · {g.guests || 1} guest{(g.guests || 1) > 1 ? 's' : ''}
                    </div>

                    <span className={`mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${meta.cls}`}>
                      <StatusIcon className="w-3 h-3" />
                      {meta.label}
                    </span>

                    {g.foodNote && (
                      <p className="mt-1.5 text-[10px] text-[#5A392C] italic line-clamp-2">“{g.foodNote}”</p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 px-4 text-center rounded-2xl bg-[#FAF4E8] border border-dashed border-[#D4AF37]/50">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#7A1833]/8 flex items-center justify-center mb-2">
                <Users className="w-6 h-6 text-[#9E6B13]" />
              </div>
              <p className="font-serif text-lg font-bold text-[#3D0D1A]">No cards in this view yet</p>
              <p className="text-xs text-[#7A5B4B] mt-1">
                Add your photo and response above to appear first on our visual celebration tracker!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
