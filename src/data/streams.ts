import { StreamMeta, TargetRegion, TherapeuticStreamId } from '../types/biomarker';

export const STREAM_METADATA: Record<TherapeuticStreamId, StreamMeta> = {
  oncology: {
    id: 'oncology',
    label: 'Oncology',
    shortLabel: 'Oncology',
    organLabel: 'Lungs & Tumor Microenvironment',
    darkAccent: '#0066B2',
    lightText: '#0066B2',
    badgeBgDark: 'rgba(0, 102, 178, 0.12)',
    badgeBgLight: 'rgba(0, 102, 178, 0.08)',
    subDomains: [
      {
        id: 'solid-tumors',
        label: 'Solid Tumors & MRD',
        indications: ['NSCLC & Solid Tumors', 'Multi-Cancer Early Detection'],
      },
      {
        id: 'hematologic',
        label: 'Hematologic & Cell Therapy',
        indications: ['Lymphoma & Myeloma CAR-T'],
      },
    ],
  },
  neurology: {
    id: 'neurology',
    label: 'Neurology & CNS',
    shortLabel: 'Neurology',
    organLabel: 'Brain & Neural Pathways',
    darkAccent: '#1E3A5F',
    lightText: '#1E3A5F',
    badgeBgDark: 'rgba(30, 58, 95, 0.12)',
    badgeBgLight: 'rgba(30, 58, 95, 0.08)',
    subDomains: [
      {
        id: 'neurodegenerative',
        label: 'Neurodegenerative',
        indications: ["Alzheimer's Disease", "Parkinson's Disease"],
      },
      {
        id: 'headache-pain',
        label: 'Headache & Pain Disorders',
        indications: ['Migraine'],
      },
    ],
  },
  cardiometabolic: {
    id: 'cardiometabolic',
    label: 'Cardiometabolic',
    shortLabel: 'Cardiometabolic',
    organLabel: 'Heart, Vascular & Liver Axis',
    darkAccent: '#0F766E',
    lightText: '#0F766E',
    badgeBgDark: 'rgba(15, 118, 110, 0.12)',
    badgeBgLight: 'rgba(15, 118, 110, 0.08)',
    subDomains: [
      {
        id: 'hepatic-metabolic',
        label: 'Hepatic & Metabolic',
        indications: ['MASH / MASLD', 'Type 2 Diabetes & Obesity'],
      },
    ],
  },
  immunology: {
    id: 'immunology',
    label: 'Immunology & Autoimmune',
    shortLabel: 'Immunology',
    organLabel: 'Lymphatic & Immune Network',
    darkAccent: '#0369A1',
    lightText: '#0369A1',
    badgeBgDark: 'rgba(3, 105, 161, 0.12)',
    badgeBgLight: 'rgba(3, 105, 161, 0.08)',
    subDomains: [
      {
        id: 'systemic-autoimmune',
        label: 'Systemic Autoimmune',
        indications: ['SLE / Lupus Nephritis', 'Rheumatoid & Psoriatic Arthritis'],
      },
      {
        id: 'mucosal-immune',
        label: 'Mucosal & Microbiome',
        indications: ['Inflammatory Bowel Disease'],
      },
    ],
  },
  rare: {
    id: 'rare',
    label: 'Rare & Genetic',
    shortLabel: 'Rare & Genetic',
    organLabel: 'DNA Double-Helix Spine',
    darkAccent: '#475569',
    lightText: '#334155',
    badgeBgDark: 'rgba(71, 85, 105, 0.12)',
    badgeBgLight: 'rgba(71, 85, 105, 0.08)',
    subDomains: [
      {
        id: 'gene-therapy',
        label: 'AAV Gene Therapy Gates',
        indications: ['AAV Gene Therapy Eligibility'],
      },
      {
        id: 'neuromuscular',
        label: 'Neuromuscular Rare',
        indications: ['Duchenne Muscular Dystrophy (DMD)'],
      },
    ],
  },
};

export const STREAM_LIST: StreamMeta[] = Object.values(STREAM_METADATA);

export const TARGET_REGIONS: TargetRegion[] = [
  'Global',
  'India',
  'South Africa',
  'United States',
  'European Union',
  'Japan',
  'China',
  'Brazil',
];
