import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, History, KeyRound, LogOut, Sparkles, UserCheck, Palette, Clock } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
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

/**
 * Persistent basic Guest Portal Sign-In & Profile History modal.
 * Saves locally (per name/phone/email + optional 4-digit passcode) so guests
 * can sign back in on the wedding date or future events, keep their RSVP/upload
 * history, and customize their theme accent.
 */
export function NameEntryModal({ initialName = '', onSave, onSkip, onSignOut }) {
  const existingProfile = getGuestProfile();
  const isSignedIn = Boolean(existingProfile.signedIn && existingProfile.name);
  const [tab, setTab] = useState(isSignedIn ? 'history' : 'signin');

  const [name, setName] = useState(initialName || existingProfile.name || '');
  const [contact, setContact] = useState(existingProfile.contact || '');
  const [pin, setPin] = useState('');
  const [team, setTeam] = useState(existingProfile.team || 'bride');
  const [themeAccent, setThemeAccent] = useState(existingProfile.themeAccent || 'maroon');
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const savedAccounts = Object.values(getAccounts()).slice(0, 6);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    const res = signInOrRegisterAccount({ name, contact, pin, team, themeAccent });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    haptic(15);
    setStatusMsg(res.isReturning ? 'Welcome back! Your history is restored.' : 'Profile saved for future visits!');
    onSave?.(res.profile.name, res.profile);
  };

  const handleQuickSwitch = (acct) => {
    setName(acct.name || '');
    setContact(acct.contact || '');
    setTeam(acct.team || 'bride');
    setThemeAccent(acct.themeAccent || 'maroon');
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
      setStatusMsg(found.pin ? 'Account found! Enter your 4-digit passcode.' : 'Account found! Tap Continue to sign back in.');
    } else {
      setStatusMsg('No saved profile found yet — continue to create one.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#160A0D]/72 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-portal-heading"
    >
      <motion.div
        initial={{ scale: 0.94, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, y: 10, opacity: 0 }}
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF4E8] border-2 border-[#D4AF37]/70 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 mb-2 rounded-full bg-[#7A1833]/10 flex items-center justify-center border border-[#D4AF37]/45">
            <SikkuKolam seed={name.trim() || 'Vanakkam'} size={34} variant="mini" mode="zari" stroke="#8A1E36" dotColor="#D4AF37" glow={false} />
          </div>
          <h2 id="guest-portal-heading" className="font-serif text-2xl font-bold text-[#3D0D1A]">
            {isSignedIn && tab === 'history' ? `Welcome back, ${existingProfile.name}` : 'Sign in to the Portal'}
          </h2>
          <p className="mt-1 text-xs text-[#6B4A3A] max-w-xs">
            Save your profile on this device so you can log back in across events, view your history, upload photos, and customize your view.
          </p>
        </div>

        {/* Tab switcher when already signed in */}
        {isSignedIn && (
          <div className="mt-4 grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#EDE3CF] border border-[#D4AF37]/30">
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                tab === 'history' ? 'bg-[#7A1833] text-[#FFF8EB]' : 'text-[#5A392C]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              My History
            </button>
            <button
              type="button"
              onClick={() => setTab('signin')}
              className={`py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                tab === 'signin' ? 'bg-[#7A1833] text-[#FFF8EB]' : 'text-[#5A392C]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Account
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

            {/* Theme customization */}
            <div className="rounded-2xl bg-white p-3.5 border border-[#D4AF37]/35">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3D0D1A] mb-2">
                <Palette className="w-3.5 h-3.5 text-[#9E6B13]" />
                Portal accent theme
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

            {/* Activity Timeline */}
            <div className="rounded-2xl bg-white p-3.5 border border-[#D4AF37]/35">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3D0D1A] mb-2">
                <Clock className="w-3.5 h-3.5 text-[#9E6B13]" />
                Recent activity
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {(existingProfile.activity || []).slice().reverse().map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs border-b border-[#EFE4CE] pb-1.5 last:border-0 last:pb-0">
                    <span className="text-[#3D0D1A] font-medium truncate">{item.label}</span>
                    <span className="text-[10px] text-[#7A5B4B] shrink-0 ml-2">{formatWhen(item.at)}</span>
                  </div>
                ))}
                {(!existingProfile.activity || existingProfile.activity.length === 0) && (
                  <p className="text-xs text-[#7A5B4B]">Your RSVPs, uploads, and wishes will appear here automatically.</p>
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
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">Your name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lakshmi"
                required
                className="mt-1 w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#D4AF37]/50 focus:border-[#7A1833] focus:outline-none text-sm text-[#2D1418]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">Phone or Email (to sign back in)</label>
                <button type="button" onClick={handleLookup} className="text-[10px] font-semibold text-[#7A1833] underline">
                  Find saved
                </button>
              </div>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Optional — helps restore your profile"
                className="mt-1 w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#D4AF37]/50 focus:border-[#7A1833] focus:outline-none text-sm text-[#2D1418]"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C] flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-[#9E6B13]" />
                4-digit passcode (optional)
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="mt-1 w-full min-h-[44px] px-4 rounded-xl bg-white border border-[#D4AF37]/50 focus:border-[#7A1833] focus:outline-none text-sm tracking-[0.4em] text-[#2D1418]"
              />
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
                  className={`min-h-[42px] rounded-xl text-xs font-semibold border transition ${
                    team === opt.id
                      ? 'bg-[#7A1833] text-[#FFF8EB] border-[#7A1833]'
                      : 'bg-white text-[#3D0D1A] border-[#D4AF37]/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Theme swatches */}
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setThemeAccent(th.id)}
                  className={`p-1.5 rounded-xl border-2 text-center transition ${
                    themeAccent === th.id ? 'border-[#7A1833] bg-white' : 'border-transparent bg-[#F0E6D2]'
                  }`}
                >
                  <span className={`block h-3 w-full rounded-full bg-gradient-to-r ${th.swatch} mb-1`} />
                  <span className="text-[10px] font-semibold text-[#3D0D1A]">{th.label}</span>
                </button>
              ))}
            </div>

            {errorMsg && <p className="text-xs text-[#A0162D] font-medium text-center">{errorMsg}</p>}
            {statusMsg && <p className="text-xs text-[#15636E] font-medium text-center flex items-center justify-center gap-1"><Sparkles className="w-3.5 h-3.5" />{statusMsg}</p>}

            <button
              type="submit"
              disabled={!name.trim() && !contact.trim()}
              className="w-full min-h-[50px] rounded-full bg-gradient-to-r from-[#7A1833] to-[#982141] text-[#FFF8EB] font-semibold text-sm shadow-lg disabled:opacity-45 flex items-center justify-center gap-2 active:scale-[0.98] transition"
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
                      className="px-3 py-1 rounded-full bg-white border border-[#D4AF37]/45 text-[11px] font-medium text-[#3D0D1A] hover:border-[#7A1833]"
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
