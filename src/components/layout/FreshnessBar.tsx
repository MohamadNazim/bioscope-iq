import { Activity, Clock, Database, History, RefreshCw, Sliders } from 'lucide-react';
import { useBioScope } from '../../store/BioScopeContext';

export function FreshnessBar() {
  const {
    registryTimestamp,
    lastSyncedLabel,
    isSyncing,
    triggerLiveSync,
    setIsMomentumDrawerOpen,
    setIsSyncAuditDrawerOpen,
  } = useBioScope();

  return (
    <div className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#081022]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Automated Daily Sync · On-Demand Live Refresh
          </span>

          <span className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-700 dark:text-slate-300">
            <Database className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Registry Feed: {registryTimestamp}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-600 dark:text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Last Synced: {lastSyncedLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMomentumDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-slate-700 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-purple-500" />
            <span>5-Factor Weights</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSyncAuditDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-slate-700 transition-colors"
          >
            <History className="w-3.5 h-3.5 text-emerald-500" />
            <span>Sync Audit Log</span>
          </button>

          <button
            type="button"
            onClick={triggerLiveSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white shadow-sm transition-colors"
          >
            {isSyncing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Activity className="w-3.5 h-3.5" />
            )}
            <span>{isSyncing ? 'Syncing Registry...' : 'Sync Live Data'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
