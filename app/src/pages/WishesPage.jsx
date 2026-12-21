import React, { useEffect, useState } from 'react';
import { Plus, X, MessageSquareHeart, Check, AlertTriangle, Sparkles } from 'lucide-react';
import { ENV, CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchWishes, submitWish, IS_LIVE_BACKEND } from '../utils/api.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { LampLightVignette, SaptapadiLoader } from '../components/rituals/RitualVignettes.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

const NOTE_COLORS = [
  { id: 'turmeric', label: 'Turmeric Gold', bg: '#FFF5CC', border: '#D4A82B', accent: '#7A5406' },
  { id: 'jasmine', label: 'Ivory Silk', bg: '#FFFDF7', border: '#C9B58D', accent: '#5A4128' },
  { id: 'kumkum', label: 'Rose Kumkum', bg: '#FDE8EE', border: '#C86D86', accent: '#7A1833' },
  { id: 'mint', label: 'Peacock Mint', bg: '#E4F4F0', border: '#549E8E', accent: '#15595E' },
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
    <div className="min-h-screen bg-[#F5ECDB] pb-28">
      {/* Crisp High-Contrast Royal Burgundy / Bronze Wishes Header */}
      <MandapamScene variant="wishes" showMotes={false} className="pt-6 pb-8 px-4 text-center">
        <div className="max-w-lg mx-auto">
          <div className="flex justify-center mb-1.5">
            <LampLightVignette size={48} active={lampLit || wishes.length > 0} />
          </div>
          <h1
            className="font-serif text-3xl sm:text-4xl font-bold"
            style={{ color: '#FFF9EC', textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
          >
            Wishes &amp; Blessings Board
          </h1>
          <p className="mt-1.5 text-sm sm:text-base max-w-md mx-auto" style={{ color: '#FCEFC8' }}>
            Pin a heartfelt blessing or note for {CONFIG.brideName} &amp; {CONFIG.groomName} to treasure forever.
          </p>
          <button
            type="button"
            onClick={() => { setSentDone(false); setComposerOpen(true); }}
            className="mt-5 min-h-[52px] px-8 rounded-full font-bold text-base shadow-[0_10px_28px_rgba(0,0,0,0.35)] inline-flex items-center gap-2 border border-[#FFF2BE] active:scale-95 transition"
            style={{
              background: 'linear-gradient(90deg, #C89B2B 0%, #F2D273 50%, #C89B2B 100%)',
              color: '#1E080F',
            }}
          >
            <Plus className="w-5 h-5" />
            Write a Wish
          </button>
        </div>
      </MandapamScene>

      {/* Clean Framed Wooden/Silk Wishes Board */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        {!IS_LIVE_BACKEND && ENV.isDev && (
          <div className="mb-4 rounded-2xl bg-amber-100 border border-amber-400 text-amber-900 p-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>DEV:</strong> VITE_APPS_SCRIPT_URL is empty. Wishes board requires the deployed Apps Script URL.</span>
          </div>
        )}

        <div
          className="rounded-3xl p-4 sm:p-6 border-2 shadow-inner"
          style={{
            backgroundColor: '#EDE0C7',
            borderColor: 'rgba(180, 140, 56, 0.5)',
          }}
        >
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#C5A462]/40">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-[#7A1833]" />
              <h2 className="font-serif text-xl font-bold text-[#3D0D1A]">
                All Wishes ({wishes.length})
              </h2>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B4A3A]">
              Family Wall
            </span>
          </div>

          {loading ? (
            <SaptapadiLoader label={t('common.loading')} />
          ) : wishes.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFDF8] border-2 border-dashed border-[#C5A462]/70 p-10 text-center">
              <Sparkles className="w-8 h-8 mx-auto text-[#C89B2B] mb-2" />
              <p className="font-serif text-2xl font-bold text-[#3D0D1A]">
                {IS_LIVE_BACKEND ? t('wishes.emptyState') : t('common.warmingUpTitle')}
              </p>
              <p className="mt-1.5 text-sm text-[#5A392C] max-w-sm mx-auto">
                {IS_LIVE_BACKEND ? t('wishes.emptyDesc') : t('common.warmingUpDesc')}
              </p>
              <button
                type="button"
                onClick={() => { setSentDone(false); setComposerOpen(true); }}
                className="mt-5 min-h-[46px] px-7 rounded-full font-semibold text-sm shadow"
                style={{ backgroundColor: '#7A1833', color: '#FFF8EB' }}
              >
                Pin the First Wish
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishes.map((w, idx) => {
                const palette = NOTE_COLORS.find((c) => c.id === w.color) || NOTE_COLORS[idx % NOTE_COLORS.length];
                return (
                  <article
                    key={w.id || idx}
                    className="relative rounded-2xl p-5 pt-7 shadow-[0_8px_20px_rgba(48,22,12,0.12)] border-2 flex flex-col justify-between min-h-[145px]"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                    }}
                  >
                    {/* Centered golden pushpin badge */}
                    <span
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-10 h-4 rounded-sm border shadow-sm"
                      style={{ backgroundColor: '#E6C76B', borderColor: '#A67E1E' }}
                      aria-hidden="true"
                    />
                    <p className="font-handwriting text-xl text-[#2A1410] leading-snug break-words text-left">
                      {w.message}
                    </p>
                    <p
                      className="mt-4 pt-2 border-t text-xs font-bold text-right"
                      style={{ borderColor: 'rgba(100,70,40,0.14)', color: palette.accent }}
                    >
                      — {w.name || 'Guest'}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ backgroundColor: 'rgba(18, 6, 10, 0.72)', backdropFilter: 'blur(4px)' }}
          onClick={() => setComposerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF4E8] p-5 border-t-2 sm:border-2 border-[#D4AF37]/70 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">Write a Wish</h2>
              <button type="button" onClick={() => setComposerOpen(false)} aria-label={t('common.close')} className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center text-[#3D0D1A]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {sentDone ? (
              <div className="py-6 text-center">
                <LampLightVignette size={56} active />
                <p className="mt-3 font-serif text-xl font-bold text-[#15636E] flex items-center justify-center gap-1.5">
                  <Check className="w-5 h-5" /> Wish pinned to the board!
                </p>
                <button type="button" onClick={() => setComposerOpen(false)} className="mt-4 min-h-[48px] px-7 rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold">
                  {t('common.close')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">Your Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Lakshmi"
                    className="mt-1 w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#D4AF37]/55 text-sm text-[#2D1418]"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C] mb-1.5">Quick blessing starters</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['starter1', 'starter2', 'starter3', 'starter4'].map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setNote(t(`wishes.${k}`))}
                        className="px-3 py-1 rounded-full text-[11px] font-medium bg-white border border-[#D4AF37]/55 text-[#3D0D1A] hover:border-[#7A1833]"
                      >
                        {t(`wishes.${k}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write your blessing in any language…"
                  className="w-full rounded-xl bg-white border border-[#D4AF37]/55 p-3 text-base text-[#2D1418] focus:outline-none focus:border-[#7A1833]"
                />

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-[#5A392C]">Note color:</span>
                  {NOTE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      title={c.label}
                      className="w-8 h-8 rounded-full border-2 transition"
                      style={{
                        backgroundColor: c.bg,
                        borderColor: color === c.id ? '#7A1833' : c.border,
                        transform: color === c.id ? 'scale(1.12)' : 'scale(1)',
                      }}
                      aria-label={c.label}
                    />
                  ))}
                </div>

                {error && <p className="text-xs text-[#A0162D] font-medium">{error}</p>}

                <button
                  type="submit"
                  disabled={!note.trim() || sending}
                  className="w-full min-h-[52px] rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold disabled:opacity-45 shadow"
                >
                  {sending ? t('common.loading') : 'Pin Wish to Board'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
