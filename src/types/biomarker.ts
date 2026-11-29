export type TherapeuticStreamId =
  | 'oncology'
  | 'neurology'
  | 'cardiometabolic'
  | 'immunology'
  | 'rare';

export type AudienceMode = 'simple' | 'clinical';
export type ThemeMode = 'dark' | 'light';

export type TargetRegion =
  | 'Global'
  | 'India'
  | 'South Africa'
  | 'United States'
  | 'European Union'
  | 'Japan'
  | 'China'
  | 'Brazil';

export type ModalityIconType =
  | 'blood'
  | 'microscope'
  | 'dna'
  | 'mri'
  | 'wearable'
  | 'microbiome';

export type FreshnessStatus = 'fresh' | 'active' | 'review' | 'stale';

export interface MomentumFactors {
  velocity: number;        // 30% default
  maturity: number;        // 25% default
  scalability: number;     // 20% default
  regulatoryPull: number;  // 15% default
  regionalAccess: number;  // 10% default
}

export interface MomentumWeights {
  velocity: number;
  maturity: number;
  scalability: number;
  regulatoryPull: number;
  regionalAccess: number;
}

export interface StreamMeta {
  id: TherapeuticStreamId;
  label: string;
  shortLabel: string;
  organLabel: string;
  darkAccent: string;
  lightText: string;
  badgeBgDark: string;
  badgeBgLight: string;
  subDomains: {
    id: string;
    label: string;
    indications: string[];
  }[];
}

export type EnablingDriver =
  | 'AI/ML'
  | 'Multi-Omics'
  | 'Immunotherapy'
  | 'CGT'
  | 'Modern Trial Design';

export interface PipelineStages {
  preclinical: number;
  phase1: number;
  phase2: number;
  phase3: number;
  approved: number;
}

export interface Biomarker {
  id: string;
  stream: TherapeuticStreamId;
  subDomain: string;
  indication: string;
  // Clinical R&D View
  clinicalName: string;
  assayPlatform: string;
  cutoffContext: string;
  regulatoryStatus: string;
  clinicalSummary: string;
  // Simple View (Everyone)
  simpleName: string;
  simpleSummary: string;
  patientEase: 'Very Easy (Blood / Saliva)' | 'Easy (Wearable / Digital)' | 'Moderate (Scan / Biopsy)';
  modalityIcon: ModalityIconType;
  // Quantitative & Registry
  activeTrials: number;
  staleUnknownTrials: number;
  pubMedPapers24m: number;
  usEuSharePct: number;
  regionalShares: Record<TargetRegion, number>;
  factors: MomentumFactors;
  dataUpdatedAt: string; // e.g., "Nov 28, 2026 · 09:00 ET"
  sourceCount: number;
  keyLeadTrial: string;
  pipelineStages: PipelineStages;
  enablingDrivers: EnablingDriver[];
}

export interface ResearchFileRecord {
  id: string;
  type: 'clinical_trial' | 'pubmed_paper' | 'regulatory_doc' | 'genomic_brief';
  title: string;
  identifier: string; // NCT/CTRI/PACTR, PMID, FDA Doc ID, gnomAD/ClinPGx
  stream: TherapeuticStreamId;
  subDomain: string;
  indication: string;
  biomarkerId: string;
  region: TargetRegion;
  status: string;
  updatedAtIso: string; // ISO UTC timestamp
  updatedDisplay: string; // e.g., "Updated: 2026-11-27 14:18 UTC"
  freshness: FreshnessStatus;
  isStaleUnknown: boolean; // > 24 months UNKNOWN — Isolated
  summary: string;
  url?: string;
}

export interface HospitalSite {
  id: string;
  name: string;
  city: string;
  country: TargetRegion;
  streams: TherapeuticStreamId[];
  indications: string[];
  assayReadiness: string[];
  activeBiomarkerTrials: number;
  accreditation: string;
  lastVerified: string;
}

export interface PgxAlert {
  id: string;
  gene: string;
  variant: string;
  affectedDrugOrClass: string;
  stream: TherapeuticStreamId;
  indication: string;
  regionHighlight: TargetRegion;
  ancestryFrequencies: {
    population: string;
    frequencyPct: number;
    riskLevel: 'High' | 'Moderate' | 'Baseline';
  }[];
  clinicalAction: string;
  source: string;
  lastUpdated: string;
}
