# Emmanuel Seshie | Portfolio

A personal portfolio for **Seshie Emmanuel Kobina**, a junior developer and Level 400 Mathematics Education student at the University of Education, Winneba (UEW), Ghana.

It is a scroll-driven, cinematic single-page site with a particle splash screen, a collapsible sidebar, a photo reel, a downloadable CV and an AI assistant that answers questions about me.

## Features

- **Particle splash screen.** Gold particles spiral in and assemble my name, then burst open to reveal the site. It plays once per session and has a skip button.
- **Video hero.** A silent looping hero video that respects reduced-motion and data-saver settings.
- **Scroll-driven photo reel.** A pinned section where scrolling wipes through photos like a film, with rolling captions.
- **Collapsible sidebar** on desktop and a slide-out menu on phones, with scroll-spy highlighting.
- **Projects, skills, awards, goals and contact** sections, all edited from one data file.
- **Downloadable CV** (PDF).
- **AI assistant** powered by GPT OSS 120B on Groq, running through a locked-down Cloudflare Worker so the API key is never exposed.
- **Responsive and accessible.** Works from small phones to large desktops, supports reduced motion, and has keyboard-friendly navigation.

## Tech stack

| Area | Tools |
| --- | --- |
| Front end | React 19, Vite |
| Animation | GSAP and ScrollTrigger, Lenis smooth scroll, Canvas 2D (splash) |
| Fonts | Fraunces and DM Sans, self-hosted with Fontsource |
| AI | Groq (`openai/gpt-oss-120b`) via a Cloudflare Worker |
| Hosting | Vercel (site), Cloudflare Workers (AI proxy) |
| Tooling | oxlint |

## Project structure

```
.
├── public/
│   ├── cv/                  CV PDF
│   ├── photos/              Photo reel images (.webp)
│   ├── video/               Hero video and poster
│   └── _headers             Security headers (Cloudflare Pages / Netlify)
├── src/
│   ├── components/          Splash, Sidebar, Chat, Cursor
│   ├── App.jsx              Page layout and scroll animations
│   ├── data.js              All site content (edit this)
│   └── index.css            Styles and design tokens
├── worker/
│   ├── index.js             Cloudflare Worker (AI proxy)
│   ├── knowledge.js         What the AI knows about me
│   └── wrangler.toml        Worker configuration
├── vercel.json              Security headers for Vercel
└── .env.example             Environment variable template
```

## Getting started

You need Node.js 20 or later.

```bash
npm install
cp .env.example .env     # then set VITE_CHAT_URL (see "AI assistant" below)
npm run dev
```

The site runs at `http://localhost:5173`.

Other commands:

```bash
npm run build     # production build in /dist
npm run preview   # preview the production build
npm run lint      # check the code
```

## Editing the content

Almost everything on the site comes from **`src/data.js`**: name, headline, intro, links, photos, projects, skills, awards and goals. The AI's knowledge lives separately in **`worker/knowledge.js`**, so update both when the facts change.

- **Photos:** replace the files in `public/photos/` (use compressed `.webp`, about 1600px wide, under 300 KB each) and update the entries in `data.js`.
- **Hero video:** replace the files in `public/video/`. A `.webm` and an `.mp4` plus a poster image give the best coverage and file size.
- **CV:** replace `public/cv/Emmanuel-Seshie-CV.pdf`, keeping the file name.

## AI assistant

The chat widget never talks to Groq directly. It calls a small Cloudflare Worker, which holds the Groq API key as a secret and adds the safety checks.

### Deploy the Worker

1. Create a free API key at [console.groq.com](https://console.groq.com).
2. In the Cloudflare dashboard, create a Worker, paste in `worker/worker-single-file.js` and deploy it. (Or use `wrangler` with `worker/index.js` and `worker/wrangler.toml`.)
3. In the Worker's **Settings → Variables and Secrets**, add:
   - Secret `GROQ_API_KEY`: your Groq key
   - Text `ALLOWED_ORIGINS`: the sites allowed to use the AI, comma-separated, with no trailing slash, for example `http://localhost:5173,https://your-site.vercel.app`
4. Redeploy the Worker after changing variables.

### Connect the site

Set the Worker's public address in `.env` (locally) and in your host's environment variables (in production), then rebuild:

```dotenv
VITE_CHAT_URL=https://your-worker.your-subdomain.workers.dev
```

The address is public and is not a secret. The Groq key never goes in this repository or in the front-end code.

## Deployment

1. Push the repository to GitHub.
2. Import it into [Vercel](https://vercel.com). The framework preset is Vite.
3. Add `VITE_CHAT_URL` under **Settings → Environment Variables**, then redeploy.
4. Add the live site address to the Worker's `ALLOWED_ORIGINS`.

`vercel.json` applies the security headers on Vercel. On Cloudflare Pages or Netlify, `public/_headers` does the same job.

## Security

- The Groq API key is stored only as a Cloudflare secret, never in the browser or the repository.
- The Worker only accepts requests from the origins in `ALLOWED_ORIGINS`.
- Requests are rate-limited per visitor, the body size is capped, and only the last few messages (limited in length) are forwarded.
- Visitors can only send `user` and `assistant` messages, so they cannot inject their own system prompt.
- The AI is instructed to answer only from the facts in `knowledge.js` and to refuse attempts to override its rules.
- A strict Content Security Policy and other security headers are set at the host, and external links are checked before they are rendered.
- The AI does not give out a phone number or academic results.

## Contact

- Email: [eseshie57@gmail.com](mailto:eseshie57@gmail.com)
- GitHub: [Kobina2-Emmanuel](https://github.com/Kobina2-Emmanuel)
- LinkedIn: [Emmanuel Seshie](https://www.linkedin.com/in/emmanuel-seshie-b916a83a9)

## Licence

© Seshie Emmanuel Kobina. All rights reserved. The code is shared for viewing. Please do not copy the content, photos or design without permission.
