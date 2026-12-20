import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Check, Users, Sparkles, Search, AlertTriangle } from 'lucide-react';
import { CONFIG, ENV, isWeddingDayActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchRsvps, submitRsvp, checkInGuest, IS_LIVE_BACKEND } from '../utils/api.js';
import { getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { OonjalSwayVignette } from '../components/rituals/RitualVignettes.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

/**
 * RSVP + Real-Guest Map Wall (dynamic-imported Leaflet to keep initial JS slim)
 * Zero fake/demo pins. Shows warm empty state when no RSVPs yet.
 */
export function RsvpPage({ guestName = '', onUpdateGuestName }) {
  const { t } = useI18n();
  const profile = getGuestProfile();

  const [step, setStep] = useState(profile.rsvpId ? 3 : 1);
  const [team, setTeam] = useState(profile.team || 'bride');
  const [name, setName] = useState(guestName || profile.name || '');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState(CONFIG.cities[2] || CONFIG.cities[0]);
  const [otherCity, setOtherCity] = useState('');
  const [useOther, setUseOther] = useState(false);
  const [guests, setGuests] = useState(profile.guests || 1);
  const [attending, setAttending] = useState('yes');
  const [foodNote, setFoodNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [rsvpId, setRsvpId] = useState(profile.rsvpId || '');
  const [checkedIn, setCheckedIn] = useState(Boolean(profile.checkedIn));

  const [rsvps, setRsvps] = useState([]);
  const [loadingMap, setLoadingMap] = useState(IS_LIVE_BACKEND);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  const weddingDay = isWeddingDayActive();

  useEffect(() => {
    if (!IS_LIVE_BACKEND) {
      setLoadingMap(false);
      return;
    }
    fetchRsvps()
      .then((rows) => setRsvps(Array.isArray(rows) ? rows : []))
      .catch(() => setRsvps([]))
      .finally(() => setLoadingMap(false));
  }, []);

  // Lazy-load Leaflet & initialize emerald-and-gold styled map
  useEffect(() => {
    let cancelled = false;
    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');
      if (cancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [12.0, 78.1],
        zoom: 6,
        scrollWheelZoom: false, // never hijack mobile page scroll
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        className: 'emerald-gold-tiles',
      }).addTo(map);

      // Glowing wedding destination anchor
      const destIcon = L.divIcon({
        className: '',
        html: `<div style="width:18px;height:18px;border-radius:999px;background:#E6C76B;border:3px solid #7A1833;box-shadow:0 0 18px 6px rgba(230,199,107,0.75);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      L.marker(CONFIG.venueCoords, { icon: destIcon }).addTo(map).bindPopup(`<strong>${CONFIG.brideName} &amp; ${CONFIG.groomName}</strong>`);

      // Golden arc route line when origin anchor is configured
      if (CONFIG.originName && CONFIG.originCoords) {
        L.polyline([CONFIG.originCoords, CONFIG.venueCoords], {
          color: '#E6C76B',
          weight: 2.5,
          dashArray: '6 6',
          opacity: 0.85,
        }).addTo(map);
      }

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      renderPins(L, rsvps);
    }

    initMap();
    return () => {
      cancelled = true;
    };
  }, []);

  const renderPins = (L, list) => {
    if (!markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();
    list.forEach((g) => {
      const lat = Number(g.lat) || CONFIG.originCoords[0];
      const lng = Number(g.lng) || CONFIG.originCoords[1];
      const color = g.team === 'groom' ? '#15636E' : '#7A1833';
      const initial = (g.name || '?').trim().charAt(0).toUpperCase();
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:30px;height:30px;border-radius:999px;background:${color};color:#FFF8EB;border:2.5px solid #E6C76B;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.4);">${initial}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      L.marker([lat, lng], { icon })
        .addTo(markersLayerRef.current)
        .bindPopup(`<strong>${g.name}</strong><br/>${g.city || ''} • ${g.guests || 1} guest(s)`);
    });
  };

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    import('leaflet').then(({ default: L }) => renderPins(L, rsvps));
  }, [rsvps]);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return CONFIG.cities;
    return CONFIG.cities.filter((c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
  }, [cityQuery]);

  const stats = useMemo(() => {
    let reached = 0;
    let onWay = 0;
    let brideCount = 0;
    let groomCount = 0;
    rsvps.forEach((r) => {
      const g = Number(r.guests) || 1;
      if (r.team === 'groom') groomCount += g;
      else brideCount += g;
      if (String(r.checkedIn) === 'true' || r.checkedIn === true) reached += g;
      else if (r.attending !== 'blessings') onWay += g;
    });
    return { reached, onWay, brideCount, groomCount };
  }, [rsvps]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (!cleanedName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    const chosenCity = useOther ? otherCity.trim() || 'Other' : selectedCity?.name || CONFIG.city;
    const lat = useOther ? CONFIG.venueCoords[0] : selectedCity?.lat || CONFIG.venueCoords[0];
    const lng = useOther ? CONFIG.venueCoords[1] : selectedCity?.lng || CONFIG.venueCoords[1];

    try {
      const res = await submitRsvp({
        name: cleanedName,
        team,
        city: chosenCity,
        lat,
        lng,
        guests: Number(guests) || 1,
        attending,
        foodNote: foodNote.trim(),
      });
      const id = res?.rsvpId || res?.id || `r_${Date.now()}`;
      setRsvpId(id);
      saveGuestProfile({ name: cleanedName, team, city: chosenCity, guests: Number(guests) || 1, rsvpId: id });
      onUpdateGuestName?.(cleanedName);
      sound.playBell?.();
      haptic(20);
      setStep(3);
      const updated = await fetchRsvps().catch(() => []);
      if (Array.isArray(updated) && updated.length) setRsvps(updated);
    } catch (err) {
      setErrorMsg(err?.code === 'BACKEND_UNCONFIGURED' ? t('common.warmingUpDesc') : err.message || 'Could not save RSVP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async () => {
    if (!rsvpId || checkedIn) return;
    try {
      await checkInGuest(rsvpId);
      setCheckedIn(true);
      saveGuestProfile({ checkedIn: true });
      sound.playKettimelam?.();
      haptic(30);
    } catch {
      setErrorMsg(t('common.warmingUpDesc'));
    }
  };

  const totalTeam = stats.brideCount + stats.groomCount;
  const bridePct = totalTeam ? Math.round((stats.brideCount / totalTeam) * 100) : 50;

  return (
    <div className="min-h-screen bg-[#FAF4E8] pb-28">
      <MandapamScene variant="rsvp" showMotes={false} className="pt-4 pb-8 px-4 text-center text-[#FAF3E3]">
        <div className="max-w-lg mx-auto">
          <OonjalSwayVignette className="mb-1" />
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF9EC]">{t('rsvp.title')}</h1>
          <p className="mt-1 text-sm text-[#FBE9B2]">{t('rsvp.subtitle')}</p>
        </div>
      </MandapamScene>

      <div className="max-w-lg mx-auto px-4 -mt-4 space-y-5 relative z-10">
        {!IS_LIVE_BACKEND && ENV.isDev && (
          <div className="rounded-2xl bg-amber-100 border border-amber-400 text-amber-900 p-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>DEV:</strong> VITE_APPS_SCRIPT_URL is empty. RSVP submissions &amp; live map pins require the deployed Apps Script URL.</span>
          </div>
        )}

        {/* 3-Step RSVP Card */}
        <div className="rounded-3xl bg-white border-2 border-[#D4AF37]/45 p-5 shadow-xl">
          {step === 1 && (
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E6B13] font-semibold">Step 1 of 3</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#3D0D1A]">{t('rsvp.step1Title')}</h2>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setTeam('bride'); setStep(2); haptic(12); }}
                  className="min-h-[126px] rounded-2xl p-4 bg-gradient-to-br from-[#7A1833] to-[#4E0C1E] text-[#FFF8EB] border-2 border-[#E6C76B]/60 flex flex-col items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
                >
                  <span className="font-serif text-xl font-bold">{t('rsvp.teamBride')}</span>
                  <span className="text-[11px] text-[#FBE9B2]">{t('rsvp.teamBrideSub')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setTeam('groom'); setStep(2); haptic(12); }}
                  className="min-h-[126px] rounded-2xl p-4 bg-gradient-to-br from-[#15636E] to-[#0D3C43] text-[#FFF8EB] border-2 border-[#E6C76B]/60 flex flex-col items-center justify-center gap-1.5 shadow-md active:scale-95 transition"
                >
                  <span className="font-serif text-xl font-bold">{t('rsvp.teamGroom')}</span>
                  <span className="text-[11px] text-[#D2F0F4]">{t('rsvp.teamGroomSub')}</span>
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

              <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('rsvp.step2Title')}</h2>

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

              <div>
                <label className="text-xs font-semibold text-[#5A392C]">{t('rsvp.cityLabel')}</label>
                {!useOther ? (
                  <>
                    <div className="relative mt-1">
                      <Search className="w-4 h-4 text-[#9E6B13] absolute left-3 top-3.5" />
                      <input
                        type="text"
                        value={cityQuery}
                        onChange={(e) => setCityQuery(e.target.value)}
                        placeholder={t('rsvp.citySearch')}
                        className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#D4AF37]/40 text-sm"
                      />
                    </div>
                    <div className="mt-2 max-h-32 overflow-y-auto flex flex-wrap gap-1.5">
                      {filteredCities.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedCity(c)}
                          className={`px-3 py-1.5 rounded-full text-xs border transition ${
                            selectedCity?.name === c.name
                              ? 'bg-[#7A1833] text-white border-[#7A1833]'
                              : 'bg-[#FAF4E8] text-[#3D0D1A] border-[#D4AF37]/40'
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setUseOther(true)}
                        className="px-3 py-1.5 rounded-full text-xs border border-dashed border-[#7A1833] text-[#7A1833]"
                      >
                        {t('rsvp.otherCity')}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={otherCity}
                      onChange={(e) => setOtherCity(e.target.value)}
                      placeholder={t('rsvp.otherCityLabel')}
                      className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#D4AF37]/50 text-sm"
                    />
                    <button type="button" onClick={() => setUseOther(false)} className="text-xs text-[#7A1833] px-2">
                      List
                    </button>
                  </div>
                )}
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
                placeholder={t('rsvp.foodLabel')}
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#D4AF37]/40 text-sm"
              />

              {errorMsg && <p className="text-xs text-[#A0162D] font-medium">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[54px] rounded-full bg-gradient-to-r from-[#7A1833] to-[#9E2244] text-[#FFF8EB] font-semibold text-base shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <MapPin className="w-5 h-5" />
                {submitting ? t('rsvp.submitting') : t('rsvp.dropPinBtn')}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center py-3">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#15636E]/12 text-[#15636E] flex items-center justify-center mb-3">
                <Check className="w-8 h-8" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('rsvp.step3Title')}</h2>
              <p className="mt-1 text-sm text-[#6B4A3A]">
                {t('rsvp.step3Desc', { name: name || guestName || 'Friend' })}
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
                onClick={() => setStep(1)}
                className="mt-4 text-xs text-[#7A1833] font-semibold underline underline-offset-4"
              >
                {t('rsvp.editAgain')}
              </button>
            </div>
          )}
        </div>

        {/* Live Zero-Safe Counters & Team Tug-of-War */}
        <div className="rounded-3xl bg-[#1A332A] text-[#FAF3E3] p-4 border border-[#D4AF37]/45 shadow-lg">
          <div className="flex items-center justify-between text-xs font-medium text-[#FBE9B2] mb-2">
            <span>{t('rsvp.reachedCount', { count: stats.reached })}</span>
            <span>{t('rsvp.onTheWayCount', { count: stats.onWay })}</span>
          </div>
          <div className="h-3 rounded-full bg-black/35 overflow-hidden flex">
            <div className="bg-[#A12649] transition-all duration-500" style={{ width: `${bridePct}%` }} />
            <div className="bg-[#2B8392] transition-all duration-500" style={{ width: `${100 - bridePct}%` }} />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#FAF3E3]/80">
            <span>{t('rsvp.teamBride')}: {stats.brideCount}</span>
            <span>{t('rsvp.teamGroom')}: {stats.groomCount}</span>
          </div>
        </div>

        {/* Stylized Emerald & Gold Map Wall */}
        <div className="rounded-3xl overflow-hidden border-2 border-[#D4AF37]/55 bg-[#12261F] shadow-xl">
          <div ref={mapContainerRef} className="w-full h-[320px] z-0" />
          {!loadingMap && rsvps.length === 0 && (
            <div className="p-4 text-center bg-[#19332A] text-[#FAF3E3]">
              <p className="font-serif text-lg text-[#FBE9B2]">
                {IS_LIVE_BACKEND ? t('rsvp.mapEmpty') : t('common.warmingUpTitle')}
              </p>
              <p className="text-xs text-[#FAF3E3]/80 mt-0.5">
                {IS_LIVE_BACKEND ? t('rsvp.mapEmptyDesc') : t('common.warmingUpDesc')}
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .emerald-gold-tiles {
          filter: hue-rotate(102deg) saturate(0.72) brightness(0.86) contrast(1.06);
        }
      `}</style>
    </div>
  );
}
