import type { NextConfig } from 'next';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

/**
 * Copies the OCR engine (worker, WASM core, language data) from node_modules into
 * public/tesseract so Photo2Text serves everything from its own domain.
 * It runs whenever Next.js loads this config (dev and build), so no extra script is needed.
 * Keep LANGS in sync with lib/ocr.ts (LANGUAGES) and the @tesseract.js-data/* dependencies.
 */
const LANGS = ['eng', 'spa', 'fra', 'deu', 'por', 'ita', 'nld', 'rus', 'ara', 'hin', 'ben', 'tur', 'chi_sim', 'jpn', 'kor'];

function ensureOcrAssets() {
  const root = process.cwd();
  const nm = join(root, 'node_modules');
  const out = join(root, 'public', 'tesseract');
  const marker = join(out, '.ready');
  if (existsSync(marker)) return;
  const copy = (src: string, dest: string) => {
    if (!existsSync(src)) throw new Error(`[photo2text] Missing ${src}. Run "npm install" first.`);
    cpSync(src, dest);
  };
  mkdirSync(join(out, 'core'), { recursive: true });
  mkdirSync(join(out, 'lang'), { recursive: true });
  copy(join(nm, 'tesseract.js', 'dist', 'worker.min.js'), join(out, 'worker.min.js'));
  for (const f of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js']) {
    copy(join(nm, 'tesseract.js-core', f), join(out, 'core', f));
  }
  for (const l of LANGS) {
    copy(join(nm, '@tesseract.js-data', l, '4.0.0_best_int', `${l}.traineddata.gz`), join(out, 'lang', `${l}.traineddata.gz`));
  }
  writeFileSync(marker, 'ok');
}

/**
 * Safety net for uploads that lose folders (e.g. GitHub's web file picker cannot upload folders).
 * If app/, components/, lib/ or public/ are missing, they are restored from photo2text-source.tgz.
 * When the folders are present (normal case) this does nothing.
 */
function restoreSourceFolders() {
  const root = process.cwd();
  const missing = !(existsSync(join(root, 'app')) || existsSync(join(root, 'src', 'app'))) || !existsSync(join(root, 'components')) || !existsSync(join(root, 'lib')) || !existsSync(join(root, 'public', 'og-image.png'));
  const archive = join(root, 'photo2text-source.tgz');
  if (!missing || !existsSync(archive)) return;
  console.warn('[photo2text] Source folders are missing. Restoring them from photo2text-source.tgz ...');
  execFileSync('tar', ['-xzf', archive, '-C', root], { stdio: 'inherit' });
}

restoreSourceFolders();
ensureOcrAssets();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Camera is only used when the visitor taps "Take Photo".
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
        ],
      },
      {
        // OCR engine files never change between deploys of the same package version.
        source: '/tesseract/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
