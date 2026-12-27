import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  X,
  MessageSquareHeart,
  Check,
  AlertTriangle,
  Sparkles,
  Mic,
  Video,
  FileText,
  Square,
  Upload,
  RotateCcw,
  ExternalLink,
  Volume2,
} from 'lucide-react';
import { ENV, CONFIG } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { fetchWishes, submitWish, uploadMediaChunked, IS_LIVE_BACKEND } from '../utils/api.js';
import { MandapamScene } from '../components/mandapam/MandapamScene.jsx';
import { LampLightVignette, SaptapadiLoader } from '../components/rituals/RitualVignettes.jsx';
import { InfoTip } from '../components/ui/InfoTip.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

const NOTE_COLORS = [
  { id: 'turmeric', label: 'Turmeric Gold', bg: '#FFF7D6', top: '#D4A82B', border: '#E4C665', accent: '#7A5406' },
  { id: 'jasmine', label: 'Ivory Silk', bg: '#FFFDF8', top: '#B89862', border: '#D7C4A2', accent: '#5A4128' },
  { id: 'kumkum', label: 'Rose Kumkum', bg: '#FDECEF', top: '#B83A5C', border: '#DC9BAE', accent: '#7A1833' },
  { id: 'mint', label: 'Peacock Mint', bg: '#E7F5F2', top: '#1E767C', border: '#8EC4BE', accent: '#15595E' },
];

const SEALS = ['✨', '🪔', '🪷', '💛', '🌿'];
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_AUDIO_SEC = 45;
const MAX_VIDEO_SEC = 60;

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function formatWishDate(raw) {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function getPreviewUrl(wish) {
  if (wish.mediaPreviewUrl) return wish.mediaPreviewUrl;
  if (wish.mediaFileId) return `https://drive.google.com/file/d/${wish.mediaFileId}/preview`;
  return '';
}

function getOpenUrl(wish) {
  if (wish.mediaDownloadUrl) return wish.mediaDownloadUrl;
  if (wish.mediaFileId) return `https://drive.google.com/file/d/${wish.mediaFileId}/view`;
  return '';
}

export function WishesPage({ guestName = '' }) {
  const { t } = useI18n();
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(IS_LIVE_BACKEND);
  const [filter, setFilter] = useState('all'); // 'all' | 'text' | 'audio' | 'video'
  const [composerOpen, setComposerOpen] = useState(false);
  const [lampLit, setLampLit] = useState(false);

  // Composer state
  const [mode, setMode] = useState('text'); // 'text' | 'audio' | 'video'
  const [name, setName] = useState(guestName);
  const [note, setNote] = useState('');
  const [color, setColor] = useState('turmeric');
  const [sticker, setSticker] = useState('🪔');
  const [sending, setSending] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [error, setError] = useState('');
  const [sentDone, setSentDone] = useState(false);

  // Media recording / upload state
  const [mediaBlob, setMediaBlob] = useState(null);
  const [mediaMime, setMediaMime] = useState('');
  const [mediaFileName, setMediaFileName] = useState('');
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const liveVideoRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const load = async () => {
    if (!IS_LIVE_BACKEND) {
      setLoading(false);
      return;
    }
    try {
      const list = await fetchWishes();
      setWishes(Array.isArray(list) ? list : []);
    } catch {
      setWishes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    return () => stopMediaStream();
  }, []);

  useEffect(() => {
    if (!guestName) return;
    setName((prev) => prev || guestName);
  }, [guestName]);

  const stopMediaStream = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
    setRecording(false);
  };

  const resetMediaDraft = () => {
    stopMediaStream();
    if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl);
    setMediaBlob(null);
    setMediaMime('');
    setMediaFileName('');
    setMediaPreviewUrl('');
    setRecordSec(0);
    setUploadPct(0);
    setError('');
  };

  const closeComposer = () => {
    stopMediaStream();
    setComposerOpen(false);
  };

  const openComposer = (initialMode = 'text') => {
    resetMediaDraft();
    setMode(initialMode);
    setSentDone(false);
    setError('');
    setComposerOpen(true);
  };

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    resetMediaDraft();
    setMode(nextMode);
  };

  const pickMimeType = (kind) => {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates =
      kind === 'video'
        ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
        : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    return candidates.find((c) => MediaRecorder.isTypeSupported?.(c)) || '';
  };

  const startRecording = async (kind) => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(`Live ${kind} recording is not supported on this browser. Please use the upload button below.`);
      return;
    }
    resetMediaDraft();
    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        kind === 'video'
          ? { video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: true }
          : { audio: true }
      );
      streamRef.current = stream;
      if (kind === 'video' && liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
        liveVideoRef.current.play?.().catch(() => {});
      }

      const preferredMime = pickMimeType(kind);
      const mr = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const mime = mr.mimeType || preferredMime || (kind === 'video' ? 'video/webm' : 'audio/webm');
        const ext = mime.includes('mp4') ? 'mp4' : mime.includes('ogg') ? 'ogg' : 'webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        const url = URL.createObjectURL(blob);
        setMediaBlob(blob);
        setMediaMime(mime);
        setMediaFileName(`wish-${kind}-${Date.now()}.${ext}`);
        setMediaPreviewUrl(url);
        stopMediaStream();
      };
      recorderRef.current = mr;
      mr.start(250);
      setRecording(true);
      setRecordSec(0);
      const limit = kind === 'video' ? MAX_VIDEO_SEC : MAX_AUDIO_SEC;
      timerRef.current = setInterval(() => {
        setRecordSec((prev) => {
          const next = prev + 1;
          if (next >= limit && recorderRef.current?.state === 'recording') {
            recorderRef.current.stop();
          }
          return next;
        });
      }, 1000);
    } catch {
      setError(
        kind === 'video'
          ? 'Camera or microphone permission was denied. You can also upload a video file.'
          : 'Microphone permission was denied. You can also upload an audio file.'
      );
      stopMediaStream();
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    } else {
      stopMediaStream();
    }
  };

  const handleFilePick = (e, kind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (file.size > MAX_VIDEO_BYTES) {
      setError('File is larger than 100 MB. Please choose a shorter clip.');
      return;
    }
    if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl);
    setMediaBlob(file);
    setMediaMime(file.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg'));
    setMediaFileName(file.name || `wish-${kind}-${Date.now()}`);
    setMediaPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'text' && !note.trim()) return;
    if ((mode === 'audio' || mode === 'video') && !mediaBlob) {
      setError(`Please record or upload a ${mode} wish first.`);
      return;
    }

    setSending(true);
    setError('');
    setUploadPct(0);
    try {
      let mediaFileId = '';
      let mimeType = '';
      const author = name.trim() || guestName || 'Guest';

      if (mode === 'audio' || mode === 'video') {
        const up = await uploadMediaChunked({
          blob: mediaBlob,
          fileName: mediaFileName || `wish-${mode}-${Date.now()}`,
          mimeType: mediaMime || (mode === 'video' ? 'video/webm' : 'audio/webm'),
          name: author,
          caption: note.trim(),
          eventTag: 'wish',
          visibility: 'public',
          target: 'wishes',
          onProgress: (p) => setUploadPct(p),
        });
        mediaFileId = up.fileId || '';
        mimeType = mediaMime || '';
      }

      const bodyText = note.trim();
      await submitWish({
        name: author,
        type: mode,
        text: bodyText,
        message: bodyText,
        color,
        sticker,
        mediaFileId,
        mimeType,
      });

      setLampLit(true);
      sound.playThunk?.();
      sound.playBell?.();
      haptic(20);
      setSentDone(true);
      setNote('');
      resetMediaDraft();
      load();
    } catch (err) {
      setError(
        err?.code === 'BACKEND_UNCONFIGURED'
          ? t('common.warmingUpDesc')
          : err.message || 'Could not post wish. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  const counts = wishes.reduce(
    (acc, w) => {
      const tp = w.type === 'video' ? 'video' : w.type === 'audio' ? 'audio' : 'text';
      acc[tp] += 1;
      acc.all += 1;
      return acc;
    },
    { all: 0, text: 0, audio: 0, video: 0 }
  );

  const visibleWishes = wishes.filter((w) => {
    if (filter === 'all') return true;
    const tp = w.type === 'video' ? 'video' : w.type === 'audio' ? 'audio' : 'text';
    return tp === filter;
  });

  const canSubmit =
    !sending &&
    !recording &&
    (mode === 'text' ? Boolean(note.trim()) : Boolean(mediaBlob));

  return (
    <div className="min-h-screen bg-transparent silk-bg-pattern pb-28">
      {/* Rich Royal Burgundy / Bronze Wishes Header */}
      <MandapamScene variant="wishes" showMotes={false} className="pt-6 pb-8 px-4 text-center">
        <div className="max-w-xl mx-auto">
          <div className="flex justify-center mb-1.5">
            <LampLightVignette size={48} active={lampLit || wishes.length > 0} />
          </div>
          <h1
            className="font-serif text-3xl sm:text-4xl font-bold"
            style={{ color: '#FFF9EC', textShadow: '0 2px 12px rgba(0,0,0,0.65)' }}
          >
            Wishes &amp; Blessings Board
          </h1>
          <p className="mt-1.5 text-sm sm:text-base max-w-md mx-auto" style={{ color: '#FCEFC8' }}>
            Send a heartfelt <strong>text note</strong>, <strong>voice blessing</strong>, or <strong>video wish</strong> for {CONFIG.brideName} &amp; {CONFIG.groomName}.
          </p>

          {/* Direct 3-mode quick action buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => openComposer('text')}
              className="min-h-[46px] px-5 rounded-full font-bold text-sm shadow-lg inline-flex items-center gap-1.5 border border-[#FFF2BE] active:scale-95 transition"
              style={{
                background: 'linear-gradient(90deg, #C89B2B 0%, #F2D273 50%, #C89B2B 100%)',
                color: '#1E080F',
              }}
            >
              <FileText className="w-4 h-4" /> Write Note
            </button>
            <button
              type="button"
              onClick={() => openComposer('audio')}
              className="min-h-[46px] px-4 rounded-full font-semibold text-sm shadow-lg inline-flex items-center gap-1.5 border border-[#F2D273]/70 active:scale-95 transition"
              style={{ backgroundColor: 'rgba(21, 89, 94, 0.94)', color: '#FFF8EB' }}
            >
              <Mic className="w-4 h-4 text-[#FCE29B]" /> Voice Wish
            </button>
            <button
              type="button"
              onClick={() => openComposer('video')}
              className="min-h-[46px] px-4 rounded-full font-semibold text-sm shadow-lg inline-flex items-center gap-1.5 border border-[#F2D273]/70 active:scale-95 transition"
              style={{ backgroundColor: 'var(--theme-primary)', color: '#FFF8EB' }}
            >
              <Video className="w-4 h-4 text-[#FCE29B]" /> Video Wish
            </button>
          </div>
        </div>
      </MandapamScene>

      {/* Redesigned Luxury Wish Board */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        {!IS_LIVE_BACKEND && ENV.isDev && (
          <div className="mb-4 rounded-2xl bg-amber-100 border border-amber-400 text-amber-900 p-3 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span><strong>DEV:</strong> VITE_APPS_SCRIPT_URL is empty. Live wishes sync &amp; media uploads require the deployed Apps Script URL.</span>
          </div>
        )}

        <div
          className="rounded-[2rem] p-4 sm:p-6 md:p-7 border-2 shadow-[0_16px_44px_var(--theme-shadow)] relative overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, var(--theme-surface) 0%, var(--theme-surface-strong) 100%)',
            borderColor: 'var(--theme-border)',
          }}
        >
          {/* Subtle woven kolam watermark in background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 opacity-[0.07]"
            style={{
              backgroundImage: "url('/opening/parts/kolam-round-gold.webp')",
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b" style={{ borderColor: 'var(--theme-border)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full text-[#FCE69E] flex items-center justify-center shadow" style={{ backgroundColor: 'var(--theme-primary)' }}>
                <MessageSquareHeart className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold leading-tight" style={{ color: 'var(--theme-ink)' }}>
                    Blessings Wall ({counts.all})
                  </h2>
                  <InfoTip
                    title="How to leave a blessing"
                    text="Share a warm written note, voice recording, or short video wish for Padmini & Venkat using the buttons above. Filter notes by type right here!"
                    size="xs"
                  />
                </div>
                <p className="text-[11px]" style={{ color: 'var(--theme-subink)' }}>Treasured notes, voices &amp; videos from loved ones</p>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `All (${counts.all})` },
                { id: 'text', label: `Notes (${counts.text})` },
                { id: 'audio', label: `Voice (${counts.audio})` },
                { id: 'video', label: `Video (${counts.video})` },
              ].map((pill) => {
                const active = filter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setFilter(pill.id)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border transition"
                    style={
                      active
                        ? { backgroundColor: 'var(--theme-primary)', color: '#FFF8EB', borderColor: 'var(--theme-primary)' }
                        : { backgroundColor: '#FFFDF8', color: 'var(--theme-ink)', borderColor: 'var(--theme-border)' }
                    }
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <SaptapadiLoader label={t('common.loading')} />
          ) : visibleWishes.length === 0 ? (
            <div className="relative z-10 rounded-3xl bg-[#FFFDF8] border-2 border-dashed border-[#C5A462]/70 p-10 text-center">
              <Sparkles className="w-8 h-8 mx-auto text-[#C89B2B] mb-2" />
              <p className="font-serif text-2xl font-bold text-[#3D0D1A]">
                {wishes.length > 0
                  ? `No ${filter} wishes yet`
                  : IS_LIVE_BACKEND
                  ? t('wishes.emptyState')
                  : t('common.warmingUpTitle')}
              </p>
              <p className="mt-1.5 text-sm text-[#5A392C] max-w-sm mx-auto">
                {wishes.length > 0
                  ? `Be the first to share a ${filter} blessing with ${CONFIG.brideName} & ${CONFIG.groomName}!`
                  : IS_LIVE_BACKEND
                  ? 'Share a written blessing, record a warm voice note, or leave a short video wish.'
                  : t('common.warmingUpDesc')}
              </p>
              <button
                type="button"
                onClick={() => openComposer(filter === 'all' ? 'text' : filter)}
                className="mt-5 min-h-[46px] px-7 rounded-full font-semibold text-sm shadow inline-flex items-center gap-2"
                style={{ backgroundColor: '#7A1833', color: '#FFF8EB' }}
              >
                <Plus className="w-4 h-4" />
                {filter === 'audio'
                  ? 'Record a Voice Wish'
                  : filter === 'video'
                  ? 'Share a Video Wish'
                  : 'Leave the First Wish'}
              </button>
            </div>
          ) : (
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {visibleWishes.map((w, idx) => {
                const wishType = w.type === 'video' ? 'video' : w.type === 'audio' ? 'audio' : 'text';
                const palette = NOTE_COLORS.find((c) => c.id === w.color) || NOTE_COLORS[idx % NOTE_COLORS.length];
                const wishText = w.text || w.message || '';
                const authorName = w.name || 'Guest';
                const initial = authorName.trim().charAt(0).toUpperCase() || 'G';
                const previewUrl = getPreviewUrl(w);
                const openUrl = getOpenUrl(w);
                const dateLabel = formatWishDate(w.ts);
                const seal = w.sticker || (wishType === 'video' ? '🎥' : wishType === 'audio' ? '🎙️' : '🪔');

                return (
                  <article
                    key={w.id || idx}
                    className="group relative rounded-2xl overflow-hidden border shadow-[0_10px_24px_rgba(48,22,12,0.10)] hover:shadow-[0_14px_30px_rgba(48,22,12,0.16)] transition flex flex-col justify-between"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                    }}
                  >
                    {/* Elegant woven top accent bar */}
                    <div
                      className="h-2 w-full"
                      style={{ background: `linear-gradient(90deg, ${palette.top} 0%, #E6C76B 50%, ${palette.top} 100%)` }}
                    />

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                      {/* Card top row: type badge + seal */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                          style={{
                            color: palette.accent,
                            borderColor: palette.border,
                            backgroundColor: 'rgba(255,255,255,0.68)',
                          }}
                        >
                          {wishType === 'video' && <Video className="w-3 h-3" />}
                          {wishType === 'audio' && <Volume2 className="w-3 h-3" />}
                          {wishType === 'text' && <FileText className="w-3 h-3" />}
                          {wishType === 'video' ? 'Video Wish' : wishType === 'audio' ? 'Voice Wish' : 'Blessing Note'}
                        </span>
                        <span className="text-lg leading-none" aria-hidden="true">{seal}</span>
                      </div>

                      {/* Video player */}
                      {wishType === 'video' && previewUrl && (
                        <div className="mb-3 rounded-xl overflow-hidden bg-[#1D080E] border border-[#D4AF37]/45 aspect-video shadow-inner">
                          <iframe
                            src={previewUrl}
                            title={`Video wish from ${authorName}`}
                            allow="autoplay; fullscreen"
                            className="w-full h-full border-0"
                            loading="lazy"
                          />
                        </div>
                      )}

                      {/* Audio player */}
                      {wishType === 'audio' && previewUrl && (
                        <div className="mb-3 rounded-xl overflow-hidden bg-white/85 border border-[#D4AF37]/45 p-1 shadow-inner">
                          <iframe
                            src={previewUrl}
                            title={`Voice wish from ${authorName}`}
                            allow="autoplay"
                            className="w-full h-[84px] border-0 rounded-lg"
                            loading="lazy"
                          />
                        </div>
                      )}

                      {/* Quote / caption text */}
                      {wishText && (
                        <div className="relative flex-1">
                          {wishType === 'text' && (
                            <span
                              className="block font-serif text-4xl leading-none -mb-2 opacity-30 select-none"
                              style={{ color: palette.accent }}
                              aria-hidden="true"
                            >
                              &ldquo;
                            </span>
                          )}
                          <p
                            className={
                              wishType === 'text'
                                ? 'font-serif text-[18px] text-[#2B1611] leading-relaxed break-words'
                                : 'text-xs text-[#4A2E24] leading-relaxed break-words'
                            }
                          >
                            {wishText}
                          </p>
                        </div>
                      )}

                      {/* Footer: Author badge + date + external link for media */}
                      <div
                        className="mt-4 pt-3 border-t flex items-center justify-between gap-2"
                        style={{ borderColor: 'rgba(120,85,45,0.16)' }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-7 h-7 rounded-full text-[#FFF8EB] text-xs font-bold flex items-center justify-center shrink-0 shadow-sm"
                            style={{ backgroundColor: palette.accent }}
                          >
                            {initial}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate" style={{ color: palette.accent }}>
                              {authorName}
                            </p>
                            {dateLabel && <p className="text-[10px] text-[#7A5B4B] leading-tight">{dateLabel}</p>}
                          </div>
                        </div>

                        {openUrl && (wishType === 'audio' || wishType === 'video') && (
                          <a
                            href={openUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold underline"
                            style={{ color: palette.accent }}
                          >
                            Open <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Multi-Mode Composer Modal (Text / Voice Audio / Video) */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ backgroundColor: 'rgba(18, 6, 10, 0.75)', backdropFilter: 'blur(5px)' }}
          onClick={closeComposer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FAF4E8] p-5 border-t-2 sm:border-2 border-[#D4AF37]/75 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#3D0D1A]">Share a Wish</h2>
                <p className="text-[11px] text-[#6B4A3A]">Choose text, voice audio, or a short video</p>
              </div>
              <button type="button" onClick={closeComposer} aria-label={t('common.close')} className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center text-[#3D0D1A]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {sentDone ? (
              <div className="py-6 text-center">
                <LampLightVignette size={56} active />
                <p className="mt-3 font-serif text-xl font-bold text-[#15636E] flex items-center justify-center gap-1.5">
                  <Check className="w-5 h-5" /> Your wish is now on the board!
                </p>
                <p className="mt-1 text-xs text-[#6B4A3A]">
                  Thank you for blessing {CONFIG.brideName} &amp; {CONFIG.groomName}.
                </p>
                <button type="button" onClick={closeComposer} className="mt-5 min-h-[48px] px-7 rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold">
                  {t('common.close')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* 3-Tab Mode Selector */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#EDE1CA] border border-[#D4AF37]/35">
                  {[
                    { id: 'text', label: 'Text Note', icon: FileText },
                    { id: 'audio', label: 'Audio', icon: Mic },
                    { id: 'video', label: 'Video', icon: Video },
                  ].map((tabItem) => {
                    const Icon = tabItem.icon;
                    const active = mode === tabItem.id;
                    return (
                      <button
                        key={tabItem.id}
                        type="button"
                        onClick={() => switchMode(tabItem.id)}
                        className="min-h-[42px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                        style={
                          active
                            ? { backgroundColor: '#7A1833', color: '#FFF8EB', boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }
                            : { color: '#5A392C' }
                        }
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tabItem.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C]">Your Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Lakshmi"
                    className="mt-1 w-full min-h-[44px] px-4 rounded-xl bg-white border border-[#D4AF37]/55 text-sm text-[#2D1418]"
                  />
                </div>

                {/* TEXT MODE */}
                {mode === 'text' && (
                  <>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A392C] mb-1.5">Quick blessing starters</p>
                      <div className="flex flex-wrap gap-1.5">
                        {['starter1', 'starter2', 'starter3', 'starter4'].map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setNote(t(`wishes.${k}`))}
                            className="px-3 py-1 rounded-full text-[11px] font-medium bg-white border border-[#D4AF37]/55 text-[#3D0D1A] hover:border-[#7A1833]"
                          >
                            {t(`wishes.${k}`)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={4}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Write your blessing in any language…"
                      className="w-full rounded-xl bg-white border border-[#D4AF37]/55 p-3 text-base text-[#2D1418] focus:outline-none focus:border-[#7A1833]"
                    />
                  </>
                )}

                {/* AUDIO MODE */}
                {mode === 'audio' && (
                  <div className="rounded-2xl bg-white border border-[#D4AF37]/55 p-4 text-center space-y-3">
                    {!mediaPreviewUrl ? (
                      <>
                        <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center border-2 border-[#D4AF37]" style={{ backgroundColor: recording ? '#A81734' : '#15595E' }}>
                          <Mic className={`w-7 h-7 text-[#FFF8EB] ${recording ? 'animate-pulse' : ''}`} />
                        </div>
                        {recording ? (
                          <div className="space-y-2">
                            <p className="text-sm font-bold text-[#A81734]">
                              Recording… {formatTimer(recordSec)} / {formatTimer(MAX_AUDIO_SEC)}
                            </p>
                            <button
                              type="button"
                              onClick={stopRecording}
                              className="min-h-[44px] px-6 rounded-full bg-[#A81734] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow"
                            >
                              <Square className="w-3.5 h-3.5 fill-current" /> Stop Recording
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => startRecording('audio')}
                              className="min-h-[44px] px-5 rounded-full bg-[#15595E] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow"
                            >
                              <Mic className="w-4 h-4" /> Record Voice Note
                            </button>
                            <label className="min-h-[44px] px-4 rounded-full bg-[#FAF4E8] border border-[#D4AF37]/60 text-[#3D0D1A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                              <Upload className="w-3.5 h-3.5" /> Upload Audio
                              <input type="file" accept="audio/*" onChange={(e) => handleFilePick(e, 'audio')} className="hidden" />
                            </label>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="space-y-2.5">
                        <audio src={mediaPreviewUrl} controls className="w-full" />
                        <button
                          type="button"
                          onClick={resetMediaDraft}
                          className="text-xs font-semibold text-[#7A1833] inline-flex items-center gap-1 underline"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Re-record or change audio
                        </button>
                      </div>
                    )}

                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional short caption for your voice wish…"
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF4E8] border border-[#D4AF37]/40 text-xs text-[#2D1418]"
                    />
                  </div>
                )}

                {/* VIDEO MODE */}
                {mode === 'video' && (
                  <div className="rounded-2xl bg-white border border-[#D4AF37]/55 p-4 text-center space-y-3">
                    {!mediaPreviewUrl ? (
                      <>
                        {recording ? (
                          <div className="space-y-2">
                            <video
                              ref={liveVideoRef}
                              muted
                              playsInline
                              className="w-full aspect-video rounded-xl bg-[#1D080E] object-cover border border-[#D4AF37]/50"
                            />
                            <p className="text-sm font-bold text-[#A81734]">
                              Recording… {formatTimer(recordSec)} / {formatTimer(MAX_VIDEO_SEC)}
                            </p>
                            <button
                              type="button"
                              onClick={stopRecording}
                              className="min-h-[44px] px-6 rounded-full bg-[#A81734] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow"
                            >
                              <Square className="w-3.5 h-3.5 fill-current" /> Stop Recording
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="w-16 h-16 mx-auto rounded-full bg-[#7A1833] flex items-center justify-center border-2 border-[#D4AF37]">
                              <Video className="w-7 h-7 text-[#FFF8EB]" />
                            </div>
                            <p className="text-xs text-[#6B4A3A]">Record up to 60 seconds or upload a clip (max 100 MB)</p>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => startRecording('video')}
                                className="min-h-[44px] px-5 rounded-full bg-[#7A1833] text-[#FFF8EB] text-xs font-bold inline-flex items-center gap-1.5 shadow"
                              >
                                <Video className="w-4 h-4" /> Record Video
                              </button>
                              <label className="min-h-[44px] px-4 rounded-full bg-[#FAF4E8] border border-[#D4AF37]/60 text-[#3D0D1A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" /> Upload Video
                                <input type="file" accept="video/*" onChange={(e) => handleFilePick(e, 'video')} className="hidden" />
                              </label>
                            </div>
                          </>
                        )}
                      </>
                    ) : (
                      <div className="space-y-2.5">
                        <video src={mediaPreviewUrl} controls playsInline className="w-full aspect-video rounded-xl bg-[#1D080E]" />
                        <button
                          type="button"
                          onClick={resetMediaDraft}
                          className="text-xs font-semibold text-[#7A1833] inline-flex items-center gap-1 underline"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Re-record or change video
                        </button>
                      </div>
                    )}

                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional short caption for your video wish…"
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF4E8] border border-[#D4AF37]/40 text-xs text-[#2D1418]"
                    />
                  </div>
                )}

                {/* Card Color & Seal Pickers */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#5A392C]">Card:</span>
                    {NOTE_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setColor(c.id)}
                        title={c.label}
                        className="w-7 h-7 rounded-full border-2 transition"
                        style={{
                          backgroundColor: c.bg,
                          borderColor: color === c.id ? '#7A1833' : c.border,
                          transform: color === c.id ? 'scale(1.14)' : 'scale(1)',
                        }}
                        aria-label={c.label}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {SEALS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSticker(s)}
                        className={`w-7 h-7 rounded-full text-sm flex items-center justify-center border transition ${
                          sticker === s ? 'bg-white border-[#7A1833] scale-110 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {sending && (mode === 'audio' || mode === 'video') && uploadPct > 0 && (
                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-[#E6DAC2] overflow-hidden">
                      <div
                        className="h-full bg-[#7A1833] transition-all duration-200"
                        style={{ width: `${uploadPct}%` }}
                      />
                    </div>
                    <p className="text-[10px] font-semibold text-[#6B4A3A] text-center">
                      Uploading {mode} wish… {uploadPct}%
                    </p>
                  </div>
                )}

                {error && <p className="text-xs text-[#A0162D] font-medium text-center">{error}</p>}

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full min-h-[50px] rounded-full bg-[#7A1833] text-[#FFF8EB] font-semibold disabled:opacity-45 shadow"
                >
                  {sending
                    ? mode === 'text'
                      ? t('common.loading')
                      : `Uploading & Saving (${uploadPct}%)…`
                    : mode === 'audio'
                    ? 'Post Voice Wish'
                    : mode === 'video'
                    ? 'Post Video Wish'
                    : 'Pin Wish to Board'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
