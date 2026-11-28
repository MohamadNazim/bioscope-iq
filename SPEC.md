# MASTER BUILD SPECIFICATION: BioScope IQ — Next-Gen 3D Clinical Biomarker Intelligence Platform

## 1. Project Identity & Workspace Setup
Build **BioScope IQ**, a flagship, high-definition 3D precision-medicine intelligence web application developed by **Team SUSTAINERS** (**Mohamad Nazim S** & **Najeeba Hasin S**).

- **Local Workspace Path:** `C:\projects\bioscope-iq`
- **Core Goal:** Preserve every clinical feature, interactive concept, and analytical workflow from our approved BioScope IQ architecture, while elevating **typography, font color contrast, overall UI craftsmanship, a next-level 3D interactive human organ system, and explicit "Last Updated" timestamps across every research file, clinical trial, and registry sync**.
- **Stack:**
  - **Frontend:** React 18.3 + Vite + TypeScript + Tailwind CSS v3 + Framer Motion + Lucide React
  - **3D Engine:** Three.js via `@react-three/fiber@^8.17`, `@react-three/drei@^9.114`, and `@react-three/postprocessing@^2.16` (Bloom & subtle Vignette)
  - **3D Scientific Plots:** `plotly.js-dist-min` wrapped in a custom typed React `useRef` component (do NOT install legacy `react-plotly.js`)
  - **Live Data Engine:** Browser-side CORS fetchers for **ClinicalTrials.gov API v2** (`/api/v2/studies` and `/api/v2/version`) and **PubMed E-utilities** (`esearch`/`esummary`), backed by a rich local curated fallback dataset so the app works seamlessly both online and offline.

---

## 2. Flagship UI, Typography & Color System (CRITICAL UPGRADE)
Enforce a disciplined medical-grade design system with strict WCAG AA/AAA text legibility across both themes.

### Typography Hierarchy (Load via Google Fonts in `index.html`)
- **Display & Section Headings:** `'Plus Jakarta Sans', sans-serif` — weights `700` & `800`, letter-spacing `-0.025em`, crisp hierarchy.
- **Body, Descriptions & UI Labels:** `'Inter', sans-serif` — weights `400`, `500`, `600`, base size `15px`, line-height `1.6`. Never use thin weights (`300`) on dark surfaces.
- **Data, Momentum Scores, NCT IDs, Allele Frequencies & Timestamps:** `'JetBrains Mono', monospace` with `font-variant-numeric: tabular-nums` so columns and live numbers never jitter.

### Dual Theme Tokens (Smooth Toggle: Dark Bio-Glass Default / Light Clinical)
1. **Dark Bio-Glass Mode (Default):**
   - Canvas Background: `#050914` with ultra-subtle radial ambient glow tied to the active therapeutic stream.
   - Glass Card Surface: `rgba(13, 22, 41, 0.78)` with `backdrop-filter: blur(18px)` and hairline border `1px solid rgba(148, 163, 184, 0.18)`.
   - Elevated Panel / Modal Surface: `#0F1A30` with `1px solid rgba(148, 163, 184, 0.25)`.
   - **Font Colors (Strict Contrast):**
     - Primary Text: `#F8FAFC` (crisp off-white)
     - Secondary Body Text: `#CBD5E1` (high-readability cool slate — NEVER dim gray)
     - Muted Captions / Metadata: `#94A3B8` (minimum 4.5:1 contrast)
2. **Light Clinical Mode:**
   - Canvas Background: `#F8FAFC`
   - Card Surface: `#FFFFFF` with `1px solid #E2E8F0` and soft layered elevation shadows.
   - **Font Colors (Strict Contrast):**
     - Primary Text: `#0F172A`
     - Secondary Body Text: `#334155`
     - Muted Captions / Metadata: `#475569`

### 5 Color-Coded Therapeutic Stream Identities
Every badge, chart marker, 3D organ glow, and active border must synchronize cleanly to these 5 palettes:
- **Oncology:** Royal Sapphire (`#3B82F6` dark accent / `#1D4ED8` light text)
- **Neurology & CNS:** Clinical Plum Violet (`#A855F7` dark accent / `#7E22CE` light text)
- **Cardiometabolic:** Serene Clinical Teal (`#14B8A6` dark accent / `#0F766E` light text)
- **Immunology & Autoimmune:** Warm Clinical Coral (`#F43F5E` dark accent / `#BE123C` light text)
- **Rare & Genetic:** Precision Emerald (`#10B981` dark accent / `#047857` light text)

---

## 3. Next-Level 3D Interactive Human Organ Explorer (HERO CENTERPIECE)
Build an award-worthy 3D precision-medicine hero using `@react-three/fiber`, `@react-three/drei`, and `@react-three/postprocessing`:

1. **High-Detail Translucent Holographic Body + Modular `.glb` Support:**
   - Build a clean loader hook that automatically uses `/public/models/human_anatomy.glb` if present, and falls back to an **upgraded high-detail procedural 3D holographic human silhouette** featuring:
     - Translucent Fresnel-shaded cranial & torso shell with faint wireframe/scanline contour rings.
     - Distinct, sculpted, glowing 3D internal organ assemblies:
       - **Brain & Neural Pathways** (cerebral hemispheres + synaptic pulse particles) -> **Neurology & CNS**
       - **Lungs & Tumor Microenvironment Node** (bilateral bronchial/lung structure + ctDNA circulating glow) -> **Oncology**
       - **Beating Heart, Vascular Tree & Metabolic Liver Zone** (real-time subtle heartbeat scale oscillation) -> **Cardiometabolic**
       - **Lymphatic & Immune Network** (thymus/spleen/node constellation with pulsing white-cell orbitals) -> **Immunology & Autoimmune**
       - **Glowing DNA Double-Helix Spine** (twisted base-pair ladder running along the central axis) -> **Rare & Genetic**
2. **Cinematic Camera & Hover Interactions:**
   - Smooth OrbitControls with gentle idle rotation (pauses on user interaction).
   - **Hovering an organ** intensifies its bloom glow, dims non-active organs slightly, and shows a crisp frosted-glass floating HTML callout (`<Html>` from drei) with organ name, active trial count, top emerging biomarker, and last updated timestamp.
   - **Clicking an organ** triggers a smooth damped **camera fly-to focus animation** directly onto that organ, syncs the ambient page accent color, filters the entire platform to that therapeutic stream, and reveals a `"Reset Full Body View"` button.
3. **Live Sync Volumetric Scan Effect:**
   - Whenever the user triggers **"Sync Live Data"**, sweep a glowing translucent horizontal diagnostic scan plane smoothly from head to toe across the 3D body while live API requests resolve.

---

## 4. Mandatory Research File & Registry Update Timestamps
Every research file, clinical trial, publication, and dataset view must transparently show **when it was last updated**:

1. **Global Header Freshness Bar:**
   - Displays `"Automated Daily Sync · On-Demand Live Refresh"` status badge.
   - Shows the live `ClinicalTrials.gov dataTimestamp` fetched from `https://clinicaltrials.gov/api/v2/version` (formatted cleanly, e.g., `Registry Feed: Nov 28, 2026 · 14:00 UTC`).
   - Shows local sync clock (`Last Synced: Just now` / `2h ago`) plus a prominent **"Sync Live Data"** button that opens a **Live Sync Audit & Delta Drawer** logging exact before/after trial deltas and HTTP timestamps.
2. **Per-Record & Per-Research-File Updated Timestamps:**
   - Every **Biomarker Card** displays a `JetBrains Mono` footer stamp: `Data Updated: Nov 28, 2026 · 09:00 ET` + source count.
   - Inside the **Research Files & Trial Explorer** (Clinical Trials NCT/CTRI/PACTR records, PubMed research papers, FDA BQP/CDx regulatory documents, and gnomAD/ClinPGx briefs), every row/card MUST render:
     - **File / Record Type Icon** (Clinical Trial Protocol, PubMed Paper Record, Regulatory Guidance, Genomic Brief)
     - **Exact Updated Date & Time:** e.g., `Updated: 2026-11-27 14:18 UTC` (mapped directly from ClinicalTrials.gov `lastUpdatePostDateStruct.date` during live sync)
     - **Color-Coded Freshness Pill:**
       - Emerald: `Fresh (< 7 days)`
       - Teal/Blue: `Active (< 6 months)`
       - Amber: `Review (> 12 months)`
       - Rose/Red: `Stale UNKNOWN (> 24 months — Isolated)`
   - Include a **"Sort by Most Recently Updated"** filter toggle inside the Research Files & Trial Explorer.

---

## 5. Complete Approved Core Features & Clinical Domain Logic
Implement 100% of the validated BioScope IQ functionality in modular React components:

1. **Adaptive Audience Switcher (Top Navigation Bar):**
   - Toggle smoothly between **`Simple View (Everyone)`** (plain-English biomarker names, relatable explanations, visual test-type SVG icons like Blood Draw, Wearable Watch, MRI Scanner, AI Microscope, DNA Helix, and Patient Ease badges) and **`Clinical R&D View`** (full scientific nomenclature, assay platforms, hazard/cutoff context, regulatory status).
2. **3-Tier Disease Isolation Scope Bar + Hygiene Controls:**
   - Cascading selectors: `Therapeutic Stream` -> `Sub-Domain` -> `Specific Indication` + `Target Region` (`Global`, `India`, `South Africa`, `United States`, `European Union`, `Japan`, `China`, `Brazil`).
   - Strict indication isolation: **Alzheimer's Disease** (`Neurodegenerative`) MUST NEVER mix with **Migraine** (`Headache & Pain Disorders`).
   - Toggle: **`Exclude Stale UNKNOWN (>2y)`** (ON by default, displaying count of isolated stale studies).
3. **All 14+ Curated Emerging Biomarkers Across 5 Streams:**
   - **Oncology:** ctDNA & MRD Liquid Biopsy, AI Computational Pathology, cfDNA Methylation Multi-Cancer, CTCs & Extracellular Vesicle RNA, CAR-T Persistence Kinetics.
   - **Neurology & CNS:** Blood pTau217 / Abeta42 & NfL (Alzheimer's), ARIA-Monitoring Quantitative MRI (Alzheimer's), Digital Cognitive & Speech Biomarkers (Alzheimer's), alpha-Synuclein SAA (Parkinson's), plus isolated Migraine biomarkers (Plasma CGRP, Wearable Attack Trackers, Pain-Network MRI, BIOMIGA Methylation).
   - **Cardiometabolic:** AI Multi-Omics MASH/MASLD Non-Invasive Panels, Continuous Metabolic & CGM Digital Biomarkers.
   - **Immunology & Autoimmune:** Autoimmune CAR-T B-Cell Reset Markers, Spatial Transcriptomics & IFN Signatures, Gut Microbiome Immune Panels.
   - **Rare & Genetic:** Anti-AAV Neutralizing Antibody CDx Gate (Gene Therapy), EMA-Qualified SV95C Stride Velocity Wearable (DMD).
4. **Auditable 5-Factor Innovation Momentum Score (0–100):**
   - Formula weights: **30% Trial & Literature Velocity**, **25% Pipeline Maturity**, **20% Multi-Indication Scalability**, **15% Industry & Regulatory Pull**, **10% Non-Invasive Regional Access**.
   - Slide-out **Scoring Controls Drawer** with live weight sliders (auto-normalizing to 100%), one-click **"Phase 2 Readiness Preset"**, and automatic **`Low Evidence (<5 active trials)`** warning badge.
5. **High-Definition 3D Data Views (Tab System):**
   - **Overview & Biomarker Cards:** KPI bar (Active Trials, Top Emerging Biomarker & Score, Regional Share % + Ethnic Bridging Alert badge, Last Sync Timestamp) + filterable biomarker grid with detail modal.
   - **3D Spatial Biomarker Landscape:** Interactive Plotly 3D scatter cube (`X: Velocity · Y: Maturity · Z: Regional Access`, bubble size = Trial Volume, color = Therapeutic Stream) with instant **2D Quadrant View** toggle and click-to-inspect.
   - **3D Global Trials Earth & Genetics:** Interactive Plotly 3D Orthographic Globe with glowing country hubs; clicking any country updates regional trial share, triggers **Ethnic Bridging Alert** when US/EU share exceeds 85%, and displays **gnomAD v4.1 + ClinPGx** ancestry alerts (e.g., `CYP2C19*2` at `35.8%` in South Asians vs. `15.1%` in Europeans).
   - **Research Files, Trials & Verified Hospital Site Shortlist:** Searchable table/cards of clinical trials, PubMed research files, and verified recruiting hospital sites (e.g., **NIMHANS Bengaluru**, **AIIMS New Delhi**, **CMC Vellore**, **Mayo Clinic**, **Charité Berlin**) with assay readiness tags and exact **Updated Timestamps**.
   - **Grounded Q&A & Executive Decision Brief Export:** Context-aware source-cited Q&A panel + one-click **Export Executive Brief** (downloads a clean timestamped Markdown/printable report).
6. **Guided 4-Step Interactive Tour (`Dr. Ananya Rao Demo`):**
   - One-click tour button in header walking judges through Dr. Ananya Rao's workflow (Bengaluru R&D Lead designing an India Phase 2 Alzheimer's trial using Blood pTau217, inspecting the 4.8% Bridging Alert, checking `CYP2C19*2`, and reviewing verified Indian sites like NIMHANS & CMC Vellore).

---

## 6. Clean Modular Folder Architecture
Scaffold the project cleanly under `C:\projects\bioscope-iq`:
- `public/models/` — Ready for optional custom `human_anatomy.glb`
- `src/components/anatomy3d/` — R3F 3D Human Organ Explorer, OrganHotspots, SyncScanWave, WebGLErrorBoundary
- `src/components/charts/` — Custom PlotlyChart wrapper, 3D Biomarker Cube & 3D Orthographic Global Earth
- `src/components/dashboard/` — ScopeBar, KPIRibbon, BiomarkerGrid, BiomarkerModal
- `src/components/research/` — ResearchFilesExplorer (with Updated Timestamps) & SiteShortlist
- `src/components/drawers/` — MomentumWeightDrawer, LiveSyncAuditDrawer, DrAnanyaTour
- `src/components/layout/` — Header, ThemeToggle, AudienceModeToggle, FreshnessBar
- `src/data/` — Curated biomarkers, research files with timestamps, sites, PGx data
- `src/services/` — `clinicalTrialsApi.ts` (v2 live sync), `pubmedApi.ts`, `scoringEngine.ts`
- `src/store/` — React context / Zustand state for filters, weights, live sync deltas
- `src/styles/` — Tailwind config + typography & Bio-Glass theme tokens
- `README.md` — Full project overview, architecture, and Team SUSTAINERS credits
- `package.json`

---

## 7. Build Stability & Demo-Proofing Guardrails
- **Dependency Alignment:** Use matching versions strictly (React 18.3 + `@react-three/fiber@^8.17` + `@react-three/drei@^9.114` + `@react-three/postprocessing@^2.16`). Run `npm install` with zero peer-dependency conflicts.
- **3D Performance & Fallback:** Cap Canvas pixel ratio to `dpr={[1, 1.5]}` for smooth performance on integrated laptop GPUs, and wrap the 3D Organ Explorer in a React Error Boundary with a clean fallback view if WebGL context is lost.
- **Vite-Safe Plotly Integration:** Import `plotly.js-dist-min` directly and wrap it in a typed custom React component using `useRef` and `useEffect` (do NOT install legacy `react-plotly.js`).
- **Hackathon Network Resilience:** Wrap all live ClinicalTrials.gov API v2 and PubMed fetch calls in a 5-second `AbortController` timeout. If offline or rate-limited, keep the curated dataset active and log `"Offline Curated Snapshot"` cleanly in the Sync Audit Drawer.

---

## 8. Mandatory Browser Verification Protocol
Before concluding, execute these verification steps using your built-in terminal and browser tools:
1. Run `npm install` and `npm run build` to verify zero TypeScript or Vite build errors.
2. Start the dev server (`npm run dev`), open the app in the browser agent at `1440x900` desktop and `390x844` mobile viewports, and confirm **zero console errors and zero WebGL crashes**.
3. Visually inspect and capture screenshot artifacts verifying:
   - Crisp typography (`Plus Jakarta Sans` + `Inter` + `JetBrains Mono`) and high text contrast in **both Dark Bio-Glass and Light Clinical modes**.
   - Clicking each of the 5 3D organs smoothly focuses the camera and updates the dashboard filters.
   - Clicking **"Sync Live Data"** fetches live ClinicalTrials.gov API v2 timestamps (or falls back gracefully within 5s) and updates the Sync Audit Drawer.
   - Every research file and trial entry visibly renders its **Last Updated date/time** and freshness pill.
   - The **Dr. Ananya Rao 4-Step Demo** runs cleanly from start to finish.

---

## 9. Git Initialization & Standard Push Setup (No GitHub CLI)
Do NOT use `gh` CLI commands. After `npm run build` and browser verification pass:
1. Ensure `.gitignore` excludes `node_modules/`, `dist/`, `.env`, and `.DS_Store`.
2. Write a complete `README.md` documenting features, architecture, local setup (`npm install && npm run dev`), and crediting **Team SUSTAINERS — Mohamad Nazim S & Najeeba Hasin S**.
3. Initialize Git (if `.git` does not exist), stage all files, and commit locally using: `git init`, `git add .`, `git commit -m "feat: initial BioScope IQ 3D clinical biomarker intelligence platform"`, and `git branch -M main`.
4. Configure the remote pointing to `https://github.com/MohamadNazim/bioscope-iq.git` (use `git remote add origin` or `git remote set-url origin` if `origin` already exists) and run `git push -u origin main`.
5. If authentication requires browser login, pause and inform the user so they can run `git push -u origin main` directly. After pushing, remind the user to invite Najeeba as a collaborator via GitHub web settings (`Settings - Collaborators - Add people`).
