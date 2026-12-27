import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Users, Sparkles, Camera, Heart, Filter, CheckCircle2, Clock, Share2, LayoutGrid, Search, ArrowUpDown } from 'lucide-react';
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
import { InfoTip } from '../components/ui/InfoTip.jsx';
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
  const [filter, setFilter] = useState('all'); // 'all' | 'bride' | 'groom' | 'reached' | 'yes' | 'maybe' | 'blessings'
  const [teamFilter, setTeamFilter] = useState('all'); // 'all' | 'bride' | 'groom' (used when clicking clusters!)
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'name' | 'guests'
  const [visibleLimit, setVisibleLimit] = useState(24);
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
    const q = searchQuery.trim().toLowerCase();
    const list = rsvps.filter((r) => {
      if (teamFilter === 'bride' && r.team === 'groom') return false;
      if (teamFilter === 'groom' && r.team !== 'groom') return false;
      if (filter === 'bride' && r.team === 'groom') return false;
      if (filter === 'groom' && r.team !== 'groom') return false;
      if (filter === 'reached' && !(String(r.checkedIn) === 'true' || r.checkedIn === true)) return false;
      if (filter === 'yes' && ((String(r.checkedIn) === 'true' || r.checkedIn === true) || r.attending === 'blessings' || r.attending === 'maybe')) return false;
      if (filter === 'maybe' && ((String(r.checkedIn) === 'true' || r.checkedIn === true) || r.attending !== 'maybe')) return false;
      if (filter === 'blessings' && r.attending !== 'blessings') return false;
      if (q) {
        const hay = `${r.name || ''} ${r.foodNote || ''} ${r.team || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'name') return [...list].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    if (sortBy === 'guests') return [...list].sort((a, b) => (Number(b.guests) || 1) - (Number(a.guests) || 1));
    return [...list].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  }, [rsvps, filter, teamFilter, searchQuery, sortBy]);

  const visibleRsvps = useMemo(() => filteredRsvps.slice(0, visibleLimit), [filteredRsvps, visibleLimit]);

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

      <div className="max-w-3xl mx-auto px-4 -mt-4 space-y-5 relative z-10">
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
                  style={{ background: 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-primary-deep) 100%)' }}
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

        {/* Interactive Linked Network & Scalable Searchable Guest Directory (500–1,000+ guests ready!) */}
        <div
          id="guest-directory"
          className="rounded-3xl bg-white border-2 p-4 sm:p-5 shadow-xl space-y-4"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>
                  Celebration Tracker
                </h2>
                <InfoTip
                  title="Easy Guest Tracker"
                  text="Switch between Network (grouped family hubs) and Directory (searchable list). Works smoothly even with 1,000+ guests — search any name, filter by Team or Status, and tap any cluster to zoom right into that group!"
                />
              </div>
              <p className="text-xs" style={{ color: 'var(--theme-subink)' }}>
                {stats.families} family response{stats.families === 1 ? '' : 's'} · {stats.totalGuests} total guest{stats.totalGuests === 1 ? '' : 's'}
              </p>
            </div>
            <div
              className="inline-flex items-center p-1 rounded-full border"
              style={{ backgroundColor: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)' }}
            >
              <button
                type="button"
                onClick={() => { setViewMode('network'); haptic(6); }}
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition"
                style={viewMode === 'network' ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB' } : { color: 'var(--theme-ink)' }}
              >
                <Share2 className="w-3 h-3" /> Network
              </button>
              <button
                type="button"
                onClick={() => { setViewMode('cards'); haptic(6); }}
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition"
                style={viewMode === 'cards' ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB' } : { color: 'var(--theme-ink)' }}
              >
                <LayoutGrid className="w-3 h-3" /> Directory
              </button>
            </div>
          </div>

          {/* Search & Sort bar (scales cleanly for 500–1,000+ guests!) */}
          <div className="flex flex-col sm:flex-row gap-2">
            <label className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-55" style={{ color: 'var(--theme-ink)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setVisibleLimit(24); }}
                placeholder="Search guest name or note…"
                className="w-full min-h-[40px] pl-9 pr-3 rounded-full border text-xs bg-white focus:outline-none"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
              />
            </label>
            <label className="relative shrink-0 flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 absolute left-3 opacity-60 pointer-events-none" style={{ color: 'var(--theme-ink)' }} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort guest directory"
                className="min-h-[40px] pl-8 pr-4 rounded-full border text-xs font-semibold bg-white focus:outline-none cursor-pointer"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
              >
                <option value="recent">Newest first</option>
                <option value="name">Name (A–Z)</option>
                <option value="guests">Largest party</option>
              </select>
            </label>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all', label: `All (${rsvps.length})` },
              { id: 'bride', label: `Team ${CONFIG.brideName}` },
              { id: 'groom', label: `Team ${CONFIG.groomName}` },
              { id: 'reached', label: 'Reached' },
              { id: 'yes', label: 'Joining' },
              { id: 'maybe', label: 'Maybe' },
              { id: 'blessings', label: 'Blessings' },
            ].map((chip) => {
              const active = filter === chip.id && teamFilter === 'all';
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setFilter(chip.id);
                    setTeamFilter('all');
                    setVisibleLimit(24);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition"
                  style={
                    active
                      ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' }
                      : { backgroundColor: 'var(--theme-surface)', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }
                  }
                >
                  {chip.label}
                </button>
              );
            })}
            {teamFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setTeamFilter('all')}
                className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border bg-amber-50 border-amber-400 text-amber-900"
              >
                {teamFilter === 'bride' ? `Team ${CONFIG.brideName}` : `Team ${CONFIG.groomName}`} ×
              </button>
            )}
          </div>

          {/* Interactive Linked Network View OR Paginated Directory Grid */}
          {viewMode === 'network' ? (
            <RsvpNetworkView
              rsvps={filteredRsvps}
              stats={stats}
              onSelectCluster={(side, status) => {
                setTeamFilter(side === 'all' ? 'all' : side);
                setFilter(status === 'all' ? 'all' : status);
                setViewMode('cards');
                setVisibleLimit(24);
              }}
            />
          ) : filteredRsvps.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--theme-subink)' }}>
                <span>Showing {visibleRsvps.length} of {filteredRsvps.length} guest response{filteredRsvps.length === 1 ? '' : 's'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {visibleRsvps.map((g, idx) => {
                  const isReached = String(g.checkedIn) === 'true' || g.checkedIn === true;
                  const statusKey = isReached ? 'reached' : g.attending || 'yes';
                  const meta = STATUS_META[statusKey] || STATUS_META.yes;
                  const StatusIcon = meta.icon;
                  const isGroom = g.team === 'groom';

                  return (
                    <motion.div
                      key={g.rsvpId || idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.015, 0.16) }}
                      className={`rounded-2xl p-3 border flex items-center gap-3 shadow-sm ${
                        isGroom ? 'bg-[#F2FAFB] border-[#217C89]/30' : 'bg-[#FDF6F7] border-[#D4AF37]/35'
                      }`}
                    >
                      <div
                        className={`w-12 h-12 rounded-full overflow-hidden border-2 flex items-center justify-center shrink-0 shadow-sm ${
                          isGroom ? 'border-[#217C89] bg-[#15636E]' : 'border-[#D4AF37] bg-[#7A1833]'
                        }`}
                      >
                        {g.selfieData || g.avatarUrl ? (
                          <img src={g.selfieData || g.avatarUrl} alt={g.name} className="w-full h-full object-cover object-top" />
                        ) : g.avatar ? (
                          <AvatarRenderer config={g.avatar} size={44} />
                        ) : (
                          <span className="font-serif text-lg font-bold text-[#FFF8EB]">
                            {(g.name || '?').trim().charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 text-left">
                        <div className="font-serif text-base font-bold leading-tight truncate" style={{ color: 'var(--theme-ink)' }}>
                          {g.name}
                        </div>
                        <div className="text-[10.5px] font-medium mt-0.5" style={{ color: 'var(--theme-subink)' }}>
                          {isGroom ? `Team ${CONFIG.groomName}` : `Team ${CONFIG.brideName}`} · {g.guests || 1} guest{(g.guests || 1) > 1 ? 's' : ''}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold ${meta.cls}`}>
                            <StatusIcon className="w-2.5 h-2.5" />
                            {meta.label}
                          </span>
                          {g.foodNote && (
                            <span className="text-[10px] italic truncate max-w-[140px]" style={{ color: 'var(--theme-subink)' }}>
                              “{g.foodNote}”
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {filteredRsvps.length > visibleRsvps.length && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 48)}
                    className="px-6 py-2 rounded-full text-xs font-semibold border transition hover:brightness-95"
                    style={{
                      backgroundColor: 'var(--theme-surface-alt)',
                      borderColor: 'var(--theme-border)',
                      color: 'var(--theme-ink)',
                    }}
                  >
                    Show more guests ({filteredRsvps.length - visibleRsvps.length} remaining)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 px-4 text-center rounded-2xl border border-dashed" style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}>
              <div className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-2" style={{ backgroundColor: 'var(--theme-soft)' }}>
                <Users className="w-6 h-6" style={{ color: 'var(--theme-gold-muted)' }} />
              </div>
              <p className="font-serif text-lg font-bold" style={{ color: 'var(--theme-ink)' }}>No matching guests yet</p>
              <p className="text-xs mt-1" style={{ color: 'var(--theme-subink)' }}>
                Try clearing your search or filter, or add your response above!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
