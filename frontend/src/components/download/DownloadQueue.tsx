'use client';

import { useDownloads } from '@/store/useStore';

import {
  Download,
} from 'lucide-react';

export function DownloadQueue() {

  const downloads =
    useDownloads();

  if (
    !downloads ||
    downloads.length === 0
  ) {
    return null;
  }

  return (

    <div className="space-y-3">

      {
        downloads.map((item) => (

          <div
            key={item.id}
            className="glass-card p-4 flex items-center gap-4"
          >

            {
              item.thumbnail && (
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-20 h-14 object-cover rounded-lg"
                />
              )
            }

            <div className="flex-1 min-w-0">

              <h4 className="font-medium truncate">

                {item.title}

              </h4>

              <p className="text-sm text-gray-400">

                {item.format.toUpperCase()}
                {' • '}
                {item.quality}

              </p>

            </div>

            {
              item.downloadUrl && (
                <a
                  href={item.downloadUrl}
                  download
                  className="p-2 rounded-lg border"
                >
                  <Download size={18} />
                </a>
              )
            }

          </div>
        ))
      }

    </div>
  );
}