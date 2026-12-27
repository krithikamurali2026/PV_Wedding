import React from 'react';
import { motion } from 'framer-motion';
import { X, Check, Palette, Type, Volume2, VolumeX } from 'lucide-react';
import { haptic } from '../../utils/haptics.js';

export const PORTAL_THEMES = [
  {
    id: 'maroon',
    name: 'Kanjeevaram Maroon',
    subtitle: 'Kumkum silk & antique gold',
    header: 'linear-gradient(135deg, #560C21 0%, #8B1433 100%)',
    bg: 'linear-gradient(135deg, #FFF9EE 0%, #F6E4C1 100%)',
    swatch: ['#8B1433', '#E6C76B', '#FFF9EE'],
  },
  {
    id: 'emerald',
    name: 'Peacock Emerald',
    subtitle: 'Temple teal & burnished zari',
    header: 'linear-gradient(135deg, #09393E 0%, #136B74 100%)',
    bg: 'linear-gradient(135deg, #F1FAF8 0%, #CFE8E3 100%)',
    swatch: ['#0F6169', '#DFB645', '#F1FAF8'],
  },
  {
    id: 'gold',
    name: 'Mysore Sandal Gold',
    subtitle: 'Warm sandalwood & pure brass',
    header: 'linear-gradient(135deg, #5E3F0A 0%, #9E6B13 100%)',
    bg: 'linear-gradient(135deg, #FCF7E8 0%, #EBD7AB 100%)',
    swatch: ['#9E6B13', '#F5DA82', '#FCF7E8'],
  },
  {
    id: 'rose',
    name: 'Madurai Rose Silk',
    subtitle: 'Lotus rosewood & rose gold',
    header: 'linear-gradient(135deg, #5E1D39 0%, #9E3B63 100%)',
    bg: 'linear-gradient(135deg, #FFF6F8 0%, #F2D6E0 100%)',
    swatch: ['#9E3B63', '#EBC1A8', '#FFF6F8'],
  },
  {
    id: 'indigo',
    name: 'Srirangam Twilight',
    subtitle: 'Royal temple blue & bright zari',
    header: 'linear-gradient(135deg, #13224A 0%, #24407E 100%)',
    bg: 'linear-gradient(135deg, #F4F6FC 0%, #D9E1F5 100%)',
    swatch: ['#24407E', '#F0CA5E', '#F4F6FC'],
  },
];

export function ThemeSettingsModal({
  currentTheme = 'maroon',
  onSelectTheme,
  largeText = false,
  onToggleLargeText,
  muted = false,
  onToggleMute,
  onClose,
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#FFFBF2] border-2 border-[#E6C76B]/75 overflow-hidden shadow-2xl"
      >
        <div
          className="px-5 py-4 text-[#FFF8EB] flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, var(--theme-header-start, #560C21) 0%, var(--theme-header-mid, #76132E) 100%)' }}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-white/15 border border-[#F4D473]/60 flex items-center justify-center">
              <Palette className="w-4 h-4 text-[#FFE596]" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold leading-tight">Portal Theme &amp; Settings</h2>
              <p className="text-[11px] text-[#FCEBB9]/90">Personalize your wedding colour palette</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="space-y-2.5">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#7A5B4B] px-1">
              Choose Colour Theme
            </p>
            <div className="space-y-2">
              {PORTAL_THEMES.map((theme) => {
                const active = currentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      haptic(10);
                      onSelectTheme?.(theme.id);
                    }}
                    className={`w-full rounded-2xl p-2.5 border-2 flex items-center gap-3 text-left transition active:scale-[0.98] ${
                      active ? 'bg-white shadow-md' : 'bg-white/65 hover:bg-white'
                    }`}
                    style={{ borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)' }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl overflow-hidden border border-[#D4AF37]/50 shrink-0 shadow-sm relative"
                      style={{ background: theme.header }}
                    >
                      <div className="absolute inset-x-0 bottom-0 h-4" style={{ background: theme.bg }} />
                      <div className="flex items-center justify-center h-8 gap-0.5">
                        {theme.swatch.map((c, idx) => (
                          <span key={idx} className="w-2.5 h-2.5 rounded-full border border-white/60" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-[16px] font-bold text-[#2A1610] leading-tight">
                        {theme.name}
                      </div>
                      <div className="text-[11px] text-[#6B4A3A]">{theme.subtitle}</div>
                    </div>
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition"
                      style={
                        active
                          ? { backgroundColor: 'var(--theme-primary)', color: '#FFFFFF' }
                          : { border: '1px solid var(--theme-border)', color: 'transparent' }
                      }
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading & Sound quick toggles */}
          <div className="pt-2 border-t border-[#D4AF37]/30 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => { haptic(8); onToggleLargeText?.(); }}
              className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                largeText ? 'bg-[#2A1610] text-[#FFE596] border-[#C9921D]' : 'bg-white text-[#3D2620] border-[#D4AF37]/40'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              {largeText ? 'Large Text: On' : 'Large Text: Off'}
            </button>
            <button
              type="button"
              onClick={() => { haptic(8); onToggleMute?.(); }}
              className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                !muted ? 'bg-[#2A1610] text-[#FFE596] border-[#C9921D]' : 'bg-white text-[#3D2620] border-[#D4AF37]/40'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              {muted ? 'Sound: Off' : 'Sound: On'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
