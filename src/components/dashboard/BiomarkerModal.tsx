import { useEffect } from 'react';
import { AlertTriangle, Clock, ExternalLink, ShieldAlert, X } from 'lucide-react';
import { STREAM_METADATA } from '../../data/streams';
import { isEthnicBridgingAlert, isLowEvidence } from '../../services/scoringEngine';
import { useBioScope } from '../../store/BioScopeContext';
import { TargetRegion } from '../../types/biomarker';

export function BiomarkerModal() {
  const {
    selectedBiomarker,
    setSelectedBiomarker,
    audienceMode,
    weights,
    targetRegion,
    theme,
  } = useBioScope();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBiomarker(null);
    };
    if (selectedBiomarker) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBiomarker, setSelectedBiomarker]);

  if (!selectedBiomarker) return null;

  const streamMeta = STREAM_METADATA[selectedBiomarker.stream];
  const accent = theme === 'dark' ? streamMeta.darkAccent : streamMeta.lightText;
  const badgeBg = theme === 'dark' ? streamMeta.badgeBgDark : streamMeta.badgeBgLight;
  const lowEvidence = isLowEvidence(selectedBiomarker);
  const bridgingAlert = isEthnicBridgingAlert(selectedBiomarker.usEuSharePct);

  const factorRows = [
    { label: 'Trial & Lit Velocity', score: selectedBiomarker.factors.velocity, weight: weights.velocity },
    { label: 'Pipeline Maturity', score: selectedBiomarker.factors.maturity, weight: weights.maturity },
    { label: 'Multi-Indication Scalability', score: selectedBiomarker.factors.scalability, weight: weights.scalability },
    { label: 'Industry & Regulatory Pull', score: selectedBiomarker.factors.regulatoryPull, weight: weights.regulatoryPull },
    { label: 'Non-Invasive Regional Access', score: selectedBiomarker.factors.regionalAccess, weight: weights.regionalAccess },
  ];

  const regions = Object.keys(selectedBiomarker.regionalShares) as TargetRegion[];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={() => setSelectedBiomarker(null)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={selectedBiomarker.clinicalName}
        className="relative z-10 w-full max-w-2xl max-h-[90vh] bio-elevated rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{ borderTopWidth: '4px', borderTopColor: streamMeta.darkAccent }}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{ backgroundColor: badgeBg, color: accent }}
              >
                {streamMeta.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {selectedBiomarker.subDomain} · {selectedBiomarker.indication}
              </span>
              {lowEvidence && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                  <AlertTriangle className="w-3 h-3" />
                  Low Evidence (&lt;5 active trials)
                </span>
              )}
              {bridgingAlert && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                  <ShieldAlert className="w-3 h-3" />
                  Ethnic Bridging Alert ({selectedBiomarker.usEuSharePct}% US/EU)
                </span>
              )}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
              {audienceMode === 'simple'
                ? selectedBiomarker.simpleName
                : selectedBiomarker.clinicalName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {audienceMode === 'simple'
                ? `Clinical ID: ${selectedBiomarker.clinicalName}`
                : `Plain-English: ${selectedBiomarker.simpleName}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedBiomarker(null)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            aria-label="Close biomarker modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Summary */}
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {audienceMode === 'simple'
              ? selectedBiomarker.simpleSummary
              : selectedBiomarker.clinicalSummary}
          </p>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl p-3 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 block">
                Momentum
              </span>
              <span className="font-mono-tabular text-2xl font-extrabold" style={{ color: accent }}>
                {selectedBiomarker.momentumScore}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">/100</span>
            </div>
            <div className="rounded-xl p-3 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 block">
                Active Trials
              </span>
              <span className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                {selectedBiomarker.activeTrials}
              </span>
            </div>
            <div className="rounded-xl p-3 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 block">
                PubMed (24m)
              </span>
              <span className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                {selectedBiomarker.pubMedPapers24m}
              </span>
            </div>
            <div className="rounded-xl p-3 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 block">
                {targetRegion} Share
              </span>
              <span className="font-mono-tabular text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                {selectedBiomarker.regionalShares[targetRegion] ?? 0}%
              </span>
            </div>
          </div>

          {/* Assay & Regulatory Specs */}
          <div className="rounded-xl p-4 bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Assay Platform:</span>
              <span className="text-slate-900 dark:text-slate-100 font-medium">{selectedBiomarker.assayPlatform}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Clinical Cutoff:</span>
              <span className="font-mono-tabular text-slate-900 dark:text-slate-100">{selectedBiomarker.cutoffContext}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Regulatory Status:</span>
              <span className="text-slate-900 dark:text-slate-100 font-medium">{selectedBiomarker.regulatoryStatus}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Patient Ease:</span>
              <span className="text-teal-700 dark:text-teal-300 font-semibold">{selectedBiomarker.patientEase}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Lead Trial:</span>
              <a
                href={`https://clinicaltrials.gov/study/${selectedBiomarker.keyLeadTrial}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tabular inline-flex items-center gap-1 text-[#0B4D37] hover:underline font-semibold"
              >
                {selectedBiomarker.keyLeadTrial}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Enabling Drivers */}
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedBiomarker.enablingDrivers.map((driver) => (
              <span
                key={driver}
                className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#E3F3EB] text-[#0B4D37] border border-[#95CEB3]"
              >
                {driver}
              </span>
            ))}
          </div>

          {/* 5-Stage Development Pipeline Mapping */}
          <div className="rounded-xl p-4 bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0A2540]">
                Development Pipeline Mapping
              </h3>
              <span className="font-mono-tabular text-[11px] text-[#5A6772]">
                {selectedBiomarker.activeTrials} active trials
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2 text-center">
              {(
                [
                  { label: 'Preclinical', val: selectedBiomarker.pipelineStages.preclinical, bg: 'bg-slate-200 text-slate-800' },
                  { label: 'Phase 1', val: selectedBiomarker.pipelineStages.phase1, bg: 'bg-sky-100 text-sky-900' },
                  { label: 'Phase 2', val: selectedBiomarker.pipelineStages.phase2, bg: 'bg-blue-100 text-blue-900' },
                  { label: 'Phase 3', val: selectedBiomarker.pipelineStages.phase3, bg: 'bg-emerald-100 text-emerald-900' },
                  { label: 'Approved/CDx', val: selectedBiomarker.pipelineStages.approved, bg: 'bg-[#0B4D37] text-white' },
                ] as const
              ).map((st) => (
                <div key={st.label} className="space-y-1">
                  <div className={`rounded-lg py-1.5 font-mono-tabular text-sm font-bold ${st.bg}`}>
                    {st.val}
                  </div>
                  <div className="text-[10px] font-medium text-[#5A6772] truncate">{st.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Factor Momentum Breakdown */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              5-Factor Momentum Breakdown (Auditable)
            </h3>
            {factorRows.map((row) => (
              <div key={row.label} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-700 dark:text-slate-300">
                    {row.label}{' '}
                    <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                      (weight {row.weight}%)
                    </span>
                  </span>
                  <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                    {row.score}/100
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${row.score}%`,
                      backgroundColor: streamMeta.darkAccent,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Regional Share Breakdown */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
              Regional Trial Distribution
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {regions
                .filter((r) => r !== 'Global')
                .map((r) => (
                  <div
                    key={r}
                    className={`rounded-lg px-2.5 py-2 border text-xs flex items-center justify-between ${
                      r === targetRegion
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50'
                    }`}
                  >
                    <span className="text-slate-700 dark:text-slate-300 truncate">{r}</span>
                    <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100 ml-1">
                      {selectedBiomarker.regionalShares[r]}%
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Data Updated: {selectedBiomarker.dataUpdatedAt}
          </span>
          <span>{selectedBiomarker.sourceCount} verified sources</span>
        </div>
      </div>
    </div>
  );
}
