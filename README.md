# Turn Me Hampter

Minimalist, privacy-first web app styled like a sticker pack to turn photos into hampter illustrations & WhatsApp stickers.

## Features

- **Sticker-Pack Single-Viewport UI:** Fits cleanly in a single screen with die-cut sticker slots flanking the studio.
- **Bring Your Own Key (BYOK):** Works directly from the browser with **Google Gemini (Nano Banana)**, **OpenAI (GPT Image)**, and **OpenRouter** (plus custom model IDs), always attaching the hampter style reference sheet.
- **Zero-Key Mode:** Copy the prompt, download/copy the style reference, or download a combined `reference + your photo` sheet to paste into ChatGPT or Gemini.
- **WhatsApp Sticker Export:** One-click `512×512` WebP export automatically compressed under 100 KB.
- **Zero Server Storage:** Static build with no database — photos and API keys never touch a backend.

## Adding Your Sticker & Reference Images

1. **Side sticker pack:** Drop your sticker PNG/WebP files into `public/stickers/` and set each `src` in `src/data/stickers.ts`.
2. **Style reference sheet:** Drop your reference image at `public/hampter-ref.png` and set `REFERENCE_IMAGE_URL = '/hampter-ref.png'` in `src/data/prompt.ts`.

## Development

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run lint
npm run build
npm run preview
```

## Cloudflare Pages

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version:** `22`
