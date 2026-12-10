# Turn Me Hampter

Minimalist, privacy-first web app to turn photos into hampter-style illustrations & WhatsApp stickers.

## Features

- **Bring Your Own Key (BYOK):** Works directly from the browser with **Google Gemini (Nano Banana)**, **OpenAI (GPT Image)**, and **OpenRouter** (plus custom model IDs).
- **Zero-Key Mode:** Copy the prompt, download/copy the hampter style reference, or download a combined `reference + your photo` sheet to paste straight into ChatGPT or Gemini.
- **WhatsApp Sticker Export:** One-click `512×512` WebP export automatically compressed under 100 KB.
- **Zero Server Storage:** Static build with no database — photos and API keys never touch a backend.

## Swapping in Your Real Images

1. **Before & After examples:** Replace the placeholder files in `public/examples/` and update paths/captions in `src/data/examples.ts`.
2. **Style reference sheet:** Drop your real reference sheet in `public/hampter-ref.png` and update `REFERENCE_IMAGE_URL` in `src/data/prompt.ts`.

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
