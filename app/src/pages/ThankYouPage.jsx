import React, { useEffect, useState } from 'react';
import { Download, Images, Sparkles, MessageSquareHeart, RotateCcw } from 'lucide-react';
import { CONFIG, ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchStats, findGuestByName, IS_LIVE_BACKEND } from '../utils/api.js';
import { ArundhatiTwinkle } from '../components/rituals/RitualVignettes.jsx';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';
import { drawKolamOnCanvas } from '../utils/kolam.js';
import { ensureLanguageFontLoaded } from '../i18n/index.jsx';
import { haptic } from '../utils/haptics.js';

export function ThankYouPage({ guestName = '', onNavigate, onReplayOpening }) {
  const { t, lang, fontForCanvas, formattedDate } = useI18n();
  const [stats, setStats] = useState({ memories: 0, wishes: 0, cities: 0 });
  const [lookupName, setLookupName] = useState(guestName);
  const [matchResult, setMatchResult] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!IS_LIVE_BACKEND) return;
    fetchStats().then(setStats).catch(() => {});
  }, []);

  const handleFind = async (e) => {
    e.preventDefault();
    const cleaned = lookupName.trim();
    if (!cleaned) return;
    setChecking(true);
    haptic(12);
    try {
      const res = await findGuestByName(cleaned);
      setMatchResult({ name: cleaned, found: Boolean(res?.found), city: res?.city || '' });
    } catch {
      setMatchResult({ name: cleaned, found: false, city: '' });
    } finally {
      setChecking(false);
    }
  };

  const downloadThankYouCard = async () => {
    if (!matchResult) return;
    await ensureLanguageFontLoaded(lang);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 1920);
    grad.addColorStop(0, '#1B0C11');
    grad.addColorStop(0.5, '#591428');
    grad.addColorStop(1, '#1B0C11');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 56, 968, 1808);

    drawKolamOnCanvas(ctx, matchResult.name, 540, 620, 420, '#E6C76B', 5.2, 0.92, {
      dotColor: '#FFF7E8',
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FBE9B2';
    ctx.font = `600 42px ${fontForCanvas(lang)}`;
    ctx.fillText(t('thankYou.eyebrow'), 540, 320);

    ctx.fillStyle = '#FFF9EC';
    ctx.font = `700 84px "Cormorant Garamond", serif`;
    ctx.fillText(`${CONFIG.brideName} & ${CONFIG.groomName}`, 540, 1020);

    ctx.font = `500 42px ${fontForCanvas(lang)}`;
    ctx.fillStyle = '#FCEBB9';
    const message =
      matchResult.found && matchResult.city
        ? t('thankYou.matchedText', { name: matchResult.name, city: matchResult.city })
        : t('thankYou.genericText', { name: matchResult.name });

    const words = message.split(' ');
    let line = '';
    let y = 1170;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 820) {
        ctx.fillText(line, 540, y);
        line = w;
        y += 62;
      } else line = test;
    }
    if (line) ctx.fillText(line, 540, y);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '500 34px "Inter", sans-serif';
    ctx.fillText(`${formattedDate}${CONFIG.city ? ` • ${CONFIG.city}` : ''}`, 540, 1740);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `ThankYou-${matchResult.name.replace(/\s+/g, '-')}.png`;
    a.click();
  };

  const hasVideo = Boolean(ENV.thankYouVideoDriveId);

  return (
    <div className="min-h-screen bg-[#1A0B10] text-[#FAF3E3] pb-28">
      <MandapamScene variant="home" scrimOpacity={0.62} className="px-4 py-12 text-center">
        <div className="max-w-md mx-auto">
          <ArundhatiTwinkle className="mx-auto mb-3" />
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#F6D87B]">
            {t('thankYou.eyebrow')}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold text-[#FFF9EC]">
            {t('thankYou.title')}
          </h1>
          <p className="mt-4 text-sm text-[#FAF3E3]/90 leading-relaxed">
            {CONFIG.thankYouNote}
          </p>

          {/* Real Stats (zero-safe) */}
          <div className="mt-7 grid grid-cols-3 gap-2.5">
            {[
              { val: stats.memories, label: t('thankYou.memoriesStat') },
              { val: stats.wishes, label: t('thankYou.wishesStat') },
              { val: stats.cities, label: t('thankYou.citiesStat') },
            ].map((s, i) => (
              <div key={i} className="rounded-2xl bg-black/40 border border-[#E6C76B]/35 py-3 px-2 backdrop-blur-sm">
                <div className="font-serif text-3xl font-bold text-[#FFE393]">{s.val}</div>
                <div className="text-[11px] text-[#FAF3E3]/80">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </MandapamScene>

      <div className="max-w-md mx-auto px-4 mt-8 space-y-6">
        {/* Optional Thank-You Video (hidden completely when unset) */}
        {hasVideo && (
          <div className="rounded-3xl overflow-hidden border-2 border-[#D4AF37] aspect-[9/16] max-w-[280px] mx-auto bg-black">
            <iframe
              src={`https://drive.google.com/file/d/${ENV.thankYouVideoDriveId}/preview`}
              title={t('thankYou.videoTitle')}
              allow="autoplay; fullscreen"
              className="w-full h-full border-0"
            />
          </div>
        )}

        {/* Personal Thank-You Card */}
        <form onSubmit={handleFind} className="rounded-3xl bg-[#FAF4E8] text-[#2D1418] p-6 border-2 border-[#D4AF37]/60 text-center">
          <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">
            {t('thankYou.personalCardTitle')}
          </h2>
          <input
            type="text"
            value={lookupName}
            onChange={(e) => setLookupName(e.target.value)}
            placeholder={t('thankYou.typeYourName')}
            className="mt-4 w-full min-h-[50px] px-4 rounded-2xl bg-white border border-[#D4AF37]/50 text-center text-base"
          />
          <button
            type="submit"
            disabled={checking || !lookupName.trim()}
            className="mt-3 w-full min-h-[50px] rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold"
          >
            {checking ? t('common.loading') : t('thankYou.findBtn')}
          </button>

          {matchResult && (
            <div className="mt-5 pt-5 border-t border-[#D4AF37]/30 flex flex-col items-center">
              <SikkuKolam seed={matchResult.name} size={110} mode="zari" stroke="#8A1E36" dotColor="#D4AF37" glow={false} />
              <p className="mt-3 text-sm font-medium text-[#3D0D1A]">
                {matchResult.found && matchResult.city
                  ? t('thankYou.matchedText', { name: matchResult.name, city: matchResult.city })
                  : t('thankYou.genericText', { name: matchResult.name })}
              </p>
              <button
                type="button"
                onClick={downloadThankYouCard}
                className="mt-3 min-h-[48px] px-5 rounded-full bg-[#D4AF37] text-[#1A0D10] text-sm font-semibold flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {t('common.download')}
              </button>
            </div>
          )}
        </form>

        {/* Three Clear CTAs */}
        <div className="grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={() => onNavigate?.('album')}
            className="min-h-[54px] rounded-full bg-[#D4AF37] text-[#1A0D10] font-semibold flex items-center justify-center gap-2"
          >
            <Images className="w-5 h-5" />
            {t('thankYou.ctaAlbum')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('takehome')}
            className="min-h-[54px] rounded-full bg-[#1F4A3D] text-[#FAF3E3] border border-[#E6C76B]/45 font-semibold flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            {t('thankYou.ctaPolaroid')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('wishes')}
            className="min-h-[54px] rounded-full bg-[#7A1833] text-[#FAF3E3] border border-[#E6C76B]/45 font-semibold flex items-center justify-center gap-2"
          >
            <MessageSquareHeart className="w-5 h-5" />
            {t('thankYou.ctaWish')}
          </button>
        </div>

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={onReplayOpening}
            className="inline-flex items-center gap-1.5 text-xs text-[#FBE9B2]/80 underline underline-offset-4"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('opening.replayOpening')}
          </button>
        </div>
      </div>
    </div>
  );
}
