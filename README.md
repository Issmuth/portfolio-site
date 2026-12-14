# Ismael Muzemil portfolio site

A Next.js site built around analogue pieces: a split-flap board with synthesised flap sound, a rotary selector knob, punchable project tickets, a typed index card, a split-flap Addis Ababa clock, Dymo labels and push-key contact buttons.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

## Edit the content

Everything you'd want to change (intro, knob rows, projects, timeline, tools, links, email) is in `lib/content.ts`.

## Deploy

`npm run build` writes a plain static site to `out/`, so it works on Vercel, Netlify, Cloudflare Pages or GitHub Pages.
