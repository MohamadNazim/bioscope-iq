# BioScope IQ

**3D Clinical Biomarker Intelligence Platform**

Built by **Team SUSTAINERS** — **Mohamad Nazim S** & **Najeeba Hasin S**.

---

## Overview

BioScope IQ is an interactive 3D clinical biomarker intelligence platform that connects a WebGL whole-body anatomical explorer with live clinical trial registries, genomic/pharmacogenomic datasets, and research literature.

### Key Features

- **3D Whole-Body Anatomical Atlas**: Interactive Three.js / React Three Fiber human body explorer with 5 clickable organ systems (Brain / Neurology, Heart / Cardiology, Lungs / Oncology, Liver / Metabolic, Immune / Autoimmune) that smoothly focus the camera and filter the dashboard.
- **3-Tier Disease Isolation Scope**: Hierarchical filtering across Therapeutic Stream, Sub-Domain / Indication, and Biomarker / Target.
- **Multi-View Intelligence Workspace**:
  - **Biomarker Grid** with evidence scores, trial counts, and freshness timestamps.
  - **3D Spatial Cube** (Plotly) for multi-dimensional biomarker exploration.
  - **3D Global Trials Earth & PGx** for geographic trial distribution and pharmacogenomics.
- **Live Data Sync & Audit Drawer**: On-demand synchronization with ClinicalTrials.gov API v2 and PubMed E-utilities (with graceful offline fallback) and a full **Live Sync Audit & Delta Drawer**.
- **Research Files & Trial Registry Explorer**: Displays clinical protocols, PubMed papers, regulatory guidance, and genomic briefs with **Last Updated** UTC timestamps and freshness pills (`Fresh`, `Active`, `Review`).
- **Dark Bio-Glass & Light Clinical Themes**: High-contrast, accessible typography (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`) in both Dark and Light modes.

---

## Architecture

- **Frontend**: React 18, TypeScript, Vite
- **3D & Visualization**: Three.js, `@react-three/fiber`, `@react-three/drei`, `plotly.js-dist-min`
- **Styling**: Tailwind CSS with custom Dark Bio-Glass and Light Clinical design tokens
- **Data & Sync**: ClinicalTrials.gov API v2, PubMed E-utilities, and curated clinical biomarker snapshots

---

## Local Setup

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

---

## Team

**Team SUSTAINERS**
- **Mohamad Nazim S**
- **Najeeba Hasin S**
