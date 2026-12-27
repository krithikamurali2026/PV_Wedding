import React, { useState } from 'react';
import { X, Check, Download, ArrowUp, ArrowDown, Trash2, Sparkles, Eye } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import { ALBUM_TEMPLATES, buildWeddingAlbumFile } from '../../utils/albumPdf.js';
import { haptic } from '../../utils/haptics.js';

/** Live Visual Cover Preview card featuring the Bride & Groom portrait in each custom theme! */
function AlbumCoverPreview({ tpl, formattedDate, compact = false }) {
  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const isArch = tpl.id === 'gopuram';
  const isPolaroid = tpl.id === 'polaroid';
  const isMallipoo = tpl.id === 'mallipoo';
  const isZari = tpl.id === 'heirloom';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg ${
        compact ? 'aspect-[4/5] p-2.5' : 'w-full max-w-[240px] mx-auto aspect-[4/5] p-4'
      }`}
      style={{
        background: tpl.coverBg,
        border: `2px solid ${tpl.accent}`,
      }}
    >
      {/* Delicate inner frame border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-xl"
        style={{
          border:
            tpl.id === 'polaroid'
              ? '1px dashed rgba(142,98,64,0.55)'
              : `1px solid ${tpl.accent}88`,
        }}
      />

      {/* Eyebrow */}
      <span
        className={`relative z-10 font-semibold uppercase tracking-[0.18em] ${compact ? 'text-[6px] mt-0.5' : 'text-[8px] mt-1'}`}
        style={{ color: tpl.coverInk, opacity: 0.88 }}
      >
        Kalyana Vaibhogam
      </span>

      {/* Couple Portrait inside each theme's signature custom frame */}
      <div className={`relative z-10 flex items-center justify-center my-auto ${compact ? 'w-[70%]' : 'w-[64%]'}`}>
        {isMallipoo ? (
          <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden shadow-md">
            <img src="/thamboolam/frame-mallipoo.jpg" alt="" className="w-full h-full object-cover" />
            <img
              src={coupleSrc}
              alt={`${CONFIG.brideName} & ${CONFIG.groomName}`}
              className="absolute object-cover object-top"
              style={{ left: '24.4%', top: '23%', width: '52.7%', height: '55.1%' }}
            />
          </div>
        ) : isZari ? (
          <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden shadow-lg">
            <img src="/thamboolam/frame-angavastram.jpg" alt="" className="w-full h-full object-cover" />
            <img
              src={coupleSrc}
              alt={`${CONFIG.brideName} & ${CONFIG.groomName}`}
              className="absolute object-cover object-top"
              style={{ left: '29.2%', top: '27.3%', width: '43.3%', height: '47.3%' }}
            />
          </div>
        ) : isPolaroid ? (
          <div className="relative bg-[#FFFDF8] p-1.5 pb-4 rounded shadow-xl -rotate-2 w-[88%]">
            <div className="aspect-[3/4] overflow-hidden rounded-[2px]">
              <img src={coupleSrc} alt={`${CONFIG.brideName} & ${CONFIG.groomName}`} className="w-full h-full object-cover object-top" />
            </div>
            <span className="block absolute -top-1.5 left-1/2 -translate-x-1/2 w-10 h-2.5 bg-[#EBD08A]/85 rotate-1 rounded-[1px]" />
          </div>
        ) : (
          <div
            className={`w-[86%] aspect-[3/4] overflow-hidden shadow-xl ${isArch ? 'rounded-t-full rounded-b-sm' : 'rounded-[3px]'}`}
            style={{ border: `${compact ? 2 : 3}px solid ${tpl.accent}` }}
          >
            <img src={coupleSrc} alt={`${CONFIG.brideName} & ${CONFIG.groomName}`} className="w-full h-full object-cover object-top" />
          </div>
        )}
      </div>

      {/* Title Block */}
      <div className="relative z-10 leading-tight mb-0.5 w-full px-1">
        <div
          className={`font-serif font-bold whitespace-nowrap ${compact ? 'text-[9.5px]' : 'text-[15.5px]'}`}
          style={{ color: tpl.coverInk }}
        >
          {CONFIG.brideName} &amp; {CONFIG.groomName}
        </div>
        {!compact && (
          <div className="text-[7.5px] uppercase tracking-[0.14em] mt-0.5 opacity-80 whitespace-nowrap" style={{ color: tpl.coverInk }}>
            {formattedDate || 'Wednesday, 20 January 2027'}
          </div>
        )}
      </div>
    </div>
  );
}

export function AlbumBuilderModal({ photos = [], guestName = '', onClose }) {
  const { t, lang, formattedDate } = useI18n();
  const [step, setStep] = useState(1); // 1=Pick, 2=Style & Live Preview, 3=Order, 4=Download
  const [selected, setSelected] = useState(() => photos.slice(0, 12));
  const [templateId, setTemplateId] = useState('heirloom');
  const [format, setFormat] = useState('square');
  const [binding, setBinding] = useState(false);
  const [pct, setPct] = useState(0);
  const [result, setResult] = useState(null);

  const activeTpl = ALBUM_TEMPLATES.find((x) => x.id === templateId) || ALBUM_TEMPLATES[0];

  const togglePhoto = (p) => {
    setSelected((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      if (exists) return prev.filter((x) => x.id !== p.id);
      if (prev.length >= 30) return prev;
      return [...prev, p];
    });
  };

  const autoPick = () => {
    const sorted = [...photos].sort((a, b) => (Number(b.hearts) || 0) - (Number(a.hearts) || 0));
    setSelected(sorted.slice(0, 24));
  };

  const move = (idx, dir) => {
    setSelected((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleBind = async () => {
    setStep(4);
    setBinding(true);
    setPct(5);
    try {
      const built = await buildWeddingAlbumFile({
        photos: selected,
        templateId,
        format,
        compiledBy: guestName || 'Guest',
        lang,
        formattedDate,
        dedicationText: t('album.builder.dedication'),
        onProgress: setPct,
      });
      setResult(built);
      haptic(22);
    } finally {
      setBinding(false);
    }
  };

  const triggerDownload = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37]/65 flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 bg-[#2A1018] text-[#FAF3E3] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#FBE9B2]">{t('album.builder.title')}</h2>
            <p className="text-[11px] text-[#FAF3E3]/75">{t('album.builder.subtitle')}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Step Progress Bar */}
        <div className="grid grid-cols-4 bg-[#F2E7D2] border-b border-[#D4AF37]/30 text-[11px] font-semibold">
          {['step1', 'step2', 'step3', 'step4'].map((k, i) => (
            <button
              key={k}
              type="button"
              disabled={i === 3}
              onClick={() => i < 3 && setStep(i + 1)}
              className={`py-2.5 text-center transition ${step === i + 1 ? 'bg-[#7A1833] text-[#FFF8EB]' : 'text-[#7A5B4B]'}`}
            >
              {i + 1}. {t(`album.builder.${k}`)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {step === 1 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#3D0D1A]">
                  {t('album.builder.chosenCount', { count: selected.length, max: 30 })}
                </span>
                <div className="flex gap-2">
                  <button type="button" onClick={autoPick} className="px-3 py-1.5 rounded-full bg-[#D4AF37]/20 text-[#3D0D1A] text-xs font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> {t('album.builder.autoPick')}
                  </button>
                  <button type="button" onClick={() => setSelected([])} className="px-3 py-1.5 rounded-full border border-[#7A1833]/30 text-[#7A1833] text-xs">
                    {t('album.builder.clearPick')}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {photos.map((p) => {
                  const picked = selected.some((x) => x.id === p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePhoto(p)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 ${
                        picked ? 'border-[#7A1833]' : 'border-transparent'
                      }`}
                    >
                      <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover" />
                      {picked && (
                        <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#7A1833] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {/* Featured Live Cover Preview */}
              <div className="rounded-3xl bg-white border border-[#D4AF37]/45 p-4 shadow-sm flex flex-col sm:flex-row items-center gap-4">
                <div className="shrink-0 w-[195px]">
                  <AlbumCoverPreview tpl={activeTpl} formattedDate={formattedDate} />
                </div>
                <div className="text-center sm:text-left space-y-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#7A1833]/10 text-[#7A1833]">
                    <Eye className="w-3 h-3" /> Live Cover Preview
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#3D0D1A]">{activeTpl.label}</h3>
                  <p className="text-xs text-[#5A392C] leading-relaxed">{activeTpl.desc}</p>
                  <p className="text-[11px] text-[#8A6A55] pt-1">
                    Includes custom Bride &amp; Groom cover, dedication note, alternating magazine spreads &amp; closing blessing page.
                  </p>
                </div>
              </div>

              {/* Horizontal visual theme preview selector grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {ALBUM_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        haptic(8);
                        setTemplateId(tpl.id);
                      }}
                      className={`p-2 rounded-2xl border-2 text-left transition flex flex-col ${
                        active ? 'border-[#7A1833] bg-white shadow-md scale-[1.01]' : 'border-[#D4AF37]/30 bg-white/75 hover:bg-white'
                      }`}
                    >
                      <AlbumCoverPreview tpl={tpl} formattedDate={formattedDate} compact />
                      <div className="mt-2 px-0.5 flex items-center justify-between gap-1">
                        <span className="font-serif text-[13px] font-bold text-[#3D0D1A] leading-tight truncate">
                          {tpl.label.split(' ')[0]}
                        </span>
                        {active && (
                          <span className="w-4 h-4 rounded-full bg-[#7A1833] text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <span className="px-0.5 text-[9.5px] text-[#7A5B4B] leading-snug">{tpl.badge}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-[#D4AF37]/25">
                <span className="text-xs font-semibold text-[#3D0D1A]">{t('album.builder.pageFormat')}</span>
                <div className="flex gap-2">
                  {['square', 'a4'].map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                        format === fmt ? 'bg-[#7A1833] text-white border-[#7A1833]' : 'bg-white border-[#D4AF37]/40'
                      }`}
                    >
                      {t(`album.builder.${fmt}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2.5">
              {selected.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl bg-white border border-[#D4AF37]/30">
                  <img src={p.thumbUrl || p.url} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0 text-xs">
                    <div className="font-medium text-[#3D0D1A] truncate">{p.caption || p.name || `Photo ${i + 1}`}</div>
                    <div className="text-[#7A5B4B]">#{i + 1}</div>
                  </div>
                  <button type="button" onClick={() => move(i, -1)} className="p-2 text-[#5A392C]" aria-label={t('album.builder.moveUp')}>
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} className="p-2 text-[#5A392C]" aria-label={t('album.builder.moveDown')}>
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => togglePhoto(p)} className="p-2 text-[#A0162D]" aria-label={t('album.builder.remove')}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="py-10 text-center">
              {binding ? (
                <>
                  <p className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('album.builder.binding', { pct })}</p>
                  <div className="mt-4 max-w-xs mx-auto h-3 rounded-full bg-[#D4AF37]/25 overflow-hidden">
                    <div className="h-full bg-[#7A1833] transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-serif text-2xl font-bold text-[#15636E]">{t('album.builder.ready')}</p>
                  <button
                    type="button"
                    onClick={triggerDownload}
                    className="mt-5 min-h-[54px] px-8 rounded-full bg-gradient-to-r from-[#7A1833] to-[#9E2244] text-white font-semibold shadow-lg inline-flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    {t('album.builder.downloadBtn')}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        {step < 4 && (
          <div className="px-5 py-3 bg-[#F2E7D2] border-t border-[#D4AF37]/30 flex items-center justify-between">
            <button
              type="button"
              onClick={() => (step === 1 ? onClose() : setStep((s) => s - 1))}
              className="min-h-[44px] px-4 rounded-full text-sm font-medium text-[#5A392C]"
            >
              {step === 1 ? t('common.cancel') : t('common.back')}
            </button>
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => (step === 3 ? handleBind() : setStep((s) => s + 1))}
              className="min-h-[48px] px-6 rounded-full bg-[#7A1833] text-[#FFF8EB] text-sm font-semibold disabled:opacity-45"
            >
              {step === 3 ? t('album.builder.bindBtn') : t('common.next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
