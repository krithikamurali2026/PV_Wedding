import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Type, User } from 'lucide-react';
import { useI18n } from '../../i18n/index.jsx';
import { CONFIG } from '../../config.js';
import { PVMonogramLogo } from '../art/RoyalSVGs.jsx';
import { haptic } from '../../utils/haptics.js';

/**
 * Refined, high-contrast Royal Burgundy TopBar.
 * Uses explicit inline RGBA background so it is NEVER transparent under any build/cache.
 *  - Artistic P&V crest logo (tap to replay the welcome opening cleanly)
 *  - Unified compact Language Filter pills
 *  - High-contrast Sign-in / Profile History button, Larger Text, and Sound toggle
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
      className="sticky top-0 z-40 w-full border-b safe-top shadow-[0_6px_24px_rgba(0,0,0,0.35)]"
      style={{
        backgroundColor: 'rgba(26, 8, 14, 0.96)',
        borderColor: 'rgba(218, 178, 72, 0.34)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2 flex flex-col gap-2">
        {/* Main Row */}
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Artistic P&V Crest — tapping replays welcome opening */}
          <button
            type="button"
            onClick={() => {
              haptic(12);
              onReplayOpening?.();
            }}
            title="Tap logo to replay welcome"
            aria-label="Replay welcome opening"
            className="flex items-center gap-2.5 shrink-0 rounded-full pr-2 py-0.5 transition hover:opacity-90 active:scale-95"
          >
            <PVMonogramLogo size={42} variant="header" />
            <div className="hidden md:flex flex-col text-left leading-tight">
              <span className="font-serif text-[15px] font-bold tracking-wide text-[#FFF4DA]">
                {CONFIG.brideName} &amp; {CONFIG.groomName}
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#E6C76B]">
                Tap crest to replay
              </span>
            </div>
          </button>

          {/* Desktop Center Language Pills */}
          <div
            className="hidden lg:flex items-center gap-1 p-1 rounded-full border"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(230, 199, 107, 0.24)',
            }}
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
                  className="px-3 py-1 rounded-full text-[11px] font-semibold transition"
                  style={
                    active
                      ? { backgroundColor: '#DFB645', color: '#1A080E' }
                      : { color: 'rgba(255, 245, 224, 0.85)' }
                  }
                >
                  {item.native}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Sign-in Chip, Text Size, Audio */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                haptic(8);
                onEditName?.();
              }}
              title={signedIn ? 'Profile & login history' : 'Sign in to save your history'}
              className="min-h-[38px] px-3 sm:px-4 rounded-full border text-xs font-semibold flex items-center gap-1.5 truncate max-w-[165px] transition hover:brightness-110"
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
                {guestName ? `Hi, ${guestName}` : 'Sign in'}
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
              className="w-9 h-9 rounded-full flex items-center justify-center transition"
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
                className="w-9 h-9 rounded-full flex items-center justify-center transition"
                style={{ color: '#FBE9B2', backgroundColor: 'rgba(255,255,255,0.06)' }}
              >
                {muted ? <VolumeX className="w-4 h-4 opacity-75" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet compact language strip */}
        <div
          className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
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
                className="shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold border transition"
                style={
                  active
                    ? { backgroundColor: '#DFB645', color: '#1A080E', borderColor: '#F8E39A' }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.07)',
                        color: 'rgba(255,245,224,0.88)',
                        borderColor: 'rgba(230,199,107,0.28)',
                      }
                }
              >
                {item.native}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
