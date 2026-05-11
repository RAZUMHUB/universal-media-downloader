'use client';

import { useState, useCallback } from 'react';

import Image from 'next/image';

import { motion } from 'framer-motion';

import {
  Download,
  Heart,
  Link2,
  Eye,
  Clock,
  Calendar,
  Tv2,
} from 'lucide-react';

import toast from 'react-hot-toast';

import { useStore } from '@/store/useStore';

import {
  useStartDownload,
  getPlatformLabel,
  formatNumber,
} from '@/lib/api';

import type {
  MediaMetadata,
  MediaFormat,
  Quality,
} from '@/store/useStore';

// ─────────────────────────────────────────────

interface Props {

  media: MediaMetadata;

  options: {
    format: MediaFormat | 'jpg';
    quality: Quality;
    audioBitrate: string;
  };
}

// ─────────────────────────────────────────────

const FORMAT_CONFIGS: Array<{
  format: MediaFormat | 'jpg';
  quality?: Quality | 'best';
  label: string;
  tagClass: string;
}> = [

  {
    format: 'mp4',
    quality: '1080p',
    label: '1080p MP4',
    tagClass: 'bg-blue-500/20 text-blue-400',
  },

  {
    format: 'mp4',
    quality: '720p',
    label: '720p MP4',
    tagClass: 'bg-blue-500/20 text-blue-400',
  },

  {
    format: 'mp3',
    quality: 'best',
    label: '320kbps MP3',
    tagClass: 'bg-green-500/20 text-green-400',
  },

  {
    format: 'webm',
    quality: 'best',
    label: 'WEBM Video',
    tagClass: 'bg-purple-500/20 text-purple-400',
  },

  {
    format: 'm4a',
    quality: 'best',
    label: 'M4A Audio',
    tagClass: 'bg-orange-500/20 text-orange-400',
  },

  {
    format: 'jpg',
    quality: 'best',
    label: 'JPG Image',
    tagClass: 'bg-pink-500/20 text-pink-400',
  },
];

// ─────────────────────────────────────────────

export function MediaResult({
  media,
  options,
}: Props) {

  const [thumbError, setThumbError] =
    useState(false);

  const toggleFavorite =
    useStore(
      (s) => s.toggleFavorite
    );

  const isFav =
    useStore(
      (s) =>
        s.favorites.includes(
          media.id
        )
    );

  const startDownloadMutation =
    useStartDownload();

  // ───────────────────────────────────────────
  // DOWNLOAD
  // ───────────────────────────────────────────

  const handleDownload =
    useCallback(

      async (
        format:
          | MediaFormat
          | 'jpg',

        quality:
          | Quality
          | 'best',

        audioBitrate = 320
      ) => {

        try {

          const finalUrl =

            media.originalUrl ||

            (media as any)
              .webpageUrl ||

            (media as any)
              .webpage_url ||

            (media as any)
              .url ||

            '';

          if (!finalUrl) {

            toast.error(
              'Media URL missing'
            );

            return;
          }

          toast.loading(
            'Starting download...',
            {
              id: 'download',
            }
          );

          const response =
            await startDownloadMutation.mutateAsync({

              url: finalUrl,

              format:
                format as any,

              quality:
                quality as Quality,

              audioBitrate,

              title:
                media.title,
            });

          const downloadUrl =

            response?.downloadUrl ||

            response?.url ||

            response?.file ||

            '';

          if (!downloadUrl) {

            toast.error(
              'Download URL missing',
              {
                id: 'download',
              }
            );

            return;
          }

          const finalDownloadUrl =

            downloadUrl.startsWith(
              'http'
            )

              ? downloadUrl

              : `http://127.0.0.1:5000${downloadUrl}`;

          // DIRECT BROWSER DOWNLOAD

          const link =
            document.createElement(
              'a'
            );

          link.href =
            finalDownloadUrl;

          link.setAttribute(
            'download',
            response?.filename ||
              'media'
          );

          document.body.appendChild(
            link
          );

          link.click();

          document.body.removeChild(
            link
          );

          toast.success(
            'Download started',
            {
              id: 'download',
            }
          );

        } catch (err: any) {

          console.log(err);

          toast.error(

            err?.message ||

            'Download failed',

            {
              id: 'download',
            }
          );
        }
      },

      [
        media,
        startDownloadMutation,
      ]
    );

  // ───────────────────────────────────────────
  // COPY
  // ───────────────────────────────────────────

  const handleCopyLink =
    useCallback(() => {

      const url =

        media.originalUrl ||

        (media as any)
          .webpageUrl ||

        (media as any)
          .webpage_url ||

        '';

      navigator.clipboard.writeText(
        url
      );

      toast.success(
        'Link copied'
      );

    }, [media]);

  // ───────────────────────────────────────────
  // FAVORITE
  // ───────────────────────────────────────────

  const handleToggleFav =
    useCallback(() => {

      toggleFavorite(
        media.id
      );

      toast.success(

        isFav
          ? 'Removed from favorites'
          : 'Added to favorites'
      );

    }, [
      isFav,
      media.id,
      toggleFavorite,
    ]);

  // ───────────────────────────────────────────

  return (

    <div className="glass-card p-6 overflow-hidden">

      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-6">

        {/* THUMB */}

        <div className="relative rounded-xl overflow-hidden aspect-video md:h-24">

          {!thumbError &&
          media.thumbnail ? (

            <Image
              src={
                media.thumbnail
              }
              alt={
                media.title
              }
              fill
              unoptimized
              className="object-cover"
              onError={() =>
                setThumbError(
                  true
                )
              }
            />

          ) : (

            <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-4xl">

              🎬

            </div>
          )}

          <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-2 py-1 rounded">

            {
              media.durationFormatted ||
              '0:00'
            }

          </div>
        </div>

        {/* INFO */}

        <div className="flex flex-col gap-3 min-w-0">

          <div className="text-xs font-bold uppercase text-cyan-400">

            {getPlatformLabel(
              media.platform
            )}

          </div>

          <h3 className="font-semibold text-lg line-clamp-2">

            {media.title}

          </h3>

          <div className="flex flex-wrap gap-3 text-sm text-gray-400">

            {media.views !==
              undefined && (

              <MetaItem
                icon={
                  <Eye size={12} />
                }
                label={`${formatNumber(
                  media.views
                )} views`}
              />
            )}

            {media.channel && (

              <MetaItem
                icon={
                  <Tv2 size={12} />
                }
                label={
                  media.channel
                }
              />
            )}

            {media.uploadDate && (

              <MetaItem
                icon={
                  <Calendar size={12} />
                }
                label={
                  media.uploadDate
                }
              />
            )}

            <MetaItem
              icon={
                <Clock size={12} />
              }
              label={
                media.durationFormatted ||
                '0:00'
              }
            />
          </div>

          {/* ACTIONS */}

          <div className="flex items-center gap-2 mt-2">

            <button
              onClick={
                handleToggleFav
              }
              className="p-2 rounded-lg border border-white/10"
            >

              <Heart
                size={15}
                fill={
                  isFav
                    ? 'currentColor'
                    : 'none'
                }
              />

            </button>

            <button
              onClick={
                handleCopyLink
              }
              className="p-2 rounded-lg border border-white/10"
            >

              <Link2 size={15} />

            </button>

            <button
              onClick={() =>

                handleDownload(

                  options.format,

                  options.quality,

                  Number(
                    options.audioBitrate ||
                    320
                  )
                )
              }

              disabled={
                startDownloadMutation.isPending
              }

              className="btn-primary flex-1 h-10"
            >

              <Download size={15} />

              Download {
                String(
                  options.format
                ).toUpperCase()
              }

            </button>
          </div>
        </div>
      </div>

      {/* FORMATS */}

      <div className="mt-6 pt-5 border-t border-white/10">

        <p className="text-xs uppercase mb-3 text-gray-400">

          Available Formats

        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

          {FORMAT_CONFIGS.map(
            (
              cfg,
              i
            ) => (

              <FormatButton
                key={i}
                format={
                  cfg.format
                }
                quality={
                  cfg.quality ||
                  'best'
                }
                label={
                  cfg.label
                }
                tagClass={
                  cfg.tagClass
                }
                onDownload={
                  handleDownload
                }
                isLoading={
                  startDownloadMutation.isPending
                }
              />
            )
          )}
        </div>
      </div>

      {/* TAGS */}

      {Array.isArray(
        media.tags
      ) &&
        media.tags.length >
          0 && (

        <div className="mt-5 flex flex-wrap gap-2">

          {media.tags
            .slice(0, 6)
            .map((tag) => (

              <span
                key={tag}
                className="text-xs px-2 py-1 rounded-full bg-white/5"
              >

                #{tag}

              </span>
            ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────

function MetaItem({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {

  return (

    <span className="flex items-center gap-1">

      {icon}

      {label}

    </span>
  );
}

// ─────────────────────────────────────────────

function FormatButton({

  format,
  quality,
  label,
  tagClass,
  onDownload,
  isLoading,

}: {
  format:
    | MediaFormat
    | 'jpg';

  quality:
    | Quality
    | 'best';

  label: string;

  tagClass: string;

  onDownload: (
    f:
      | MediaFormat
      | 'jpg',

    q:
      | Quality
      | 'best',

    b?: number
  ) => void;

  isLoading: boolean;
}) {

  return (

    <motion.button

      onClick={() =>

        onDownload(

          format,

          quality,

          format === 'mp3'
            ? 320
            : 128
        )
      }

      disabled={isLoading}

      whileHover={{
        scale: 1.01,
      }}

      whileTap={{
        scale: 0.98,
      }}

      className="flex items-center justify-between p-3 rounded-xl border border-white/10"
    >

      <div className="flex items-center gap-3">

        <span
          className={`text-xs font-bold px-2 py-1 rounded ${tagClass}`}
        >

          {String(
            format
          ).toUpperCase()}

        </span>

        <span className="text-sm text-gray-300">

          {label}

        </span>
      </div>

      <Download size={14} />

    </motion.button>
  );
}