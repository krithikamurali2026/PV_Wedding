import React, { useEffect, useState } from 'react';
import { Globe, Volume2, VolumeX, Type, User } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { CONFIG } from '../../config.js';
import { haptic } from '../../utils/haptics.js';

/**
 * Clean royal TopBar:
 *  - Custom P&V logo monogram (tapping returns Home)
 *  - Visible "Hi, [Name]" chip (tap to edit name)
 *  - Globe language toggle
 *  - Larger text toggle
 *  - Sound toggle (auto-hidden if audio file is unavailable — never throws)
 */
export function TopBar({
  guestName = '',
  onEditName,
  onGoHome,
  onOpenLanguage,
  muted,
  onToggleMute,
  largeText,
  onToggleLargeText,
}) {
  const { t } = useI18n();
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
    <header className="sticky top-0 z-40 w-full px-3 pt-2.5 pb-2 bg-[#1A0C10]/85 backdrop-blur-md border-b border-[#D4AF37]/25 safe-top">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
        {/* Custom P&V Royal Monogram Logo */}
        <button
          type="button"
          onClick={() => {
            haptic(8);
            onGoHome?.();
          }}
          aria-label={`${CONFIG.brideName} and ${CONFIG.groomName} home`}
          className="flex items-center gap-2 min-h-[44px] pr-2 group"
        >
          <span className="w-9 h-9 rounded-full flex items-center justify-center border border-[#E6C76B]/70 bg-gradient-to-br from-[#7A1833] to-[#460B1B] shadow-[0_0_12px_rgba(212,175,55,0.3)] font-serif font-bold text-[13px] tracking-tight text-[#FBE9B2]">
            P&amp;V
          </span>
        </button>

        {/* Visible Guest Identity Chip */}
        <button
          type="button"
          onClick={() => {
            haptic(8);
            onEditName?.();
          }}
          title={t('common.editName')}
          className="flex-1 max-w-[190px] min-h-[40px] px-3 rounded-full bg-white/10 hover:bg-white/15 border border-[#E6C76B]/30 text-[#FAF3E3] text-xs font-medium flex items-center justify-center gap-1.5 truncate transition"
        >
          <User className="w-3.5 h-3.5 text-[#E6C76B] shrink-0" />
          <span className="truncate">
            {guestName ? t('common.welcomeBack', { name: guestName }) : t('identity.inputLabel')}
          </span>
        </button>

        {/* Right Controls: Language, Larger Text, Sound */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              haptic(8);
              onOpenLanguage?.();
            }}
            aria-label={t('common.language')}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#FBE9B2] hover:bg-white/10 transition"
          >
            <Globe className="w-5 h-5" />
          </button>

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
    </header>
  );
}
