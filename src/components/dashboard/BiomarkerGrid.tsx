import {
  AlertTriangle,
  Brain,
  Clock,
  Dna,
  Droplets,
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
  const {
    filteredBiomarkers,
    audienceMode,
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
    <section aria-label="Emerging Biomarker Cards Grid">
      <div className="flex items-center justify-between mb-4">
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
              className="bio-glass-card rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-0.5 hover:border-slate-400/50 dark:hover:border-slate-500/50"
              style={{
                borderTopWidth: '3px',
                borderTopColor: streamMeta.darkAccent,
              }}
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
                <div className="flex items-start gap-3 mb-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: badgeBg }}
                  >
                    <ModalityIcon
                      type={biomarker.modalityIcon}
                      color={streamMeta.darkAccent}
                    />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50 leading-snug">
                    {audienceMode === 'simple'
                      ? biomarker.simpleName
                      : biomarker.clinicalName}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
                  {audienceMode === 'simple'
                    ? biomarker.simpleSummary
                    : biomarker.clinicalSummary}
                </p>

                {/* Mode-specific details */}
                {audienceMode === 'simple' ? (
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-500/15 text-teal-800 dark:text-teal-300 border border-teal-500/30">
                      Patient Ease: {biomarker.patientEase}
                    </span>
                  </div>
                ) : (
                  <div className="mb-3 space-y-1.5 rounded-xl p-3 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Assay:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {biomarker.assayPlatform}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Cutoff:{' '}
                      </span>
                      <span className="font-mono-tabular text-slate-600 dark:text-slate-400">
                        {biomarker.cutoffContext}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Regulatory:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {biomarker.regulatoryStatus}
                      </span>
                    </div>
                  </div>
                )}

                {/* Alerts & Metrics */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="font-mono-tabular text-xs font-semibold px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    {biomarker.activeTrials} active trials
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    {targetRegion}: {regionalShare}%
                  </span>
                  {lowEvidence && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      <AlertTriangle className="w-3 h-3" />
                      Low Evidence (&lt;5 active trials)
                    </span>
                  )}
                  {bridgingAlert && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                      Bridging Alert
                    </span>
                  )}
                </div>
              </div>

              {/* Mandatory JetBrains Mono Footer Stamp */}
              <footer className="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Data Updated: {biomarker.dataUpdatedAt}
                </span>
                <span>{biomarker.sourceCount} sources</span>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}
