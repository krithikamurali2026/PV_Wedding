import React, { useEffect, useState } from 'react';
import { Plus, X, Mic, Video, MessageSquare, Check, AlertTriangle } from 'lucide-react';
import { ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchWishes, submitWish, IS_LIVE_BACKEND } from '../utils/api.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { LampLightVignette, SaptapadiLoader } from '../components/rituals/RitualVignettes.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

const NOTE_COLORS = [
  { id: 'turmeric', bg: '#FFF1B8', border: '#E0B42B' },
  { id: 'jasmine', bg: '#FFFDF7', border: '#DDD1B8' },
  { id: 'kumkum', bg: '#FCE0E6', border: '#D47B92' },
  { id: 'mint', bg: '#DDF2EC', border: '#6FB09D' },
];

export function WishesPage({ guestName = '' }) {
  const { t } = useI18n();
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(IS_LIVE_BACKEND);
  const [composerOpen, setComposerOpen] = useState(false);
  const [lampLit, setLampLit] = useState(false);

  const [name, setName] = useState(guestName);
  const [note, setNote] = useState('');
  const [color, setColor] = useState('turmeric');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sentDone, setSentDone] = useState(false);

  const load = async () => {
    if (!IS_LIVE_BACKEND) {
      setLoading(false);
      return;
    }
    try {
      const list = await fetchWishes();
      setWishes(Array.isArray(list) ? list : []);
    } catch {
      setWishes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setSending(true);
    setError('');
    try {
      await submitWish({
        name: name.trim() || guestName || 'Guest',
        type: 'text',
        message: note.trim(),
        color,
      });
      setLampLit(true);
      sound.playThunk?.();
      sound.playBell?.();
      haptic(20);
      setSentDone(true);
      setNote('');
      load();
    } catch (err) {
      setError(err?.code === 'BACKEND_UNCONFIGURED' ? t('common.warmingUpDesc') : err.message || 'Could not pin wish.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E9DAC0] pb-28">
      <MandapamScene variant="wishes" showMotes={false} className="pt-6 pb-8 px-4 text-center text-[#FAF3E3]">
        <div className="max-w-lg mx-auto">
          <div className="flex justify-center mb-1">
            <LampLightVignette size={46} active={lampLit || wishes.length > 0} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF9EC]">{t('wishes.title')}</h1>
          <p className="mt-1 text-sm text-[#FBE9B2]">{t('wishes.subtitle')}</p>
          <button
            type="button"
            onClick={() => { setSentDone(false); setComposerOpen(true); }}
            className="mt-5 min-h-[54px] px-8 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-bold text-base shadow-lg inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            {t('wishes.pinBtn')}
          </button>
        </div>
      </MandapamScene>

      <div className="max-w-3xl mx-auto px-4 mt-5">
        {!IS_LIVE_BACKEND && ENV.isDev && (
          <div className="mb-4 rounded-2xl bg-amber-100 border border-amber-400 text-amber-900 p-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>DEV:</strong> VITE_APPS_SCRIPT_URL is empty. Wishes board requires the deployed Apps Script URL.</span>
          </div>
        )}

        {loading ? (
          <SaptapadiLoader label={t('common.loading')} />
        ) : wishes.length === 0 ? (
          <div className="rounded-3xl bg-[#FAF4E8] border-2 border-dashed border-[#B89246] p-10 text-center shadow-inner">
            <p className="font-serif text-2xl font-bold text-[#3D0D1A]">
              {IS_LIVE_BACKEND ? t('wishes.emptyState') : t('common.warmingUpTitle')}
            </p>
            <p className="mt-1.5 text-sm text-[#6B4A3A]">
              {IS_LIVE_BACKEND ? t('wishes.emptyDesc') : t('common.warmingUpDesc')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {wishes.map((w, idx) => {
              const palette = NOTE_COLORS.find((c) => c.id === w.color) || NOTE_COLORS[idx % NOTE_COLORS.length];
              const rot = idx % 3 === 0 ? -1.5 : idx % 3 === 1 ? 1.5 : -0.6;
              return (
                <article
                  key={w.id || idx}
                  className="relative rounded-lg p-5 pt-7 shadow-[0_10px_24px_rgba(45,25,10,0.16)] border"
                  style={{ background: palette.bg, borderColor: palette.border, transform: `rotate(${rot}deg)` }}
                >
                  {/* Washi tape pin */}
                  <span
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-5 rounded-[2px] bg-[#D4AF37]/45 border border-[#A07A1C]/30"
                    aria-hidden="true"
                  />
                  <p className="font-handwriting text-xl text-[#2E1A16] leading-snug break-words">
                    {w.message}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#6B4A3A] text-right">
                    — {w.name || 'Guest'}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Composer Modal */}
      {composerOpen && (
        <div className="fixed inset-0 z-[85] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setComposerOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF4E8] p-5 border-t-2 sm:border-2 border-[#D4AF37]/60"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('wishes.pinBtn')}</h2>
              <button type="button" onClick={() => setComposerOpen(false)} aria-label={t('common.close')} className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center">
                <X className="w-5 h-5" />
              </button>
            </div>

            {sentDone ? (
              <div className="py-6 text-center">
                <LampLightVignette size={56} active />
                <p className="mt-3 font-serif text-xl font-bold text-[#15636E] flex items-center justify-center gap-1.5">
                  <Check className="w-5 h-5" /> Wish pinned!
                </p>
                <button type="button" onClick={() => setComposerOpen(false)} className="mt-4 min-h-[48px] px-7 rounded-full bg-[#7A1833] text-white font-semibold">
                  {t('common.close')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="flex items-center gap-2 text-xs text-[#6B4A3A]">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#7A1833] text-white"><MessageSquare className="w-3 h-3" /> {t('wishes.typeText')}</span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#D4AF37]/40 opacity-70"><Mic className="w-3 h-3" /> {t('wishes.typeVoice')}</span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#D4AF37]/40 opacity-70"><Video className="w-3 h-3" /> {t('wishes.typeVideo')}</span>
                </div>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('identity.inputLabel')}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#D4AF37]/45 text-sm"
                />

                <div className="flex flex-wrap gap-1.5">
                  {['starter1', 'starter2', 'starter3'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setNote(t(`wishes.${k}`))}
                      className="px-2.5 py-1 rounded-full text-[11px] bg-white border border-[#D4AF37]/45 text-[#3D0D1A]"
                    >
                      {t(`wishes.${k}`)}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('wishes.writeHint')}
                  className="w-full rounded-xl bg-white border border-[#D4AF37]/45 p-3 text-base focus:outline-none focus:border-[#7A1833]"
                />

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#5A392C]">{t('wishes.chooseColor')}:</span>
                  {NOTE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      className={`w-7 h-7 rounded-full border-2 ${color === c.id ? 'border-[#7A1833] scale-110' : 'border-transparent'}`}
                      style={{ background: c.bg }}
                      aria-label={c.id}
                    />
                  ))}
                </div>

                {error && <p className="text-xs text-[#A0162D]">{error}</p>}

                <button
                  type="submit"
                  disabled={!note.trim() || sending}
                  className="w-full min-h-[52px] rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold disabled:opacity-45"
                >
                  {sending ? t('common.loading') : t('wishes.pinSubmit')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
