import { AlertTriangle, RotateCcw, Sliders, Sparkles, X } from 'lucide-react';
import {
  DEFAULT_MOMENTUM_WEIGHTS,
  PHASE2_READINESS_WEIGHTS,
  isLowEvidence,
} from '../../services/scoringEngine';
import { useBioScope } from '../../store/BioScopeContext';
import { MomentumWeights } from '../../types/biomarker';

interface MomentumWeightDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const FACTOR_META: {
  key: keyof MomentumWeights;
  label: string;
  description: string;
  defaultPct: number;
}[] = [
  {
    key: 'velocity',
    label: 'Trial & Literature Velocity',
    description: '24-month clinical trial recruitment & PubMed publication growth rate',
    defaultPct: 30,
  },
  {
    key: 'maturity',
    label: 'Pipeline Maturity',
    description: 'Phase 2/3 validation readiness & analytical assay reproducibility',
    defaultPct: 25,
  },
  {
    key: 'scalability',
    label: 'Multi-Indication Scalability',
    description: 'Cross-indication utility across solid tumors, CNS, or autoimmune cohorts',
    defaultPct: 20,
  },
  {
    key: 'regulatoryPull',
    label: 'Industry & Regulatory Pull',
    description: 'FDA BQP/CDx, EMA qualification, and pharma co-development momentum',
    defaultPct: 15,
  },
  {
    key: 'regionalAccess',
    label: 'Non-Invasive Regional Access',
    description: 'Feasibility in India, South Africa, and emerging LMIC clinical sites',
    defaultPct: 10,
  },
];

function normalizeWeightsOnChange(
  current: MomentumWeights,
  changedKey: keyof MomentumWeights,
  rawValue: number
): MomentumWeights {
  const newVal = Math.max(0, Math.min(100, Math.round(rawValue)));
  const remaining = 100 - newVal;
  const otherKeys = (Object.keys(current) as (keyof MomentumWeights)[]).filter(
    (k) => k !== changedKey
  );
  const otherSum = otherKeys.reduce((acc, k) => acc + current[k], 0);

  const next: MomentumWeights = { ...current, [changedKey]: newVal };

  if (otherSum === 0) {
    const base = Math.floor(remaining / otherKeys.length);
    let leftover = remaining - base * otherKeys.length;
    otherKeys.forEach((k) => {
      next[k] = base + (leftover > 0 ? 1 : 0);
      if (leftover > 0) leftover -= 1;
    });
    return next;
  }

  let runningSum = newVal;
  otherKeys.forEach((k, idx) => {
    if (idx === otherKeys.length - 1) {
      next[k] = Math.max(0, 100 - runningSum);
    } else {
      const scaled = Math.round((current[k] / otherSum) * remaining);
      next[k] = scaled;
      runningSum += scaled;
    }
  });

  return next;
}

export function MomentumWeightDrawer({ isOpen, onClose }: MomentumWeightDrawerProps) {
  const { weights, setWeights, filteredBiomarkers, audienceMode, setSelectedBiomarker } =
    useBioScope();

  if (!isOpen) return null;

  const totalWeight =
    weights.velocity +
    weights.maturity +
    weights.scalability +
    weights.regulatoryPull +
    weights.regionalAccess;

  const lowEvidenceList = filteredBiomarkers.filter(isLowEvidence);
  const isPhase2Preset =
    weights.velocity === PHASE2_READINESS_WEIGHTS.velocity &&
    weights.maturity === PHASE2_READINESS_WEIGHTS.maturity &&
    weights.scalability === PHASE2_READINESS_WEIGHTS.scalability &&
    weights.regulatoryPull === PHASE2_READINESS_WEIGHTS.regulatoryPull &&
    weights.regionalAccess === PHASE2_READINESS_WEIGHTS.regionalAccess;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Auditable 5-Factor Momentum Weight Drawer"
        className="relative z-10 w-full max-w-md h-full bio-elevated shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-slate-50">
                Auditable 5-Factor Scoring
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Auto-normalizing weights · Total:{' '}
                <span className="font-mono-tabular font-bold text-emerald-600 dark:text-emerald-400">
                  {totalWeight}%
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            aria-label="Close scoring drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Presets */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setWeights(PHASE2_READINESS_WEIGHTS)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                isPhase2Preset
                  ? 'bg-purple-600 text-white border-purple-500 shadow-sm'
                  : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30 hover:bg-purple-500/20'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Phase 2 Readiness Preset
            </button>
            <button
              type="button"
              onClick={() => setWeights(DEFAULT_MOMENTUM_WEIGHTS)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-300/70 dark:hover:bg-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Default (30/25/20/15/10)
            </button>
          </div>

          {/* 5 Auto-normalizing Sliders */}
          <div className="space-y-4">
            {FACTOR_META.map((factor) => {
              const val = weights[factor.key];
              return (
                <div
                  key={factor.key}
                  className="rounded-xl p-3.5 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor={`slider-${factor.key}`}
                      className="text-xs font-bold text-slate-900 dark:text-slate-100"
                    >
                      {factor.label}
                    </label>
                    <span className="font-mono-tabular text-sm font-extrabold text-blue-600 dark:text-blue-400">
                      {val}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-2.5">
                    {factor.description}
                  </p>
                  <input
                    id={`slider-${factor.key}`}
                    type="range"
                    min={0}
                    max={100}
                    value={val}
                    onChange={(e) =>
                      setWeights(
                        normalizeWeightsOnChange(
                          weights,
                          factor.key,
                          Number(e.target.value)
                        )
                      )
                    }
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              );
            })}
          </div>

          {/* Automatic Low Evidence Warning Section */}
          <div className="rounded-xl p-4 bg-rose-500/10 border border-rose-500/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                  Low Evidence (&lt;5 active trials) Guardrail
                </span>
              </div>
              <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-700 dark:text-rose-300">
                {lowEvidenceList.length} flagged
              </span>
            </div>

            {lowEvidenceList.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                All biomarkers in the current scope meet the &ge;5 active trials evidence threshold.
              </p>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[11px] text-rose-800/90 dark:text-rose-200/90">
                  These biomarkers carry an automatic Low Evidence warning badge regardless of momentum score:
                </p>
                {lowEvidenceList.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBiomarker(b);
                      onClose();
                    }}
                    className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/70 dark:bg-slate-950/60 border border-rose-500/20 hover:border-rose-500/50 text-xs"
                  >
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {audienceMode === 'simple' ? b.simpleName : b.clinicalName}
                    </span>
                    <span className="font-mono-tabular text-[11px] font-bold text-rose-600 dark:text-rose-400 shrink-0">
                      {b.activeTrials} trials
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
