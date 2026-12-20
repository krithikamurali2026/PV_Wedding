import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '../../i18n/index.jsx';

export function SlideshowModal({ photos = [], onClose }) {
  const { t } = useI18n();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!photos.length) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % photos.length), 5200);
    return () => clearInterval(id);
  }, [photos.length]);

  const current = photos[idx];

  return (
    <div className="fixed inset-0 z-[110] bg-[#0F0609] flex flex-col items-center justify-center p-4">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-20 min-h-[48px] px-4 rounded-full bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5"
      >
        <X className="w-4 h-4" />
        {t('album.exitSlideshow')}
      </button>

      {current ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id || idx}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1.03 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className="max-w-3xl w-full text-center"
          >
            <img
              src={current.url || current.thumbUrl}
              alt={current.caption || ''}
              className="mx-auto max-h-[76vh] w-auto rounded-xl shadow-2xl border-4 border-[#FAF4E8]"
            />
            <p className="mt-4 font-handwriting text-2xl text-[#FBE9B2]">
              {current.caption || ''} {current.name ? `— ${current.name}` : ''}
            </p>
          </motion.div>
        </AnimatePresence>
      ) : (
        <p className="text-[#FBE9B2] font-serif text-xl">{t('album.emptyState')}</p>
      )}
    </div>
  );
}
