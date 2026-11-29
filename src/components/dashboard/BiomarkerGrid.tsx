import { useState } from 'react';
import {
  AlertTriangle,
  Brain,
  ChevronDown,
  ChevronUp,
  Clock,
  Dna,
  Droplets,
  Info,
  Microscope,
  Sparkles,
  Watch,
} from 'lucide-react';
import { STREAM_METADATA } from '../../data/streams';
import { isEthnicBridgingAlert, isLowEvidence } from '../../services/scoringEngine';
import { ScoredBiomarker, useBioScope } from '../../store/BioScopeContext';
import { ModalityIconType } from '../../types/biomarker';

function ModalityIcon({ type, color }: { type: ModalityIconType; color: string }) {
  const props = { className: 'w-5 h-5', style: { color } };
  switch (type) {
    case 'blood':
      return <Droplets {...props} />;
    case 'microscope':
      return <Microscope {...props} />;
    case 'dna':
      return <Dna {...props} />;
    case 'mri':
      return <Brain {...props} />;
    case 'wearable':
      return <Watch {...props} />;
    case 'microbiome':
      return <Sparkles {...props} />;
  }
}

export function BiomarkerGrid() {
  const [showMethodology, setShowMethodology] = useState(false);
  const {
    filteredBiomarkers,
    theme,
    targetRegion,
    setSelectedBiomarker,
  } = useBioScope();

  if (filteredBiomarkers.length === 0) {
    return (
      <div className="bio-glass-card rounded-2xl p-10 text-center">
        <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          No biomarkers match the current 3-tier isolation scope.
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Adjust Therapeutic Stream, Sub-Domain, or Specific Indication filters above.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Emerging Biomarker Cards Grid" className="space-y-4">
      {/* Single-line Collapsible Identification & Scoring Methodology Bar */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs">
        <button
          type="button"
          onClick={() => setShowMethodology((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left font-semibold text-[#0A2540]"
        >
          <span className="inline-flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-[#0B4D37]" />
            Identification &amp; Scoring Methodology
          </span>
          {showMethodology ? (
            <ChevronUp className="w-4 h-4 text-[#5A6772]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#5A6772]" />
          )}
        </button>
        {showMethodology && (
          <p className="mt-2 pt-2 border-t border-[#E3E8EF] text-[#334155] leading-relaxed">
            <strong>5-Factor Momentum Score (0–100):</strong> 30% Trial &amp; Lit Velocity · 25% Pipeline Maturity · 20% Multi-Indication Scalability · 15% Regulatory Pull · 10% Regional Access.{' '}
            <strong>Hygiene Rules:</strong> Biomarkers with &lt;5 active trials are flagged as <em>Low Evidence</em>, and trials with &gt;24 months <em>UNKNOWN</em> status are isolated.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
          Emerging Clinical Biomarkers{' '}
          <span className="font-mono-tabular text-sm font-semibold text-slate-600 dark:text-slate-400">
            ({filteredBiomarkers.length})
          </span>
        </h2>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Sorted by 5-Factor Momentum Score
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredBiomarkers.map((biomarker: ScoredBiomarker) => {
          const streamMeta = STREAM_METADATA[biomarker.stream];
          const accent = theme === 'dark' ? streamMeta.darkAccent : streamMeta.lightText;
          const badgeBg =
            theme === 'dark' ? streamMeta.badgeBgDark : streamMeta.badgeBgLight;
          const lowEvidence = isLowEvidence(biomarker);
          const bridgingAlert = isEthnicBridgingAlert(biomarker.usEuSharePct);
          const regionalShare = biomarker.regionalShares[targetRegion] ?? 0;

          return (
            <article
              key={biomarker.id}
              onClick={() => setSelectedBiomarker(biomarker)}
              className="rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all bg-[#E3F3EB] border border-[#95CEB3] border-l-4 border-l-[#0B4D37] shadow-sm hover:-translate-y-0.5 hover:bg-[#D7EEE3] hover:border-[#0B4D37] hover:shadow-md"
            >
              <div>
                {/* Top badges row */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                      style={{ backgroundColor: badgeBg, color: accent }}
                    >
                      {streamMeta.shortLabel}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {biomarker.indication}
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className="font-mono-tabular text-xl font-bold block leading-none"
                      style={{ color: accent }}
                    >
                      {biomarker.momentumScore}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                      Momentum
                    </span>
                  </div>
                </div>

                {/* Title + Modality Icon */}
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: badgeBg }}
                  >
                    <ModalityIcon
                      type={biomarker.modalityIcon}
                      color={streamMeta.darkAccent}
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0A2540] leading-snug">
                    {biomarker.clinicalName}
                  </h3>
                </div>

                {/* Compact Metrics */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="font-mono-tabular text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-[#0A2540]">
                    {targetRegion === 'Global'
                      ? biomarker.activeTrials
                      : Math.round(biomarker.activeTrials * (regionalShare / 100))}{' '}
                    trials
                  </span>
                  {lowEvidence && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/15 text-rose-700 border border-rose-500/30">
                      <AlertTriangle className="w-3 h-3" />
                      Low Evidence
                    </span>
                  )}
                  {bridgingAlert && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/15 text-amber-800 border border-amber-500/30">
                      Bridging Alert
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Click-to-Inspect Footer */}
              <footer className="pt-3 border-t border-[#E3E8EF] flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#5A6772]">
                  <Clock className="w-3 h-3" />
                  {biomarker.dataUpdatedAt}
                </span>
                <span className="font-semibold text-[#0B4D37]">
                  Inspect details →
                </span>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}
