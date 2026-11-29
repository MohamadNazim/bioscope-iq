# BioScope IQ

**3D Clinical Biomarker Intelligence Platform**

Developed by **Team SUSTAINERS** — Mohamad Nazim S and Najeeba Hasin S.

**Problem Statement:** Emerging Clinical Biomarker Intelligence for Precision Medicine

**Live Demo:** [https://bioscope-iq.vercel.app/]

---

## About the Project

BioScope IQ is a web-based platform designed to explore clinical biomarkers and related research through an interactive 3D interface. It brings together biomarker information, clinical trial data and research literature in one place, helping users explore developments in precision medicine.

## Features

- **3D Human Body Explorer:** Explore five organ systems — Brain, Heart, Lungs, Liver and Immune System.
- **Disease and Biomarker Filtering:** Filter information based on therapeutic areas, diseases and biomarkers.
- **Biomarker Dashboard:** Displays biomarker details, evidence scores and clinical trial information.
- **3D Visualizations:** Includes a spatial cube and global clinical trial map for exploring research data.
- **Live Data Integration:** Connects with ClinicalTrials.gov and PubMed to retrieve research and clinical trial information, with offline fallback.
- **Research Explorer:** Provides access to research papers, clinical protocols and related documents.
- **Dark and Light Modes:** Offers two interface themes for easier viewing.

## Technologies Used

- React 18 and TypeScript
- Vite
- Three.js and React Three Fiber
- Plotly.js
- Tailwind CSS
- ClinicalTrials.gov API
- PubMed E-utilities

## Project Structure

The main application code is available in the `src/` directory.

- `src/components/` — UI components, including anatomy3d, charts, dashboard, drawers, layout and research.
- `src/data/` — Curated biomarker and research-related data, including `biomarkers.ts`, `researchFiles.ts`, `hospitalSites.ts`, `pgxAlerts.ts` and `streams.ts`.
- `src/services/` — API integration and data handling, including ClinicalTrials.gov, PubMed and biomarker scoring.
- `src/store/` — Application context and shared state.
- `src/styles/` — Application styles.
- `src/types/` — TypeScript type definitions.
- `src/App.tsx` and `src/main.tsx` — Main application entry files.

The project includes curated sample data used to populate and demonstrate biomarker information, research files and clinical site details.

## Requirements

- Node.js 18 or later (verified using Node.js v24.19.0)
- npm
- A modern web browser

## Running the Project Locally

1. Download and extract the project ZIP.
2. Open the extracted project folder in VS Code.
3. Open a terminal inside the project folder.
4. Install the dependencies:

```bash
npm install
```

5. Start the development server:

```bash
npm run dev
```

6. Open the localhost URL displayed in the terminal.

## Creating a Production Build

Run the following command:

```bash
npm run build
```

The production build will be generated in the `dist/` folder.

## Team

**Team SUSTAINERS**

- Mohamad Nazim S
- Najeeba Hasin S

**Hackathon:** Agilisium – Zenix Bio Hackathon 01
