# Himsagar Bhandari — personal site

A single-page portfolio built with Next.js (App Router), React, TypeScript, Tailwind CSS v4,
Motion and a small React Three Fiber scene. The design rationale is in [`DESIGN.md`](./DESIGN.md).

## Project structure

```
app/
  layout.tsx            Fonts (Instrument Serif + Manrope), metadata, Open Graph
  page.tsx              Page assembly, portrait detection, JSON-LD
  globals.css           Design tokens and the custom CSS layer
  api/contact/route.ts  Server-side contact endpoint (Resend)
  opengraph-image.tsx   Generated social preview image (1200×630)
  icon.svg, apple-icon.tsx, sitemap.ts, robots.ts, not-found.tsx
components/
  Hero.tsx              Name, layered portrait, "snow sea"
  sea/                  3D point field (shaders, R3F canvas) + SVG fallback
  Intro, Journey, Experience, Work, Education, Skills, Contact (+ Footer)
  Nav.tsx               Sticky nav, active section, progress bar, mobile menu
  motion.tsx            Reveal / MaskText / Rule primitives
content/
  site.ts               All copy: intro, journey, experience, education, contact
  projects.ts           Selected-work entries (currently placeholder slots)
  skills.ts             Skills and their experience labels
lib/
  bca-progress.ts       Date logic for the live BCA timeline (unit-tested)
  contact.ts            Shared form validation
tests/                  node:test unit tests
assets/fonts/           Instrument Serif TTFs for the OG image (SIL OFL)
```

## Run locally

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # BCA progress tests
npm run build && npm start
```

## Replace the photograph

1. Save the portrait as **`public/himsagar.jpg`**. A large original is fine; Next.js serves
   resized AVIF/WebP versions automatically.
2. Rebuild or restart. The site detects the file and replaces the placeholder.
3. If the crop sits wrong, edit `portrait.focus` in `content/site.ts` (CSS `object-position`,
   e.g. `"50% 20%"` moves the crop up).
4. On desktop, the end of "Bhandari" passes behind the photo and is redrawn as a thin outline over it.
   If the outline crosses the face, move the frame by changing `--p-left`, `--p-top`, `--p-w`
   and `--p-h` on `.hero` in `app/globals.css`.

## Add project screenshots

Each card in **Selected work** comes from `content/projects.ts`.

1. Put images in `public/work/<slug>/`, for example `cover.jpg` (4:3, about 1600×1200) and
   `01.jpg`, `02.jpg`.
2. Edit the entry:

```ts
{
  slug: "uiux-01",
  category: "uiux",           // "uiux" | "web" | "email"
  placeholder: false,
  title: "Real project name",
  year: "2026",
  summary: "One or two sentences on the problem and what you did.",
  role: "UI design, prototyping",
  tools: ["Figma"],
  cover: "/work/uiux-01/cover.jpg",
  gallery: [{ src: "/work/uiux-01/01.jpg", alt: "Checkout flow, mobile" }],
  link: "https://…",          // optional
}
```

Delete any placeholder slots you don't need. Cards and filters update automatically.

## Configure the contact form

The form posts to `/api/contact`, which sends mail through [Resend](https://resend.com).
The receiving address exists only in a server environment variable. It never appears in the
HTML, the JavaScript bundles or the metadata.

1. Create a Resend account and verify a sending domain (Resend → Domains). The domain you
   connect to this site is ideal.
2. Create an API key (Resend → API Keys).
3. Copy `.env.example` to `.env.local` and fill in:

```
RESEND_API_KEY=re_…
CONTACT_TO_EMAIL=the inbox that should receive messages
CONTACT_FROM_EMAIL=Portfolio <hello@your-domain.com>
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

For a quick test before your domain is verified, use `CONTACT_FROM_EMAIL=Portfolio <onboarding@resend.dev>`.
In that mode Resend only delivers to the email address of your own Resend account.

**Without these variables the form never pretends to succeed.** The visitor sees "The contact
form isn't connected yet, so your message was not sent", plus a LinkedIn link, and the server
logs which variables are missing.

The endpoint also validates input on the server, rejects bots with a hidden honeypot field,
rate-limits to 5 messages per IP per 10 minutes, escapes HTML, and sets `reply_to` to the
visitor so you can answer directly.

## Deploy (Vercel)

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository. The framework is detected
   as Next.js, so no build settings are needed.
3. Under **Settings → Environment Variables**, add the four variables above for Production.
4. Deploy. Redeploy after changing environment variables or adding the portrait.

Any Node host that runs `next build && next start` (Netlify, Render, a VPS) also works. The
contact route needs a server runtime, so a purely static export will not send mail.

## Connect a custom domain

1. In Vercel, open **Project → Settings → Domains** and add `yourdomain.com` (and `www.yourdomain.com`).
2. At your registrar, create the DNS records Vercel shows. Usually that is an `A` record for
   the root pointing to Vercel's IP and a `CNAME` for `www` pointing to Vercel's target. HTTPS is
   issued automatically.
3. Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` and redeploy, so canonical URLs, the sitemap and
   Open Graph use the domain.
4. To send contact mail from the same domain, add Resend's DNS records (SPF, DKIM and optionally DMARC).
   They live alongside the Vercel records.

## Notes

- **Skill labels** (`content/skills.ts`) are my reading of the brief. Change any `level` that
  doesn't match your own view.
- **BCA progress** is calculated in the browser from today's date (September 2026 → September
  2030, anchored to the 1st). It shows time elapsed, never credits completed, and handles the
  before-start and after-end states.
- **3D** loads only on screens 768 px and wider, with motion allowed, with WebGL available and
  without Save-Data. Everyone else gets static SVG ridgelines, and the three.js bundle is never
  downloaded. The canvas pauses when it is scrolled out of view.
- **Reduced motion**: reveals become instant, scroll-linked drift is off and the 3D is replaced
  by the static version.
