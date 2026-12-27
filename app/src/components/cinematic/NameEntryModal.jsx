import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, History, KeyRound, LogOut, Sparkles, UserCheck, Palette, Clock, Camera } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { compressImageFile } from '../../utils/imageUtils.js';
import {
  getGuestProfile,
  saveGuestProfile,
  signInOrRegisterAccount,
  findSavedAccount,
  mergeRemoteAccountProfile,
  signOutGuest,
  getAccounts,
} from '../../utils/storage.js';
import {
  saveGuestAccountRemote,
  lookupGuestAccountRemote,
  IS_LIVE_BACKEND,
} from '../../utils/api.js';
import { haptic } from '../../utils/haptics.js';

const THEMES = [
  { id: 'maroon', label: 'Kanjeevaram', swatch: 'from-[#7A1833] to-[#460B1B]' },
  { id: 'emerald', label: 'Peacock', swatch: 'from-[#15636E] to-[#0D3C43]' },
  { id: 'gold', label: 'Dawn Gold', swatch: 'from-[#B8841B] to-[#7A530B]' },
];

/** Curated Realistic Traditional South Indian Portrait Avatars (ZERO age labels!) */
const AVATAR_PRESETS = [
  { id: 'emerald_saree', label: 'Silk', url: '/avatars/avatar-1.webp' },
  { id: 'ivory_veshti', label: 'Ivory', url: '/avatars/avatar-2.webp' },
  { id: 'gold_saree', label: 'Gold', url: '/avatars/avatar-3.webp' },
  { id: 'cream_kurta', label: 'Kurta', url: '/avatars/avatar-4.webp' },
  { id: 'teal_pavadai', label: 'Teal', url: '/avatars/avatar-5.webp' },
  { id: 'maroon_kurta', label: 'Ruby', url: '/avatars/avatar-6.webp' },
];

function formatWhen(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function NameEntryModal({ initialName = '', onSave, onSkip, onSignOut }) {
  const existingProfile = getGuestProfile();
  const isSignedIn = Boolean(existingProfile.signedIn && existingProfile.name);
  const [tab, setTab] = useState(isSignedIn ? 'history' : 'signin');

  const [name, setName] = useState(initialName || existingProfile.name || '');
  const [contact, setContact] = useState(existingProfile.contact || '');
  const [pin, setPin] = useState('');
  const [team, setTeam] = useState(existingProfile.team || 'bride');
  const [gender, setGender] = useState(existingProfile.gender || '');
  const [themeAccent, setThemeAccent] = useState(existingProfile.themeAccent || 'maroon');
  const [selfieData, setSelfieData] = useState(existingProfile.selfieData || '');
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(existingProfile.avatarUrl || AVATAR_PRESETS[0].url);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const savedAccounts = Object.values(getAccounts()).slice(0, 6);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file, 420, 0.82);
      setSelfieData(dataUrl);
      haptic(10);
    } catch {
      setErrorMsg('Please choose a valid image file.');
    }
  };

  const handleSelectGender = (nextGender) => {
    setGender(nextGender);
    if (!selfieData) {
      const girlUrls = ['/avatars/avatar-1.webp', '/avatars/avatar-3.webp', '/avatars/avatar-5.webp'];
      const boyUrls = ['/avatars/avatar-2.webp', '/avatars/avatar-4.webp', '/avatars/avatar-6.webp'];
      if (nextGender === 'girl' && !girlUrls.includes(selectedAvatarUrl)) {
        setSelectedAvatarUrl(girlUrls[0]);
      } else if (nextGender === 'boy' && !boyUrls.includes(selectedAvatarUrl)) {
        setSelectedAvatarUrl(boyUrls[0]);
      }
    }
    haptic(8);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    const resolvedGender = gender || 'girl';
    const localExisting = findSavedAccount(contact || name);
    // If not yet stored locally and backend is live, check cloud JSON account store first
    if (!localExisting && IS_LIVE_BACKEND && (contact.trim() || name.trim())) {
      const remote = await lookupGuestAccountRemote(contact.trim() || name.trim(), pin);
      if (remote?.found) {
        if (remote.requiresPin) {
          setErrorMsg(
            remote.pinInvalid
              ? 'Incorrect 4-digit PIN for your saved profile.'
              : 'Welcome back! Enter your 4-digit PIN to sign in.'
          );
          return;
        }
        if (remote.profile) {
          const restored = mergeRemoteAccountProfile({
            ...remote.profile,
            gender: gender || remote.profile.gender || resolvedGender,
            selfieData: selfieData || remote.profile.selfieData || '',
            avatarUrl: selfieData ? '' : remote.profile.avatarUrl || selectedAvatarUrl,
          });
          haptic(15);
          setStatusMsg('Welcome back! Your profile was restored.');
          onSave?.(restored.name, restored);
          return;
        }
      }
    }

    const res = signInOrRegisterAccount({ name, contact, pin, team, gender: resolvedGender, themeAccent });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    const updated = saveGuestProfile({
      gender: resolvedGender,
      selfieData: selfieData || '',
      avatarUrl: selfieData ? '' : selectedAvatarUrl,
    });
    // Non-blocking sync to Google Sheets `Guests` JSON store when live
    saveGuestAccountRemote(updated).catch(() => {});
    haptic(15);
    setStatusMsg(res.isReturning ? 'Welcome back! Your history is restored.' : 'Profile saved for future visits!');
    onSave?.(updated.name, updated);
  };

  const handleQuickSwitch = (acct) => {
    setName(acct.name || '');
    setContact(acct.contact || '');
    setTeam(acct.team || 'bride');
    setGender(acct.gender || '');
    setThemeAccent(acct.themeAccent || 'maroon');
    setSelfieData(acct.selfieData || '');
    setPin('');
    setErrorMsg('');
    setTab('signin');
    if (!acct.pin) {
      const res = signInOrRegisterAccount({
        name: acct.name,
        contact: acct.contact,
        team: acct.team,
        gender: acct.gender,
        themeAccent: acct.themeAccent,
      });
      if (res.ok) onSave?.(res.profile.name, res.profile);
    }
  };

  const handleThemeChange = (nextTheme) => {
    setThemeAccent(nextTheme);
    if (isSignedIn) {
      const updated = saveGuestProfile({ themeAccent: nextTheme });
      onSave?.(updated.name, updated);
    }
  };

  const handleLookup = async () => {
    const query = (contact || name).trim();
    if (!query) return;
    setErrorMsg('');
    const found = findSavedAccount(query);
    if (found) {
      setName(found.name || name);
      setContact(found.contact || contact);
      setTeam(found.team || team);
      setGender(found.gender || gender);
      setThemeAccent(found.themeAccent || themeAccent);
      setStatusMsg(found.pin ? 'Account found! Enter your 4-digit PIN.' : 'Account found! Tap Save & Continue.');
      return;
    }
    if (IS_LIVE_BACKEND) {
      const remote = await lookupGuestAccountRemote(query, pin);
      if (remote?.found) {
        if (remote.requiresPin) {
          setName(remote.name || name);
          setTeam(remote.team || team);
          setStatusMsg('Profile found online! Enter your 4-digit PIN.');
        } else if (remote.profile) {
          setName(remote.profile.name || name);
          setContact(remote.profile.contact || contact);
          setTeam(remote.profile.team || team);
          setGender(remote.profile.gender || gender);
          setThemeAccent(remote.profile.themeAccent || themeAccent);
          setStatusMsg('Profile found online! Tap Save & Continue.');
        }
        return;
      }
    }
    setStatusMsg('No saved profile found yet — continue to create one.');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(22, 10, 13, 0.78)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-portal-heading"
    >
      <motion.div
        initial={{ scale: 0.94, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, y: 10, opacity: 0 }}
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37]/75 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 mb-2 rounded-full overflow-hidden bg-[#FAF4E8] border-2 border-[#D4AF37] shadow-lg flex items-center justify-center">
            <img
              src={selfieData || selectedAvatarUrl}
              alt="Your selected portrait"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <h2 id="guest-portal-heading" className="font-serif text-2xl font-bold text-[#3D0D1A]">
            {isSignedIn && tab === 'history' ? `Welcome back, ${existingProfile.name}` : 'Sign in to the Portal'}
          </h2>
          <p className="mt-1 text-xs text-[#6B4A3A] max-w-xs">
            Upload your photo or choose a traditional avatar to personalize your portal across visits.
          </p>
        </div>

        {isSignedIn && (
          <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#EDE3CF] border border-[#D4AF37]/30">
            <button
              type="button"
              onClick={() => setTab('history')}
              className="py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              style={tab === 'history' ? { backgroundColor: '#7A1833', color: '#FFF8EB' } : { color: '#5A392C' }}
            >
              <History className="w-3.5 h-3.5" /> My History
            </button>
            <button
              type="button"
              onClick={() => setTab('signin')}
              className="py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              style={tab === 'signin' ? { backgroundColor: '#7A1833', color: '#FFF8EB' } : { color: '#5A392C' }}
            >
              <UserCheck className="w-3.5 h-3.5" /> Profile
            </button>
          </div>
        )}

        {tab === 'history' && isSignedIn ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white p-3 border border-[#D4AF37]/35">
                <div className="text-[10px] uppercase tracking-wider text-[#9E6B13] font-semibold">Visits saved</div>
                <div className="mt-0.5 font-serif text-2xl font-bold text-[#3D0D1A]">
                  {existingProfile.loginHistory?.length || 1}
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3 border border-[#D4AF37]/35">
                <div className="text-[10px] uppercase tracking-wider text-[#9E6B13] font-semibold">Side</div>
                <div className="mt-0.5 font-serif text-lg font-bold text-[#3D0D1A]">
                  {existingProfile.team === 'groom' ? `Team ${CONFIG.groomName}` : `Team ${CONFIG.brideName}`}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-[#D4AF37]/35">
              <div className="text-[10px] uppercase tracking-wider text-[#9E6B13] font-semibold mb-2">
                My Preference
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'girl', label: 'Girl' },
                  { id: 'boy', label: 'Boy' },
                ].map((opt) => {
                  const active = (gender || existingProfile.gender || 'girl') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setGender(opt.id);
                        const updated = saveGuestProfile({ gender: opt.id });
                        onSave?.(updated.name, updated);
                        haptic(8);
                      }}
                      className="min-h-[38px] px-2 rounded-xl text-[11px] font-semibold border transition"
                      style={
                        active
                          ? { backgroundColor: opt.id === 'boy' ? '#15595E' : '#7A1833', color: '#FFF8EB', borderColor: 'transparent' }
                          : { backgroundColor: '#FAF4E8', color: '#3D0D1A', borderColor: 'rgba(212,175,55,0.4)' }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-[#D4AF37]/35">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3D0D1A] mb-2">
                <Palette className="w-3.5 h-3.5 text-[#9E6B13]" /> Portal accent theme
              </div>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => handleThemeChange(th.id)}
                    className={`p-2 rounded-xl border-2 text-center transition ${
                      themeAccent === th.id ? 'border-[#7A1833] bg-[#FAF4E8]' : 'border-transparent bg-[#F6EFE2]'
                    }`}
                  >
                    <span className={`block h-4 w-full rounded-full bg-gradient-to-r ${th.swatch} mb-1`} />
                    <span className="text-[10px] font-semibold text-[#3D0D1A]">{th.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-[#D4AF37]/35">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3D0D1A] mb-2">
                <Clock className="w-3.5 h-3.5 text-[#9E6B13]" /> Recent activity
              </div>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {(existingProfile.activity || []).slice().reverse().map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs border-b border-[#EFE4CE] pb-1.5 last:border-0 last:pb-0">
                    <span className="text-[#3D0D1A] font-medium truncate">{item.label}</span>
                    <span className="text-[10px] text-[#7A5B4B] shrink-0 ml-2">{formatWhen(item.at)}</span>
                  </div>
                ))}
                {(!existingProfile.activity || existingProfile.activity.length === 0) && (
                  <p className="text-xs text-[#7A5B4B]">Your attendance, uploads, and wishes will appear here automatically.</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="flex-1 min-h-[46px] rounded-full bg-[#7A1833] text-[#FFF8EB] text-sm font-semibold"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  signOutGuest();
                  onSignOut?.();
                  setTab('signin');
                }}
                className="px-4 min-h-[46px] rounded-full border border-[#7A1833]/35 text-[#7A1833] text-xs font-semibold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {/* Girl / Boy selection — neutral copy so the gift stays a surprise inside */}
            <div className="rounded-2xl bg-white p-3 border border-[#D4AF37]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">
                  I am a
                </span>
                <span className="text-[10px] font-medium text-[#9E6B13]">
                  Personalizes your avatar &amp; surprise
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'girl', label: 'Girl', hint: 'Female guest' },
                  { id: 'boy', label: 'Boy', hint: 'Male guest' },
                ].map((opt) => {
                  const active = gender === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectGender(opt.id)}
                      className="min-h-[50px] px-3 py-2 rounded-xl border-2 text-center transition active:scale-[0.98]"
                      style={
                        active
                          ? {
                              backgroundColor: opt.id === 'boy' ? '#15595E' : '#7A1833',
                              borderColor: '#E6C76B',
                              color: '#FFF8EB',
                            }
                          : {
                              backgroundColor: '#FAF4E8',
                              borderColor: 'rgba(212,175,55,0.38)',
                              color: '#3D0D1A',
                            }
                      }
                    >
                      <span className="block text-sm font-bold leading-tight">{opt.label}</span>
                      <span
                        className="block text-[10px] mt-0.5 leading-tight"
                        style={{ color: active ? '#FCEBB9' : '#6B4A3A' }}
                      >
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Photo Upload OR Traditional South Indian Avatar Selector */}
            <div className="rounded-2xl bg-white p-3 border border-[#D4AF37]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">
                  Your Portrait
                </span>
                <label className="text-[11px] font-semibold text-[#7A1833] inline-flex items-center gap-1 cursor-pointer underline">
                  <Camera className="w-3.5 h-3.5" />
                  {selfieData ? 'Change photo' : 'Upload photo'}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {AVATAR_PRESETS.map((preset) => {
                  const active = !selfieData && selectedAvatarUrl === preset.url;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelfieData('');
                        setSelectedAvatarUrl(preset.url);
                        haptic(8);
                      }}
                      title={preset.label}
                      className="flex flex-col items-center p-1 rounded-xl border-2 transition"
                      style={{
                        borderColor: active ? '#7A1833' : 'transparent',
                        backgroundColor: active ? '#FAF0E2' : '#FAF4E8',
                      }}
                    >
                      <span className="w-10 h-10 rounded-full overflow-hidden border border-[#D4AF37]/50 block bg-[#FAF4E8]">
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover object-top"
                        />
                      </span>
                      <span className="text-[9px] font-semibold text-[#3D0D1A] leading-tight mt-1 text-center w-full truncate">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">Your name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lakshmi"
                required
                className="mt-1 w-full min-h-[44px] px-4 rounded-xl bg-white border border-[#D4AF37]/50 focus:border-[#7A1833] focus:outline-none text-sm text-[#2D1418]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#5A392C]">Phone / Email</label>
                  <button type="button" onClick={handleLookup} className="text-[9.5px] font-semibold text-[#7A1833] underline">
                    Find
                  </button>
                </div>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#D4AF37]/50 text-xs text-[#2D1418]"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#5A392C] flex items-center gap-1">
                  <KeyRound className="w-3 h-3 text-[#9E6B13]" /> 4-digit PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Optional"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#D4AF37]/50 text-xs tracking-[0.25em] text-[#2D1418]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'bride', label: `Team ${CONFIG.brideName}` },
                { id: 'groom', label: `Team ${CONFIG.groomName}` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTeam(opt.id)}
                  className="min-h-[40px] rounded-xl text-xs font-semibold border transition"
                  style={
                    team === opt.id
                      ? { backgroundColor: '#7A1833', color: '#FFF8EB', borderColor: '#7A1833' }
                      : { backgroundColor: '#FFFFFF', color: '#3D0D1A', borderColor: 'rgba(212,175,55,0.4)' }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {errorMsg && <p className="text-xs text-[#A0162D] font-medium text-center">{errorMsg}</p>}
            {statusMsg && <p className="text-xs text-[#15636E] font-medium text-center flex items-center justify-center gap-1"><Sparkles className="w-3.5 h-3.5" />{statusMsg}</p>}

            <button
              type="submit"
              disabled={!name.trim() && !contact.trim()}
              className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#7A1833] to-[#982141] text-[#FFF8EB] font-semibold text-sm shadow-lg disabled:opacity-45 flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <span>Save &amp; Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {savedAccounts.length > 0 && (
              <div className="pt-2 border-t border-[#E6DAC2]">
                <p className="text-[10px] uppercase tracking-wider text-[#7A5B4B] font-semibold mb-1.5 text-center">
                  Saved on this device
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {savedAccounts.map((a) => (
                    <button
                      key={a.accountId}
                      type="button"
                      onClick={() => handleQuickSwitch(a)}
                      className="px-3 py-1 rounded-full bg-white border border-[#D4AF37]/45 text-[11px] font-medium text-[#3D0D1A]"
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="w-full text-xs font-medium text-[#7A5B4B] underline underline-offset-4 py-1"
              >
                Continue without signing in
              </button>
            )}
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
