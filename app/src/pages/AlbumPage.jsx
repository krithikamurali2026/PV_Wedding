import React, { useEffect, useMemo, useState } from 'react';
import { UploadCloud, Lock, BookOpen, Images, Play, Sparkles, ExternalLink, AlertTriangle } from 'lucide-react';
import { CONFIG, ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchPublicPhotos, verifyFamilyPin, IS_LIVE_BACKEND } from '../utils/api.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { SaptapadiLoader } from '../components/rituals/RitualVignettes.jsx';
import { AlbumUploadModal } from '../components/album/AlbumUploadModal.jsx';
import { PolaroidChain } from '../components/album/PolaroidChain.jsx';
import { FamilyAlbumBook } from '../components/album/FamilyAlbumBook.jsx';
import { SlideshowModal } from '../components/album/SlideshowModal.jsx';
import { AlbumBuilderModal } from '../components/album/AlbumBuilderModal.jsx';
import { InfoTip } from '../components/ui/InfoTip.jsx';

export function AlbumPage({ guestName = '' }) {
  const { t } = useI18n();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(IS_LIVE_BACKEND);
  const [viewMode, setViewMode] = useState('chain'); // 'chain' | 'book'
  const [activeTag, setActiveTag] = useState('all');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [privatePhotos, setPrivatePhotos] = useState(null);

  const load = async () => {
    if (!IS_LIVE_BACKEND) {
      setLoading(false);
      return;
    }
    try {
      const list = await fetchPublicPhotos();
      setPhotos(Array.isArray(list) ? list : []);
    } catch {
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (!IS_LIVE_BACKEND) return;
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, []);

  const filtered = useMemo(() => {
    if (activeTag === 'all') return photos;
    return photos.filter((p) => p.eventTag === activeTag);
  }, [photos, activeTag]);

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinError('');
    try {
      const res = await verifyFamilyPin(pinInput);
      if (res?.ok) {
        setPrivatePhotos(res.photos || []);
        setPinModalOpen(false);
      } else {
        setPinError(t('album.pinInvalid'));
      }
    } catch {
      setPinError(t('common.warmingUpDesc'));
    }
  };

  return (
    <div className="min-h-screen bg-transparent silk-bg-pattern pb-28">
      {/* UPLOAD-FIRST High-Contrast Royal Burgundy Hero */}
      <MandapamScene variant="album" showMotes={false} className="pt-7 pb-9 px-4 text-center">
        <div className="max-w-xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.26em] font-semibold" style={{ color: '#F6DA84' }}>
            Memories Together
          </p>
          <h1
            className="mt-1 font-serif text-3xl sm:text-4xl font-bold"
            style={{ color: '#FFF9EC', textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
          >
            Share Your Wedding Photos &amp; Videos
          </h1>
          <p
            className="mt-2 text-sm sm:text-base max-w-md mx-auto leading-relaxed"
            style={{ color: '#FCEFC8' }}
          >
            Your candid clicks add to the beautiful memories made during {CONFIG.brideName} &amp; {CONFIG.groomName}&apos;s wedding! Upload any number of photos or videos — inside you can choose whether to share publicly or send privately.
          </p>

          {/* SINGLE Clear Primary Upload Button (Public / Private chosen inside modal!) */}
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="min-h-[56px] px-8 rounded-full font-bold text-base shadow-[0_10px_28px_rgba(0,0,0,0.38)] inline-flex items-center justify-center gap-2.5 border border-[#FFF2BE] transition active:scale-95"
              style={{
                background: 'linear-gradient(90deg, #C89B2B 0%, #F2D273 50%, #C89B2B 100%)',
                color: '#1E080F',
              }}
            >
              <UploadCloud className="w-5 h-5" />
              Upload Photos or Videos
            </button>
          </div>
          <p className="mt-2.5 text-[11px]" style={{ color: 'rgba(255,244,218,0.85)' }}>
            Multiple photos &amp; videos supported · Choose Public or Private inside
          </p>
        </div>
      </MandapamScene>

      {/* Gallery Section BELOW Upload Hero */}
      <div className="max-w-3xl mx-auto px-4 mt-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--theme-border)' }}>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-serif text-2xl font-bold" style={{ color: 'var(--theme-ink)' }}>Shared Wedding Album</h2>
              <InfoTip
                title="Shared Album & Custom Book"
                text="Switch between Polaroids and the Royal Album Book to view photos. Tap Make Album to design & download your own PDF or Flipbook with custom themes and colours!"
              />
            </div>
            <p className="text-xs" style={{ color: 'var(--theme-subink)' }}>Browse memories uploaded by family &amp; friends</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full p-1 border" style={{ backgroundColor: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)' }}>
              <button
                type="button"
                onClick={() => setViewMode('chain')}
                className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition"
                style={
                  viewMode === 'chain'
                    ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB' }
                    : { color: 'var(--theme-ink)' }
                }
              >
                <Images className="w-3.5 h-3.5" /> Polaroids
              </button>
              <button
                type="button"
                onClick={() => setViewMode('book')}
                className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition"
                style={
                  viewMode === 'book'
                    ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB' }
                    : { color: 'var(--theme-ink)' }
                }
              >
                <BookOpen className="w-3.5 h-3.5" /> Album Book
              </button>
            </div>

            <button
              type="button"
              disabled={!photos.length}
              onClick={() => setBuilderOpen(true)}
              className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 disabled:opacity-45 transition shadow-sm"
              style={{ backgroundColor: 'var(--theme-secondary, #15595E)', color: '#FFF8EB' }}
            >
              <Sparkles className="w-3.5 h-3.5" /> Make Album
            </button>
            <button
              type="button"
              disabled={!photos.length}
              onClick={() => setSlideshowOpen(true)}
              className="min-h-[38px] px-3.5 rounded-full border text-xs font-semibold flex items-center gap-1 disabled:opacity-45 transition"
              style={{ borderColor: 'var(--theme-primary)', color: 'var(--theme-ink)', backgroundColor: '#FFFFFF' }}
            >
              <Play className="w-3.5 h-3.5" /> Slideshow
            </button>
          </div>
        </div>

        {!IS_LIVE_BACKEND && ENV.isDev && (
          <div className="rounded-2xl bg-amber-100 border border-amber-400 text-amber-900 p-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>DEV:</strong> VITE_APPS_SCRIPT_URL is empty. Album uploads and gallery polling require the deployed Apps Script URL.</span>
          </div>
        )}

        {/* Category Filter Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CONFIG.eventTags.map((tag) => {
            const active = activeTag === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => setActiveTag(tag.id)}
                className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition"
                style={
                  active
                    ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' }
                    : { backgroundColor: '#FFFFFF', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }
                }
              >
                {tag.label}
              </button>
            );
          })}
        </div>

        {/* Gallery Body */}
        {loading ? (
          <SaptapadiLoader label={t('common.loading')} />
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#D4AF37]/60 p-8 sm:p-10 text-center shadow-sm">
            <UploadCloud className="w-10 h-10 mx-auto text-[#9E6B13] mb-2" />
            <p className="font-serif text-2xl font-bold text-[#3D0D1A]">
              {IS_LIVE_BACKEND ? t('album.emptyState') : t('common.warmingUpTitle')}
            </p>
            <p className="mt-1.5 text-sm text-[#6B4A3A] max-w-sm mx-auto">
              {IS_LIVE_BACKEND ? t('album.emptyDesc') : t('common.warmingUpDesc')}
            </p>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="mt-5 min-h-[48px] px-7 rounded-full font-semibold text-sm shadow"
              style={{ backgroundColor: '#7A1833', color: '#FFF8EB' }}
            >
              Upload First Memory
            </button>
          </div>
        ) : viewMode === 'chain' ? (
          <PolaroidChain photos={filtered} />
        ) : (
          <FamilyAlbumBook photos={filtered} />
        )}

        {/* Private Family Access & Drive Folder Link */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
          {ENV.publicAlbumFolderUrl && (
            <a href={ENV.publicAlbumFolderUrl} target="_blank" rel="noreferrer" className="text-[#7A1833] font-semibold underline underline-offset-4 inline-flex items-center gap-1">
              {t('album.downloadAll')} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <button type="button" onClick={() => setPinModalOpen(true)} className="text-[#5A392C] font-semibold underline underline-offset-4 inline-flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> {t('album.familyAccess')}
          </button>
        </div>

        {privatePhotos && (
          <div className="rounded-3xl bg-[#2A1018] text-[#FAF3E3] p-5 border border-[#E6C76B]/45">
            <h3 className="font-serif text-xl font-bold text-[#FBE9B2] mb-3">Private Family Folder ({privatePhotos.length})</h3>
            {privatePhotos.length === 0 ? (
              <p className="text-xs text-[#FAF3E3]/75">No private photos yet.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {privatePhotos.map((p, i) => (
                  <img key={p.id || i} src={p.thumbUrl || p.url} alt="" className="aspect-square rounded-lg object-cover" />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {uploadOpen && (
        <AlbumUploadModal
          guestName={guestName}
          defaultPrivate={false}
          onClose={() => setUploadOpen(false)}
          onUploaded={load}
        />
      )}
      {slideshowOpen && <SlideshowModal photos={filtered} onClose={() => setSlideshowOpen(false)} />}
      {builderOpen && <AlbumBuilderModal photos={photos} guestName={guestName} onClose={() => setBuilderOpen(false)} />}

      {pinModalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(18, 6, 10, 0.72)' }}
          onClick={() => setPinModalOpen(false)}
        >
          <form onSubmit={handlePinSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-xs rounded-3xl bg-[#FAF4E8] p-6 border-2 border-[#D4AF37]/60 text-center">
            <h3 className="font-serif text-xl font-bold text-[#3D0D1A]">{t('album.familyAccess')}</h3>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={t('album.enterPin')}
              className="mt-4 w-full min-h-[48px] px-4 rounded-xl bg-white border border-[#D4AF37]/50 text-center text-lg tracking-[0.35em] text-[#2D1418]"
            />
            {pinError && <p className="mt-2 text-xs text-[#A0162D]">{pinError}</p>}
            <button type="submit" className="mt-4 w-full min-h-[48px] rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold">
              {t('album.unlock')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
