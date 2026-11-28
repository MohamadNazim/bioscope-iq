import { Biomarker, MomentumWeights } from '../types/biomarker';

export const DEFAULT_MOMENTUM_WEIGHTS: MomentumWeights = {
  velocity: 30,
  maturity: 25,
  scalability: 20,
  regulatoryPull: 15,
  regionalAccess: 10,
};

export const PHASE2_READINESS_WEIGHTS: MomentumWeights = {
  velocity: 20,
  maturity: 35,
  scalability: 15,
  regulatoryPull: 20,
  regionalAccess: 10,
};

export function computeMomentumScore(
  biomarker: Biomarker,
  weights: MomentumWeights = DEFAULT_MOMENTUM_WEIGHTS
): number {
  const totalWeight =
    weights.velocity +
    weights.maturity +
    weights.scalability +
    weights.regulatoryPull +
    weights.regionalAccess;

  if (totalWeight <= 0) return 0;

  const weightedSum =
    biomarker.factors.velocity * weights.velocity +
    biomarker.factors.maturity * weights.maturity +
    biomarker.factors.scalability * weights.scalability +
    biomarker.factors.regulatoryPull * weights.regulatoryPull +
    biomarker.factors.regionalAccess * weights.regionalAccess;

  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

export function isLowEvidence(biomarker: Biomarker): boolean {
  return biomarker.activeTrials < 5;
}

export function isEthnicBridgingAlert(usEuSharePct: number): boolean {
  return usEuSharePct > 85;
}
