import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Type, User, Globe, ChevronDown } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { CONFIG } from '../../config.js';
import { PVMonogramLogo } from '../art/RoyalSVGs.jsx';
import { haptic } from '../../utils/haptics.js';

/**
 * Refined, high-contrast Royal Burgundy TopBar.
 *  - Artistic P&V crest logo (tap to replay welcome opening)
 *  - Compact "Choose language" dropdown (zero mobile clipping, single clean row!)
 *  - High-contrast Sign-in / Profile History chip, Text Size, and Audio controls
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
    <header
      className="sticky top-0 z-40 w-full border-b-2 safe-top shadow-[0_6px_26px_rgba(68,10,26,0.34)]"
      style={{
        background: 'linear-gradient(90deg, #560C21 0%, #76132E 50%, #560C21 100%)',
        borderColor: 'rgba(240, 202, 94, 0.65)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-3">
        {/* Artistic P&V Crest — tapping replays welcome opening */}
        <button
          type="button"
          onClick={() => {
            haptic(12);
            onReplayOpening?.();
          }}
          title="Tap crest to replay welcome"
          aria-label="Replay welcome opening"
          className="flex items-center gap-2 shrink-0 rounded-full pr-1 py-0.5 transition hover:opacity-90 active:scale-95"
        >
          <PVMonogramLogo size={40} variant="header" />
          <div className="hidden md:flex flex-col text-left leading-tight">
            <span className="font-serif text-[15px] font-bold tracking-wide text-[#FFF4DA]">
              {CONFIG.brideName} &amp; {CONFIG.groomName}
            </span>
            <span className="text-[9px] uppercase tracking-[0.22em] text-[#E6C76B]">
              Tap crest to replay
            </span>
          </div>
        </button>

        {/* Clean Language Dropdown (Choose language) */}
        <label
          className="relative flex items-center shrink-0 min-h-[38px] rounded-full border pl-2.5 pr-7 cursor-pointer transition hover:brightness-110"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            borderColor: 'rgba(230, 199, 107, 0.42)',
            color: '#FFF6E3',
          }}
          title={t('common.language')}
        >
          <Globe className="w-3.5 h-3.5 text-[#F0CC6A] shrink-0 mr-1.5 pointer-events-none" />
          <select
            value={lang}
            onChange={(e) => {
              haptic(8);
              setLanguage(e.target.value);
            }}
            aria-label="Choose language"
            className="bg-transparent text-xs font-semibold text-[#FFF6E3] focus:outline-none appearance-none cursor-pointer pr-1 max-w-[116px] sm:max-w-[140px]"
            style={{ colorScheme: 'dark' }}
          >
            {languages.map((item) => (
              <option
                key={item.code}
                value={item.code}
                style={{ backgroundColor: '#1E080F', color: '#FFF6E3' }}
              >
                {item.native}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#F0CC6A] absolute right-2.5 pointer-events-none" />
        </label>

        {/* Right Controls: Sign-in Chip, Text Size, Audio */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              haptic(8);
              onEditName?.();
            }}
            title={signedIn ? 'Profile & login history' : 'Sign in to save your history'}
            className="min-h-[38px] px-2.5 sm:px-3.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 truncate max-w-[118px] sm:max-w-[165px] transition hover:brightness-110"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.11)',
              borderColor: 'rgba(230, 199, 107, 0.45)',
              color: '#FFF6E3',
            }}
          >
            <span className="relative flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5 text-[#F0CC6A]" />
              {signedIn && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-1 ring-[#1A080E]"
                  style={{ backgroundColor: '#68D391' }}
                />
              )}
            </span>
            <span className="truncate">
              {guestName ? guestName.split(' ')[0] : 'Sign in'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptic(8);
              onToggleLargeText?.();
            }}
            aria-label={largeText ? t('common.smallerText') : t('common.largerText')}
            aria-pressed={largeText}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition"
            style={
              largeText
                ? { backgroundColor: '#DFB645', color: '#1A080E' }
                : { color: '#FBE9B2', backgroundColor: 'rgba(255,255,255,0.06)' }
            }
          >
            <Type className="w-4 h-4" />
          </button>

          {audioAvailable && (
            <button
              type="button"
              onClick={() => {
                haptic(8);
                onToggleMute?.();
              }}
              aria-label={muted ? t('common.unmute') : t('common.mute')}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition"
              style={{ color: '#FBE9B2', backgroundColor: 'rgba(255,255,255,0.06)' }}
            >
              {muted ? <VolumeX className="w-4 h-4 opacity-75" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
