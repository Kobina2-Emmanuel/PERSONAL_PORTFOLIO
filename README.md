# Emmanuel's Portfolio

Vite + React, GSAP ScrollTrigger, Lenis smooth scroll, and a Groq AI chat behind a Cloudflare Worker.

## Run it

```bash
npm install
npm run dev
```

## Make it yours

0. The hero video lives in `public/video` (`hero.webm`, `hero.mp4` and the `hero-poster.webp` still frame). To swap it, re-encode your clip without sound and keep the same file names, for example:
   `ffmpeg -i in.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 29 -movflags +faststart public/video/hero.mp4`
   The video is skipped (poster shown instead) for visitors who use data saver or reduced motion.

1. Edit `src/data.js` (anything marked TODO), and `worker/knowledge.js` so the AI knows the same facts.
2. Your photos are in `public/photos/photo-1.webp` to `photo-5.webp`. To swap one, replace the file. Compress them to .webp (about 1600px wide, under 300 KB each), then update the file names in `src/data.js`.
3. Keep your phone number out of both files.

## Deploy the AI chat (keeps your Groq key safe)

```bash
cd worker
npx wrangler login
npx wrangler secret put GROQ_API_KEY     # paste your key; it is stored only on Cloudflare
npx wrangler deploy
```

Then put the Worker URL in `.env` as `VITE_CHAT_URL` (see `.env.example`), and add your real site address to `ALLOWED_ORIGINS` in `worker/wrangler.toml`.

## Deploy the site

Build with `npm run build` and deploy the `dist` folder to Cloudflare Pages. The `_headers` file adds security headers (CSP and others) automatically.
