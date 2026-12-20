import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Lock, BookOpen, Images, Play, Sparkles, ExternalLink, AlertTriangle } from 'lucide-react';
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

export function AlbumPage({ guestName = '' }) {
  const { t } = useI18n();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(IS_LIVE_BACKEND);
  const [viewMode, setViewMode] = useState('chain'); // 'chain' | 'book'
  const [activeTag, setActiveTag] = useState('all');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadPrivate, setUploadPrivate] = useState(false);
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
    <div className="min-h-screen bg-[#FAF4E8] pb-28">
      <MandapamScene variant="album" showMotes={false} className="pt-6 pb-8 px-4 text-center text-[#FAF3E3]">
        <div className="max-w-lg mx-auto">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF9EC]">{t('album.title')}</h1>
          <p className="mt-1 text-sm text-[#FBE9B2]">{t('album.subtitle')}</p>

          <div className="mt-5 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => { setUploadPrivate(false); setUploadOpen(true); }}
              className="min-h-[54px] px-7 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-bold text-base shadow-lg flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {t('album.addPhotos')}
            </button>
            <button
              type="button"
              onClick={() => { setUploadPrivate(true); setUploadOpen(true); }}
              className="min-h-[50px] px-5 rounded-full bg-black/35 border border-[#E6C76B]/55 text-[#FAF3E3] text-sm font-medium flex items-center justify-center gap-1.5 backdrop-blur-sm"
            >
              <Lock className="w-4 h-4 text-[#E6C76B]" />
              {t('album.sendPrivately')}
            </button>
          </div>
        </div>
      </MandapamScene>

      <div className="max-w-3xl mx-auto px-4 mt-4 space-y-5">
        {!IS_LIVE_BACKEND && ENV.isDev && (
          <div className="rounded-2xl bg-amber-100 border border-amber-400 text-amber-900 p-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>DEV:</strong> VITE_APPS_SCRIPT_URL is empty. Album uploads and gallery polling require the deployed Apps Script URL.</span>
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-[#EFE5D2] p-1 border border-[#D4AF37]/30">
            <button
              type="button"
              onClick={() => setViewMode('chain')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === 'chain' ? 'bg-[#7A1833] text-white' : 'text-[#5A392C]'
              }`}
            >
              <Images className="w-3.5 h-3.5" /> {t('album.styleGarland')}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('book')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === 'book' ? 'bg-[#7A1833] text-white' : 'text-[#5A392C]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> {t('album.styleBook')}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!photos.length}
              onClick={() => setBuilderOpen(true)}
              className="min-h-[42px] px-4 rounded-full bg-[#15636E] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
            >
              <Sparkles className="w-3.5 h-3.5" /> {t('album.makeAlbum')}
            </button>
            <button
              type="button"
              disabled={!photos.length}
              onClick={() => setSlideshowOpen(true)}
              className="min-h-[42px] px-3.5 rounded-full border border-[#D4AF37]/50 text-[#3D0D1A] text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5" /> {t('album.slideshow')}
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CONFIG.eventTags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => setActiveTag(tag.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                activeTag === tag.id
                  ? 'bg-[#7A1833] text-white border-[#7A1833]'
                  : 'bg-white text-[#3D0D1A] border-[#D4AF37]/35'
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>

        {/* Gallery Body */}
        {loading ? (
          <SaptapadiLoader label={t('common.loading')} />
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border-2 border-dashed border-[#D4AF37]/50 p-10 text-center">
            <p className="font-serif text-2xl font-bold text-[#3D0D1A]">
              {IS_LIVE_BACKEND ? t('album.emptyState') : t('common.warmingUpTitle')}
            </p>
            <p className="mt-1.5 text-sm text-[#6B4A3A]">
              {IS_LIVE_BACKEND ? t('album.emptyDesc') : t('common.warmingUpDesc')}
            </p>
            <button
              type="button"
              onClick={() => { setUploadPrivate(false); setUploadOpen(true); }}
              className="mt-5 min-h-[48px] px-6 rounded-full bg-[#7A1833] text-white text-sm font-semibold"
            >
              {t('album.addPhotos')}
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
          <button type="button" onClick={() => setPinModalOpen(true)} className="text-[#6B4A3A] underline underline-offset-4 inline-flex items-center gap-1">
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
          defaultPrivate={uploadPrivate}
          onClose={() => setUploadOpen(false)}
          onUploaded={load}
        />
      )}
      {slideshowOpen && <SlideshowModal photos={filtered} onClose={() => setSlideshowOpen(false)} />}
      {builderOpen && <AlbumBuilderModal photos={photos} guestName={guestName} onClose={() => setBuilderOpen(false)} />}

      {pinModalOpen && (
        <div className="fixed inset-0 z-[90] bg-black/65 flex items-center justify-center p-4" onClick={() => setPinModalOpen(false)}>
          <form onSubmit={handlePinSubmit} onClick={(e) => e.stopPropagation()} className="w-full max-w-xs rounded-3xl bg-[#FAF4E8] p-6 border-2 border-[#D4AF37]/60 text-center">
            <h3 className="font-serif text-xl font-bold text-[#3D0D1A]">{t('album.familyAccess')}</h3>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={t('album.enterPin')}
              className="mt-4 w-full min-h-[48px] px-4 rounded-xl border border-[#D4AF37]/50 text-center text-lg tracking-[0.35em]"
            />
            {pinError && <p className="mt-2 text-xs text-[#A0162D]">{pinError}</p>}
            <button type="submit" className="mt-4 w-full min-h-[48px] rounded-full bg-[#7A1833] text-white font-semibold">
              {t('album.unlock')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
