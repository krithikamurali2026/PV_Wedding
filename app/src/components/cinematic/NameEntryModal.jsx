import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, History, KeyRound, LogOut, Sparkles, UserCheck, Palette, Clock, Camera } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { AvatarRenderer } from '../art/AvatarRenderer.jsx';
import { compressImageFile } from '../../utils/imageUtils.js';
import {
  getGuestProfile,
  saveGuestProfile,
  signInOrRegisterAccount,
  findSavedAccount,
  signOutGuest,
  getAccounts,
} from '../../utils/storage.js';
import { haptic } from '../../utils/haptics.js';

const THEMES = [
  { id: 'maroon', label: 'Kanjeevaram', swatch: 'from-[#7A1833] to-[#460B1B]' },
  { id: 'emerald', label: 'Peacock', swatch: 'from-[#15636E] to-[#0D3C43]' },
  { id: 'gold', label: 'Dawn Gold', swatch: 'from-[#B8841B] to-[#7A530B]' },
];

/** Curated Traditional South Indian Avatar Presets (Women, Men, Elders, Kids) */
const AVATAR_PRESETS = [
  { id: 'woman_silk', label: 'Woman', cfg: { skin: '#C68A63', hair: 'bun', outfit: 'saree', outfitColor: '#8B1E3F', accentColor: '#D4AF37', jasmine: true, mark: 'bindi' } },
  { id: 'man_veshti', label: 'Man', cfg: { skin: '#C68A63', hair: 'short', outfit: 'veshti', outfitColor: '#D4AF37', accentColor: '#8B1E3F', jasmine: false, jewellery: 'none', mark: 'tilak' } },
  { id: 'aunty_gold', label: 'Elder (F)', cfg: { skin: '#A86D48', hair: 'bun', hairColor: '#3B2820', outfit: 'saree', outfitColor: '#1D6B80', accentColor: '#D4AF37', jasmine: true, glasses: 'round', mark: 'bindi' } },
  { id: 'uncle_kurta', label: 'Elder (M)', cfg: { skin: '#A86D48', hair: 'short', hairColor: '#7E7E7E', outfit: 'kurta', outfitColor: '#FBF8F3', accentColor: '#D4AF37', jasmine: false, jewellery: 'none', glasses: 'round', mark: 'vibhuti' } },
  { id: 'girl_pavadai', label: 'Girl', cfg: { skin: '#D49E76', hair: 'long', outfit: 'lehenga', outfitColor: '#C25B28', accentColor: '#D4AF37', jasmine: true, mark: 'bindi' } },
  { id: 'boy_kurta', label: 'Boy', cfg: { skin: '#D49E76', hair: 'curly', outfit: 'kurta', outfitColor: '#112A22', accentColor: '#D4AF37', jasmine: false, jewellery: 'none', mark: 'none' } },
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
  const [themeAccent, setThemeAccent] = useState(existingProfile.themeAccent || 'maroon');
  const [selfieData, setSelfieData] = useState(existingProfile.selfieData || '');
  const [selectedAvatar, setSelectedAvatar] = useState(existingProfile.avatar || AVATAR_PRESETS[0].cfg);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    const res = signInOrRegisterAccount({ name, contact, pin, team, themeAccent });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    const updated = saveGuestProfile({
      selfieData: selfieData || '',
      avatar: selectedAvatar,
    });
    haptic(15);
    setStatusMsg(res.isReturning ? 'Welcome back! Your history is restored.' : 'Profile saved for future visits!');
    onSave?.(updated.name, updated);
  };

  const handleQuickSwitch = (acct) => {
    setName(acct.name || '');
    setContact(acct.contact || '');
    setTeam(acct.team || 'bride');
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

  const handleLookup = () => {
    const found = findSavedAccount(contact || name);
    if (found) {
      setName(found.name || name);
      setContact(found.contact || contact);
      setTeam(found.team || team);
      setThemeAccent(found.themeAccent || themeAccent);
      setStatusMsg(found.pin ? 'Account found! Enter your 4-digit passcode.' : 'Account found! Tap Save & Continue.');
    } else {
      setStatusMsg('No saved profile found yet — continue to create one.');
    }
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
          <div className="w-16 h-16 mb-2 rounded-full overflow-hidden bg-white border-2 border-[#D4AF37] shadow-md flex items-center justify-center">
            {selfieData ? (
              <img src={selfieData} alt="Your portrait" className="w-full h-full object-cover" />
            ) : (
              <AvatarRenderer config={selectedAvatar} size={58} />
            )}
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
                  const active = !selfieData && selectedAvatar?.outfit === preset.cfg.outfit && selectedAvatar?.hair === preset.cfg.hair && selectedAvatar?.outfitColor === preset.cfg.outfitColor;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelfieData('');
                        setSelectedAvatar(preset.cfg);
                        haptic(8);
                      }}
                      title={preset.label}
                      className="flex flex-col items-center p-1 rounded-xl border-2 transition"
                      style={{
                        borderColor: active ? '#7A1833' : 'transparent',
                        backgroundColor: active ? '#FAF0E2' : '#FAF4E8',
                      }}
                    >
                      <AvatarRenderer config={preset.cfg} size={36} />
                      <span className="text-[8.5px] font-semibold text-[#3D0D1A] leading-none mt-0.5 truncate w-full text-center">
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
