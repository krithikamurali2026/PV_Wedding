import React, { useState } from 'react';
import { X, Download, Camera, Sparkles, RefreshCw } from 'lucide-react';
import { CONFIG, getIstDateParts } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { getStored, setStored, getGuestProfile, saveGuestProfile } from '../utils/storage.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { ThamboolamTray } from '../components/thamboolam/ThamboolamTray.jsx';
import { AvatarRenderer } from '../components/art/AvatarRenderer.jsx';
import { renderBlessingCard, renderDigiPolaroid, renderThamboolamCollage } from '../utils/thamboolamCards.js';
import { compressImageFile } from '../utils/imageUtils.js';
import { haptic } from '../utils/haptics.js';

export function TakeHomePage({ guestName = '' }) {
  const { t, lang, fontForCanvas, formattedDate } = useI18n();
  const profile = getGuestProfile();
  const displayName = guestName || profile.name || 'Dear Guest';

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

  const handleOpenGift = async (id) => {
    markOpened(id);
    setActiveGift(id);
    if (id === 'coconut') {
      await buildBlessing(blessingIdx);
    }
    if (id === 'jasmine') {
      const url = await renderDigiPolaroid({
        guestName: displayName,
        selfieData,
        hasJasmineSprig: true,
        formattedDate,
      });
      setPolaroidUrl(url);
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
      const url = await renderDigiPolaroid({
        guestName: displayName,
        selfieData: dataUrl,
        hasJasmineSprig: true,
        formattedDate,
      });
      setPolaroidUrl(url);
      haptic(10);
    } catch {
      // ignore invalid file
    }
  };

  const generatePolaroid = async () => {
    haptic(12);
    const url = await renderDigiPolaroid({
      guestName: displayName,
      selfieData,
      hasJasmineSprig: true,
      formattedDate,
    });
    setPolaroidUrl(url);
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
        blessing,
        fortune,
        selfieData,
        formattedDate,
        lang,
        fontForCanvas,
      });
      setCollageUrl(url);
      setActiveGift('collage');
      downloadDataUrl(url, `Thamboolam-${displayName.replace(/\s+/g, '-')}-${todayKey}.png`);
      haptic(25);
    } finally {
      setDownloadingAll(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF4E8] pb-28">
      <MandapamScene variant="takehome" showMotes={false} className="pt-6 pb-8 px-4 text-center">
        <div className="max-w-lg mx-auto">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
            மங்கள தாம்பூலம்
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#3D0D1A]">
            {t('takeHome.title')}
          </h1>
          <p className="mt-1 text-sm text-[#5A392C] font-medium">
            Our thamboolam tradition presented digitally to you.
          </p>
          <p className="mt-1.5 text-[11px] text-[#7A5B4B]">
            Receive a fresh silk-wrapped thamboolam on each celebration day.
          </p>
        </div>
      </MandapamScene>

      <div className="max-w-lg mx-auto px-4 mt-2 space-y-6">
        <ThamboolamTray
          guestName={displayName}
          dateLabel={`Today · ${todayReadable}`}
          openedIds={openedIds}
          onOpenGift={handleOpenGift}
          onResetToday={handleResetToday}
          onDownloadAll={handleDownloadCollage}
          downloadingAll={downloadingAll}
        />

        {/* Mallipoo Jasmine Keepsake Frame Studio */}
        <section className="rounded-3xl bg-white border-2 border-[#D4AF37]/50 p-5 shadow-xl text-center">
          <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">Mallipoo Photo Frame</h2>
          <p className="mt-1 text-xs text-[#6B4A3A]">
            Upload your photo to frame it in fresh jasmine blossoms — otherwise it defaults gracefully to {CONFIG.brideName} &amp; {CONFIG.groomName}.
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
              className="min-h-[44px] px-5 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5 shadow"
            >
              <Sparkles className="w-4 h-4 text-[#F2CF6B]" />
              Preview Jasmine Frame
            </button>
          </div>

          {polaroidUrl && (
            <div className="mt-4">
              <img src={polaroidUrl} alt="Mallipoo jasmine framed keepsake" className="mx-auto w-full max-w-[300px] rounded-xl shadow-lg border border-[#D4AF37]/40" />
              <button
                type="button"
                onClick={() => downloadDataUrl(polaroidUrl, `Mallipoo-Frame-${displayName.replace(/\s+/g, '-')}.png`)}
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
                  alt="Consolidated Thamboolam keepsake collage"
                  className="mx-auto mt-3 w-full max-w-[260px] rounded-2xl shadow-xl border border-[#D4AF37]/60"
                />
                <button
                  type="button"
                  onClick={() => downloadDataUrl(collageUrl, `Thamboolam-${displayName.replace(/\s+/g, '-')}-${todayKey}.png`)}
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
              <div className="py-3">
                <span className="text-4xl block mb-2">🍃</span>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift2Title')}</h3>
                <div className="mt-4 rounded-2xl bg-white border border-[#D4AF37]/45 p-5 shadow-inner">
                  <p className="font-serif italic text-xl text-[#15595E] leading-relaxed">“{fortune}”</p>
                </div>
              </div>
            )}

            {activeGift === 'kumkum' && (
              <div className="py-2">
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Manjal &amp; Kumkum</h3>
                <p className="mt-1 text-xs text-[#6B4A3A]">
                  Auspicious turmeric (Manjal) &amp; vermilion (Kumkum) blessing for good health, harmony, and prosperity.
                </p>

                <div className="mt-4 flex items-center justify-center gap-6">
                  <div className="flex flex-col items-center">
                    <div
                      className="w-20 h-20 rounded-full border-4 border-[#C89B2B] shadow-[0_8px_20px_rgba(0,0,0,0.22),inset_0_4px_12px_rgba(255,255,255,0.45)] flex items-center justify-center"
                      style={{ background: 'radial-gradient(circle at 38% 35%, #FFE05C 0%, #E0A219 72%, #A66E08 100%)' }}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A3200]">Manjal</span>
                    </div>
                    <span className="mt-1.5 text-[11px] font-semibold text-[#6B4A3A]">Turmeric</span>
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
                    className="mt-4 min-h-[44px] px-6 rounded-full bg-gradient-to-r from-[#A80E2A] to-[#C82843] text-[#FFF8EB] text-xs font-bold shadow-md inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-[#FFE082]" />
                    {tilakApplied ? 'Blessed with Manjal & Kumkum!' : 'Receive Manjal & Kumkum blessing'}
                  </button>
                </div>
              </div>
            )}

            {activeGift === 'jasmine' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">Mallipoo Jasmine</h3>
                <p className="mt-1 text-xs text-[#6B4A3A]">
                  {selfieData
                    ? 'Your photo framed in fresh Mallipoo jasmine blossoms'
                    : `Upload a photo below to frame yourself — showing ${CONFIG.brideName} & ${CONFIG.groomName} by default`}
                </p>
                {polaroidUrl && (
                  <>
                    <img
                      src={polaroidUrl}
                      alt="Mallipoo jasmine garland photo frame"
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
                        onClick={() => downloadDataUrl(polaroidUrl, `Mallipoo-Frame-${displayName.replace(/\s+/g, '-')}.png`)}
                        className="min-h-[42px] px-5 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {activeGift === 'bangles' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A] mb-3">{t('takeHome.gift5Title')}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { src: CONFIG.coupleAssets.wallpaper1 || '/couple/wallpaper-emerald.jpg', label: 'Emerald', file: 'PadhuVenkat-Emerald.jpg' },
                    { src: CONFIG.coupleAssets.wallpaper2 || '/couple/wallpaper-maroon.jpg', label: 'Maroon', file: 'PadhuVenkat-Maroon.jpg' },
                  ].map((wp) => (
                    <div key={wp.label}>
                      <img src={wp.src} alt={`${wp.label} wallpaper`} className="w-full rounded-xl border border-[#D4AF37]/40 shadow" />
                      <a href={wp.src} download={wp.file} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#7A1833] underline">
                        <Download className="w-3.5 h-3.5" /> {wp.label}
                      </a>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeGift === 'letter' && (
              <div className="py-2">
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift6Title')}</h3>
                <p className="mt-3 font-handwriting text-xl text-[#3D2620] leading-relaxed">
                  {CONFIG.thankYouNote}
                </p>
                <p className="mt-4 font-serif text-base font-bold text-[#7A1833] whitespace-pre-line">
                  {t('takeHome.letterSignoff')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
