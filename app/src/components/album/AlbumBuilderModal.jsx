import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Download, ArrowUp, ArrowDown, Trash2, Sparkles, Eye, BookOpen, ChevronLeft, ChevronRight, Palette } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import {
  ALBUM_TEMPLATES,
  ALBUM_PALETTES,
  planSmartSpreads,
  buildWeddingAlbumFile,
  buildWeddingFlipbookHtml,
} from '../../utils/albumPdf.js';
import { InfoTip } from '../ui/InfoTip.jsx';
import { haptic } from '../../utils/haptics.js';

/** Live Visual Cover Preview card featuring the Bride & Groom portrait on each REAL studio cover! */
function AlbumCoverPreview({ tpl, palette, guestName, formattedDate, compact = false }) {
  const coupleSrc = CONFIG.coupleAssets.finalPortrait || '/couple/couple-final.jpg';
  const isMallipoo = tpl.id === 'mallipoo';
  const isPolaroid = tpl.id === 'polaroid';
  const isGopuram = tpl.id === 'gopuram';
  const isHeirloom = tpl.id === 'heirloom';
  const accent = palette?.gold || tpl.accent;
  const darkText = isMallipoo || isPolaroid || tpl.id === 'editorial';
  const titleColor = darkText ? palette?.ink || tpl.ink : '#FFE8A3';
  const subColor = darkText ? palette?.sub || tpl.subInk : '#FFF6E5';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden flex flex-col items-center justify-between text-center select-none shadow-lg ${
        compact ? 'aspect-[3/4] p-2.5' : 'w-full max-w-[232px] mx-auto aspect-[3/4] py-[13%] px-[12%]'
      }`}
      style={{
        backgroundImage: `url(${tpl.coverImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        border: `2px solid ${accent}`,
      }}
    >
      {/* Colour palette wash on Kanjeevaram silk if guest chooses a custom hue */}
      {isHeirloom && palette && palette.id !== 'maroon' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ backgroundColor: palette.primary, mixBlendMode: 'color', opacity: 0.72 }}
        />
      )}
      {(isHeirloom || isGopuram) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isGopuram
              ? 'linear-gradient(180deg, rgba(32,16,6,0.34) 0%, rgba(0,0,0,0.03) 48%, rgba(28,12,4,0.72) 100%)'
              : 'radial-gradient(ellipse at 50% 42%, rgba(20,4,10,0.08) 0%, rgba(22,4,10,0.5) 100%)',
          }}
        />
      )}

      {/* Eyebrow */}
      <span
        className={`relative z-10 font-serif uppercase tracking-[0.14em] leading-tight ${
          compact ? 'text-[5.5px] mt-1' : 'text-[7.5px] mt-1.5'
        }`}
        style={{ color: subColor, textShadow: darkText ? 'none' : '0 1px 6px rgba(0,0,0,0.65)' }}
      >
        Welcome to the Wedding Portal
      </span>

      {/* Bride & Groom Portrait cleanly mounted in each theme's real studio artwork */}
      {isMallipoo ? (
        <img
          src={coupleSrc}
          alt={`${CONFIG.brideName} & ${CONFIG.groomName}`}
          className="absolute object-cover object-top shadow-inner"
          style={{ left: '24.4%', top: '23%', width: '52.7%', height: '55.1%' }}
        />
      ) : (
        <div className={`relative z-10 flex items-center justify-center my-auto ${compact ? 'w-[58%]' : 'w-[58%]'}`}>
          {isPolaroid ? (
            <div className="relative bg-[#FFFDF8] p-1 pb-3 rounded-[2px] shadow-xl -rotate-2 w-full">
              <div className="aspect-[3/4] overflow-hidden">
                <img src={coupleSrc} alt={`${CONFIG.brideName} & ${CONFIG.groomName}`} className="w-full h-full object-cover object-top" />
              </div>
              <span className="block absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-2 bg-[#EBD08A]/90 rotate-1 rounded-[1px]" />
            </div>
          ) : (
            <div
              className="w-full aspect-[3/4] overflow-hidden shadow-2xl rounded-t-full rounded-b-[4px]"
              style={{ border: `${compact ? 2 : 3}px solid ${accent}` }}
            >
              <img src={coupleSrc} alt={`${CONFIG.brideName} & ${CONFIG.groomName}`} className="w-full h-full object-cover object-top" />
            </div>
          )}
        </div>
      )}

      {/* Title Block: Padmini & Venkat / Kalyana Vaibhogam */}
      <div className="relative z-10 leading-tight mb-0.5 w-full">
        <div
          className={`font-serif font-bold whitespace-nowrap ${compact ? 'text-[8.5px]' : 'text-[13.5px]'}`}
          style={{ color: titleColor, textShadow: darkText ? 'none' : '0 2px 8px rgba(0,0,0,0.85)' }}
        >
          {CONFIG.brideName} &amp; {CONFIG.groomName}
        </div>
        <div
          className={`font-serif italic font-semibold whitespace-nowrap ${compact ? 'text-[6px]' : 'text-[9.5px]'}`}
          style={{ color: titleColor, opacity: 0.94, textShadow: darkText ? 'none' : '0 1px 6px rgba(0,0,0,0.85)' }}
        >
          Kalyana Vaibhogam
        </div>
        {!compact && (
          <div className="mt-1 pt-0.5 border-t border-current/30 mx-2">
            <div className="text-[6px] uppercase tracking-[0.12em] opacity-90 whitespace-nowrap" style={{ color: subColor }}>
              {formattedDate || 'Wednesday, 20 January 2027'}
            </div>
            <div className="font-serif italic text-[7px] opacity-90 truncate" style={{ color: subColor }}>
              Curated for {guestName || 'Guest'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AlbumBuilderModal({ photos = [], guestName = '', onClose }) {
  const { t, lang, formattedDate } = useI18n();
  const [step, setStep] = useState(1); // 1=Pick, 2=Style & Colour, 3=Flipbook Preview & Order, 4=Export
  const [selected, setSelected] = useState(() => photos.slice(0, 12));
  const [templateId, setTemplateId] = useState('heirloom');
  const [paletteId, setPaletteId] = useState('maroon');
  const [format, setFormat] = useState('square');
  const [flipIdx, setFlipIdx] = useState(0);
  const [binding, setBinding] = useState(false);
  const [pct, setPct] = useState(0);
  const [pdfResult, setPdfResult] = useState(null);
  const [flipResult, setFlipResult] = useState(null);
  const [exportKind, setExportKind] = useState('pdf');

  const activeTpl = ALBUM_TEMPLATES.find((x) => x.id === templateId) || ALBUM_TEMPLATES[0];
  const activePal = ALBUM_PALETTES.find((x) => x.id === paletteId) || ALBUM_PALETTES[0];
  const spreads = useMemo(() => planSmartSpreads(selected), [selected]);
  const totalPreviewPages = spreads.length + 3; // Cover + Dedication + Spreads + Closing

  const togglePhoto = (p) => {
    setSelected((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      if (exists) return prev.filter((x) => x.id !== p.id);
      if (prev.length >= 40) return prev;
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

  const saveBlob = (res) => {
    if (!res) return;
    const url = URL.createObjectURL(res.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleBind = async (kind = 'pdf') => {
    setExportKind(kind);
    setStep(4);
    setBinding(true);
    setPct(8);
    try {
      if (kind === 'flipbook') {
        const built = await buildWeddingFlipbookHtml({
          photos: selected,
          templateId,
          paletteId,
          compiledBy: guestName || 'Guest',
          formattedDate,
          onProgress: setPct,
        });
        setFlipResult(built);
      } else {
        const built = await buildWeddingAlbumFile({
          photos: selected,
          templateId,
          paletteId,
          format,
          compiledBy: guestName || 'Guest',
          lang,
          formattedDate,
          dedicationText: t('album.builder.dedication'),
          onProgress: setPct,
        });
        setPdfResult(built);
      }
      haptic(22);
    } finally {
      setBinding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/72 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] rounded-3xl border-2 flex flex-col overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--theme-surface, #FAF4E8)', borderColor: 'var(--theme-gold-muted, #C9921D)' }}
      >
        {/* Header */}
        <div
          className="px-5 py-3.5 text-[#FAF3E3] flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, var(--theme-header-start, #2A1018) 0%, var(--theme-header-mid, #5A1228) 100%)' }}
        >
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl font-bold text-[#FFE8A3]">Royal Wedding Album Studio</h2>
              <InfoTip
                tone="dark"
                size="xs"
                align="left"
                title="How to make your album"
                text="1. Pick your favourite photos. 2. Choose a royal cover theme & colour. 3. Flip through your live preview. 4. Download as a printable PDF or interactive Flipbook!"
              />
            </div>
            <p className="text-[11px] text-[#FFF6E5]/80">Personalized for {guestName || 'Guest'} · Smart auto-layout spreads</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Step Progress Bar */}
        <div
          className="grid grid-cols-4 border-b text-[11px] font-semibold"
          style={{ backgroundColor: 'var(--theme-surface-alt, #F2E7D2)', borderColor: 'var(--theme-border)' }}
        >
          {['1. Pick', '2. Style & Colour', '3. Flipbook', '4. Download'].map((lbl, i) => (
            <button
              key={lbl}
              type="button"
              disabled={i === 3}
              onClick={() => {
                if (i < 3) {
                  setStep(i + 1);
                  if (i === 2) setFlipIdx(0);
                }
              }}
              className="py-2.5 text-center transition"
              style={
                step === i + 1
                  ? { backgroundColor: 'var(--theme-primary, #7A1833)', color: '#FFF8EB' }
                  : { color: 'var(--theme-subink, #7A5B4B)' }
              }
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {step === 1 && (
            <div>
              <div className="flex items-center justify-between mb-3 gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--theme-ink)' }}>
                  {selected.length} / 40 photos selected
                  <InfoTip
                    size="xs"
                    align="left"
                    title="Auto-arranged spreads"
                    text="Choose as many photos as you like! They automatically arrange into balanced 1, 2, 3, and 4-photo pages."
                  />
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={autoPick}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 border"
                    style={{ backgroundColor: 'var(--theme-soft)', borderColor: 'var(--theme-border)', color: 'var(--theme-ink)' }}
                  >
                    <Sparkles className="w-3 h-3" /> Auto-pick
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="px-3 py-1.5 rounded-full border text-xs font-medium"
                    style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {photos.map((p) => {
                  const picked = selected.some((x) => x.id === p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePhoto(p)}
                      className="relative aspect-square rounded-xl overflow-hidden border-2 transition"
                      style={{ borderColor: picked ? 'var(--theme-primary)' : 'transparent' }}
                    >
                      <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover" />
                      {picked && (
                        <span
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full text-white flex items-center justify-center shadow"
                          style={{ backgroundColor: 'var(--theme-primary)' }}
                        >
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
              <div className="rounded-3xl bg-white border p-4 shadow-sm flex flex-col sm:flex-row items-center gap-4" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="shrink-0 w-[198px]">
                  <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} />
                </div>
                <div className="text-center sm:text-left space-y-2 flex-1">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: 'var(--theme-soft)', color: 'var(--theme-primary)' }}
                  >
                    <Eye className="w-3 h-3" /> Live Cover Preview
                  </span>
                  <h3 className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>{activeTpl.label}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-subink)' }}>{activeTpl.desc}</p>

                  {/* Custom Colour Palette Picker for the Album */}
                  <div className="pt-1.5">
                    <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[10.5px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-ink)' }}>
                      <Palette className="w-3 h-3" />
                      <span>Choose Album Colour</span>
                    </div>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {ALBUM_PALETTES.map((pal) => {
                        const active = paletteId === pal.id;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            title={pal.name}
                            onClick={() => {
                              haptic(6);
                              setPaletteId(pal.id);
                            }}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${
                              active ? 'scale-110 shadow-md' : 'opacity-80 hover:opacity-100'
                            }`}
                            style={{
                              background: `linear-gradient(135deg, ${pal.primary} 0%, ${pal.deep} 100%)`,
                              borderColor: active ? pal.gold : 'rgba(255,255,255,0.8)',
                            }}
                          >
                            {active && <Check className="w-3.5 h-3.5 text-[#FFE8A3] stroke-[3]" />}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] mt-1" style={{ color: 'var(--theme-subink)' }}>{activePal.name}</p>
                  </div>
                </div>
              </div>

              {/* All 5 Real Studio Cover Themes */}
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
                        active ? 'bg-white shadow-md scale-[1.01]' : 'bg-white/75 hover:bg-white'
                      }`}
                      style={{ borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)' }}
                    >
                      <AlbumCoverPreview tpl={tpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} compact />
                      <div className="mt-2 px-0.5 flex items-center justify-between gap-1">
                        <span className="font-serif text-[13px] font-bold leading-tight truncate" style={{ color: 'var(--theme-ink)' }}>
                          {tpl.label}
                        </span>
                        {active && (
                          <span className="w-4 h-4 rounded-full text-white flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--theme-primary)' }}>
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <span className="px-0.5 text-[9.5px] leading-snug" style={{ color: 'var(--theme-subink)' }}>{tpl.badge}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between border-t" style={{ borderColor: 'var(--theme-border)' }}>
                <span className="text-xs font-semibold" style={{ color: 'var(--theme-ink)' }}>PDF Page Size</span>
                <div className="flex gap-2">
                  {[{ id: 'square', label: 'Square Book' }, { id: 'a4', label: 'A4 Print' }].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setFormat(fmt.id)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition"
                      style={
                        format === fmt.id
                          ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' }
                          : { backgroundColor: '#FFFFFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }
                      }
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              {/* Interactive Flipbook Live Spread Preview */}
              <div className="rounded-3xl bg-white border p-4 shadow-sm" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--theme-ink)' }}>
                    <BookOpen className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
                    Live Flipbook Preview ({flipIdx + 1} / {totalPreviewPages})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={flipIdx === 0}
                      onClick={() => setFlipIdx((i) => Math.max(0, i - 1))}
                      className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35"
                      style={{ borderColor: 'var(--theme-border)' }}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={flipIdx >= totalPreviewPages - 1}
                      onClick={() => setFlipIdx((i) => Math.min(totalPreviewPages - 1, i + 1))}
                      className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35"
                      style={{ borderColor: 'var(--theme-border)' }}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="min-h-[270px] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {flipIdx === 0 ? (
                      <motion.div key="p-cover" initial={{ opacity: 0, rotateY: -12 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0 }} className="w-[215px]">
                        <AlbumCoverPreview tpl={activeTpl} palette={activePal} guestName={guestName} formattedDate={formattedDate} />
                      </motion.div>
                    ) : flipIdx === 1 ? (
                      <motion.div
                        key="p-ded"
                        initial={{ opacity: 0, rotateY: -12 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0 }}
                        className="w-full max-w-[340px] aspect-[4/3] rounded-2xl border-2 p-5 flex flex-col items-center justify-center text-center shadow-inner"
                        style={{ backgroundColor: activeTpl.bg, borderColor: activePal.gold }}
                      >
                        <img src="/opening/parts/kolam-diamond-gold.webp" alt="" className="w-16 h-16 object-contain mb-2" />
                        <div className="text-[9px] uppercase tracking-[0.2em] font-bold" style={{ color: activePal.gold }}>
                          For {guestName || 'Guest'}
                        </div>
                        <p className="mt-1.5 font-serif italic text-sm leading-relaxed" style={{ color: activePal.ink }}>
                          Every photo here adds to the beautiful memories made during {CONFIG.brideName} &amp; {CONFIG.groomName}&apos;s wedding.
                        </p>
                      </motion.div>
                    ) : flipIdx === totalPreviewPages - 1 ? (
                      <motion.div
                        key="p-end"
                        initial={{ opacity: 0, rotateY: -12 }}
                        animate={{ opacity: 1, rotateY: 0 }}
                        exit={{ opacity: 0 }}
                        className="w-full max-w-[340px] aspect-[4/3] rounded-2xl border-2 p-5 flex flex-col items-center justify-center text-center"
                        style={{ backgroundColor: activePal.deep, borderColor: activePal.gold, color: '#FFE8A3' }}
                      >
                        <img src="/opening/parts/kolam-round-gold.webp" alt="" className="w-16 h-16 object-contain mb-2 opacity-90" />
                        <div className="font-tamil text-2xl font-bold">வாழ்க வளமுடன்</div>
                        <div className="font-serif text-base font-semibold mt-1">{CONFIG.brideName} &amp; {CONFIG.groomName}</div>
                      </motion.div>
                    ) : (
                      (() => {
                        const sp = spreads[flipIdx - 2];
                        return (
                          <motion.div
                            key={`p-sp-${flipIdx}`}
                            initial={{ opacity: 0, rotateY: -10 }}
                            animate={{ opacity: 1, rotateY: 0 }}
                            exit={{ opacity: 0 }}
                            className="w-full max-w-[360px] aspect-[4/3] rounded-2xl border-2 p-3 flex flex-col justify-between shadow-inner"
                            style={{ backgroundColor: activeTpl.bg, borderColor: activePal.gold }}
                          >
                            <div className="text-[8px] uppercase tracking-[0.18em] flex justify-between" style={{ color: activePal.sub }}>
                              <span>{CONFIG.brideName} &amp; {CONFIG.groomName}</span>
                              <span>{sp.layout.toUpperCase()}</span>
                            </div>
                            <div
                              className={`flex-1 grid gap-1.5 my-1.5 min-h-0 ${
                                sp.layout === 'single' ? 'grid-cols-1' : 'grid-cols-2'
                              }`}
                            >
                              {sp.items.map((p, idx) => (
                                <div
                                  key={p.id || idx}
                                  className={`bg-white p-1 border rounded overflow-hidden min-h-0 ${
                                    sp.layout === 'trio' && idx === 0 ? 'col-span-2' : ''
                                  }`}
                                  style={{ borderColor: activePal.gold }}
                                >
                                  <img src={p.thumbUrl || p.url} alt="" className="w-full h-full object-cover" />
                                </div>
                              ))}
                            </div>
                            <div className="text-[8px] text-center opacity-70" style={{ color: activePal.sub }}>
                              Page {flipIdx + 1} · {activeTpl.label}
                            </div>
                          </motion.div>
                        );
                      })()
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Quick photo order editor */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selected.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-2.5 p-2 rounded-xl bg-white border" style={{ borderColor: 'var(--theme-border)' }}>
                    <img src={p.thumbUrl || p.url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="font-medium truncate" style={{ color: 'var(--theme-ink)' }}>{p.caption || p.name || `Photo ${i + 1}`}</div>
                      <div style={{ color: 'var(--theme-subink)' }}>#{i + 1}</div>
                    </div>
                    <button type="button" onClick={() => move(i, -1)} className="p-1.5" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
                    <button type="button" onClick={() => move(i, 1)} className="p-1.5" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
                    <button type="button" onClick={() => togglePhoto(p)} className="p-1.5 text-[#A0162D]" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="py-10 text-center space-y-4">
              {binding ? (
                <>
                  <p className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>
                    {exportKind === 'flipbook' ? 'Binding your Royal Flipbook…' : `Crafting your Royal PDF (${pct}%)`}
                  </p>
                  <div className="max-w-xs mx-auto h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--theme-soft)' }}>
                    <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: 'var(--theme-primary)' }} />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-primary)' }}>
                    Your Personalized Wedding Album is Ready!
                  </p>
                  <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--theme-subink)' }}>
                    Curated for {guestName || 'Guest'} in <strong>{activeTpl.label}</strong> ({activePal.name}).
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    {pdfResult && (
                      <button
                        type="button"
                        onClick={() => saveBlob(pdfResult)}
                        className="min-h-[50px] px-6 rounded-full text-white font-semibold shadow-lg inline-flex items-center gap-2"
                        style={{ background: 'linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-primary-mid) 100%)' }}
                      >
                        <Download className="w-4 h-4" /> Download PDF
                      </button>
                    )}
                    {flipResult && (
                      <button
                        type="button"
                        onClick={() => saveBlob(flipResult)}
                        className="min-h-[50px] px-6 rounded-full font-semibold shadow-lg inline-flex items-center gap-2 border-2"
                        style={{ backgroundColor: '#FFFDF8', borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)' }}
                      >
                        <BookOpen className="w-4 h-4" /> Download Flipbook (.html)
                      </button>
                    )}
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleBind(exportKind === 'pdf' ? 'flipbook' : 'pdf')}
                      className="text-xs font-semibold underline underline-offset-4"
                      style={{ color: 'var(--theme-primary)' }}
                    >
                      Also generate {exportKind === 'pdf' ? 'Interactive Flipbook (.html)' : 'Printable PDF (.pdf)'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        {step < 4 && (
          <div
            className="px-5 py-3 border-t flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)' }}
          >
            <button
              type="button"
              onClick={() => (step === 1 ? onClose() : setStep((s) => s - 1))}
              className="min-h-[44px] px-4 rounded-full text-sm font-medium"
              style={{ color: 'var(--theme-ink)' }}
            >
              {step === 1 ? t('common.cancel') : t('common.back')}
            </button>

            {step === 3 ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!selected.length}
                  onClick={() => handleBind('flipbook')}
                  className="min-h-[44px] px-4 rounded-full border-2 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45"
                  style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-primary)', backgroundColor: '#FFFDF8' }}
                >
                  <BookOpen className="w-3.5 h-3.5" /> Flipbook
                </button>
                <button
                  type="button"
                  disabled={!selected.length}
                  onClick={() => handleBind('pdf')}
                  className="min-h-[44px] px-5 rounded-full text-[#FFF8EB] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-45 shadow"
                  style={{ backgroundColor: 'var(--theme-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" /> Make PDF
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!selected.length}
                onClick={() => {
                  if (step === 2) setFlipIdx(0);
                  setStep((s) => s + 1);
                }}
                className="min-h-[46px] px-6 rounded-full text-[#FFF8EB] text-sm font-semibold disabled:opacity-45 shadow"
                style={{ backgroundColor: 'var(--theme-primary)' }}
              >
                {t('common.next')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
