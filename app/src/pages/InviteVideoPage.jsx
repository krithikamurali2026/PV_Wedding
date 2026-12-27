import React, { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import { ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { SikkuKolam } from '../components/art/SikkuKolam.jsx';

export function InviteVideoPage() {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(false);
  const driveId = ENV.inviteVideoDriveId;
  const previewUrl = driveId ? `https://drive.google.com/file/d/${driveId}/preview` : '';
  const openDriveUrl = driveId ? `https://drive.google.com/file/d/${driveId}/view` : '';

  return (
    <div className="min-h-[82vh] bg-transparent silk-bg-pattern px-4 py-8 pb-28 text-center">
      <div className="max-w-md mx-auto">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E6B13] font-semibold">
          {t('invite.eyebrow')}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#3D0D1A]">{t('invite.title')}</h1>
        <p className="mt-1 text-sm text-[#6B4A3A]">{t('invite.subtitle')}</p>

        <div className="mt-6 mx-auto w-full max-w-[320px] aspect-[9/16] rounded-t-[160px] rounded-b-3xl overflow-hidden border-[3px] border-[#D4AF37] bg-[#1F0E13] shadow-2xl">
          {previewUrl && playing ? (
            <iframe
              src={previewUrl}
              title={t('invite.title')}
              allow="autoplay; fullscreen"
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#2B1018] to-[#1A0A10]">
              <SikkuKolam seed="InviteCard" latticeType="diamond5" size={110} mode="zari" stroke="#E6C76B" dotColor="#FAF3E3" />
              {previewUrl ? (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="mt-6 min-h-[54px] px-8 py-3 rounded-full bg-gradient-to-r from-[#C89B2B] via-[#E8C868] to-[#C89B2B] text-[#1E0C10] font-semibold text-base shadow-xl flex items-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" />
                  {t('invite.playBtn')}
                </button>
              ) : (
                <p className="mt-4 text-sm text-[#FBE9B2]">{t('invite.unavailableDesc')}</p>
              )}
            </div>
          )}
        </div>

        {openDriveUrl && (
          <a
            href={openDriveUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#7A1833] underline underline-offset-4"
          >
            {t('invite.openInDrive')}
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
}
