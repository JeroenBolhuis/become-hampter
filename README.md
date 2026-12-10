# Become Hampter

Minimalist, privacy-first web app styled like a sticker pack to turn photos into hampter illustrations and WhatsApp stickers.

## Features

- **Sticker-Pack Single-Viewport UI:** Fits cleanly on one screen with die-cut sticker slots flanking the studio.
- **Bring Your Own Key (BYOK):** Calls **OpenAI (GPT Image)**, **Google Gemini (Nano Banana)**, or **OpenRouter** directly from your browser with automatic model discovery and the hampter style reference sheet attached.
- **Zero-Key Mode:** Copy the prompt, download or copy the style reference, and paste into ChatGPT or Gemini.
- **WhatsApp Sticker Export:** One-click `512×512` WebP export automatically compressed under 100 KB.
- **Zero Server Storage:** Static build with no database. Photos and API keys never touch a backend.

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

## Cloudflare Deployment

Configured for Cloudflare Workers Static Assets in `wrangler.jsonc`:

```bash
npm run build
npx wrangler deploy
```
