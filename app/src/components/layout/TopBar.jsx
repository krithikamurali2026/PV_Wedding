import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Type, User, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { CONFIG } from '../../config.js';
import { PVMonogramLogo } from '../art/RoyalSVGs.jsx';
import { haptic } from '../../utils/haptics.js';

/**
 * Royal Portal TopBar:
 *  - Artistic P&V crest logo (clicking replays the welcome: Seal → Lamp → Curtains → Varmala!)
 *  - Visible "Hi, [Name]" sign-in / profile history chip
 *  - Larger text & sound toggles
 *  - Top compact horizontal Language Filter strip (moved OFF the opening front page!)
 */
export function TopBar({
  guestName = '',
  signedIn = false,
  onEditName,
  onReplayOpening,
  muted,
  onToggleMute,
  largeText,
  onToggleLargeText,
}) {
  const { lang, setLanguage, languages, t } = useI18n();
  const [audioAvailable, setAudioAvailable] = useState(true);

  useEffect(() => {
    let active = true;
    const url = CONFIG.audioUrl || '/audio/nadaswaram.mp3';
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (active) setAudioAvailable(res.ok);
      })
      .catch(() => {
        if (active) setAudioAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#190A0E]/95 backdrop-blur-md border-b border-[#D4AF37]/30 safe-top">
      <div className="max-w-3xl mx-auto px-3 pt-2 pb-1.5 flex items-center justify-between gap-2">
        {/* Artistic P&V Crest — tapping replays welcome & enters portal */}
        <button
          type="button"
          onClick={() => {
            haptic(12);
            onReplayOpening?.();
          }}
          title="Replay welcome"
          aria-label="Replay welcome opening"
          className="flex items-center gap-1.5 min-h-[46px] pr-1 group active:scale-95 transition"
        >
          <div className="transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_0_12px_rgba(230,199,107,0.35)]">
            <PVMonogramLogo size={42} variant="header" />
          </div>
          <span className="hidden sm:flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-[#F2D583]/85 font-semibold">
            <RotateCcw className="w-3 h-3 opacity-80" />
            Replay
          </span>
        </button>

        {/* Visible Guest Sign-In / History Chip */}
        <button
          type="button"
          onClick={() => {
            haptic(8);
            onEditName?.();
          }}
          title={signedIn ? 'Profile & login history' : 'Sign in to save your history'}
          className="flex-1 max-w-[205px] min-h-[40px] px-3 rounded-full bg-white/10 hover:bg-white/15 border border-[#E6C76B]/35 text-[#FAF3E3] text-xs font-medium flex items-center justify-center gap-1.5 truncate transition"
        >
          <span className="relative flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5 text-[#E6C76B]" />
            {signedIn && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#68D391] ring-1 ring-[#190A0E]" />}
          </span>
          <span className="truncate">
            {guestName ? t('common.welcomeBack', { name: guestName }) : 'Sign in'}
          </span>
        </button>

        {/* Right Controls: Larger Text & Sound */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              haptic(8);
              onToggleLargeText?.();
            }}
            aria-label={largeText ? t('common.smallerText') : t('common.largerText')}
            aria-pressed={largeText}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
              largeText ? 'bg-[#D4AF37] text-[#1A0C10]' : 'text-[#FBE9B2] hover:bg-white/10'
            }`}
          >
            <Type className="w-5 h-5" />
          </button>

          {audioAvailable && (
            <button
              type="button"
              onClick={() => {
                haptic(8);
                onToggleMute?.();
              }}
              aria-label={muted ? t('common.unmute') : t('common.mute')}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#FBE9B2] hover:bg-white/10 transition"
            >
              {muted ? <VolumeX className="w-5 h-5 opacity-75" /> : <Volume2 className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Top Language Filter Strip (always reachable here, NOT on the opening first page) */}
      <div
        className="max-w-3xl mx-auto px-3 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        role="tablist"
        aria-label={t('common.language')}
      >
        {languages.map((item) => {
          const active = lang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                haptic(8);
                setLanguage(item.code);
              }}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                active
                  ? 'bg-[#D4AF37] text-[#1A0C10] border-[#F8E39A] shadow-[0_0_10px_rgba(212,175,55,0.35)]'
                  : 'bg-white/5 text-[#FAF3E3]/80 border-[#E6C76B]/22 hover:border-[#E6C76B]/60'
              }`}
            >
              {item.native}
            </button>
          );
        })}
      </div>
    </header>
  );
}
