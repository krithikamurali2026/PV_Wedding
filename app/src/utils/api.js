import { ENV } from '../config.js';
import { getDeviceId } from './storage.js';
import { fileToBase64Chunks } from './imageUtils.js';

export const IS_LIVE_BACKEND = Boolean(ENV.appsScriptUrl);

/** Tiny silent-in-production logger */
export const logger = {
  info(...args) {
    if (ENV.isDev) console.info('[wedding]', ...args);
  },
  warn(...args) {
    if (ENV.isDev) console.warn('[wedding]', ...args);
  },
  error(...args) {
    if (ENV.isDev) console.error('[wedding]', ...args);
  },
};

function requireBackend() {
  if (!IS_LIVE_BACKEND) {
    const err = new Error('Gallery is warming up. Please check back shortly.');
    err.code = 'BACKEND_UNCONFIGURED';
    throw err;
  }
}

async function getJson(action, params = {}) {
  requireBackend();
  const url = new URL(ENV.appsScriptUrl);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function postJson(payload, retries = 2) {
  requireBackend();
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(ENV.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          ...payload,
          deviceId: getDeviceId(),
          website: '', // honeypot field
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      logger.warn('postJson retry', attempt, err);
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

/* ---------- RSVP ---------- */
export async function fetchRsvps() {
  if (!IS_LIVE_BACKEND) return [];
  const data = await getJson('listRsvps');
  return data.ok ? data.rsvps : [];
}

export async function submitRsvp(entry) {
  return postJson({ action: 'submitRsvp', ...entry });
}

export async function checkInGuest(rsvpId) {
  return postJson({ action: 'checkIn', rsvpId });
}

/* ---------- PHOTOS & ALBUM ---------- */
export async function fetchPublicPhotos() {
  if (!IS_LIVE_BACKEND) return [];
  const data = await getJson('listPublicPhotos');
  if (!data.ok || !Array.isArray(data.photos)) return [];
  // De-duplicate by id / fileId
  const seen = new Set();
  return data.photos.filter((p) => {
    const key = p.fileId || p.id;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function fetchTopPhotos(limit = 12) {
  if (!IS_LIVE_BACKEND) return [];
  const data = await getJson('getTopPhotos', { limit });
  return data.ok ? data.photos : [];
}

export async function uploadMediaChunked({
  blob,
  fileName,
  mimeType,
  name,
  caption,
  eventTag,
  visibility = 'public',
  target = 'album',
  width = 4,
  height = 3,
  onProgress,
}) {
  requireBackend();
  const chunks = await fileToBase64Chunks(blob);
  const uploadId = `up_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let lastRes = { ok: false };
  for (let i = 0; i < chunks.length; i++) {
    lastRes = await postJson({
      action: 'uploadChunk',
      uploadId,
      chunkIndex: i,
      totalChunks: chunks.length,
      chunkData: chunks[i],
      fileName,
      mimeType,
      totalSize: blob.size,
      name,
      caption,
      eventTag,
      visibility,
      target,
      width,
      height,
    });
    if (!lastRes.ok) throw new Error(lastRes.error || 'Upload failed');
    onProgress?.(Math.round(((i + 1) / chunks.length) * 100));
  }
  return lastRes;
}

export async function heartPhoto(photoId) {
  return postJson({ action: 'heartPhoto', photoId });
}

export async function verifyFamilyPin(pin) {
  return postJson({ action: 'verifyFamilyPin', pin });
}

export async function fetchPhotosBase64(fileIds) {
  if (!IS_LIVE_BACKEND || !fileIds.length) return {};
  const data = await postJson({ action: 'getPhotoBase64', fileIds });
  return data.ok ? data.images || {} : {};
}

/* ---------- WISHES ---------- */
export async function fetchWishes() {
  if (!IS_LIVE_BACKEND) return [];
  const data = await getJson('listWishes');
  return data.ok ? data.wishes : [];
}

export async function submitWish(wish) {
  return postJson({ action: 'submitWish', ...wish });
}

/* ---------- TRIVIA, FEEDBACK, STATS ---------- */
export async function fetchTriviaLeaderboard() {
  if (!IS_LIVE_BACKEND) return [];
  const data = await getJson('listTrivia');
  return data.ok ? data.scores : [];
}

export async function submitTriviaScore(entry) {
  return postJson({ action: 'submitTrivia', ...entry });
}

export async function submitFeedback(entry) {
  return postJson({ action: 'submitFeedback', ...entry });
}

export async function fetchStats() {
  if (!IS_LIVE_BACKEND) return { memories: 0, wishes: 0, cities: 0, guests: 0, checkedIn: 0 };
  const data = await getJson('getStats');
  return data.ok ? data.stats : { memories: 0, wishes: 0, cities: 0, guests: 0, checkedIn: 0 };
}

export async function findGuestByName(name) {
  const q = String(name || '').trim();
  if (!q || !IS_LIVE_BACKEND) return { found: false };
  const data = await getJson('findGuest', { name: q });
  return data.ok ? data : { found: false };
}

/* ---------- CROSS-DEVICE JSON GUEST ACCOUNTS ---------- */
export async function saveGuestAccountRemote(profile) {
  if (!IS_LIVE_BACKEND || !profile?.accountId) return { ok: false, localOnly: true };
  try {
    return await postJson({
      action: 'saveGuestAccount',
      accountId: profile.accountId,
      name: profile.name || '',
      contact: profile.contact || profile.phone || '',
      pin: profile.pin || '',
      team: profile.team || 'bride',
      gender: profile.gender || '',
      themeAccent: profile.themeAccent || 'maroon',
      profile,
    }, 1);
  } catch (err) {
    logger.warn('saveGuestAccountRemote fallback to local JSON', err);
    return { ok: false, localOnly: true };
  }
}

export async function lookupGuestAccountRemote(query, pin = '') {
  const q = String(query || '').trim();
  if (!q || !IS_LIVE_BACKEND) return { ok: false, found: false };
  try {
    return await getJson('findGuestAccount', { query: q, pin });
  } catch (err) {
    logger.warn('lookupGuestAccountRemote error', err);
    return { ok: false, found: false };
  }
}
