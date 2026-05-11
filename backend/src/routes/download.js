import express from 'express';

import { spawn } from 'child_process';

import path from 'path';

import fs from 'fs';

import axios from 'axios';

const router =
  express.Router();

// ─────────────────────────────────────────────

const TEMP_DIR =
  path.join(
    process.cwd(),
    'temp',
    'downloads'
  );

fs.mkdirSync(
  TEMP_DIR,
  {
    recursive: true,
  }
);

// ─────────────────────────────────────────────

function safeFilename(
  name = 'media'
) {

  return name

    .replace(
      /[<>:"/\\|?*]+/g,
      ''
    )

    .replace(
      /\s+/g,
      '_'
    )

    .replace(
      /[^\w\-_.]/g,
      ''
    )

    .slice(0, 80);
}

// ─────────────────────────────────────────────

function isImageUrl(
  url = ''
) {

  return (

    url.includes('.jpg') ||

    url.includes('.jpeg') ||

    url.includes('.png') ||

    url.includes('.webp')
  );
}

// ─────────────────────────────────────────────
// DOWNLOAD ROUTE
// ─────────────────────────────────────────────

router.post(
  '/',
  async (
    req,
    res
  ) => {

    try {

      const {

        url,

        format = 'mp4',

        title = 'download',
      } = req.body;

      if (!url) {

        return res.status(400).json({

          success: false,

          error:
            'URL missing',
        });
      }

      console.log(
        'DOWNLOAD URL:',
        url
      );

      console.log(
        'FORMAT:',
        format
      );

      // ─────────────────────────────────────
      // IMAGE DOWNLOAD
      // ─────────────────────────────────────

      if (

        format === 'jpg' ||

        isImageUrl(url)
      ) {

        const cleanName =
          safeFilename(
            title
          );

        const filename =
          `${cleanName}.jpg`;

        const finalPath =
          path.join(
            TEMP_DIR,
            filename
          );

        const response =
          await axios({

            method: 'GET',

            url,

            responseType:
              'stream',
          });

        const writer =
          fs.createWriteStream(
            finalPath
          );

        response.data.pipe(
          writer
        );

        writer.on(
          'finish',
          () => {

            return res.json({

              success: true,

              filename,

              downloadUrl:
                `/downloads/${filename}`,
            });
          }
        );

        writer.on(
          'error',
          () => {

            return res.status(500).json({

              success: false,

              error:
                'Image download failed',
            });
          }
        );

        return;
      }

      // ─────────────────────────────────────
      // YT-DLP
      // ─────────────────────────────────────

      const ytdlpPath =
'yt-dlp';

      const cleanName =
        safeFilename(
          title
        );

      const outputTemplate =
        path.join(
          TEMP_DIR,
          `${cleanName}_%(title)s.%(ext)s`
        );

      let args = [];

      // ─────────────────────────────────────
      // AUDIO
      // ─────────────────────────────────────

      if (

        format === 'mp3' ||

        format === 'm4a'
      ) {

        args = [

          url,

          '-x',

          '--audio-format',
          format,

          '-o',
          outputTemplate,

          '--newline',

          '--force-overwrites',

          '--no-playlist',
        ];

      } else {

        // ─────────────────────────────────
        // SIMPLE STABLE VIDEO DOWNLOAD
        // ─────────────────────────────────

        args = [

          url,

          '-f',
          'b',

          '-o',
          outputTemplate,

          '--newline',

          '--force-overwrites',

          '--no-playlist',
        ];
      }

      console.log(
        'YT-DLP START'
      );

      console.log(args);

      const proc =
        spawn(
          ytdlpPath,
          args,
          {
            shell: true,
            windowsHide: true,
          }
        );

      let errorText =
        '';

      proc.stdout.on(
        'data',
        (data) => {

          console.log(
            data.toString()
          );
        }
      );

      proc.stderr.on(
        'data',
        (data) => {

          errorText +=
            data.toString();

          console.log(
            data.toString()
          );
        }
      );

      proc.on(
        'close',
        (code) => {

          console.log(
            'YT-DLP EXIT:',
            code
          );

          if (code !== 0) {

            return res.status(500).json({

              success: false,

              error:
                errorText ||
                'Download failed',
            });
          }

          // FIND FILE

          const files =
            fs.readdirSync(
              TEMP_DIR
            );

          const matchedFile =
            files.find(
              (f) =>
                f.startsWith(
                  cleanName
                )
            );

          if (!matchedFile) {

            return res.status(500).json({

              success: false,

              error:
                'Downloaded file missing',
            });
          }

          console.log(
            'FILE CREATED:',
            matchedFile
          );

          return res.json({

            success: true,

            filename:
              matchedFile,

            downloadUrl:
              `/downloads/${matchedFile}`,
          });
        }
      );

      proc.on(
        'error',
        (err) => {

          console.log(err);

          return res.status(500).json({

            success: false,

            error:
              err.message,
          });
        }
      );

    } catch (err) {

      console.log(err);

      return res.status(500).json({

        success: false,

        error:
          err.message,
      });
    }
  }
);

export default router;