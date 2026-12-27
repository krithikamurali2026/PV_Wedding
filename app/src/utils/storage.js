const memFallback = new Map();

export function getStored(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return memFallback.has(key) ? memFallback.get(key) : fallback;
  }
}

export function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    memFallback.set(key, value);
  }
}

export function getDeviceId() {
  let id = getStored('wedding_device_id', null);
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    setStored('wedding_device_id', id);
  }
  return id;
}

const DEFAULT_PROFILE = {
  accountId: '',
  name: '',
  contact: '', // phone or email used to sign back in across events
  phone: '',
  pin: '', // optional 4-digit passcode for returning guests
  team: 'bride',
  gender: '', // 'girl' | 'boy' | ''
  themeAccent: 'maroon', // 'maroon' | 'emerald' | 'gold'
  signedIn: false,
  guests: 1,
  dates: [],
  note: '',
  rsvpId: '',
  rsvpStatus: '',
  checkedIn: false,
  avatar: null,
  selfieData: '',
  createdAt: '',
  lastLoginAt: '',
  loginHistory: [], // ISO timestamps
  activity: [], // [{ type, label, at }]
};

function makeAccountKey(name = '', contact = '') {
  const c = String(contact || '').trim().toLowerCase().replace(/\s+/g, '');
  if (c) return `acct_${c}`;
  const n = String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
  return n ? `acct_name_${n}` : '';
}

export function getAccounts() {
  return getStored('wedding_accounts', {});
}

function persistAccount(profile) {
  if (!profile?.accountId) return;
  const all = getAccounts();
  all[profile.accountId] = profile;
  setStored('wedding_accounts', all);
}

export function getGuestProfile() {
  const saved = getStored('wedding_guest_profile', null);
  return { ...DEFAULT_PROFILE, ...(saved || {}) };
}

export function saveGuestProfile(patch) {
  const prev = getGuestProfile();
  const next = { ...prev, ...patch };
  if (!next.accountId && (next.contact || next.name)) {
    next.accountId = makeAccountKey(next.name, next.contact || next.phone);
  }
  setStored('wedding_guest_profile', next);
  persistAccount(next);
  return next;
}

/**
 * Lightweight persistent sign-in / registration across visits and future events.
 * Works offline/locally in localStorage so returning guests keep their history,
 * RSVPs, uploaded photos, wishes, and custom theme even before Sheets is connected.
 */
export function signInOrRegisterAccount({ name, contact = '', pin = '', team = 'bride', gender = '', themeAccent = 'maroon' }) {
  const cleanedName = String(name || '').trim();
  const cleanedContact = String(contact || '').trim();
  const cleanedPin = String(pin || '').replace(/\D/g, '').slice(0, 4);
  if (!cleanedName && !cleanedContact) {
    return { ok: false, error: 'Please enter your name or phone/email.' };
  }

  const all = getAccounts();
  const key = makeAccountKey(cleanedName, cleanedContact);
  const existing = all[key];
  const now = new Date().toISOString();

  if (existing && existing.pin && existing.pin !== cleanedPin) {
    return {
      ok: false,
      error: cleanedPin
        ? 'Incorrect 4-digit passcode for this profile.'
        : 'This profile is protected — please enter your 4-digit PIN.',
    };
  }

  const history = Array.isArray(existing?.loginHistory) ? existing.loginHistory.slice(-14) : [];
  history.push(now);

  const activity = Array.isArray(existing?.activity) ? existing.activity.slice(-29) : [];
  activity.push({
    type: existing ? 'login' : 'signup',
    label: existing ? 'Signed back in' : 'Created guest portal profile',
    at: now,
  });

  const next = {
    ...DEFAULT_PROFILE,
    ...(existing || {}),
    accountId: key,
    name: cleanedName || existing?.name || 'Guest',
    contact: cleanedContact || existing?.contact || '',
    phone: cleanedContact || existing?.phone || '',
    pin: cleanedPin || existing?.pin || '',
    team: team || existing?.team || 'bride',
    gender: gender || existing?.gender || '',
    themeAccent: themeAccent || existing?.themeAccent || 'maroon',
    signedIn: true,
    createdAt: existing?.createdAt || now,
    lastLoginAt: now,
    loginHistory: history,
    activity,
  };

  setStored('wedding_guest_profile', next);
  persistAccount(next);
  return { ok: true, profile: next, isReturning: Boolean(existing) };
}

export function findSavedAccount(query = '') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;
  const all = getAccounts();
  const direct = all[makeAccountKey(q, q)];
  if (direct) return direct;
  return (
    Object.values(all).find(
      (a) =>
        (a.contact || '').toLowerCase() === q ||
        (a.name || '').toLowerCase() === q
    ) || null
  );
}

export function recordActivity(type, label) {
  const prev = getGuestProfile();
  if (!prev.signedIn && !prev.name) return prev;
  const activity = Array.isArray(prev.activity) ? prev.activity.slice(-29) : [];
  activity.push({ type, label, at: new Date().toISOString() });
  return saveGuestProfile({ activity });
}

export function getSavedLocalRsvps() {
  return getStored('wedding_local_rsvps', []);
}

export function upsertLocalRsvp(entry) {
  const list = getSavedLocalRsvps();
  const idx = list.findIndex((x) => x.rsvpId === entry.rsvpId || (entry.accountId && x.accountId === entry.accountId));
  const next = [...list];
  if (idx >= 0) next[idx] = { ...next[idx], ...entry };
  else next.unshift(entry);
  setStored('wedding_local_rsvps', next.slice(0, 200));
  return next;
}

export function signOutGuest() {
  setStored('wedding_guest_profile', { ...DEFAULT_PROFILE });
}

/** Merge a remote JSON account profile into local storage cleanly */
export function mergeRemoteAccountProfile(remoteProfile) {
  if (!remoteProfile?.accountId && !remoteProfile?.name) return null;
  const key = remoteProfile.accountId || makeAccountKey(remoteProfile.name, remoteProfile.contact || remoteProfile.phone);
  const now = new Date().toISOString();
  const prev = getAccounts()[key] || {};
  const merged = {
    ...DEFAULT_PROFILE,
    ...prev,
    ...remoteProfile,
    accountId: key,
    signedIn: true,
    lastLoginAt: now,
  };
  setStored('wedding_guest_profile', merged);
  persistAccount(merged);
  return merged;
}

/** Export current guest login profile as formatted JSON string */
export function exportGuestProfileJson() {
  const profile = getGuestProfile();
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      account: {
        ...profile,
        // Keep JSON clean and portable
      },
    },
    null,
    2
  );
}
