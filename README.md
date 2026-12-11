# Become Hampter

A minimalist, privacy-first web app styled like a sticker pack that turns photos into hampter illustrations and WhatsApp stickers.

Live at [becomehampter.jeroen-bolhuis.nl](https://becomehampter.jeroen-bolhuis.nl).

## Features

- **Sticker-Pack UI:** Single-viewport studio flanked by die-cut hampter stickers, before/after comparison, and a local recent history tray.
- **Bring Your Own Key (BYOK):** Calls **OpenAI (GPT Image)**, **Google Gemini (Nano Banana)**, or **OpenRouter** directly from the browser with live model discovery and the 3x3 hampter style reference sheet attached.
- **Zero-Key Mode:** Copy the prompt, download or copy the style reference sheet, and paste straight into ChatGPT or Gemini.
- **WhatsApp Sticker Export:** One-click `512x512` rounded WebP sticker export automatically compressed under 100 KB, plus full PNG download and clipboard copy.
- **Zero Backend:** Static client-side build with no database or server proxy. Photos, generated stickers, and API keys stay in your browser.

## Tech Stack

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4, Lucide icons
- Oxlint
- Cloudflare Workers Static Assets

## Project Structure

```text
src/
├── components/   # Studio UI, dropzone, provider panel, result card, sticker slots
├── data/         # Prompt template, sticker pack manifest, before/after examples
├── hooks/        # Live model discovery and transient UI state hooks
├── lib/
│   ├── providers/  # Provider catalog, live model discovery, and API clients
│   ├── imageUtils.ts
│   └── storage.ts
├── App.tsx
└── types.ts
```

## Development

```bash
npm install
npm run dev
```

## Lint & Build

```bash
npm run lint
npm run build
npm run preview
```

## Customization

- **Side stickers:** Add PNG or WebP stickers to `public/stickers/` and register them in `src/data/stickers.ts`.
- **Style reference:** Replace `public/hampter-ref.png` or update `REFERENCE_IMAGE_URL` in `src/data/prompt.ts`.
- **Examples:** Add before/after pairs in `public/examples/` and list them in `src/data/examples.ts`.

## Deployment

Pushes to `main` deploy to Cloudflare Workers through the GitHub Actions **Deploy production** workflow. It uses the `CLOUDFLARE_API_TOKEN` secret and `CLOUDFLARE_ACCOUNT_ID` variable from the **Production** environment, then verifies the live commit marker and homepage. `npm run check` runs lint, the build, and a Wrangler dry run.

To deploy manually with authenticated Wrangler credentials:

```bash
npm run build
npx wrangler deploy
```
