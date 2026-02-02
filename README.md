# Charlotte Connect

**Your Guide to the Queen City's Resources** — TSA Webmaster 2026

A community resource hub for Charlotte, NC, with 40+ resources (scalable to 300+) across 12 categories. Includes events, guides, testimonials, get-help quick links, FAQ, and full UI overhaul (hero, display font, dark mode).

## Phase 1

- **Data:** `data/resources.json` (40+ resources including 3 spotlights), `data/categories.json` (12 categories with subcategories).
- **Design system:** `css/main.css` — tokens (colors, typography, spacing), layout, header, footer, buttons.
- **Pages:** Home, Directory, Resource detail (?slug=), 3 Spotlights, Submit, About, Offline.
- **JS:** `js/main.js`, `js/directory.js`, `js/resource.js`, `js/submit.js`.

## Phase 2

- **Smart Search:** `js/search.js` — Levenshtein fuzzy matching, synonym expansion, search history (localStorage), auto-suggestions.
- **Directory:** Search, category filter, grid/list view, URL state `?q=`, `?category=`, `?view=grid|list`. Resource cards.
- **Resource detail:** Save and Add to Compare buttons (localStorage), dynamic page title.

## Phase 3

- **Map:** `js/map.js` — Leaflet map with CartoDB Voyager tiles, centered on Charlotte. **Marker clustering** (Leaflet.markercluster). **Category-colored markers** and rich popups (name, category, distance from user, description, phone, View Details, Directions). **Heat layer** toggle (resource density; leaflet.heat). **Radius search:** click map to set center, slider for radius (0.3–10 mi), “Find Resources” shows results in a panel with links. **Geolocation:** user location marker and “My location” recenter button. Map view in directory: third view toggle (grid / list / map); URL `?view=map`; map shows current search/filter results; switching search/filter updates markers.

## Phase 4 (Polish & Differentiation)

- **Liquid glass:** `.liquid-glass` on hero search, resource cards, and **site header** (all pages) with backdrop blur and header-specific overrides.
- **3D cards:** `js/card3d.js` — cursor-follow tilt and shine on `.resource-card` and `.category-card`; init on directory results, index category grid, and home recommendations.
- **Scroll effects:** `js/scroll.js` — stat counter animation (IntersectionObserver), category card stagger on scroll, **scroll indicator** that fades when user scrolls.
- **Bento grid & category grid:** Home page bento layout (spotlights, stats, popular categories) and 12-category grid with stagger.
- **Personalization:** `js/personalization.js` — profile (saved resources, view history, favorite categories), **recommendations** on home from `charlotte_savedResources` + view history + favorite categories; category clicks tracked.
- **Voice search:** `js/voice.js` — SpeechRecognition button on directory search and **hero search** (index).
- **Accessibility score:** `js/accessibility-score.js` — score from accessibility features; badge on resource detail and cards.
- **Compare:** `js/compare.js` — compare bar (fixed bottom), add/remove, comparison modal table; `window.allResources` set by directory and resource page for modal.
- **Share:** `js/share.js` — share dialog with copyable link and QR; lists stored in localStorage; **`shared.html`** loads shared list by `?id=` and shows resource links (expiry supported).
- **Print:** `js/print.js` — print-friendly window with resource cards and QR codes.

## Run locally

Fetch for `data/resources.json` requires HTTP. Serve the project root with a local server:

```bash
# Option 1
npx serve .

# Option 2
python3 -m http.server 8000
```

Then open `http://localhost:3000` (serve) or `http://localhost:8000` (Python).

## Structure

```
Webmaster2026/
├── index.html
├── directory.html
├── resource.html
├── shared.html
├── events.html
├── how-it-works.html
├── get-help.html
├── testimonials.html
├── guides.html
├── guide.html
├── faq.html
├── references.html
├── contact.html
├── submit.html
├── about.html
├── offline.html
├── css/
│   └── main.css
├── js/
│   ├── main.js
│   ├── directory.js
│   ├── resource.js
│   ├── submit.js
│   ├── events.js
│   ├── testimonials.js
│   └── guides.js
├── data/
│   ├── resources.json
│   ├── categories.json
│   ├── events.json
│   ├── testimonials.json
│   └── guides.json
├── spotlight/
│   ├── index.html
│   ├── second-harvest.html
│   ├── crisis-assistance.html
│   └── classroom-central.html
├── images/
├── icons/
└── fonts/
```

## Content & UI Overhaul (Plan)

- **Data:** `data/events.json` (10 events), `data/testimonials.json` (8), `data/guides.json` (5 guides). Resources expanded to 40+; categories have subcategories.
- **New pages:** `events.html` (events list + filter), `how-it-works.html` (3 steps), `get-help.html` (crisis/211/food/housing quick links), `testimonials.html`, `spotlight/index.html`, `guides.html`, `guide.html?slug=`, `faq.html`, `references.html`, `contact.html`.
- **Hero (home):** Full-bleed gradient background, Queen City badge, display font (Fraunces), popular search tags, CTAs (Browse Directory, Get Help Now), scroll indicator.
- **Home:** How It Works (3 steps), Upcoming Events (from events.json), newsletter signup block.
- **About:** Mission, How We Verify, Team, Updates. **Submit:** What happens next?, How we verify. **Spotlights:** Enriched with narrative, impact metrics, services list, how to get help.
- **Nav/footer:** Events, Spotlights index, Get Help, How It Works, Testimonials, Guides, FAQ, References, Contact on all pages.
- **UI:** Display font for headings; focus-visible outline on interactive elements; dark mode via `prefers-color-scheme: dark`.

## Next (Phase 5)

PWA (service worker, manifest, install prompt), performance tuning.
