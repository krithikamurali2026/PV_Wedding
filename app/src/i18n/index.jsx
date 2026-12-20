import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import en from './en.json';
import ta from './ta.json';
import kn from './kn.json';
import te from './te.json';
import hi from './hi.json';
import ml from './ml.json';
import { CONFIG, formatWeddingDate } from '../config.js';
import { getStored, setStored } from '../utils/storage.js';

const ALL_LANGUAGES = [
  { code: 'ta', native: 'தமிழ்', label: 'Tamil', font: 'Noto Serif Tamil' },
  { code: 'en', native: 'English', label: 'English', font: 'Cormorant Garamond' },
  { code: 'kn', native: 'ಕನ್ನಡ', label: 'Kannada', font: 'Noto Serif Kannada' },
  { code: 'te', native: 'తెలుగు', label: 'Telugu', font: 'Noto Serif Telugu' },
  { code: 'hi', native: 'हिन्दी', label: 'Hindi', font: 'Noto Serif Devanagari' },
  { code: 'ml', native: 'മലയാളം', label: 'Malayalam', font: 'Noto Serif Malayalam' },
];

export const LANGUAGES = CONFIG.languageOrder
  .map((code) => ALL_LANGUAGES.find((l) => l.code === code))
  .filter(Boolean);

const DICTS = { en, ta, kn, te, hi, ml };

function getByPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function interpolate(str, vars = {}, langCode = 'en') {
  if (typeof str !== 'string') return str;
  const merged = {
    bride: CONFIG.brideName,
    groom: CONFIG.groomName,
    city: CONFIG.city,
    date: formatWeddingDate(langCode),
    builder: CONFIG.builderName,
    ...vars,
  };
  return str.replace(/\{\{(\w+)\}\}/g, (_, k) => (merged[k] !== undefined ? String(merged[k]) : `{{${k}}}`));
}

export async function ensureLanguageFontLoaded(langCode) {
  const entry = ALL_LANGUAGES.find((l) => l.code === langCode) || ALL_LANGUAGES[1];
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load(`600 32px "${entry.font}"`),
        document.fonts.load('600 36px "Cormorant Garamond"'),
        document.fonts.load('600 28px "Noto Serif Tamil"'),
        document.fonts.load('500 28px "Caveat"'),
      ]);
      await document.fonts.ready;
    }
  } catch {
    // Graceful fallback to system font
  }
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const stored = getStored('wedding_lang', null);
  // Default to English after the first screen unless guest explicitly picks another language
  const [lang, setLangState] = useState(stored && DICTS[stored] ? stored : 'en');
  const [hasChosenLang, setHasChosenLang] = useState(Boolean(stored && DICTS[stored]));

  useEffect(() => {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.lang = lang;
    ensureLanguageFontLoaded(lang);
  }, [lang]);

  const setLanguage = useCallback((code) => {
    if (!DICTS[code]) return;
    setLangState(code);
    setStored('wedding_lang', code);
    setHasChosenLang(true);
  }, []);

  const t = useCallback(
    (key, vars) => {
      const val = getByPath(DICTS[lang], key) ?? getByPath(DICTS.en, key) ?? key;
      if (Array.isArray(val)) return val.map((item) => interpolate(item, vars, lang));
      return interpolate(val, vars, lang);
    },
    [lang]
  );

  const fontForCanvas = useCallback(
    (langCode = lang) => {
      const map = {
        en: '"Cormorant Garamond", Georgia, serif',
        ta: '"Noto Serif Tamil", "Mukta Malar", sans-serif',
        kn: '"Noto Serif Kannada", sans-serif',
        te: '"Noto Serif Telugu", sans-serif',
        hi: '"Noto Serif Devanagari", sans-serif',
        ml: '"Noto Serif Malayalam", sans-serif',
      };
      return map[langCode] || map.en;
    },
    [lang]
  );

  const formattedDate = useMemo(() => formatWeddingDate(lang), [lang]);

  return (
    <I18nContext.Provider
      value={{
        lang,
        setLanguage,
        hasChosenLang,
        setHasChosenLang,
        t,
        fontForCanvas,
        languages: LANGUAGES,
        formattedDate,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
