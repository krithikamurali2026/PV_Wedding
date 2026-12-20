import React, { useState } from 'react';
import { X, Download, Camera, Sparkles } from 'lucide-react';
import { CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { getStored, setStored } from '../utils/storage.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { ThamboolamTray } from '../components/thamboolam/ThamboolamTray.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { renderBlessingCard, renderDigiPolaroid, renderSealedLetterCard } from '../utils/thamboolamCards.js';
import { haptic } from '../utils/haptics.js';

export function TakeHomePage({ guestName = '' }) {
  const { t, lang, fontForCanvas, formattedDate } = useI18n();
  const displayName = guestName || 'Dear Guest';

  const [openedIds, setOpenedIds] = useState(() => getStored('wedding_thamboolam_opened', []));
  const [activeGift, setActiveGift] = useState(null);
  const [selfieData, setSelfieData] = useState('');
  const [polaroidUrl, setPolaroidUrl] = useState('');
  const [blessingUrl, setBlessingUrl] = useState('');
  const [downloadingAll, setDownloadingAll] = useState(false);

  const markOpened = (id) => {
    setOpenedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      setStored('wedding_thamboolam_opened', next);
      return next;
    });
  };

  const handleOpenGift = async (id) => {
    markOpened(id);
    setActiveGift(id);
    if (id === 'coconut' && !blessingUrl) {
      const idx = displayName.length % CONFIG.blessings.length;
      const url = await renderBlessingCard({
        guestName: displayName,
        blessing: CONFIG.blessings[idx],
        lang,
        fontForCanvas,
        formattedDate,
      });
      setBlessingUrl(url);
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
  };

  const handleSelfieUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const src = String(reader.result || '');
      setSelfieData(src);
      const url = await renderDigiPolaroid({
        guestName: displayName,
        selfieData: src,
        hasJasmineSprig: openedIds.includes('jasmine'),
        formattedDate,
      });
      setPolaroidUrl(url);
    };
    reader.readAsDataURL(file);
  };

  const generatePolaroid = async () => {
    haptic(12);
    const url = await renderDigiPolaroid({
      guestName: displayName,
      selfieData,
      hasJasmineSprig: openedIds.includes('jasmine'),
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

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      const idx = displayName.length % CONFIG.blessings.length;
      const bUrl = blessingUrl || (await renderBlessingCard({
        guestName: displayName,
        blessing: CONFIG.blessings[idx],
        lang,
        fontForCanvas,
        formattedDate,
      }));
      const pUrl = polaroidUrl || (await renderDigiPolaroid({
        guestName: displayName,
        selfieData,
        hasJasmineSprig: true,
        formattedDate,
      }));
      const lUrl = await renderSealedLetterCard({ guestName: displayName, formattedDate });

      zip.file('Blessing-Card.png', bUrl.split(',')[1], { base64: true });
      zip.file('Digi-Polaroid.png', pUrl.split(',')[1], { base64: true });
      zip.file('Letter-from-Padhu-Venkat.png', lUrl.split(',')[1], { base64: true });

      const w1 = await fetch(CONFIG.coupleAssets.wallpaper1 || '/couple/wallpaper-emerald.jpg').then((r) => r.blob()).catch(() => null);
      const w2 = await fetch(CONFIG.coupleAssets.wallpaper2 || '/couple/wallpaper-maroon.jpg').then((r) => r.blob()).catch(() => null);
      if (w1) zip.file('Wallpaper-Emerald.jpg', w1);
      if (w2) zip.file('Wallpaper-Maroon.jpg', w2);

      const blob = await zip.generateAsync({ type: 'blob' });
      const u = URL.createObjectURL(blob);
      downloadDataUrl(u, `Thamboolam-${displayName.replace(/\s+/g, '-')}.zip`);
      setTimeout(() => URL.revokeObjectURL(u), 4000);
      haptic(25);
    } finally {
      setDownloadingAll(false);
    }
  };

  const fortune = CONFIG.fortunes[displayName.length % CONFIG.fortunes.length] || CONFIG.blessings[0];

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
          <p className="mt-1 text-sm text-[#6B4A3A]">{t('takeHome.subtitle')}</p>
        </div>
      </MandapamScene>

      <div className="max-w-lg mx-auto px-4 mt-2 space-y-8">
        <ThamboolamTray
          guestName={displayName}
          openedIds={openedIds}
          onOpenGift={handleOpenGift}
          onDownloadAll={handleDownloadAll}
          downloadingAll={downloadingAll}
        />

        {/* Digi Polaroid Studio */}
        <section className="rounded-3xl bg-white border-2 border-[#D4AF37]/50 p-5 shadow-xl text-center">
          <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.polaroidTitle')}</h2>
          <p className="mt-1 text-xs text-[#6B4A3A]">{t('takeHome.polaroidSub')}</p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <label className="min-h-[46px] px-4 rounded-full bg-[#FAF4E8] border border-[#D4AF37]/55 text-xs font-semibold text-[#3D0D1A] inline-flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-4 h-4 text-[#7A1833]" />
              {t('takeHome.useRealSelfie')}
              <input type="file" accept="image/*" onChange={handleSelfieUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={generatePolaroid}
              className="min-h-[46px] px-5 rounded-full bg-[#7A1833] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Create Polaroid
            </button>
          </div>

          {polaroidUrl && (
            <div className="mt-4">
              <img src={polaroidUrl} alt="Your Digi Polaroid" className="mx-auto w-full max-w-[300px] rounded-xl shadow-lg border border-[#D4AF37]/40" />
              <button
                type="button"
                onClick={() => downloadDataUrl(polaroidUrl, `Digi-Polaroid-${displayName.replace(/\s+/g, '-')}.png`)}
                className="mt-3 min-h-[48px] px-6 rounded-full bg-[#D4AF37] text-[#1A0D10] text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                {t('takeHome.downloadPng')}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Active Gift Reveal Modal */}
      {activeGift && (
        <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setActiveGift(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37] p-6 text-center max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-end">
              <button type="button" onClick={() => setActiveGift(null)} aria-label={t('common.close')} className="p-1.5 rounded-full hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeGift === 'coconut' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift1Title')}</h3>
                <div className="my-3 flex justify-center">
                  <SikkuKolam seed={displayName} size={130} mode="zari" stroke="#8A1E36" dotColor="#D4AF37" glow={false} />
                </div>
                {blessingUrl && (
                  <>
                    <img src={blessingUrl} alt="Blessing card" className="mx-auto w-44 rounded-xl shadow mb-3" />
                    <button
                      type="button"
                      onClick={() => downloadDataUrl(blessingUrl, `Blessing-${displayName.replace(/\s+/g, '-')}.png`)}
                      className="min-h-[48px] px-6 rounded-full bg-[#7A1833] text-white text-sm font-semibold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" /> {t('common.download')}
                    </button>
                  </>
                )}
              </>
            )}

            {activeGift === 'betel' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift2Title')}</h3>
                <p className="mt-4 font-serif italic text-xl text-[#15595E] leading-relaxed">“{fortune}”</p>
              </>
            )}

            {activeGift === 'kumkum' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift3Title')}</h3>
                <p className="mt-3 text-sm text-[#6B4A3A]">Auspicious turmeric &amp; kumkum blessings bestowed upon you and your family.</p>
                <div className="mt-4 w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#F2B632] to-[#B01C3A] shadow-lg" />
              </>
            )}

            {activeGift === 'jasmine' && (
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift4Title')}</h3>
                <p className="mt-2 text-xs text-[#6B4A3A]">{t('takeHome.gift4Sub')}</p>
                {polaroidUrl && <img src={polaroidUrl} alt="Polaroid with corner jasmine sprig" className="mt-3 mx-auto w-56 rounded-xl shadow-md" />}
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
              <>
                <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('takeHome.gift6Title')}</h3>
                <p className="mt-3 font-handwriting text-xl text-[#3D2620] leading-relaxed">
                  {CONFIG.thankYouNote}
                </p>
                <p className="mt-4 font-serif text-base font-bold text-[#7A1833] whitespace-pre-line">
                  {t('takeHome.letterSignoff')}
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
