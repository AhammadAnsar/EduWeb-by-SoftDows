# Institutional Public Website Design System

**Project**: Bangladesh Secondary School Institutional Portal & Official Forms Suite  
**Aesthetic Direction**: Modern Academic Broadsheet & Institutional Minimalism  
**Primary Inspiration**: World-class academic institutions (Oxford, MIT, Harvard editorial discipline adapted for Bangladesh Bengali-first public education)

---

## 1. Color System (Strict 60-30-10 Budget)

All public-facing pages obey a **Crisp Neutral + 1 Institutional Accent** discipline. Multi-stop purple, violet, indigo, fuchsia, or candy gradients are permanently prohibited.

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Canvas (60%)** | `--pub-bg-canvas` | `#FFFFFF` | Main reading surface, editorial articles, form sheets |
| **Subtle Surface** | `--pub-bg-subtle` | `#F8FAFC` | Alternating section bands, table headers, input fills |
| **Muted Surface** | `--pub-bg-muted` | `#F1F5F9` | Segmented controls, secondary subtle containers |
| **Hairline Border (30%)** | `--pub-border` | `#E2E8F0` | 1px structural rules separating sections & lists |
| **Strong Border** | `--pub-border-strong` | `#CBD5E1` | Interactive inputs, focused form cards |
| **Ink Primary** | `--pub-ink-primary` | `#0F172A` | Headlines, primary body emphasis, table values |
| **Ink Secondary** | `--pub-ink-secondary` | `#334155` | Body paragraphs, descriptions (65–75ch measure) |
| **Ink Muted** | `--pub-ink-muted` | `#64748B` | Captions, dates, EIIN/codes, unboxed metadata |
| **Institutional Accent (10%)** | `--pub-accent` | `#005A43` | Primary CTAs, active tabs, institutional links |
| **Accent Hover / Deep** | `--pub-accent-dark` | `#004433` | Button hover states, formal institutional header bars |
| **Accent Subtle Tint** | `--pub-accent-soft` | `#EDF5F2` | Selected form radio/checkbox states, subtle highlights |
| **Semantic Warning** | `--pub-warn` | `#B45309` | Paired strictly with warning icon + explicit text |
| **Semantic Danger** | `--pub-danger` | `#B91C1C` | Form validation errors (always paired with text) |

### Hard Color Prohibitions
- Zero `purple-*`, `violet-*`, `indigo-*`, `fuchsia-*`, or neon glow classes on any public page.
- Zero `blur-3xl` floating orb backgrounds behind headers or cards.
- Zero thick colored left borders (`border-l-4`) on callouts or cards.

---

## 2. Typography Architecture

- **Primary Display & Body Family**: `'Noto Serif Bengali', Georgia, Cambria, serif`  
  Used across all public headlines (`h1`–`h6`) and Bengali narrative copy to convey scholarly credibility and effortless Bengali legibility.
- **Data, Codes & Identifiers**: `'JetBrains Mono', ui-monospace, monospace` + `font-variant-numeric: tabular-nums`  
  Applied strictly to EIIN, School Code, dates, GPA, fees, BRN (17 digits), NID (10/17 digits), and BEFTN routing numbers.
- **Latin UI Fallback**: `'Plus Jakarta Sans', system-ui, sans-serif`

### Type Scale & Reading Rhythm
- **Hero Display (`h1`)**: `clamp(1.75rem, 3.2vw, 2.75rem)`, weight `700`, line-height `1.28`, `text-wrap: balance`.
- **Section Heading (`h2`)**: `1.5rem` – `1.875rem`, weight `700`, line-height `1.32`.
- **Subsection / Card Heading (`h3`)**: `1.125rem` – `1.25rem`, weight `700`, line-height `1.4`.
- **Body Prose (`p`)**: `0.9375rem` – `1rem` (`15–16px`), weight `400`, line-height `1.8`, max-width `68ch`.
- **Metadata & Captions**: `0.75rem` – `0.8125rem` (`12–13px`), rendered as **unboxed plain text** with `·` or `/` separators (zero static pill capsules).

---

## 3. Layout & Asymmetric Editorial Grids

Avoid monotonous 3-equal-card rows (`grid-cols-3`) across consecutive sections. Use deliberate editorial hierarchy:

1. **8 / 4 Lead + Index Grid**: Primary featured story, institutional overview, or notice paired with a structured hairline-divided index column.
2. **7 / 5 Narrative + Fact Sheet (`dl`)**: Institutional history or leadership statement paired with a clean tabular specification table.
3. **5 / 7 Split Editorial Media**: Authentic CMS-uploaded photo (or architectural typographic crest frame when unuploaded) alongside focused narrative prose.
4. **6 / 6 Form + Sticky Live A4 Sheet**: Dedicated form workspaces (`/admission/form`, `/upobritti/form`) keep inputs on the left and a live exact-proportion A4 document sheet on the right.

---

## 4. Imagery & Media Policy (Rule 6)

- **Authentic Media First**: Render real photographs uploaded by the school via the CMS (`JPEG`, `PNG`, `WebP`, or verified custom URLs).
- **Zero Generic Stock or Synthetic SVG Scenes**: Never render third-party stock URLs (`unsplash`, `pexels`, `picsum`) or cartoon SVG stock illustrations (`createSceneDataUrl`, `createWideHeroBannerDataUrl`).
- **Typographic Editorial Frames**: When a media slot has no real uploaded photo yet, display a crisp neutral architectural frame (`#F8FAFC` canvas, `1px solid #E2E8F0`, institutional monogram/crest, and real factual metadata) that looks intentionally published rather than broken or fake.

---

## 5. Iconography, Copy & Motion Restraint

- **Icons (Rule 5)**: Use crisp `lucide-react` stroke icons (`1.75px` stroke) strictly for functional affordances (download, print, phone, calendar, navigation). Zero inline emojis (`📞`, `📢`, `✨`) and zero decorative `Sparkles` icons.
- **Concrete Headlines (Rule 7)**: Every headline communicates verifiable institutional reality (school name, founding year, EIIN, board affiliation, concrete service). Never use vague marketing filler.
- **Calm, Zero-Latency UX (Rule 8)**: Zero scroll-triggered fade-in animations (`whileInView`), zero pulsing decorative dots (`animate-pulse`), and zero jarring hover scale jumps. Routine hover/focus feedback settles within `150ms–180ms` using compositor-only transitions (`opacity`, `transform`, `border-color`).
- **Clean Institutional Provenance (Rules 9 & 10)**: Zero fabricated student/parent testimonials, zero builder watermarks, and zero third-party agency claim banners unless explicitly authored by the institution.

---

## 6. Official Forms Contract (`/admission/form` & `/upobritti/form`)

- Both forms pull live institutional identity (`nameBn`, `nameEn`, `eiin`, `schoolCode`, `village`, `postOffice`, `postCode`, `upazila`, `district`, `division`, `phone`, `mobile`, `email`, `website`, `logoUrl`, and admission fee defaults) directly from `SchoolContext`.
- Exact A4 sheet proportion (`210mm × 297mm`) in live preview, browser print (`@media print`), and client-side direct PDF download (`jspdf`).
- Strict data privacy: student entries, cropped 35:45 passport portraits, and canvas signatures stay 100% client-side in browser memory / local draft storage.
