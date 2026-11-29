import { Activity, AlertTriangle, Award, Clock, Globe } from 'lucide-react';
import { isEthnicBridgingAlert } from '../../services/scoringEngine';
import { useBioScope } from '../../store/BioScopeContext';

export function KPIRibbon() {
  const {
    filteredBiomarkers,
    targetRegion,
    audienceMode,
    registryTimestamp,
    lastSyncedLabel,
  } = useBioScope();

  const getRegionalTrials = (b: (typeof filteredBiomarkers)[number]) => {
    if (targetRegion === 'Global') return b.activeTrials;
    const share = b.regionalShares[targetRegion] ?? 0;
    return Math.round(b.activeTrials * (share / 100));
  };

  const totalActiveTrials = filteredBiomarkers.reduce(
    (sum, b) => sum + getRegionalTrials(b),
    0
  );
  const topBiomarker = filteredBiomarkers[0] ?? null;

  const avgUsEuShare =
    filteredBiomarkers.length > 0
      ? Math.round(
          (filteredBiomarkers.reduce((sum, b) => sum + b.usEuSharePct, 0) /
            filteredBiomarkers.length) *
            10
        ) / 10
      : 0;

  const avgTargetRegionShare =
    filteredBiomarkers.length > 0
      ? Math.round(
          (filteredBiomarkers.reduce(
            (sum, b) => sum + (b.regionalShares[targetRegion] ?? 0),
            0
          ) /
            filteredBiomarkers.length) *
            10
        ) / 10
      : 0;

  const bridgingAlert = isEthnicBridgingAlert(avgUsEuShare);

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {/* KPI 1: Active Trials */}
      <div className="bio-glass-card rounded-2xl p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span>{targetRegion === 'Global' ? 'Active Clinical Trials' : `${targetRegion} Active Trials`}</span>
          <Activity className="w-4 h-4 text-[#0070B8] dark:text-blue-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            {totalActiveTrials.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            across {filteredBiomarkers.length} biomarkers
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Hygiene-filtered active &amp; recruiting protocols
        </p>
      </div>

      {/* KPI 2: Top Emerging Biomarker */}
      <div className="bio-glass-card rounded-2xl p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span>Top Emerging Biomarker</span>
          <Award className="w-4 h-4 text-[#0066B2]" />
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <span className="font-display text-base sm:text-lg font-bold text-[#0A2540] truncate">
            {topBiomarker
              ? audienceMode === 'simple'
                ? topBiomarker.simpleName
                : topBiomarker.clinicalName
              : 'No match'}
          </span>
          {topBiomarker && (
            <span className="font-mono-tabular text-lg font-bold text-[#0066B2] shrink-0">
              {topBiomarker.momentumScore}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          5-Factor Innovation Momentum Score (0–100)
        </p>
      </div>

      {/* KPI 3: Regional Share % + Ethnic Bridging Alert */}
      <div className="bio-glass-card rounded-2xl p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span>{targetRegion} Trial Share</span>
          <Globe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            {avgTargetRegionShare}%
          </span>
          {bridgingAlert && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35">
              <AlertTriangle className="w-3 h-3" />
              Ethnic Bridging Alert ({avgUsEuShare}% US/EU)
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          US/EU concentration: <span className="font-mono-tabular">{avgUsEuShare}%</span>
        </p>
      </div>

      {/* KPI 4: Last Sync Timestamp */}
      <div className="bio-glass-card rounded-2xl p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span>Registry Sync Status</span>
          <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="mt-2">
          <span className="font-mono-tabular text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 block truncate">
            {registryTimestamp}
          </span>
        </div>
        <p className="mt-1.5 text-xs font-mono-tabular text-slate-600 dark:text-slate-400">
          Sync state: {lastSyncedLabel}
        </p>
      </div>
    </section>
  );
}
