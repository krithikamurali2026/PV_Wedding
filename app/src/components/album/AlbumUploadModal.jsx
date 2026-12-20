import React, { useState } from 'react';
import { X, Upload, Lock, Globe, Check } from 'lucide-react';
import { CONFIG } from '../../config.js';
import { useI18n } from '../../i18n/index.jsx';
import { compressImageFile } from '../../utils/imageUtils.js';
import { uploadMediaChunked } from '../../utils/api.js';
import { haptic } from '../../utils/haptics.js';

export function AlbumUploadModal({ guestName = '', defaultPrivate = false, onClose, onUploaded }) {
  const { t } = useI18n();
  const [files, setFiles] = useState([]);
  const [name, setName] = useState(guestName);
  const [caption, setCaption] = useState('');
  const [eventTag, setEventTag] = useState(CONFIG.eventTags.find((x) => x.id !== 'all')?.id || 'candids');
  const [isPrivate, setIsPrivate] = useState(defaultPrivate);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    const valid = picked.filter((f) => {
      if (f.type.startsWith('video/') && f.size > 100 * 1024 * 1024) {
        setError(t('album.videoCap'));
        return false;
      }
      return true;
    });
    setFiles(valid);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    setUploading(true);
    setError('');
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        let blob = file;
        let mime = file.type || 'image/jpeg';
        let w = 4;
        let h = 3;
        if (mime.startsWith('image/')) {
          const compressed = await compressImageFile(file, 2000, 0.82);
          blob = compressed.blob;
          mime = 'image/jpeg';
          w = compressed.width || 4;
          h = compressed.height || 3;
        }
        await uploadMediaChunked({
          blob,
          fileName: file.name,
          mimeType: mime,
          name: name.trim() || 'Guest',
          caption: caption.trim(),
          eventTag,
          visibility: isPrivate ? 'private' : 'public',
          target: 'album',
          width: w,
          height: h,
          onProgress: (p) => setProgress(Math.round(((i + p / 100) / files.length) * 100)),
        });
      }
      setDone(true);
      haptic(20);
      onUploaded?.();
    } catch (err) {
      setError(err?.code === 'BACKEND_UNCONFIGURED' ? t('common.warmingUpDesc') : err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF4E8] border-t-2 sm:border-2 border-[#D4AF37]/60 p-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">{t('album.uploadTitle')}</h2>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {done ? (
          <div className="py-8 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#15636E]/15 text-[#15636E] flex items-center justify-center mb-3">
              <Check className="w-8 h-8" />
            </div>
            <p className="font-serif text-xl font-bold text-[#3D0D1A]">{t('album.uploadDone')}</p>
            <button type="button" onClick={onClose} className="mt-5 min-h-[48px] px-7 rounded-full bg-[#7A1833] text-white font-semibold">
              {t('common.close')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <label className="block rounded-2xl border-2 border-dashed border-[#D4AF37] bg-white p-5 text-center cursor-pointer">
              <Upload className="w-7 h-7 mx-auto text-[#7A1833]" />
              <span className="mt-2 block text-sm font-semibold text-[#3D0D1A]">
                {files.length ? `${files.length} file(s) selected` : t('album.addPhotos')}
              </span>
              <span className="text-[11px] text-[#7A5B4B] block mt-0.5">{t('album.videoCap')}</span>
              <input type="file" multiple accept="image/*,video/*" onChange={handleFiles} className="hidden" />
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('album.yourName')}
              className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#D4AF37]/45 text-sm"
            />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={t('album.caption')}
              className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#D4AF37]/45 text-sm"
            />

            <div className="flex flex-wrap gap-1.5">
              {CONFIG.eventTags.filter((x) => x.id !== 'all').map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setEventTag(tag.id)}
                  className={`px-3 py-1.5 rounded-full text-xs border ${
                    eventTag === tag.id ? 'bg-[#7A1833] text-white border-[#7A1833]' : 'bg-white text-[#3D0D1A] border-[#D4AF37]/40'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`p-3 rounded-2xl border text-left transition ${!isPrivate ? 'bg-[#15636E]/10 border-[#15636E]' : 'bg-white border-[#D4AF37]/30'}`}
              >
                <Globe className="w-4 h-4 text-[#15636E]" />
                <div className="mt-1 text-xs font-bold text-[#2D1418]">{t('album.destPublic')}</div>
                <div className="text-[10px] text-[#6B4A3A] leading-tight mt-0.5">{t('album.destPublicDesc')}</div>
              </button>
              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`p-3 rounded-2xl border text-left transition ${isPrivate ? 'bg-[#7A1833]/10 border-[#7A1833]' : 'bg-white border-[#D4AF37]/30'}`}
              >
                <Lock className="w-4 h-4 text-[#7A1833]" />
                <div className="mt-1 text-xs font-bold text-[#2D1418]">{t('album.destPrivate')}</div>
                <div className="text-[10px] text-[#6B4A3A] leading-tight mt-0.5">{t('album.destPrivateDesc')}</div>
              </button>
            </div>

            {error && <p className="text-xs text-[#A0162D] font-medium">{error}</p>}

            {uploading && (
              <div className="w-full h-2.5 rounded-full bg-[#D4AF37]/20 overflow-hidden">
                <div className="h-full bg-[#7A1833] transition-all" style={{ width: `${progress}%` }} />
              </div>
            )}

            <button
              type="submit"
              disabled={!files.length || uploading}
              className="w-full min-h-[52px] rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold disabled:opacity-45"
            >
              {uploading ? `${t('album.uploading')} ${progress}%` : t('common.save')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
