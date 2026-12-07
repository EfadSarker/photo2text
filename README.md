# Photo2Text

Free online **Image to Text (OCR)** converter. Upload a photo, screenshot or scan, or take a picture with your camera, then edit, copy or download the extracted text. No account, no limits, no paid features.

- **Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Tesseract.js (WebAssembly) · Lucide icons
- **OCR runs in the browser.** Images are never uploaded to a server. The OCR worker, WASM core and language data are self-hosted from `/tesseract/*` on your own domain (no third-party CDN).
- **Brand colors:** `#bb0f11` (primary), `#161617` (dark), `#ffffff` (white)

## Features

Upload + drag and drop + paste (Ctrl/Cmd+V) · live camera capture (rear camera preferred) with retake/confirm · image preview with dimensions and remove · 15 OCR languages (English default) · real Tesseract LSTM OCR in a Web Worker with progress and cancel · editable result with Copy, Select All, Download TXT, Clear, word and character counts · invalid-file and OCR error handling · responsive, accessible UI · SEO: metadata, canonical, Open Graph, Twitter card, sitemap, robots, JSON-LD (`WebApplication`).

## Requirements

Node.js 18.18+ (20 or 22 recommended) and npm.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check:

```bash
npm run build
npm start
```

`npm run dev` and `npm run build` automatically run `scripts/copy-ocr-assets.mjs` first. It copies the OCR worker, WASM core and language files from `node_modules` into `public/tesseract/` (git-ignored). Do not skip this step if you run `next` directly: use `npm run prepare-ocr` once.

> The camera needs a secure context: `https://` or `http://localhost`. On other plain-http addresses the **Take Photo** button falls back to the phone's native camera picker.

## Deploy: GitHub, then Vercel

1. Unzip the project and create an empty GitHub repository.
2. From the project folder:
   ```bash
   git init
   git add .
   git commit -m "Photo2Text"
   git branch -M main
   git remote add origin https://github.com/<you>/photo2text.git
   git push -u origin main
   ```
3. In [Vercel](https://vercel.com/new) choose **Add New → Project**, import the repository. Framework preset: **Next.js**. Keep the default build command (`npm run build`) and install command.
4. Add the environment variable **`NEXT_PUBLIC_SITE_URL`** = your final public URL (for example `https://www.photo2text.com`). It sets canonical URLs, the sitemap, `robots.txt` and Open Graph URLs. Without it, the fallback `https://photo2text.vercel.app` is used.
5. Click **Deploy**. After adding a custom domain, update `NEXT_PUBLIC_SITE_URL` and redeploy.
6. Submit `https://<your-domain>/sitemap.xml` in Google Search Console.

## Project structure

```
app/            layout.tsx (metadata, JSON-LD) · page.tsx · globals.css · robots.ts · sitemap.ts · icon.svg
components/     Header · Hero · OCRProcessor · ImageUploader · CameraCapture · ImagePreview ·
                ExtractedText · HowItWorks · Features · SeoContent · FAQ · Footer · Logo
lib/            ocr.ts (Tesseract worker) · image-processing.ts (preprocessing) · utils.ts · site.ts
scripts/        copy-ocr-assets.mjs
public/         favicon.ico · og-image.png   (public/tesseract is generated)
```

## How OCR accuracy is protected

- Tesseract LSTM engine with the `best_int` language models.
- Preprocessing only changes the pixels sent to the engine: EXIF orientation fix, resize (small images upscaled, huge ones capped at about 8 MP), grayscale, contrast stretch, median noise reduction (camera photos, or when salt-and-pepper noise is detected) and Otsu thresholding for low-contrast images.
- The recognised text is returned as is. Only trailing whitespace is trimmed. There is no autocorrect, rewriting or AI generation, and the output is editable so users can fix misreads.
- OCR is not perfect: blur, glare, tiny text, decorative fonts, handwriting and a wrong language setting reduce accuracy. The site does not claim 100% accuracy.

## Privacy notes (match the implementation)

- Images and text are processed in the visitor's browser and are not sent to or stored on the server. Object URLs and the OCR worker are released when the image is removed or the page is left.
- No analytics, cookies or third-party scripts are included. The hosting provider may keep ordinary request logs.

## Adding or removing OCR languages

1. `npm install @tesseract.js-data/<code>` (language codes: https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html).
2. Add the code to `LANGS` in `scripts/copy-ocr-assets.mjs` and to `LANGUAGES` in `lib/ocr.ts`.

## SEO notes

- Title, description and keywords follow the brief. Canonical points to `/`.
- FAQ structured data (`FAQPage`) is intentionally **not** added: Google limits FAQ rich results to well-known government and health sites, so it would add no benefit.
- Add your own `public/og-image.png` (1200×630) and `public/favicon.ico` to replace the generated ones.

## Browser support

Current Chrome, Edge, Firefox and Safari (including Chrome on Android and Safari on iOS 16.4+). TIFF files only open in browsers that can decode TIFF (for example Safari). HEIC photos are not supported by most browsers; iOS usually converts them to JPEG on upload.

## Manual test checklist

Upload a JPG/PNG/WEBP · drag and drop · mobile gallery · camera permission allowed and denied · capture, retake, confirm · remove image · language change · edit text · Copy · Download TXT · counts · Clear · several conversions in a row · invalid file · very large image · 375px and desktop layouts · `npm run build`.

## License

Project code: yours to use. Tesseract.js, Tesseract and the language data are Apache-2.0 licensed.
