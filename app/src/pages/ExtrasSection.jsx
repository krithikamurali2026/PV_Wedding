import React, { useState } from 'react';
import { HelpCircle, Grid3X3, Heart, Check } from 'lucide-react';
import { CONFIG, isThankYouActive } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { submitFeedback, IS_LIVE_BACKEND } from '../utils/api.js';
import { haptic } from '../utils/haptics.js';

/**
 * Little Extras Section
 * Strictly renders Trivia & Bingo ONLY when real items exist in `wedding.json`.
 * Never invents fake trivia questions or placeholder bingo prompts.
 * Post-wedding feedback appears automatically after the wedding date.
 */
export function ExtrasSection({ onNavigate, guestName = '' }) {
  const { t } = useI18n();
  const hasTrivia = Array.isArray(CONFIG.trivia) && CONFIG.trivia.length > 0;
  const hasBingo = Array.isArray(CONFIG.bingo) && CONFIG.bingo.length > 0;
  const showFeedback = isThankYouActive();

  const [triviaIdx, setTriviaIdx] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaDone, setTriviaDone] = useState(false);

  const [rating, setRating] = useState('');
  const [favMoment, setFavMoment] = useState('');
  const [fbSent, setFbSent] = useState(false);

  if (!hasTrivia && !hasBingo && !showFeedback) return null;

  const handleAnswer = (choiceIdx) => {
    const q = CONFIG.trivia[triviaIdx];
    if (!q) return;
    if (choiceIdx === q.answerIndex) setTriviaScore((s) => s + 1);
    if (triviaIdx + 1 >= CONFIG.trivia.length) setTriviaDone(true);
    else setTriviaIdx((i) => i + 1);
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    if (!rating || !IS_LIVE_BACKEND) {
      setFbSent(true);
      return;
    }
    try {
      await submitFeedback({ name: guestName || 'Guest', rating, note: favMoment });
      setFbSent(true);
      haptic(14);
    } catch {
      setFbSent(true);
    }
  };

  return (
    <section className="bg-[#F4ECDC] px-4 py-10 border-t border-[#D4AF37]/25">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
            {t('extras.eyebrow')}
          </p>
        </div>

        {hasTrivia && (
          <div className="rounded-3xl bg-white p-5 border border-[#D4AF37]/35 shadow-sm">
            <div className="flex items-center gap-2 text-[#7A1833] font-serif text-xl font-bold mb-3">
              <HelpCircle className="w-5 h-5" />
              {t('extras.triviaTitle')}
            </div>
            {triviaDone ? (
              <p className="text-sm text-[#3D0D1A] font-medium">
                You scored {triviaScore} / {CONFIG.trivia.length}!
              </p>
            ) : (
              <div>
                <p className="text-sm font-medium text-[#2D1418] mb-3">
                  {CONFIG.trivia[triviaIdx].question}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {CONFIG.trivia[triviaIdx].options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      className="min-h-[48px] px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-left text-sm hover:bg-[#FAF4E8]"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {hasBingo && (
          <div className="rounded-3xl bg-white p-5 border border-[#D4AF37]/35 shadow-sm">
            <div className="flex items-center gap-2 text-[#7A1833] font-serif text-xl font-bold mb-3">
              <Grid3X3 className="w-5 h-5" />
              {t('extras.bingoTitle')}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CONFIG.bingo.slice(0, 9).map((item, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onNavigate?.('album')}
                  className="aspect-square rounded-2xl border border-[#D4AF37]/40 bg-[#FAF4E8] p-2 text-[11px] font-medium text-[#3D0D1A] flex items-center justify-center text-center leading-tight"
                >
                  {typeof item === 'string' ? item : item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showFeedback && (
          <form onSubmit={handleFeedback} className="rounded-3xl bg-white p-5 border border-[#D4AF37]/35 shadow-sm text-center">
            <div className="inline-flex items-center gap-2 text-[#7A1833] font-serif text-xl font-bold">
              <Heart className="w-5 h-5" />
              {t('extras.feedbackTitle')}
            </div>
            <p className="text-xs text-[#6B4A3A] mt-1">{t('extras.feedbackSub')}</p>
            {fbSent ? (
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#15595E]">
                <Check className="w-4 h-4" />
                {t('extras.feedbackThanks')}
              </div>
            ) : (
              <>
                <div className="mt-4 flex justify-center gap-3">
                  {['🙏', '😊', '🥰', '✨'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setRating(em)}
                      className={`w-12 h-12 rounded-full text-2xl border-2 transition ${
                        rating === em ? 'border-[#7A1833] bg-[#7A1833]/10 scale-110' : 'border-[#D4AF37]/30'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <textarea
                  value={favMoment}
                  onChange={(e) => setFavMoment(e.target.value)}
                  placeholder={t('extras.feedbackNote')}
                  rows={2}
                  className="mt-3 w-full rounded-xl border border-[#D4AF37]/40 p-3 text-sm focus:outline-none focus:border-[#7A1833]"
                />
                <button
                  type="submit"
                  className="mt-3 min-h-[48px] px-6 rounded-full bg-[#7A1833] text-[#FAF3E3] text-sm font-semibold"
                >
                  {t('extras.feedbackSend')}
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
