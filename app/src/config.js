import wedding from '../wedding.json';

/**
 * Single source of truth derived strictly from committed `app/wedding.json`.
 * Zero overrides, zero fallback placeholder names.
 * Empty optional values (like muhurthamTime or venue.name) hide their UI cleanly.
 */

export const WEDDING = wedding;

export const CONFIG = {
  brideName: wedding.bride.name,
  groomName: wedding.groom.name,
  coupleMonogram: wedding.monogram,
  coupleAlbumTitle: `${wedding.bride.name} & ${wedding.groom.name} Wedding Album`,
  couplePdfPrefix: `${wedding.bride.name}${wedding.groom.name}-Wedding-Album`,
  builderName: wedding.builderName,

  weddingDate: wedding.weddingDate, // '2027-01-20'
  timezone: wedding.timezone || 'Asia/Kolkata',
  muhurthamTime: (wedding.muhurthamTime || '').trim(), // '' if unset
  hasMuhurthamTime: Boolean((wedding.muhurthamTime || '').trim()),

  city: wedding.city || '',
  state: wedding.state || '',
  familiesOrigin: wedding.familiesOrigin || [],

  venueName: (wedding.venue?.name || '').trim(),
  venueAddress: (wedding.venue?.address || '').trim(),
  venueMapsUrl: (wedding.venue?.mapsUrl || '').trim(),
  venueCoords: wedding.venue?.coords || [10.8624, 78.6897],

  originName: (wedding.origin?.name || '').trim(),
  originCoords: wedding.origin?.coords || [12.9716, 77.5946],

  // IST target timestamp for countdown
  countdownTargetISO: wedding.muhurthamTime
    ? `${wedding.weddingDate}T${wedding.muhurthamTime}:00+05:30`
    : `${wedding.weddingDate}T00:00:00+05:30`,

  thankYouAfterISO: `${wedding.weddingDate}T23:59:59+05:30`,

  coupleAssets: wedding.coupleAssets || {},
  audioUrl: wedding.audio?.nadaswaram || '/audio/nadaswaram.mp3',

  teams: {
    bride: { id: 'bride', label: wedding.bride.teamLabel, color: '#7A1833', ring: '#A12649' },
    groom: { id: 'groom', label: wedding.groom.teamLabel, color: '#15636E', ring: '#2B8392' },
  },

  cities: wedding.cities || [],
  eventTags: wedding.eventTags || [],
  blessings: wedding.blessings || [],
  fortunes: wedding.fortunes || [],
  trivia: wedding.trivia || [],
  bingo: wedding.bingo || [],
  thankYouNote: wedding.thankYouNote || '',
  languageOrder: wedding.languageOrder || ['ta', 'en', 'kn', 'te', 'hi', 'ml'],
};

export const ENV = {
  appsScriptUrl: (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim(),
  inviteVideoDriveId: (import.meta.env.VITE_INVITE_VIDEO_DRIVE_ID || '').trim(),
  publicAlbumFolderUrl: (import.meta.env.VITE_PUBLIC_ALBUM_FOLDER_URL || '').trim(),
  thankYouVideoDriveId: (import.meta.env.VITE_THANKYOU_VIDEO_DRIVE_ID || '').trim(),
  forceThankYouMode: String(import.meta.env.VITE_THANK_YOU_MODE || '').toLowerCase() === 'true',
  isDev: Boolean(import.meta.env.DEV),
};

export function formatWeddingDate(langCode = 'en') {
  const localeMap = {
    en: 'en-IN',
    ta: 'ta-IN',
    kn: 'kn-IN',
    te: 'te-IN',
    hi: 'hi-IN',
    ml: 'ml-IN',
  };
  try {
    const dt = new Date(`${CONFIG.weddingDate}T12:00:00+05:30`);
    return new Intl.DateTimeFormat(localeMap[langCode] || 'en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: CONFIG.timezone,
    }).format(dt);
  } catch {
    return 'Wednesday, 20 January 2027';
  }
}

export function getIstDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  return parts; // YYYY-MM-DD
}

export function isWeddingDayActive() {
  return getIstDateParts() === CONFIG.weddingDate;
}

export function isThankYouActive() {
  if (ENV.forceThankYouMode) return true;
  return getIstDateParts() > CONFIG.weddingDate;
}
