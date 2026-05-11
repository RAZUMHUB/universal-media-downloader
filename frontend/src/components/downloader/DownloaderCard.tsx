'use client';

import { useState, useRef, useCallback } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import {
  Search,
  Clipboard,
  X,
  ChevronDown,
} from 'lucide-react';

import toast from 'react-hot-toast';

import {
  useStore,
  useOptions,
} from '@/store/useStore';

import {
  useAnalyze,
  isValidUrl,
} from '@/lib/api';

import { MediaResult } from './MediaResult';

import { SkeletonResult } from './SkeletonResult';

import type {
  MediaFormat,
  Quality,
  AudioBitrate,
} from '@/store/useStore';

// ─────────────────────────────────────────────
// FORMATS
// ─────────────────────────────────────────────

const FORMATS: {
  value: MediaFormat | 'jpg';
  label: string;
}[] = [

  {
    value: 'mp4',
    label: 'MP4 Video',
  },

  {
    value: 'mp3',
    label: 'MP3 Audio',
  },

  {
    value: 'webm',
    label: 'WEBM Video',
  },

  {
    value: 'm4a',
    label: 'M4A Audio',
  },

  {
    value: 'jpg',
    label: 'JPG Image',
  },
];

// ─────────────────────────────────────────────
// QUALITIES
// ─────────────────────────────────────────────

const QUALITIES: {
  value: Quality;
  label: string;
}[] = [

  {
    value: 'best',
    label: 'Best',
  },

  {
    value: '1080p',
    label: '1080p Full HD',
  },

  {
    value: '720p',
    label: '720p HD',
  },

  {
    value: '480p',
    label: '480p',
  },

  {
    value: '360p',
    label: '360p',
  },
];

// ─────────────────────────────────────────────
// AUDIO BITRATES
// ─────────────────────────────────────────────

const BITRATES: {
  value: AudioBitrate;
  label: string;
}[] = [

  {
    value: '320',
    label: '320 kbps',
  },

  {
    value: '192',
    label: '192 kbps',
  },

  {
    value: '128',
    label: '128 kbps',
  },
];

// ─────────────────────────────────────────────

interface Props {
  compact?: boolean;
}

// ─────────────────────────────────────────────

export function DownloaderCard({
  compact = false,
}: Props) {

  const [url, setUrl] =
    useState('');

  const [isDragging, setIsDragging] =
    useState(false);

  const inputRef =
    useRef<HTMLInputElement>(
      null
    );

  const options =
    useOptions();

  const setOption =
    useStore(
      (s) => s.setOption
    );

  const setCurrentMedia =
    useStore(
      (s) => s.setCurrentMedia
    );

  const analyzeMutation =
    useAnalyze();

  // ───────────────────────────────────────────
  // ANALYZE
  // ───────────────────────────────────────────

  const handleAnalyze =
    useCallback(
      async () => {

        const trimmed =
          url.trim();

        if (!trimmed) {

          toast.error(
            'Please enter a URL'
          );

          return;
        }

        if (
          !isValidUrl(
            trimmed
          )
        ) {

          toast.error(
            'Invalid URL'
          );

          return;
        }

        try {

          const media =
            await analyzeMutation.mutateAsync(
              trimmed
            );

          setCurrentMedia(
            media
          );

          toast.success(
            'Media analyzed successfully'
          );

        } catch {

          toast.error(
            'Analyze failed'
          );
        }
      },

      [
        url,
        analyzeMutation,
        setCurrentMedia,
      ]
    );

  // ───────────────────────────────────────────
  // PASTE
  // ───────────────────────────────────────────

  const handlePaste =
    useCallback(
      async () => {

        try {

          const text =
            await navigator.clipboard.readText();

          if (
            text.startsWith(
              'http'
            )
          ) {

            setUrl(text);

            toast.success(
              'URL pasted'
            );

          } else {

            toast.error(
              'Clipboard has no URL'
            );
          }

        } catch {

          toast.error(
            'Clipboard failed'
          );
        }
      },
      []
    );

  // ───────────────────────────────────────────
  // ENTER KEY
  // ───────────────────────────────────────────

  const handleKeyDown =
    useCallback(
      (
        e: React.KeyboardEvent
      ) => {

        if (
          e.key === 'Enter'
        ) {

          handleAnalyze();
        }
      },
      [handleAnalyze]
    );

  // ───────────────────────────────────────────
  // DRAG
  // ───────────────────────────────────────────

  const handleDragOver =
    useCallback(
      (
        e: React.DragEvent
      ) => {

        e.preventDefault();

        setIsDragging(
          true
        );
      },
      []
    );

  const handleDragLeave =
    useCallback(
      () => {

        setIsDragging(
          false
        );
      },
      []
    );

  const handleDrop =
    useCallback(
      (
        e: React.DragEvent
      ) => {

        e.preventDefault();

        setIsDragging(
          false
        );

        const text =

          e.dataTransfer.getData(
            'text/plain'
          ) ||

          e.dataTransfer.getData(
            'text/uri-list'
          );

        if (
          text?.startsWith(
            'http'
          )
        ) {

          setUrl(text);

          toast.success(
            'URL dropped'
          );
        }
      },
      []
    );

  const isLoading =
    analyzeMutation.isPending;

  const result =
    analyzeMutation.data;

  // ───────────────────────────────────────────

  return (

    <div className="w-full">

      <motion.div

        className={`glass-card p-6 md:p-8 w-full transition-all duration-300 ${
          isDragging
            ? 'border-accent scale-[1.01]'
            : ''
        }`}

        onDragOver={
          handleDragOver
        }

        onDragLeave={
          handleDragLeave
        }

        onDrop={
          handleDrop
        }

        initial={{
          opacity: 0,
          y: 20,
        }}

        animate={{
          opacity: 1,
          y: 0,
        }}

        transition={{
          duration: 0.5,
        }}

        style={{
          maxWidth:
            compact
              ? '100%'
              : '720px',

          margin:
            '0 auto',
        }}
      >

        {/* URL INPUT */}

        <div className="relative mb-5">

          <input

            ref={inputRef}

            type="url"

            value={url}

            onChange={(e) =>
              setUrl(
                e.target.value
              )
            }

            onKeyDown={
              handleKeyDown
            }

            placeholder="Paste media URL here..."

            className="input-base pr-[140px] h-14 text-[15px]"

            autoComplete="off"

            spellCheck={false}
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">

            {url && (

              <motion.button

                initial={{
                  opacity: 0,
                  scale: 0.8,
                }}

                animate={{
                  opacity: 1,
                  scale: 1,
                }}

                onClick={() => {

                  setUrl('');

                  setCurrentMedia(
                    null
                  );

                  analyzeMutation.reset();
                }}

                className="p-1.5 rounded-lg hover:bg-white/10"
              >

                <X size={15} />

              </motion.button>
            )}

            <button

              onClick={
                handlePaste
              }

              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold bg-accent/15"
            >

              <Clipboard size={12} />

              Paste

            </button>
          </div>
        </div>

        {/* OPTIONS */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">

          <SelectField
            label="Format"
            value={options.format}
            onChange={(v) =>
              setOption(
                'format',
                v as any
              )
            }
            options={FORMATS}
          />

          <SelectField
            label="Quality"
            value={options.quality}
            onChange={(v) =>
              setOption(
                'quality',
                v as Quality
              )
            }
            options={QUALITIES}
          />

          <SelectField
            label="Bitrate"
            value={options.audioBitrate}
            onChange={(v) =>
              setOption(
                'audioBitrate',
                v as AudioBitrate
              )
            }
            options={BITRATES}
          />
        </div>

        {/* BUTTON */}

        <button

          onClick={
            handleAnalyze
          }

          disabled={
            isLoading
          }

          className="btn-primary w-full h-14 text-[15px]"
        >

          {isLoading ? (

            <>

              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />

              Analyzing...

            </>

          ) : (

            <>

              <Search size={18} />

              Analyze & Fetch Formats

            </>
          )}
        </button>

        <p className="text-center text-[12px] mt-4 opacity-70">

          Drag & Drop URL Supported

        </p>
      </motion.div>

      {/* RESULTS */}

      <AnimatePresence mode="wait">

        {isLoading && (

          <motion.div

            key="skeleton"

            initial={{
              opacity: 0,
              y: 10,
            }}

            animate={{
              opacity: 1,
              y: 0,
            }}

            exit={{
              opacity: 0,
            }}

            className="mt-5"
          >

            <SkeletonResult />

          </motion.div>
        )}

        {result &&
          !isLoading && (

          <motion.div

            key="result"

            initial={{
              opacity: 0,
              y: 10,
            }}

            animate={{
              opacity: 1,
              y: 0,
            }}

            exit={{
              opacity: 0,
            }}

            className="mt-5"
          >

            <MediaResult
              media={result}
              options={options}
            />

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────
// SELECT FIELD
// ─────────────────────────────────────────────

function SelectField({

  label,
  value,
  onChange,
  options,

}: {
  label: string;
  value: string;
  onChange: (
    v: string
  ) => void;
  options: {
    value: string;
    label: string;
  }[];
}) {

  return (

    <div className="flex flex-col gap-1.5">

      <label className="text-[11px] font-semibold uppercase tracking-[0.8px] opacity-70">

        {label}

      </label>

      <div className="relative">

        <select

          value={value}

          onChange={(e) =>
            onChange(
              e.target.value
            )
          }

          className="w-full appearance-none input-base py-2.5 pr-8 text-[13px] cursor-pointer bg-[#111] text-white border border-white/10 rounded-xl"
        >

          {options.map(
            (o) => (

              <option
                key={o.value}
                value={o.value}
                className="bg-[#111] text-white"
              >

                {o.label}

              </option>
            )
          )}
        </select>

        <ChevronDown

          size={14}

          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-70"
        />
      </div>
    </div>
  );
}