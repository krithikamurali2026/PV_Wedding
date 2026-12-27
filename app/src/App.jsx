import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ENV, isThankYouActive } from './config.js';
import { I18nProvider, useI18n } from './i18n/index.jsx';
import { getGuestProfile, saveGuestProfile, getStored, setStored } from './utils/storage.js';
import { sound } from './utils/sound.js';
import { TopBar } from './components/layout/TopBar.jsx';
import { BottomNav } from './components/layout/BottomNav.jsx';
import { LanguagePicker } from './components/layout/LanguagePicker.jsx';
import { ThemeSettingsModal } from './components/ui/ThemeSettingsModal.jsx';
import { VarmalaOpening } from './components/cinematic/VarmalaOpening.jsx';
import { NameEntryModal } from './components/cinematic/NameEntryModal.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { RsvpPage } from './pages/RsvpPage.jsx';
import { AlbumPage } from './pages/AlbumPage.jsx';
import { WishesPage } from './pages/WishesPage.jsx';
import { TakeHomePage } from './pages/TakeHomePage.jsx';
import { ThankYouPage } from './pages/ThankYouPage.jsx';
import { InviteVideoPage } from './pages/InviteVideoPage.jsx';
import { KolamLabPage } from './pages/KolamLabPage.jsx';

function WeddingApp() {
  const { t } = useI18n();
  const thankYouMode = isThankYouActive();
  const isKolamLab = ENV.isDev && typeof window !== 'undefined' && window.location.pathname === '/kolam-lab';
  const debugParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const debugVarmala = debugParams?.get('debug') === 'varmala';
  const debugTime = debugVarmala ? Number(debugParams.get('t') ?? '0') : null;

  const [showOpening, setShowOpening] = useState(() => debugVarmala || !getStored('wedding_opening_seen', false));
  const [showNameModal, setShowNameModal] = useState(false);
  const [guestProfile, setGuestProfile] = useState(() => getGuestProfile());
  const guestName = guestProfile.name || '';
  const [activeTab, setActiveTab] = useState('home');
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [largeText, setLargeText] = useState(() => getStored('wedding_large_text', false));
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  useEffect(() => {
    document.documentElement.classList.toggle('text-lg-mode', Boolean(largeText));
    setStored('wedding_large_text', Boolean(largeText));
  }, [largeText]);

  useEffect(() => {
    document.documentElement.dataset.portalTheme = guestProfile.themeAccent || 'maroon';
  }, [guestProfile.themeAccent]);

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isKolamLab) {
    return <KolamLabPage />;
  }

  const handleOpeningComplete = () => {
    setStored('wedding_opening_seen', true);
    setShowOpening(false);
    if (!guestName) {
      setShowNameModal(true);
    }
  };

  const handleReplayOpening = () => {
    setShowOpening(true);
  };

  const handleSaveName = (name, nextProfile) => {
    setGuestProfile(nextProfile || saveGuestProfile({ name }));
    setShowNameModal(false);
  };

  const handleSignOut = () => {
    setGuestProfile(getGuestProfile());
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
  };

  const renderPage = () => {
    if (activeTab === 'home') {
      return thankYouMode ? (
        <ThankYouPage
          guestName={guestName}
          onNavigate={setActiveTab}
          onReplayOpening={handleReplayOpening}
        />
      ) : (
        <HomePage
          guestName={guestName}
          onNavigate={setActiveTab}
          onReplayOpening={handleReplayOpening}
        />
      );
    }
    if (activeTab === 'rsvp') {
      return <RsvpPage guestName={guestName} onUpdateGuestName={handleSaveName} />;
    }
    if (activeTab === 'album') {
      return <AlbumPage guestName={guestName} />;
    }
    if (activeTab === 'wishes') {
      return <WishesPage guestName={guestName} />;
    }
    if (activeTab === 'takehome') {
      return (
        <TakeHomePage
          guestName={guestName}
          guestGender={guestProfile.gender}
          signedIn={Boolean(guestProfile.signedIn)}
          onRequestSignIn={() => setShowNameModal(true)}
          onChangeGender={(gender) => setGuestProfile(saveGuestProfile({ gender }))}
        />
      );
    }
    if (activeTab === 'video') {
      return <InviteVideoPage />;
    }
    return <HomePage guestName={guestName} onNavigate={setActiveTab} onReplayOpening={handleReplayOpening} />;
  };

  return (
    <div className="min-h-screen bg-transparent silk-bg-pattern text-[#2A1610] overflow-x-hidden">
      <AnimatePresence>
        {showOpening && (
          <VarmalaOpening
            onComplete={handleOpeningComplete}
            thankYouMode={thankYouMode}
            debugTime={debugTime}
          />
        )}
      </AnimatePresence>

      {!showOpening && (
        <>
          <TopBar
            guestName={guestName}
            signedIn={Boolean(guestProfile.signedIn)}
            onEditName={() => setShowNameModal(true)}
            onReplayOpening={handleReplayOpening}
            onOpenSettings={() => setSettingsOpen(true)}
            muted={muted}
            onToggleMute={handleToggleMute}
          />

          {offline && (
            <div className="bg-[#7A1833] text-[#FAF3E3] text-xs text-center py-1.5 px-4">
              {t('common.offlineMsg')}
            </div>
          )}

          <main>{renderPage()}</main>

          <BottomNav active={activeTab} onChange={setActiveTab} showCoach={!showNameModal} />
        </>
      )}

      <AnimatePresence>
        {showNameModal && !showOpening && (
          <NameEntryModal
            initialName={guestName}
            onSave={handleSaveName}
            onSignOut={handleSignOut}
            onSkip={() => setShowNameModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {langModalOpen && <LanguagePicker onClose={() => setLangModalOpen(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {settingsOpen && (
          <ThemeSettingsModal
            currentTheme={guestProfile.themeAccent || 'maroon'}
            onSelectTheme={(themeAccent) => setGuestProfile(saveGuestProfile({ themeAccent }))}
            largeText={largeText}
            onToggleLargeText={() => setLargeText((v) => !v)}
            muted={muted}
            onToggleMute={handleToggleMute}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <WeddingApp />
    </I18nProvider>
  );
}
