# Admin CMS Visitor Traffic Trends Dashboard

Add a clean, Recharts-powered **Visitor Traffic Trends** dashboard widget embedded directly into the Admin CMS Overview screen, giving school administrators an immediate visual read on visits, unique visitors, pageviews, and top-performing portal pages across 7D, 30D, and 90D ranges using realistic simulated data.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core scope and visual decisions were confirmed during clarification. Review the summary below and click **Proceed** to begin implementation, or request any adjustments first.

- **Confirmed Placement**: Embedded directly on the **Admin CMS Overview** dashboard (positioned as the top landing view of the CMS sidebar so administrators see site health and visitor trends immediately without crowding existing content editors).
- **Confirmed Metrics & Breakdown**: Displays **Total Visits**, **Unique Visitors**, **Pageviews** (with period-over-period percentage deltas), and a compact **Top Pages** breakdown covering real school portal routes (Home, Notice Board, Teachers, Admission, Academics, About).
- **Confirmed Chart Style & Controls**: Smooth **Recharts Area Chart** with interactive **7D / 30D / 90D** range filters, series toggles, custom hover tooltip, and a one-click refresh action to generate a new simulated snapshot.
- **Recommended Default — Language & Theme Sync**: The widget automatically follows the existing Admin CMS Light/Dark theme toggle and workspace typography, using clean Bengali/English institutional labels and clearly marking the dataset as simulated preview analytics.

---

## 1. Overview & Core Concept

- **What It Does**: Introduces a lightweight CMS Overview view anchored by a **Visitor Traffic Trends** analytics widget powered by Recharts. Administrators can switch between 7-day, 30-day, and 90-day windows, inspect daily or weekly traffic curves via hover tooltips, toggle individual series (Visits, Unique Visitors, Pageviews), and compare traffic distribution across the institution's main pages.
- **Target Audience**: School administrators, headmasters, and office operators managing their institution's web portal inside the Admin CMS.
- **Key Value**: Gives admins an immediate, scannable picture of portal engagement right where they start their CMS session, alongside live shortcuts to key content modules (Notices, Staff, Students, Publish).

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Landing on CMS Overview**: Opening the Admin CMS presents the Overview header, a concise 4-metric institutional snapshot row (live counts from the school database that jump straight to their editors when clicked), and the **Visitor Traffic Trends** widget directly below.
  2. **Switching Time Ranges (`7D` / `30D` / `90D`)**: Clicking any segmented range button immediately recalculates the KPI totals, period comparison deltas, Recharts smooth area curves, and Top Pages table rows with smooth transition feedback.
  3. **Toggling Series & Inspecting Data Points**: Clicking the legend toggles shows or hides **Visits**, **Unique Visitors**, or **Pageviews** on the area chart (preventing all series from being turned off simultaneously). Hovering anywhere across the chart reveals a crisp floating tooltip with aligned tabular numbers.
  4. **Regenerating Simulated Trends**: Clicking the subtle **Refresh Simulation** control cycles a deterministic seed to generate a fresh, realistic traffic variation (with a brief loading skeleton transition) so admins can preview different traffic patterns (e.g., exam-result spikes or admission-season surges).

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Restrained, flat enterprise SaaS analytics aesthetic aligned with the existing Admin CMS workspace—zero neon glows, zero floating pill clutter, zero nested cards-within-cards.
  - *Color Palette & Mood*: Follows the CMS 60-30-10 discipline and full Light/Dark parity:
    - Light canvas (`#F7F8F7`) with crisp white surfaces (`#FFFFFF`) and `1px` slate hairline borders (`border-slate-200`).
    - Dark canvas (`#0B1117`) with elevated slate surfaces (`#111922`) and `border-slate-800` hairlines.
    - Chart series accents: Institutional Emerald (`#0F4C3A` light / `#10B981` dark) for **Visits**, Deep Teal (`#0D9488` / `#2DD4BF`) for **Unique Visitors**, and Cool Slate/Indigo (`#475569` / `#94A3B8`) for **Pageviews**, paired with soft vertical linear-gradient area fills.
    - Semantic trend indicators pair directional arrows and explicit `+` / `-` text with emerald (`#16A34A`) or rose (`#DC2626`) text—never color alone.
  - *Typography & Hierarchy*: Preserves the workspace's configured font stack (Bengali + sans display/body) and strictly enforces `font-mono tabular-nums` on every KPI counter, delta percentage, chart axis tick, tooltip readout, and table column for crisp vertical alignment.
  - *Component Styling & Layout*:
    - Single-elevation containers separated by `1px` hairline dividers.
    - Single-line controls (`whitespace-nowrap shrink-0`) for `7D / 30D / 90D` segmented filters and series toggles.
    - High-density Top Pages table (`38px–42px` rows) with left-aligned page titles/routes, right-aligned tabular counts, and subtle proportional progress bars.

- **Interactive Feedback & Motion**:
  - Smooth Recharts area animation (`<= 300ms`, respects reduced motion), subtle hover highlights on table rows (`<= 150ms`), clean skeleton placeholders during simulated data refresh, and a graceful empty/error fallback state if a chart container has zero height or no visible series.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Deterministic Simulated Data Generator Seeded by Project Identity**
  - *Chosen Approach*: Generate realistic, reproducible traffic curves (incorporating weekday school-activity peaks, weekend dips, and organic growth trends) seeded by the active school's identity + refresh counter.
  - *Why*: Switching between projects in EduSite Studio produces stable, believable numbers tailored to each school rather than chaotic random noise on every re-render, while still letting users explicitly click Refresh to explore new scenarios.
  - *Alternatives Considered*: Static hardcoded arrays (felt lifeless when switching projects or refreshing) or pure `Math.random()` inside render (caused jarring flicker on unrelated state updates).

- **Decision 2: Dedicated Overview Landing Section vs. Crowding the Profile Editor**
  - *Chosen Approach*: Introduce a clean **Overview** entry at the top of the Admin CMS sidebar that pairs live institutional quick-stats with the embedded Visitor Traffic Trends widget, while leaving the Profile Editor focused strictly on institutional data entry.
  - *Why*: Keeps data visualization and content editing cleanly separated, respects single-elevation visual hierarchy, and matches the user's choice of an embedded widget on the CMS Overview dashboard.
  - *Alternatives Considered*: Injecting the chart above the Profile form (pushed form fields below the fold and mixed analytics with form editing).

- **Decision 3: Recharts Responsive Area Chart with Explicit Theme Tokens**
  - *Chosen Approach*: Use Recharts `ResponsiveContainer`, `AreaChart`, `Area` (`type="monotone"`), `CartesianGrid`, `XAxis`, `YAxis`, and a custom theme-aware React `Tooltip`.
  - *Why*: Recharts provides smooth SVG area paths, responsive resizing inside the collapsible CMS sidebar and split-preview modes, and full control over dark/light mode contrast.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        Admin CMS Workspace Shell                       │
│  ┌──────────────────┐   ┌───────────────────────────────────────────┐  │
│  │ Sidebar Nav      │   │ Main Content Viewport (Overview Active)   │  │
│  │  • Overview ◄────┼───┼─► ┌─────────────────────────────────────┐ │  │
│  │  • Institution   │   │   │ CMS Overview Container              │ │  │
│  │  • People        │   │   │  1. Live School Summary Strip       │ │  │
│  │  • Academics     │   │   │     (Staff, Students, Notices, QA)  │ │  │
│  │  • Notices       │   │   │                                     │ │  │
│  │  • Design & SEO  │   │   │  2. Visitor Traffic Trends Widget   │ │  │
│  │  • Monetization  │   │   │     ├─ Header + [7D|30D|90D] + Sync │ │  │
│  │  • Settings      │   │   │     ├─ 3-Metric KPI Strip           │ │  │
│  └──────────────────┘   │   │     ├─ Recharts Smooth Area Chart   │ │  │
│                         │   │     └─ Top Pages Breakdown Table    │ │  │
│                         │   └──────────────────▲──────────────────┘ │  │
│                         └──────────────────────┼────────────────────┘  │
└────────────────────────────────────────────────┼───────────────────────┘
                                                 │
                                  ┌──────────────┴──────────────┐
                                  │ Traffic Simulation Engine   │
                                  │  • Project-seeded generator │
                                  │  • 7D / 30D / 90D series    │
                                  │  • KPI totals & % deltas    │
                                  │  • Top pages distribution   │
                                  └─────────────────────────────┘
```

- **Data Model & State**:
  - **Time Range State**: `'7d' | '30d' | '90d'` (default `'30d'`).
  - **Visible Series State**: `{ visits: boolean; uniqueVisitors: boolean; pageviews: boolean }` (default: all active, minimum 1 enforced).
  - **Simulation Seed State**: Integer counter incremented on user refresh to produce a new realistic dataset.
  - **Traffic Data Structure**:
    - `series`: Array of `{ dateLabel, fullDateLabel, visits, uniqueVisitors, pageviews }`.
    - `kpis`: Aggregated totals and prior-period percentage deltas for Visits, Unique Visitors, and Pageviews.
    - `topPages`: Array of `{ path, titleBn, titleEn, pageviews, uniqueVisitors, avgDuration, sharePercent, deltaPercent }` mapped to real portal routes.

- **Interactive Component & State Mapping**:
  - **Range Selector (`7D`, `30D`, `90D`)** → Updates `timeRange` → Recomputes memoized series, KPI strip, and Top Pages breakdown.
  - **Series Toggle Buttons** → Updates `visibleSeries` (guards against disabling the last active series) → Dynamically mounts/unmounts Recharts `<Area>` series and updates tooltip rows.
  - **Refresh Simulation Button** → Brief pending state (`180ms`) → Increments simulation seed → Updates chart & KPIs cleanly.
  - **Quick-Jump Summary Cards (Overview)** → Calls existing CMS tab navigation handler to jump directly to Notices, Staff, Students, or Publish tabs.
  - **Role & Export Compatibility**: Overview access is enabled for all authenticated CMS roles by default, and the `recharts` dependency is synced into standalone exported CMS templates so exported bundles compile cleanly.
