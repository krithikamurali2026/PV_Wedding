import React, { useEffect, useState } from 'react';
import { X, Download, Camera, Sparkles, RefreshCw, BookOpen, Gift, Lock } from 'lucide-react';
import { CONFIG, getIstDateParts } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { getStored, setStored, getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { ThamboolamTray } from '../components/thamboolam/ThamboolamTray.jsx';
import { InfoTip } from '../components/ui/InfoTip.jsx';
import { getThamboolamGifts } from '../components/thamboolam/thamboolamItems.js';
import { BanglesExperience } from '../components/thamboolam/BanglesExperience.jsx';
import { BoysKeepsakeExperience } from '../components/thamboolam/BoysKeepsakeExperience.jsx';
import { SweetsExperience } from '../components/thamboolam/SweetsExperience.jsx';
import { AvatarRenderer } from '../components/art/AvatarRenderer.jsx';
import { renderBlessingCard, renderDigiPolaroid, renderThamboolamCollage } from '../utils/thamboolamCards.js';
import { compressImageFile } from '../utils/imageUtils.js';
import { haptic } from '../utils/haptics.js';

export function TakeHomePage({
  guestName = '',
  guestGender = '',
  signedIn = false,
  onRequestSignIn,
  onChangeGender,
}) {
  const { t, lang, fontForCanvas, formattedDate } = useI18n();
  const profile = getGuestProfile();
  const displayName = guestName || profile.name || 'Dear Guest';

  const [gender, setGender] = useState(() => {
    const g = guestGender || profile.gender;
    return g === 'boy' ? 'boy' : 'girl';
  });

  useEffect(() => {
    if (guestGender === 'boy' || guestGender === 'girl') {
      setGender(guestGender);
    }
  }, [guestGender]);

  const isBoy = gender === 'boy';
  const activeGifts = getThamboolamGifts(gender);

  // Daily key so guests automatically receive a FRESH Thamboolam once per event date!
  const todayKey = getIstDateParts();
  const storageKey = `wedding_thamboolam_opened_${todayKey}`;
  const todayReadable = new Date(`${todayKey}T12:00:00+05:30`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const [openedIds, setOpenedIds] = useState(() => getStored(storageKey, []));
  const [activeGift, setActiveGift] = useState(null);
  const [selfieData, setSelfieData] = useState(profile.selfieData || '');
  const [polaroidUrl, setPolaroidUrl] = useState('');
  const [blessingIdx, setBlessingIdx] = useState(displayName.length % Math.max(1, CONFIG.blessings.length));
  const [blessingUrl, setBlessingUrl] = useState('');
  const [collageUrl, setCollageUrl] = useState('');
  const [tilakApplied, setTilakApplied] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const handleGenderSwitch = (nextGender) => {
    const resolved = nextGender === 'boy' ? 'boy' : 'girl';
    setGender(resolved);
    setPolaroidUrl('');
    setCollageUrl('');
    setActiveGift(null);
    saveGuestProfile({ gender: resolved });
    onChangeGender?.(resolved);
  };

  const markOpened = (id) => {
    setOpenedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      setStored(storageKey, next);
      return next;
    });
  };

  const handleResetToday = () => {
    setOpenedIds([]);
    setStored(storageKey, []);
    setCollageUrl('');
    haptic(12);
  };

  const buildBlessing = async (idx) => {
    const list = CONFIG.blessings.length
      ? CONFIG.blessings
      : ['May your home always be blessed with happiness, good health, and lasting peace.'];
    const url = await renderBlessingCard({
      guestName: displayName,
      blessing: list[idx % list.length],
      lang,
      fontForCanvas,
      formattedDate,
    });
    setBlessingUrl(url);
  };

  const buildFramePreview = async (customSelfie = selfieData, frameMode = isBoy ? 'zari' : 'jasmine') => {
    const url = await renderDigiPolaroid({
      guestName: displayName,
      selfieData: customSelfie,
      hasJasmineSprig: frameMode === 'jasmine',
      frameStyle: frameMode,
      formattedDate,
    });
    setPolaroidUrl(url);
  };

  const handleOpenGift = async (id) => {
    markOpened(id);
    setActiveGift(id);
    if (id === 'coconut') {
      await buildBlessing(blessingIdx);
    }
    if (id === 'jasmine') {
      await buildFramePreview(selfieData, 'jasmine');
    }
    if (id === 'angavastram') {
      await buildFramePreview(selfieData, 'zari');
    }
    if (id === 'kumkum') {
      setTilakApplied(false);
    }
  };

  const handleNextBlessing = async () => {
    haptic(10);
    const next = (blessingIdx + 1) % Math.max(1, CONFIG.blessings.length);
    setBlessingIdx(next);
    await buildBlessing(next);
  };

  const handleSelfieUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file, 600, 0.85);
      setSelfieData(dataUrl);
      saveGuestProfile({ selfieData: dataUrl });
      await buildFramePreview(dataUrl, isBoy ? 'zari' : 'jasmine');
      haptic(10);
    } catch {
      // ignore invalid file
    }
  };

  const generatePolaroid = async () => {
    haptic(12);
    await buildFramePreview(selfieData, isBoy ? 'zari' : 'jasmine');
  };

  const downloadDataUrl = (url, fileName) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
  };

  const fortune = CONFIG.fortunes[displayName.length % CONFIG.fortunes.length] || CONFIG.blessings[0];

  // Consolidated single keepsake collage PNG (replaces .zip completely!)
  const handleDownloadCollage = async () => {
    setDownloadingAll(true);
    try {
      const blessing =
        CONFIG.blessings[blessingIdx % Math.max(1, CONFIG.blessings.length)] ||
        'May your home always be blessed with happiness, good health, and lasting peace.';
      const url = await renderThamboolamCollage({
        guestName: displayName,
        gender,
        blessing,
        fortune,
        selfieData,
        formattedDate,
        lang,
        fontForCanvas,
      });
      setCollageUrl(url);
      setActiveGift('collage');
      downloadDataUrl(url, `Thamboolam-${gender}-${displayName.replace(/\s+/g, '-')}-${todayKey}.png`);
      haptic(25);
    } finally {
      setDownloadingAll(false);
    }
  };

  const activeGiftMeta = activeGifts.find((g) => g.id === activeGift) || null;

  if (!signedIn && !profile.signedIn) {
    return (
      <div className="min-h-screen bg-transparent silk-bg-pattern pb-28">
        <MandapamScene variant="takehome" showMotes={false} className="pt-8 pb-10 px-4 text-center">
          <div className="max-w-md mx-auto">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
              With Love · {CONFIG.brideName} &amp; {CONFIG.groomName}
            </p>
            <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-bold text-[#3D0D1A]">
              A Special Surprise Awaits
            </h1>
            <p className="mt-1.5 text-sm text-[#5A392C] font-medium">
              Sign in with your name to unwrap your personalized wedding gift prepared just for you.
            </p>
          </div>
        </MandapamScene>

        <div className="max-w-md mx-auto px-4 mt-2">
          <div
            className="rounded-3xl border-2 border-[#E6C76B]/75 p-7 text-center shadow-[0_20px_50px_rgba(44,8,18,0.3)] relative overflow-hidden"
            style={{
              background:
                'radial-gradient(ellipse 90% 80% at 50% 25%, #8D1536 0%, #570B22 55%, #2D0612 100%)',
            }}
          >
            <div className="w-20 h-20 mx-auto rounded-full border-2 border-[#F4D473]/80 bg-[#F4D473]/15 flex items-center justify-center shadow-[0_0_32px_rgba(244,212,115,0.4)]">
              <Gift className="w-10 h-10 text-[#FCE7A2]" />
            </div>
            <p className="mt-4 text-[10px] uppercase tracking-[0.28em] text-[#FCE7A2]/85 font-semibold">
              Silk-Wrapped · Sealed
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#FFF8EB]">
              Unlock Your Surprise
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#FCEBB9]/90 max-w-xs mx-auto">
              Every guest receives a custom surprise tailored to them. Sign in to reveal what we&apos;ve lovingly packed inside.
            </p>
            <button
              type="button"
              onClick={() => {
                haptic(12);
                onRequestSignIn?.();
              }}
              className="mt-6 min-h-[48px] px-7 rounded-full font-semibold text-sm text-[#3D0D1A] shadow-lg inline-flex items-center justify-center gap-2 transition hover:brightness-105 active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #FCE7A2 0%, #E6BD53 55%, #C49123 100%)',
              }}
            >
              <Lock className="w-4 h-4" />
              Sign In to Unwrap
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent silk-bg-pattern pb-28">
      <MandapamScene variant="takehome" showMotes={false} className="pt-6 pb-8 px-4 text-center">
        <div className="max-w-lg mx-auto">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
            மங்கள தாம்பூலம்
          </p>
          <div className="mt-1 flex items-center justify-center gap-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold" style={{ color: 'var(--theme-ink)' }}>
              {t('takeHome.title')}
            </h1>
            <InfoTip
              title="About your Thamboolam"
              text="Tap each gift inside your tray to unwrap its blessing and download it. You can also switch between Girl & Boy editions or upload your photo to create a realistic framed portrait!"
            />
          </div>
          <p className="mt-1 text-sm text-[#5A392C] font-medium">
            Our thamboolam tradition, presented digitally with its auspicious meaning.
          </p>
          <p className="mt-1.5 text-[11px] text-[#7A5B4B]">
            Receive a fresh silk-wrapped thamboolam on each celebration day.
          </p>
        </div>
      </MandapamScene>

      <div className="max-w-lg mx-auto px-4 mt-2 space-y-6">
        <ThamboolamTray
          guestName={displayName}
          gender={gender}
          onChangeGender={handleGenderSwitch}
          dateLabel={`Today · ${todayReadable}`}
          openedIds={openedIds}
          onOpenGift={handleOpenGift}
          onResetToday={handleResetToday}
          onDownloadAll={handleDownloadCollage}
          downloadingAll={downloadingAll}
        />

        {/* Personalized Photo Frame Studio (Jasmine Garland for Girl, Royal Zari for Boy) */}
        <section className="rounded-3xl bg-white border-2 border-[#D4AF37]/50 p-5 shadow-xl text-center">
          <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#9E6B13]">
            {isBoy ? 'அங்கவஸ்திரம் · Royal Zari Border' : 'மல்லிகைப்பூ · Fresh Garland Border'}
          </p>
          <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#3D0D1A]">
            {isBoy ? 'Angavastram Silk Photo Frame' : 'Mallipoo Photo Frame'}
          </h2>
          <p className="mt-1 text-xs text-[#6B4A3A]">
            {isBoy
              ? `Upload your photo to frame it in royal emerald & gold zari — otherwise it defaults gracefully to ${CONFIG.brideName} & ${CONFIG.groomName}.`
              : `Upload your photo to frame it in fresh jasmine blossoms — otherwise it defaults gracefully to ${CONFIG.brideName} & ${CONFIG.groomName}.`}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <label className="min-h-[44px] px-4 rounded-full bg-[#FAF4E8] border border-[#D4AF37]/60 text-xs font-semibold text-[#3D0D1A] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#7A1833]">
              <Camera className="w-4 h-4 text-[#7A1833]" />
              {selfieData ? 'Change photo' : 'Upload your photo'}
              <input type="file" accept="image/*" onChange={handleSelfieUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={generatePolaroid}
              className="min-h-[44px] px-5 rounded-full text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5 shadow"
              style={{ backgroundColor: isBoy ? '#15595E' : '#7A1833' }}
            >
              <Sparkles className="w-4 h-4 text-[#F2CF6B]" />
              {isBoy ? 'Preview Zari Frame' : 'Preview Jasmine Frame'}
            </button>
          </div>

          {polaroidUrl && (
            <div className="mt-4">
              <img
                src={polaroidUrl}
                alt={isBoy ? 'Angavastram silk zari thamboolam frame' : 'Mallipoo jasmine thamboolam frame'}
                className="mx-auto w-full max-w-[300px] rounded-xl shadow-lg border border-[#D4AF37]/40"
              />
              <button
                type="button"
                onClick={() =>
                  downloadDataUrl(
                    polaroidUrl,
                    `${isBoy ? 'Angavastram-Frame' : 'Mallipoo-Frame'}-${displayName.replace(/\s+/g, '-')}.png`
                  )
                }
                className="mt-3 min-h-[46px] px-6 rounded-full bg-[#D4AF37] text-[#1A0D10] text-sm font-bold inline-flex items-center gap-1.5 shadow"
              >
                <Download className="w-4 h-4" />
                {t('takeHome.downloadPng')}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Active Gift / Full Collage Preview Modal */}
      {activeGift && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(18, 6, 10, 0.78)', backdropFilter: 'blur(4px)' }}
          onClick={() => setActiveGift(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37] p-5 text-center max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex justify-end">
              <button type="button" onClick={() => setActiveGift(null)} aria-label={t('common.close')} className="p-1.5 rounded-full hover:bg-black/5 text-[#3D0D1A]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeGift === 'collage' && collageUrl && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Your Thamboolam Card</h3>
                <p className="mt-0.5 text-xs text-[#6B4A3A]">One image with all your blessings, frame &amp; note — ready to keep or share!</p>
                <img
                  src={collageUrl}
                  alt="Consolidated Thamboolam collage card"
                  className="mx-auto mt-3 w-full max-w-[260px] rounded-2xl shadow-xl border border-[#D4AF37]/60"
                />
                <button
                  type="button"
                  onClick={() => downloadDataUrl(collageUrl, `Thamboolam-${gender}-${displayName.replace(/\s+/g, '-')}-${todayKey}.png`)}
                  className="mt-4 min-h-[46px] px-6 rounded-full bg-[#7A1833] text-[#FFF8EB] text-sm font-semibold inline-flex items-center gap-1.5 shadow"
                >
                  <Download className="w-4 h-4" /> Save Image Again
                </button>
              </>
            )}

            {activeGift === 'coconut' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Blessing Card</h3>
                <p className="mt-0.5 text-xs text-[#6B4A3A]">Wishing happiness, good health, prosperity &amp; peace</p>
                {blessingUrl && (
                  <>
                    <img
                      src={blessingUrl}
                      alt="Traditional blessing card"
                      className="mx-auto mt-3 w-full max-w-[260px] rounded-2xl shadow-xl border border-[#D4AF37]/50"
                    />
                    <div className="mt-4 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleNextBlessing}
                        className="min-h-[44px] px-4 rounded-full bg-white border border-[#D4AF37]/60 text-[#3D0D1A] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#7A1833]" />
                        Another blessing
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadDataUrl(blessingUrl, `Blessing-Card-${displayName.replace(/\s+/g, '-')}.png`)}
                        className="min-h-[44px] px-5 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Save Card
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {activeGift === 'betel' && (
              <div className="py-2">
                <span className="text-4xl block mb-2">🍃</span>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Betel Leaves &amp; Nuts</h3>
                <div className="mt-4 rounded-2xl bg-white border border-[#D4AF37]/45 p-5 shadow-inner">
                  <p className="font-serif italic text-xl text-[#15595E] leading-relaxed">&ldquo;{fortune}&rdquo;</p>
                </div>
              </div>
            )}

            {activeGift === 'kumkum' && (
              <div className="py-2">
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">
                  {isBoy ? 'Chandanam & Kumkum' : 'Manjal & Kumkum'}
                </h3>
                <p className="mt-1 text-xs text-[#6B4A3A]">
                  {isBoy
                    ? 'Cool sandalwood paste (Chandanam) & auspicious Kumkum blessing for calm clarity and strength.'
                    : 'Auspicious turmeric (Manjal) & vermilion (Kumkum) blessing for good health, harmony, and prosperity.'}
                </p>

                <div className="mt-4 flex items-center justify-center gap-6">
                  <div className="flex flex-col items-center">
                    <div
                      className="w-20 h-20 rounded-full border-4 border-[#C89B2B] shadow-[0_8px_20px_rgba(0,0,0,0.22),inset_0_4px_12px_rgba(255,255,255,0.45)] flex items-center justify-center"
                      style={{
                        background: isBoy
                          ? 'radial-gradient(circle at 38% 35%, #FBF0CE 0%, #DEC087 68%, #9B743A 100%)'
                          : 'radial-gradient(circle at 38% 35%, #FFE05C 0%, #E0A219 72%, #A66E08 100%)',
                      }}
                    >
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#5A3200]">
                        {isBoy ? 'Chandanam' : 'Manjal'}
                      </span>
                    </div>
                    <span className="mt-1.5 text-[11px] font-semibold text-[#6B4A3A]">
                      {isBoy ? 'Sandalwood' : 'Turmeric'}
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <div
                      className="w-20 h-20 rounded-full border-4 border-[#C89B2B] shadow-[0_8px_20px_rgba(0,0,0,0.22),inset_0_4px_12px_rgba(255,190,200,0.3)] flex items-center justify-center"
                      style={{ background: 'radial-gradient(circle at 38% 35%, #DF2946 0%, #A80E2A 68%, #630618 100%)' }}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFE6EA]">Kumkum</span>
                    </div>
                    <span className="mt-1.5 text-[11px] font-semibold text-[#6B4A3A]">Vermilion</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-col items-center">
                  <div className="relative p-2 rounded-full bg-white border-2 border-[#D4AF37]/60 shadow-md">
                    {selfieData || profile.avatarUrl ? (
                      <div className="relative w-24 h-24 rounded-full overflow-hidden">
                        <img src={selfieData || profile.avatarUrl} alt={displayName} className="w-full h-full object-cover object-top" />
                        {tilakApplied && (
                          <span
                            className="absolute top-[28%] left-1/2 -translate-x-1/2 w-3 h-3 rounded-full shadow"
                            style={{ backgroundColor: '#B8142E', boxShadow: '0 0 8px 3px rgba(242,182,50,0.8)' }}
                          />
                        )}
                      </div>
                    ) : (
                      <AvatarRenderer config={profile.avatar} size={96} showKumkumGlow={tilakApplied} />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      haptic(18);
                      setTilakApplied(true);
                    }}
                    className="mt-4 min-h-[44px] px-6 rounded-full text-[#FFF8EB] text-xs font-bold shadow-md inline-flex items-center gap-1.5"
                    style={{
                      background: isBoy
                        ? 'linear-gradient(90deg, #15595E 0%, #1E747B 100%)'
                        : 'linear-gradient(90deg, #A80E2A 0%, #C82843 100%)',
                    }}
                  >
                    <Sparkles className="w-4 h-4 text-[#FFE082]" />
                    {tilakApplied
                      ? `Blessed with ${isBoy ? 'Chandanam' : 'Manjal'} & Kumkum!`
                      : `Receive ${isBoy ? 'Chandanam' : 'Manjal'} & Kumkum blessing`}
                  </button>
                </div>
              </div>
            )}

            {(activeGift === 'jasmine' || activeGift === 'angavastram') && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">
                  {activeGift === 'angavastram' ? 'Angavastram Silk Frame' : 'Mallipoo Jasmine'}
                </h3>
                <p className="mt-1 text-xs text-[#6B4A3A]">
                  {selfieData
                    ? activeGift === 'angavastram'
                      ? 'Your photo framed in royal emerald & gold zari'
                      : 'Your photo framed in fresh Mallipoo jasmine blossoms'
                    : `Upload a photo below to frame yourself — showing ${CONFIG.brideName} & ${CONFIG.groomName} by default`}
                </p>
                {polaroidUrl && (
                  <>
                    <img
                      src={polaroidUrl}
                      alt={activeGift === 'angavastram' ? 'Angavastram silk zari photo frame' : 'Mallipoo jasmine garland photo frame'}
                      className="mt-3 mx-auto w-full max-w-[260px] rounded-xl shadow-lg border border-[#D4AF37]/40"
                    />
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <label className="min-h-[42px] px-4 rounded-full bg-white border border-[#D4AF37]/60 text-xs font-semibold text-[#3D0D1A] inline-flex items-center gap-1.5 cursor-pointer">
                        <Camera className="w-3.5 h-3.5 text-[#7A1833]" />
                        {selfieData ? 'Change photo' : 'Add my photo'}
                        <input type="file" accept="image/*" onChange={handleSelfieUpload} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          downloadDataUrl(
                            polaroidUrl,
                            `${activeGift === 'angavastram' ? 'Angavastram-Frame' : 'Mallipoo-Frame'}-${displayName.replace(/\s+/g, '-')}.png`
                          )
                        }
                        className="min-h-[42px] px-5 rounded-full text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5"
                        style={{ backgroundColor: activeGift === 'angavastram' ? '#15595E' : '#7A1833' }}
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {activeGift === 'bangles' && (
              <BanglesExperience guestName={displayName} formattedDate={formattedDate} />
            )}

            {activeGift === 'vellikaasu' && (
              <BoysKeepsakeExperience guestName={displayName} formattedDate={formattedDate} />
            )}

            {activeGift === 'sweets' && (
              <SweetsExperience guestName={displayName} formattedDate={formattedDate} />
            )}

            {activeGift === 'letter' && (
              <div className="py-2">
                <span className="text-4xl block mb-1">✉️</span>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Sealed Letter</h3>
                <p className="mt-3 font-handwriting text-xl text-[#3D2620] leading-relaxed">
                  {CONFIG.thankYouNote}
                </p>
                <p className="mt-4 font-serif text-base font-bold text-[#7A1833] whitespace-pre-line">
                  {t('takeHome.letterSignoff')}
                </p>
              </div>
            )}

            {/* Traditional Significance & Auspicious Meaning Box (shown for every gift!) */}
            {activeGiftMeta && (
              <div
                className="mt-5 rounded-2xl p-4 text-left border shadow-sm"
                style={{
                  backgroundColor: '#FFFDF7',
                  borderColor: 'rgba(212, 175, 55, 0.55)',
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9E6B13]">
                    <BookOpen className="w-3.5 h-3.5" />
                    Auspicious Significance
                  </span>
                  <span className="text-[11px] font-tamil font-semibold text-[#7A1833]">
                    {activeGiftMeta.tamilLabel}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#15595E] mb-1">
                  {activeGiftMeta.meaning}
                </p>
                <p className="text-xs text-[#4A3025] leading-relaxed">
                  {activeGiftMeta.significance}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
