# Charlotte Connect — UI Overhaul Plan

**Audit Date:** February 1, 2026  
**Method:** Full site audit via Browser MCP (Homepage, Directory, Resource, Get Help, Spotlights)  
**Implementation:** Completed February 1, 2026

---

## Executive Summary

The site is currently **horrendous** primarily due to:

1. **Color scheme** — Monotonous dark purples/greys, poor contrast, single isolated orange accent
2. **Dark mode** — Incomplete implementation causes broken/mixed states when `prefers-color-scheme: dark` is used
3. **Readability** — Resource card titles and popular tags nearly invisible
4. **Visual hierarchy** — Flat, uninspired, lacks warmth and distinctiveness
5. **Inconsistency** — Light and dark elements mixed in dark mode

---

## 1. Color Scheme Overhaul

### Current Problems
- Heavy reliance on dark purple (#1e1b4b → #5b21b6) — somber, uninviting
- Single muted purple accent (#7C3AED) everywhere — monotonous
- Orange "Get Help" button feels jarring and disconnected
- Popular tags: muted red-purple on dark background = invisible
- "Charlotte" gradient text: light purple on dark purple = low contrast
- No warmth, no variety, no sense of "community" or "support"

### Proposed New Palette

**Primary: Warm, approachable, community-focused**

| Token | Current | Proposed | Rationale |
|-------|---------|----------|-----------|
| Primary | `#7C3AED` purple | `#2563EB` (blue) | Trust, stability, professional (used by many civic/health sites) |
| Secondary | `#F97316` orange | `#059669` (emerald) | Growth, support, hope — warmer than teal |
| Accent | `#0EA5E9` teal | `#7C3AED` (purple) | Used sparingly for highlights, not dominant |
| Hero bg | Dark purple gradient | Lighter gradient: `#1E40AF` → `#059669` or soft `#F8FAFC` with accent | Less heavy, more inviting |
| Body (light) | `#FAFAF9` | `#F8FAFC` (slate-50) | Slightly cooler, cleaner |
| Cards (light) | Purple tint | Pure white `#FFFFFF` with soft shadow | Clarity, hierarchy |

**Option A: Light-first (recommended)**  
Default to a light, clean, accessible theme. Community resource sites (211, United Way, government) typically use light backgrounds for trust and readability.

**Option B: Dual themes done right**  
If keeping dark mode: implement it fully with semantic variables, not scattered overrides. All components must have dark variants.

### Specific Color Fixes

1. **Hero**
   - Replace dark purple gradient with lighter options:
     - **Light hero:** Soft blue-grey gradient `#F1F5F9` → `#E2E8F0` with purple/blue accent strip
     - **Or:** Medium blue gradient `#3B82F6` → `#2563EB` (not black-ish)
   - "Charlotte" gradient: use white or near-white on dark hero; or bold blue on light hero
   - Popular tags: white/light text with clear underline or pill background — never muted on dark
   - Queen City badge: brighter, maybe gold/amber accent

2. **Header**
   - Light mode: white/very light grey, dark text
   - Dark mode: dark grey, light text — ensure liquid-glass actually shows
   - Active nav: clear pill with primary color background

3. **Cards (resource, category, event, step, spotlight)**
   - Light: white background, light grey border, soft shadow
   - Dark: `#292524` or similar, ensure text is `#F5F5F4` or lighter — **resource-card-name must be explicit**
   - Category left border: use primary color, not generic purple

4. **Buttons**
   - Primary: solid primary color, white text
   - Secondary: outline or lighter fill — ensure contrast
   - Consistent hover states (lift, shadow)

---

## 2. Dark Mode Fix (Critical)

### Current State
- `@media (prefers-color-scheme: dark)` overrides only ~15 selectors
- **Missing dark variants for:**
  - `.resource-card` — causes near-invisible titles
  - `.resource-card-name`, `.resource-card-desc`, `.resource-card-category`
  - `.page-main`
  - `.directory-toolbar`, `.search-input-wrapper`, `.search-input`, `.filter-select`
  - `.category-card` (home)
  - `.bento-item`, `.bento-grid`
  - `.hero` (stays dark purple — ok, but popular tags need fix)
  - Form inputs (submit, contact, newsletter)
  - `.spotlight-metrics-grid`, `.guide-steps`, `.faq-item`
  - Map container, compare bar, etc.

### Plan

**Option 1: Disable dark mode temporarily**  
Remove or comment out the dark mode block until we can implement it fully. Default to light theme only — ensures consistent, non-horrendous experience for all users.

**Option 2: Complete dark mode**  
Add dark variants for every component. Use CSS custom properties:

```css
:root {
  --bg-page: #F8FAFC;
  --bg-card: #FFFFFF;
  --text-primary: #0F172A;
  --text-secondary: #64748B;
  --border: #E2E8F0;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg-page: #0F172A;
    --bg-card: #1E293B;
    --text-primary: #F8FAFC;
    --text-secondary: #94A3B8;
    --border: #334155;
  }
}
```

Then refactor components to use these variables instead of hardcoded colors.

---

## 3. Component-by-Component Fixes

### Hero Section
- [ ] Rework background gradient — lighter or more vibrant
- [ ] Queen City badge: increase prominence (size, color, border)
- [ ] Hero title: ensure "Charlotte" has sufficient contrast
- [ ] Popular tags: white/light on dark, or dark on light — never muted
- [ ] Search bar: ensure visible, accessible focus state
- [ ] CTAs: clear hierarchy (primary vs secondary)

### Stats Section
- [ ] Light mode: white cards, colored numbers (already partially done)
- [ ] Dark mode: ensure cards have distinct background, numbers visible
- [ ] Add subtle animation on scroll (already in scroll.js?)

### How It Works (Step Cards)
- [ ] Light mode: white cards, good
- [ ] Dark mode: ensure background and text contrast
- [ ] Step numbers: consider colored circles

### Resource Directory
- [ ] **Resource cards — CRITICAL:** Fix title visibility
  - Light: dark text on white card
  - Dark: light text (#F5F5F4) on dark card (#292524), explicit `color` on `.resource-card-name`
- [ ] Category tags: sufficient contrast
- [ ] Search/filter bar: full dark mode support
- [ ] Compare, Share, Print links: visible in both modes

### Category Grid (Home)
- [ ] Light: white cards with left accent (done)
- [ ] Dark: ensure override exists and is correct

### Events, Testimonials, Guides, Spotlights
- [ ] Card components: same treatment as resource cards
- [ ] Section backgrounds: use semantic variables

### Get Help Page
- [ ] Section headings: clear hierarchy
- [ ] Phone numbers/links: accent color, hover state
- [ ] Consider card layout for each crisis category

### Forms (Submit, Contact, Newsletter)
- [ ] Input backgrounds and borders for both themes
- [ ] Focus states
- [ ] Error states (if any)

### Footer
- [ ] Dark mode: already overridden
- [ ] Ensure link contrast

---

## 4. Typography & Spacing

- [ ] Section titles: consistent size and weight
- [ ] Body text: ensure line-height and max-width for readability
- [ ] Card padding: consistent across card types
- [ ] Section padding: `--space-10` or `--space-12` between major sections

---

## 5. Functionality Audit (Per User Request)

| Page/Feature | Status | Notes |
|--------------|--------|-------|
| Home | ⚠️ | Hero contrast, popular tags, stats, categories need color fix |
| Directory | ❌ | Resource cards nearly unreadable in dark mode; search/filter styling |
| Resource detail | ⚠️ | Need to test with slug — showed "No resource selected" (URL may need `?slug=`) |
| Spotlights index | ⚠️ | Cards need dark mode; accent colors flat |
| Spotlight detail | 🔲 | Not audited — check second-harvest, crisis-assistance, classroom-central |
| Events | 🔲 | Not audited |
| Get Help | ⚠️ | Functional but stark; needs visual structure |
| Submit | 🔲 | Not audited |
| About | 🔲 | Not audited |
| Guides | 🔲 | Not audited |
| FAQ | 🔲 | Not audited |
| Testimonials | 🔲 | Not audited |
| Contact | 🔲 | Not audited |
| Map view | 🔲 | Not audited |
| Compare | 🔲 | Not audited |
| Share | 🔲 | Not audited |
| Print | 🔲 | Not audited |
| Search (voice, suggestions) | ⚠️ | UI exists; contrast in dark mode |
| Mobile nav | 🔲 | Not audited |

---

## 6. Implementation Order

1. **Phase 1 — Color scheme (light mode)**
   - Update `:root` tokens
   - Hero: new gradient, fix popular tags, fix "Charlotte" contrast
   - Header: light background, dark text
   - Cards: white background, proper shadows
   - Buttons: consistent primary/secondary

2. **Phase 2 — Dark mode**
   - Either disable it, or implement semantic variables and full coverage
   - Prioritize: resource-card, directory toolbar, page-main, category-card

3. **Phase 3 — Component polish**
   - Get Help: card layout for sections
   - Forms: full styling
   - Footer: minor tweaks

4. **Phase 4 — Remaining pages**
   - Audit Events, Submit, About, Guides, FAQ, Testimonials, Contact
   - Spotlight detail pages
   - Map, Compare, Share, Print

---

## 7. Quick Wins (Immediate Impact)

1. **Fix resource-card in dark mode** — add explicit `.resource-card-name { color: #f5f5f4 }` (and desc, category) inside dark media query
2. **Fix popular tags** — change to white or very light color in hero
3. **Lighten hero gradient** — or add overlay to improve text contrast
4. **Disable dark mode** — if user's OS uses dark preference, they get broken UI; disabling gives consistent light experience until we fix it properly

---

## 8. Design References

- **211 / United Way** — clean, light, blue primary, high contrast
- **Gov / civic sites** — white/light grey, blue accents, clear hierarchy
- **Healthcare** — often green (hope) or blue (trust)
- **Avoid** — dark purple dominance, low-contrast text, single accent used everywhere

---

*This plan should be executed in phases. Phase 1 (color scheme) will have the largest immediate impact.*
