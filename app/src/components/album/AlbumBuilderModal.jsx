import React, { useState } from 'react';
import { X, Check, Download, ArrowUp, ArrowDown, Trash2, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { ALBUM_TEMPLATES, buildWeddingAlbumFile } from '../../utils/albumPdf.js';
import { haptic } from '../../utils/haptics.js';

export function AlbumBuilderModal({ photos = [], guestName = '', onClose }) {
  const { t, lang, formattedDate } = useI18n();
  const [step, setStep] = useState(1); // 1=Pick, 2=Style, 3=Preview/Reorder, 4=Download
  const [selected, setSelected] = useState(() => photos.slice(0, 12));
  const [templateId, setTemplateId] = useState('heirloom');
  const [format, setFormat] = useState('square');
  const [binding, setBinding] = useState(false);
  const [pct, setPct] = useState(0);
  const [result, setResult] = useState(null);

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
        className="w-full max-w-xl max-h-[92vh] rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37]/65 flex flex-col overflow-hidden shadow-2xl"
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
            <div key={k} className={`py-2 text-center ${step === i + 1 ? 'bg-[#7A1833] text-[#FFF8EB]' : 'text-[#7A5B4B]'}`}>
              {i + 1}. {t(`album.builder.${k}`)}
            </div>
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
            <div className="space-y-3">
              {ALBUM_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`w-full p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition ${
                    templateId === tpl.id ? 'border-[#7A1833] bg-white shadow' : 'border-[#D4AF37]/30 bg-white/70'
                  }`}
                >
                  <span className="w-12 h-12 rounded-xl border-2 shrink-0" style={{ background: tpl.bg, borderColor: tpl.border }} />
                  <div>
                    <div className="font-serif text-lg font-bold text-[#3D0D1A]">{t(tpl.nameKey)}</div>
                    <div className="text-xs text-[#6B4A3A]">{t(tpl.descKey)}</div>
                  </div>
                </button>
              ))}

              <div className="pt-2 flex items-center justify-between">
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
