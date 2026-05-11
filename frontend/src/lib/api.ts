// ─────────────────────────────────────────────
// src/lib/api.ts
// FINAL WORKING DOWNLOAD VERSION
// ─────────────────────────────────────────────

import axios, { AxiosError } from 'axios';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import type {
  MediaMetadata,
  MediaFormat,
  Quality,
} from '@/store/useStore';

// ─────────────────────────────────────────────

const API_BASE =
  'http://127.0.0.1:5000/api/v1';

// ─────────────────────────────────────────────
// AXIOS
// ─────────────────────────────────────────────

export const apiClient = axios.create({

  baseURL: API_BASE,

  timeout: 120000,

  headers: {

    'Content-Type':
      'application/json',

    Accept:
      'application/json',
  },
});

// ─────────────────────────────────────────────
// ERROR HANDLER
// ─────────────────────────────────────────────

apiClient.interceptors.response.use(

  (response) => response,

  (
    error: AxiosError<{
      error?: string;
      errors?: Array<{
        msg: string;
      }>;
    }>
  ) => {

    const message =

      error.response?.data?.error ||

      error.response?.data?.errors?.[0]?.msg ||

      error.message ||

      'Something went wrong';

    return Promise.reject(
      new Error(message)
    );
  }
);

// ─────────────────────────────────────────────
// API
// ─────────────────────────────────────────────

export const api = {

  // ANALYZE

  async analyze(
    url: string
  ): Promise<MediaMetadata> {

    const { data } =
      await apiClient.post(
        '/analyze',
        { url }
      );

    return {

      ...data.data,

      fetchedAt:
        Date.now(),
    };
  },

  // DOWNLOAD

  async startDownload(params: {
    url: string;
    format: MediaFormat;
    quality: Quality;
    audioBitrate: number;
    title?: string;
  }): Promise<any> {

    console.log(
      'DOWNLOAD PARAMS:',
      params
    );

    const response =
      await apiClient.post(
        '/download',
        params
      );

    console.log(
      'DOWNLOAD RESPONSE:',
      response.data
    );

    return response.data;
  },

  // HISTORY

  async getHistory(
    page = 1,
    limit = 20
  ) {

    const { data } =
      await apiClient.get(
        '/history',
        {
          params: {
            page,
            limit,
          },
        }
      );

    return data.data;
  },

  // FORMATS

  async getFormats() {

    const { data } =
      await apiClient.get(
        '/formats'
      );

    return data.data;
  },
};

// ─────────────────────────────────────────────
// ANALYZE HOOK
// ─────────────────────────────────────────────

export function useAnalyze() {

  const queryClient =
    useQueryClient();

  return useMutation({

    mutationFn:
      api.analyze,

    onSuccess: (
      data
    ) => {

      queryClient.setQueryData(
        [
          'media',
          data.originalUrl,
        ],
        data
      );
    },

    onError: (
      err: Error
    ) => {

      console.log(err);

      toast.error(

        err.message ||

        'Analyze failed'
      );
    },
  });
}

// ─────────────────────────────────────────────
// DOWNLOAD HOOK
// ─────────────────────────────────────────────

export function useStartDownload() {

  return useMutation({

    mutationFn:
      api.startDownload,

    onSuccess: (
      data
    ) => {

      console.log(
        'DOWNLOAD SUCCESS:',
        data
      );

      const downloadUrl =

        data?.downloadUrl ||

        '';

      if (!downloadUrl) {

        toast.error(
          'Download URL not returned from backend'
        );

        return;
      }

      const fullUrl =
        `http://127.0.0.1:5000${downloadUrl}`;

      console.log(
        'FINAL URL:',
        fullUrl
      );

      // FORCE BROWSER DOWNLOAD

      const link =
        document.createElement(
          'a'
        );

      link.href =
        fullUrl;

      link.download =
        data?.filename ||
        'media';

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      toast.success(
        'Download started'
      );
    },

    onError: (
      err: Error
    ) => {

      console.log(
        'DOWNLOAD ERROR:',
        err
      );

      toast.error(

        err.message ||

        'Download failed'
      );
    },
  });
}

// ─────────────────────────────────────────────
// HISTORY
// ─────────────────────────────────────────────

export function useHistory(
  page = 1
) {

  return useQuery({

    queryKey: [
      'history',
      page,
    ],

    queryFn: () =>
      api.getHistory(
        page
      ),

    staleTime:
      30000,
  });
}

// ─────────────────────────────────────────────
// FORMATS
// ─────────────────────────────────────────────

export function useSupportedFormats() {

  return useQuery({

    queryKey: [
      'formats',
    ],

    queryFn:
      api.getFormats,

    staleTime:
      Infinity,
  });
}

// ─────────────────────────────────────────────
// URL VALIDATION
// ─────────────────────────────────────────────

export function isValidUrl(
  url: string
): boolean {

  try {

    const parsed =
      new URL(
        url.trim()
      );

    return [

      'http:',
      'https:',

    ].includes(
      parsed.protocol
    );

  } catch {

    return false;
  }
}

// ─────────────────────────────────────────────
// PLATFORM DETECTION
// ─────────────────────────────────────────────

export function detectPlatform(
  url: string
): string {

  const u =
    url.toLowerCase();

  if (
    u.includes(
      'youtube'
    ) ||

    u.includes(
      'youtu.be'
    )
  ) {
    return 'youtube';
  }

  if (
    u.includes(
      'instagram'
    )
  ) {
    return 'instagram';
  }

  if (
    u.includes(
      'tiktok'
    )
  ) {
    return 'tiktok';
  }

  if (
    u.includes(
      'twitter'
    ) ||

    u.includes(
      'x.com'
    )
  ) {
    return 'twitter';
  }

  if (
    u.includes(
      'facebook'
    ) ||

    u.includes(
      'fb.watch'
    )
  ) {
    return 'facebook';
  }

  if (
    u.includes(
      'vimeo'
    )
  ) {
    return 'vimeo';
  }

  if (
    u.includes(
      'reddit'
    )
  ) {
    return 'reddit';
  }

  if (
    u.includes(
      'dailymotion'
    )
  ) {
    return 'dailymotion';
  }

  if (
    u.includes(
      'pinterest'
    )
  ) {
    return 'pinterest';
  }

  return 'web';
}

// ─────────────────────────────────────────────
// PLATFORM LABEL
// ─────────────────────────────────────────────

export function getPlatformLabel(
  platform: string
): string {

  const map:
    Record<
      string,
      string
    > = {

    youtube:
      'YouTube',

    instagram:
      'Instagram',

    tiktok:
      'TikTok',

    twitter:
      'Twitter/X',

    facebook:
      'Facebook',

    vimeo:
      'Vimeo',

    reddit:
      'Reddit',

    dailymotion:
      'Dailymotion',

    pinterest:
      'Pinterest',

    web:
      'Web',
  };

  return (
    map[platform] ||
    'Web'
  );
}

// ─────────────────────────────────────────────
// FORMAT NUMBER
// ─────────────────────────────────────────────

export function formatNumber(
  n: number
): string {

  if (!n) {
    return '0';
  }

  if (
    n >= 1000000
  ) {

    return `${(
      n / 1000000
    ).toFixed(1)}M`;
  }

  if (
    n >= 1000
  ) {

    return `${(
      n / 1000
    ).toFixed(1)}K`;
  }

  return n.toString();
}

// ─────────────────────────────────────────────
// FORMAT BYTES
// ─────────────────────────────────────────────

export function formatBytes(
  bytes: number
): string {

  if (!bytes) {
    return '0 B';
  }

  const units = [
    'B',
    'KB',
    'MB',
    'GB',
  ];

  let value =
    bytes;

  let i = 0;

  while (

    value >= 1024 &&

    i <
      units.length - 1

  ) {

    value /= 1024;

    i++;
  }

  return `${value.toFixed(
    1
  )} ${units[i]}`;
}