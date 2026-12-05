# MIND FORGE

**Shape Ideas. Engineer Intelligence.**

MIND FORGE turns a plain-language idea into a structured, professional prompt for ChatGPT, Claude, Gemini or any model. Everything runs in the browser: no backend, no API keys, no tracking.

## Features

- **Prompt builder**: describe a goal, choose a category (8), AI platform (4) and style (5), then forge it.
- **Local prompt engine** (`src/lib/forge.js`): category-specific expert roles, steps, constraints and output formats, plus focus signals detected from your wording (e-commerce, social media, PDF analysis, job applications and more). Each platform gets its own format: XML tags for Claude, Markdown for ChatGPT, Persona/Task/Context/Format for Gemini, labelled sections for Universal.
- **Editor panel**: typewriter reveal (skippable), editable result, copy to clipboard, regenerate (rotates persona and phrasing), clear, save, character count.
- **Explore**: 8 ready-made starting points that load into the builder.
- **History**: saved in `localStorage`; reuse, copy, delete or clear.
- Light and dark themes, responsive down to 360px, respects `prefers-reduced-motion`.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the build
```

## Deploy to Vercel

Import the folder or repository in Vercel. It detects Vite automatically:

- Build command: `npm run build`
- Output directory: `dist`

No environment variables are needed.

## Structure

```
src/
  App.jsx              state, forging flow, section tracking
  styles.css           design tokens, layout, animations
  lib/forge.js         prompt engine (templates, styles, platform formats)
  lib/examples.js      Explore presets
  lib/storage.js       localStorage hook, reduced-motion hook, clipboard helper
  components/          Nav, Hero, Builder, Output, Explore, History, Footer,
                       Segmented, Magnetic, Reveal, Spotlight, Logo
```
