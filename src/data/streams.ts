import { StreamMeta, TargetRegion, TherapeuticStreamId } from '../types/biomarker';

export const STREAM_METADATA: Record<TherapeuticStreamId, StreamMeta> = {
  oncology: {
    id: 'oncology',
    label: 'Oncology',
    shortLabel: 'Oncology',
    organLabel: 'Lungs & Tumor Microenvironment',
    darkAccent: '#3B82F6',
    lightText: '#1D4ED8',
    badgeBgDark: 'rgba(59, 130, 246, 0.16)',
    badgeBgLight: 'rgba(29, 78, 216, 0.10)',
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
    darkAccent: '#A855F7',
    lightText: '#7E22CE',
    badgeBgDark: 'rgba(168, 85, 247, 0.16)',
    badgeBgLight: 'rgba(126, 34, 206, 0.10)',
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
    darkAccent: '#14B8A6',
    lightText: '#0F766E',
    badgeBgDark: 'rgba(20, 184, 166, 0.16)',
    badgeBgLight: 'rgba(15, 118, 110, 0.10)',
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
    darkAccent: '#F43F5E',
    lightText: '#BE123C',
    badgeBgDark: 'rgba(244, 63, 94, 0.16)',
    badgeBgLight: 'rgba(190, 18, 60, 0.10)',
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
    darkAccent: '#10B981',
    lightText: '#047857',
    badgeBgDark: 'rgba(16, 185, 129, 0.16)',
    badgeBgLight: 'rgba(4, 120, 87, 0.10)',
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
