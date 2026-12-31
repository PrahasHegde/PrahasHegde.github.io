# prahashegde.github.io

Personal portfolio of Prahas Hegde, AI engineer.
Built with **React 18 + TypeScript + Vite** and **d3-force** for the interactive work map.

## Editing content

All text lives in [`src/data/content.tsx`](src/data/content.tsx): profile, projects, experience, skills, about and interests.
Components in `src/components/` only handle layout and behaviour.

- **Add a project:** add an entry to `featured` (big cards) or `more` (grid). The two lead projects that share the top row, with a chart each, are listed in `LEADS` in `Work.tsx`. `tags` controls which filters show it.
- **Add it to the hero map:** add a leaf to `LEAVES` in `src/components/WorkGraph.tsx` with an angle between its neighbours.
- **Interest photos:** put an image in `public/interests/` (e.g. `hiking.jpg`) and set `photo: '/interests/hiking.jpg'` on that interest.
  Landscape images around 1200×900 px work best. Without a photo the card shows an illustration.
- **Travel blog link:** set `link: { label: 'Read the blog', href: 'https://…' }` on the `blog` interest.

## Features

- **Projects:** `featured` are the large cards; `more` are the tiles in the sliding rows (`line` is their summary). Clicking either opens a pop-up with the picture and the full text (`ProjectDialog` in `Work.tsx`, `src/dialog.css`). `photo` shows a photo instead of a drawing. The pop-up's highlights and tech stack live in `src/data/details.ts`; every project also needs a screenshot, photo or drawing. `video` puts a film in the pop-up (`.mp4`, `.webp` first picture and `.vtt` captions with the same name; `silent: true` for a film without sound or captions); it only downloads when someone presses play.
- **Focus cards** (`about.focus`): each opens a pop-up with the projects of its `groups`, picked by tag (`AreaDialog` in `Work.tsx`).
- **Project links:** `/?project=garmi` opens that project (its id without `p-`). The pop-up has a Copy link button.
- **Dark mode:** colours for both themes are tokens in `src/palette.css`; the grainy hero, deep panels and contact section are in `src/theme.css`.
- **Live demos** (`demos`): the window in `Stage.tsx`. `embed: true` runs the app inside the page and only works if the app sends no `X-Frame-Options` / `frame-ancestors` that blocks this site. Every app is contacted once from the visitor's browser to show its response time. Screenshots live in `public/demos/` as `name.webp` (1200×750) plus `name-720.webp` (720×450) and, for sharp displays, `name-2400.webp` (2400×1500, or set `small: true`).
- **What are you hiring for?** (`fits`): proof for each role.
- With a filter on, every match that has a screenshot or a drawing (`Scenes.tsx`, `Diagrams.tsx`) becomes a card; the rest stay as lines.
- `more` fills the two sliding rows under the cards (`Rail.tsx`, `src/rail.css`).
- **Copy summary for a colleague** (contact section): a plain-text candidate summary for an email or ATS.
- `src/polish.css` holds the final layer of depth, spacing and hover effects.
- `Scenery.tsx` draws the motif (a rounded square and nested arches) behind the hero and in the contact section. `src/scenery.css` holds the nav and phone fixes, `src/layout.css` the page rhythm.
- **Map of my work** (hero, default tab): an interactive, draggable map. Click a project or role to open it,
  or a focus area to filter the project list.
- **Ask my portfolio** (hero, second tab): a retrieval engine over the site's own content that runs in the browser
  (`src/lib/ask.ts`). Curated answers for common recruiter questions, BM25 for everything else, citations
  that jump to the source section, a visible retrieval trace, and an explicit refusal when the site doesn't
  mention something. No LLM, nothing invented. To add an answer, add an entry to `intents`.
- Filterable project grid with layout animations
- Command palette: `Ctrl K`, `⌘K` or `/`
- Light and dark theme (`?theme=light` / `?theme=dark` forces one)
- **Save CV:** downloads `public/Prahas-Hegde-CV.pdf`, a two-page CV laid out in `Cv.tsx` and `src/cv.css`. After changing
  experience, education, skills or `cv` in `content.tsx`, run `npm run cv` to rebuild the PDF, then commit it
- Scroll progress bar, reduced-motion support, keyboard navigation
- SEO: JSON-LD `Person` schema, Open Graph tags, `sitemap.xml`, `robots.txt`, `<noscript>` fallback

## Develop

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check and build to dist/
```

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`, which builds the site and deploys `dist/` to GitHub Pages.
In the repository, **Settings → Pages → Source** must be set to **GitHub Actions**.
