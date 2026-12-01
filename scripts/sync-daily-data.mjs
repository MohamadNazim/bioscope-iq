import fs from 'fs';

const BIOMARKERS_PATH = 'src/data/biomarkers.ts';
const TIMEOUT_MS = 8000;

const EXACT_QUERIES = {
  'ctdna-mrd': '"ctDNA" AND "minimal residual disease"',
  'ai-comp-path': '"computational pathology" OR "digital pathology" AND "AI"',
  'cfdna-methylation': '"cfDNA" AND "methylation"',
  'ctcs-ev-rna': 'circulating tumor cells biomarker',
  'cart-persistence': '"CAR-T" AND "persistence"',
  'ptau217-abeta42-nfl': '"pTau217" OR "p-tau217"',
  'aria-quant-mri': '"ARIA" AND "amyloid" AND "MRI"',
  'digital-cog-speech': 'digital cognitive speech Alzheimer',
  'alpha-syn-saa': 'alpha-synuclein Parkinson',
  'plasma-cgrp': 'CGRP migraine biomarker',
  'wearable-migraine': 'wearable migraine',
  'pain-network-mri': 'fMRI chronic pain biomarker',
  'biomiga-methylation': 'migraine biomarker',
  'mash-multiomics': '"MASH" OR "NASH" AND "biomarker"',
  'cgm-metabolic': '"continuous glucose monitoring" AND "biomarker"',
  'autoimmune-cart-reset': 'CAR-T lupus',
  'spatial-ifn-sig': 'interferon signature lupus',
  'gut-microbiome-immune': 'gut microbiome inflammatory bowel disease',
  'anti-aav-nab': '"AAV" AND "neutralizing antibody"',
  'sv95c-dmd': 'Duchenne muscular dystrophy wearable',
};

async function fetchLatestStudy(query) {
  const url =
    'https://clinicaltrials.gov/api/v2/studies?query.term=' +
    encodeURIComponent(query) +
    '&filter.overallStatus=RECRUITING,ACTIVE_NOT_RECRUITING&sort=LastUpdatePostDate:desc&pageSize=1&format=json';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const s = data.studies?.[0];
    return s?.protocolSection?.identificationModule?.nctId ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  let src = fs.readFileSync(BIOMARKERS_PATH, 'utf8');
  const now = new Date();
  const stamp =
    now.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    }) + ' UTC';

  const updates = {};
  for (const [id, query] of Object.entries(EXACT_QUERIES)) {
    const nct = await fetchLatestStudy(query);
    if (nct) updates[id] = nct;
  }

  let currentId = null;
  const out = [];
  for (const line of src.split('\n')) {
    const m = line.match(/id:\s*'([^']+)'/);
    if (m && updates[m[1]]) currentId = m[1];
    if (currentId && line.includes('dataUpdatedAt:')) {
      out.push(`    dataUpdatedAt: '${stamp}',`);
    } else if (currentId && line.includes('keyLeadTrial:')) {
      out.push(`    keyLeadTrial: '${updates[currentId]}',`);
      currentId = null;
    } else {
      out.push(line);
    }
  }

  fs.writeFileSync(BIOMARKERS_PATH, out.join('\n'), 'utf8');
  console.log(`Daily sync complete at ${stamp} (${Object.keys(updates).length} biomarkers checked).`);
}

main();
