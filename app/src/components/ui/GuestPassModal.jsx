import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, X, LogOut } from 'lucide-react';
import { getGuestProfile, saveGuestProfile, signOutGuest } from '../../utils/storage.js';
import { SikkuKolam } from '../art/SikkuKolam.jsx';
import { haptic } from '../../utils/haptics.js';
import { sound } from '../../utils/sound.js';

/**
 * Simple, Consistent Guest Sign-In (NO passwords!)
 * Remembers the guest's Name + optional Phone across ALL dates, album uploads,
 * wishes, and Thamboolam gifts — and syncs cleanly with their RSVP record!
 */
export function GuestPassModal({ open, onClose, onChange }) {
  const saved = getGuestProfile();
  const [name, setName] = useState(saved.name || '');
  const [phone, setPhone] = useState(saved.phone || '');
  const [gender, setGender] = useState(saved.gender || 'girl');

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const next = saveGuestProfile({
      name: name.trim(),
      phone: phone.trim(),
      gender,
      signedIn: true,
    });
    haptic(12);
    sound.playChime(1.1);
    onChange?.(next);
    onClose?.();
  };

  const handleSignOut = () => {
    signOutGuest();
    setName('');
    setPhone('');
    onChange?.(getGuestProfile());
    onClose?.();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[145] bg-sandal/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.form
            onSubmit={handleSave}
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm card-royal rounded-3xl p-6 border-2 border-gold-antique/60 space-y-4 text-center relative overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 w-9 h-9 rounded-full hover:bg-kumkum/10 flex items-center justify-center text-sandal"
            >
              <X className="w-5 h-5" />
            </button>

            <SikkuKolam seed={name || 'GuestPass'} size={74} variant="mini" stroke="#C89828" dotColor="#841B38" className="mx-auto" />
            <div>
              <h2 className="font-display text-2xl font-bold text-kumkum">Guest Sign-In</h2>
              <p className="text-xs text-sandal-soft mt-1">
                One simple name keeps your RSVPs, photos, wishes &amp; Thamboolam synced across all days.
              </p>
            </div>

            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-2xl bg-ivory border border-gold-antique/50 px-4 py-3 text-sm text-sandal outline-none focus:border-kumkum"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile number (optional — keeps your pass unique)"
              className="w-full rounded-2xl bg-ivory border border-gold-antique/50 px-4 py-3 text-sm text-sandal outline-none focus:border-kumkum"
            />

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'girl', label: 'Girl', sub: 'Bangles & Mallipoo' },
                { id: 'boy', label: 'Boy', sub: 'Velli Kasu & Silk' },
              ].map((opt) => {
                const active = gender === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setGender(opt.id);
                      haptic(8);
                    }}
                    className="py-2 px-3 rounded-2xl border-2 text-center transition"
                    style={
                      active
                        ? {
                            backgroundColor: opt.id === 'boy' ? '#15595E' : '#7A1833',
                            borderColor: '#E6C76B',
                            color: '#FFF8EB',
                          }
                        : {
                            backgroundColor: '#FAF4E8',
                            borderColor: 'rgba(212,175,55,0.45)',
                            color: '#3D0D1A',
                          }
                    }
                  >
                    <span className="block text-xs font-bold">{opt.label}</span>
                    <span className="block text-[9.5px] opacity-85">{opt.sub}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="w-full tap-target btn-royal py-3 rounded-full card-kumkum font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4 text-gold-bright" />
              <span>Save My Guest Pass</span>
            </button>

            {saved.signedIn && (
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs text-sandal-muted underline inline-flex items-center gap-1 hover:text-kumkum"
              >
                <LogOut className="w-3 h-3" />
                <span>Switch guest / sign out</span>
              </button>
            )}
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
