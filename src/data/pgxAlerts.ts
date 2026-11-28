import { PgxAlert } from '../types/biomarker';

export const PGX_ALERTS: PgxAlert[] = [
  {
    id: 'pgx-cyp2c19',
    gene: 'CYP2C19',
    variant: 'CYP2C19*2 (rs4244285, c.681G>A)',
    affectedDrugOrClass: 'Clopidogrel, Citalopram/Escitalopram & CNS Pro-Drugs',
    stream: 'neurology',
    indication: "Alzheimer's Disease",
    regionHighlight: 'India',
    ancestryFrequencies: [
      { population: 'South Asian (gnomAD v4.1)', frequencyPct: 35.8, riskLevel: 'High' },
      { population: 'East Asian (gnomAD v4.1)', frequencyPct: 31.2, riskLevel: 'High' },
      { population: 'African / African American', frequencyPct: 18.1, riskLevel: 'Moderate' },
      { population: 'Non-Finnish European', frequencyPct: 15.1, riskLevel: 'Baseline' },
    ],
    clinicalAction:
      'ClinPGx / CPIC Level A: 35.8% South Asian *2 allele frequency drives high Poor/Intermediate Metabolizer prevalence—mandates CYP2C19 genotyping in India CNS & vascular co-medication arms.',
    source: 'gnomAD v4.1 + ClinPGx / CPIC',
    lastUpdated: '2026-11-27 12:00 UTC',
  },
  {
    id: 'pgx-apoe4',
    gene: 'APOE',
    variant: 'APOE e4 (rs429358 + rs7412)',
    affectedDrugOrClass: 'Anti-Amyloid Monoclonal Antibodies (ARIA Risk Stratification)',
    stream: 'neurology',
    indication: "Alzheimer's Disease",
    regionHighlight: 'India',
    ancestryFrequencies: [
      { population: 'African / African American', frequencyPct: 21.4, riskLevel: 'High' },
      { population: 'Non-Finnish European', frequencyPct: 14.8, riskLevel: 'Moderate' },
      { population: 'South Asian (gnomAD v4.1)', frequencyPct: 9.6, riskLevel: 'Baseline' },
      { population: 'East Asian (gnomAD v4.1)', frequencyPct: 8.9, riskLevel: 'Baseline' },
    ],
    clinicalAction:
      'Mandatory APOE genotype disclosure + 3T ARIA-MRI schedule before anti-amyloid mAb dosing; homozygotes carry >3x ARIA-E incidence.',
    source: 'gnomAD v4.1 + FDA Label Guidance',
    lastUpdated: '2026-11-28 08:00 UTC',
  },
  {
    id: 'pgx-dpyd',
    gene: 'DPYD',
    variant: 'DPYD*2A / HapB3 / c.557A>G',
    affectedDrugOrClass: 'Fluoropyrimidines (5-FU, Capecitabine) in Solid Tumors',
    stream: 'oncology',
    indication: 'NSCLC & Solid Tumors',
    regionHighlight: 'South Africa',
    ancestryFrequencies: [
      { population: 'African (c.557A>G specific)', frequencyPct: 2.9, riskLevel: 'High' },
      { population: 'Non-Finnish European (HapB3)', frequencyPct: 2.4, riskLevel: 'Moderate' },
      { population: 'South Asian', frequencyPct: 1.1, riskLevel: 'Baseline' },
    ],
    clinicalAction:
      'Include African-enriched DPYD c.557A>G alongside European HapB3 panels to prevent severe Grade 4 fluoropyrimidine toxicity in South African oncology cohorts.',
    source: 'gnomAD v4.1 + CPIC DPYD Guideline',
    lastUpdated: '2026-11-26 19:30 UTC',
  },
  {
    id: 'pgx-pnpla3',
    gene: 'PNPLA3',
    variant: 'PNPLA3 I148M (rs738409 C>G)',
    affectedDrugOrClass: 'MASH / MASLD Fibrosis Progression & siRNA Modulators',
    stream: 'cardiometabolic',
    indication: 'MASH / MASLD',
    regionHighlight: 'Brazil',
    ancestryFrequencies: [
      { population: 'Admixed American / Latino', frequencyPct: 47.2, riskLevel: 'High' },
      { population: 'East Asian', frequencyPct: 34.9, riskLevel: 'High' },
      { population: 'South Asian', frequencyPct: 24.6, riskLevel: 'Moderate' },
      { population: 'Non-Finnish European', frequencyPct: 22.8, riskLevel: 'Baseline' },
    ],
    clinicalAction:
      'Stratify Phase 2 MASH endpoints by PNPLA3 rs738409 carrier status, especially in Latin American and South Asian metabolic cohorts.',
    source: 'gnomAD v4.1 + ClinPGx',
    lastUpdated: '2026-11-27 10:45 UTC',
  },
];
