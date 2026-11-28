import { CURATED_BIOMARKERS } from '../../data/biomarkers';
import { STREAM_METADATA } from '../../data/streams';
import { computeMomentumScore } from '../../services/scoringEngine';
import { MomentumWeights, TherapeuticStreamId } from '../../types/biomarker';

export interface OrganDefinition {
  streamId: TherapeuticStreamId;
  name: string;
  clinicalSubtitle: string;
  simpleSubtitle: string;
  position: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  calloutOffset: [number, number, number];
  accentDark: string;
  accentLight: string;
}

export const FULL_BODY_CAMERA = {
  position: [0, 0.25, 5.15] as [number, number, number],
  target: [0, 0.15, 0] as [number, number, number],
};

export const ORGAN_DEFINITIONS: OrganDefinition[] = [
  {
    streamId: 'neurology',
    name: 'Brain & Neural Pathways',
    clinicalSubtitle: 'CNS · Synaptic & Neurodegenerative Axis',
    simpleSubtitle: 'Brain & Nerve Health',
    position: [0, 1.52, 0.04],
    cameraPos: [0.95, 1.65, 2.25],
    cameraTarget: [0, 1.5, 0.04],
    calloutOffset: [0.52, 0.18, 0],
    accentDark: STREAM_METADATA.neurology.darkAccent,
    accentLight: STREAM_METADATA.neurology.lightText,
  },
  {
    streamId: 'oncology',
    name: 'Lungs & Tumor Microenvironment',
    clinicalSubtitle: 'Oncology · Bronchial & ctDNA Liquid Biopsy',
    simpleSubtitle: 'Lungs & Cancer Detection',
    position: [0, 0.62, 0.06],
    cameraPos: [-1.2, 0.78, 2.45],
    cameraTarget: [0, 0.62, 0.06],
    calloutOffset: [-0.68, 0.22, 0.1],
    accentDark: STREAM_METADATA.oncology.darkAccent,
    accentLight: STREAM_METADATA.oncology.lightText,
  },
  {
    streamId: 'cardiometabolic',
    name: 'Heart, Vascular & Liver Axis',
    clinicalSubtitle: 'Cardiometabolic · Cardiac & Hepatic Panels',
    simpleSubtitle: 'Heart & Metabolism',
    position: [0.06, 0.24, 0.14],
    cameraPos: [1.15, 0.35, 2.35],
    cameraTarget: [0.04, 0.24, 0.1],
    calloutOffset: [0.64, -0.05, 0.1],
    accentDark: STREAM_METADATA.cardiometabolic.darkAccent,
    accentLight: STREAM_METADATA.cardiometabolic.lightText,
  },
  {
    streamId: 'immunology',
    name: 'Lymphatic & Immune Network',
    clinicalSubtitle: 'Immunology · Thymus, Spleen & Cytokine Nodes',
    simpleSubtitle: 'Immune Defense Network',
    position: [-0.26, 0.22, 0.08],
    cameraPos: [-1.25, 0.28, 2.55],
    cameraTarget: [-0.1, 0.22, 0.05],
    calloutOffset: [-0.62, -0.18, 0.1],
    accentDark: STREAM_METADATA.immunology.darkAccent,
    accentLight: STREAM_METADATA.immunology.lightText,
  },
  {
    streamId: 'rare',
    name: 'DNA Double-Helix Spine',
    clinicalSubtitle: 'Rare & Genetic · Inherited & AAV Gene Therapy',
    simpleSubtitle: 'DNA & Rare Genetic Axis',
    position: [0, -0.22, -0.12],
    cameraPos: [1.15, -0.15, 2.5],
    cameraTarget: [0, -0.2, -0.08],
    calloutOffset: [0.58, -0.12, 0],
    accentDark: STREAM_METADATA.rare.darkAccent,
    accentLight: STREAM_METADATA.rare.lightText,
  },
];

export interface OrganTelemetry {
  activeTrials: number;
  topBiomarkerName: string;
  topScore: number;
  lastUpdated: string;
}

export function getOrganTelemetry(
  streamId: TherapeuticStreamId,
  weights: MomentumWeights,
  audienceMode: 'simple' | 'clinical'
): OrganTelemetry {
  const streamBiomarkers = CURATED_BIOMARKERS.filter((b) => b.stream === streamId);
  const activeTrials = streamBiomarkers.reduce((sum, b) => sum + b.activeTrials, 0);

  let topBiomarker = streamBiomarkers[0];
  let topScore = 0;

  for (const b of streamBiomarkers) {
    const score = computeMomentumScore(b, weights);
    if (score >= topScore) {
      topScore = score;
      topBiomarker = b;
    }
  }

  return {
    activeTrials,
    topBiomarkerName: topBiomarker
      ? audienceMode === 'simple'
        ? topBiomarker.simpleName
        : topBiomarker.clinicalName
      : STREAM_METADATA[streamId].label,
    topScore,
    lastUpdated: topBiomarker?.dataUpdatedAt ?? 'Nov 28, 2026 · 09:00 ET',
  };
}
