import { create } from 'zustand';

import {
  persist,
  createJSONStorage,
} from 'zustand/middleware';

import { immer } from 'zustand/middleware/immer';

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type MediaFormat =
  | 'mp4'
  | 'mp3'
  | 'webm'
  | 'm4a'
  | 'jpg';

export type Quality =
  | '144p'
  | '240p'
  | '360p'
  | '480p'
  | '720p'
  | '1080p'
  | '2k'
  | '4k'
  | 'best';

export type AudioBitrate =
  | '64'
  | '128'
  | '192'
  | '320';

export type Platform =
  | 'youtube'
  | 'instagram'
  | 'tiktok'
  | 'twitter'
  | 'facebook'
  | 'vimeo'
  | 'reddit'
  | 'dailymotion'
  | 'pinterest'
  | 'web';

export interface MediaMetadata {

  id: string;

  platform: Platform;

  title: string;

  description?: string;

  duration: number;

  durationFormatted: string;

  channel?: string;

  channelUrl?: string;

  uploadDate?: string;

  views?: number;

  likes?: number;

  thumbnail: string;

  thumbnails?: string[];

  formats: any[];

  bestFormats: any;

  originalUrl: string;

  tags?: string[];

  fetchedAt: number;
}

export interface HistoryItem {

  id: string;

  url: string;

  platform: Platform;

  title: string;

  thumbnail: string;

  duration: string;

  format: MediaFormat;

  quality: Quality;

  isFavorite: boolean;

  downloadedAt: number;
}

interface DownloaderOptions {

  format: MediaFormat;

  quality: Quality;

  audioBitrate: AudioBitrate;
}

interface UIState {

  theme: 'dark' | 'light';
}

interface MediaVaultStore {

  urlInput: string;

  options: DownloaderOptions;

  currentMedia: MediaMetadata | null;

  totalDownloads: number;

  favorites: string[];

  history: HistoryItem[];

  ui: UIState;

  setUrlInput: (
    url: string
  ) => void;

  setOption: (
    key: keyof DownloaderOptions,
    value: any
  ) => void;

  setCurrentMedia: (
    media: MediaMetadata | null
  ) => void;

  incrementDownloads: () => void;

  toggleFavorite: (
    id: string
  ) => void;

  addToHistory: (
    item: HistoryItem
  ) => void;

  setTheme: (
    theme: 'dark' | 'light'
  ) => void;
}

// ─────────────────────────────────────────────
// STORE
// ─────────────────────────────────────────────

export const useStore =
  create<MediaVaultStore>()(

    persist(

      immer(

        (set) => ({

          urlInput: '',

          options: {

            format: 'mp4',

            quality: 'best',

            audioBitrate: '320',
          },

          currentMedia: null,

          totalDownloads: 0,

          favorites: [],

          history: [],

          ui: {
            theme: 'dark',
          },

          // ─────────────────────────────

          setUrlInput: (
            url
          ) =>

            set((state) => {

              state.urlInput =
                url;
            }),

          setOption: (
            key,
            value
          ) =>

            set((state) => {

              state.options[key] =
                value;
            }),

          setCurrentMedia: (
            media
          ) =>

            set((state) => {

              state.currentMedia =
                media;
            }),

          incrementDownloads:
            () =>

              set((state) => {

                state.totalDownloads += 1;
              }),

          toggleFavorite: (
            id
          ) =>

            set((state) => {

              if (
                state.favorites.includes(
                  id
                )
              ) {

                state.favorites =
                  state.favorites.filter(
                    (f) =>
                      f !== id
                  );

              } else {

                state.favorites.push(
                  id
                );
              }
            }),

          addToHistory: (
            item
          ) =>

            set((state) => {

              state.history = [

                item,

                ...state.history.filter(
                  (h) =>
                    h.id !== item.id
                ),

              ].slice(0, 100);
            }),

          setTheme: (
            theme
          ) =>

            set((state) => {

              state.ui.theme =
                theme;
            }),
        })
      ),

      {
        name:
          'mediavault-storage',

        storage:
          createJSONStorage(
            () =>
              localStorage
          ),
      }
    )
  );

// ─────────────────────────────────────────────
// SELECTORS
// ─────────────────────────────────────────────

export const useOptions =
  () =>
    useStore(
      (s) => s.options
    );

export const useCurrentMedia =
  () =>
    useStore(
      (s) =>
        s.currentMedia
    );

export const useTotalDownloads =
  () =>
    useStore(
      (s) =>
        s.totalDownloads
    );

export const useTheme =
  () =>
    useStore(
      (s) =>
        s.ui.theme
    );
    export const useDownloads =
  () =>
    useStore(
      (s) => s.history
    );