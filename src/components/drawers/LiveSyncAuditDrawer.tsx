import { Activity, CheckCircle2, Clock, Database, RefreshCw, WifiOff, X } from 'lucide-react';
import { useBioScope } from '../../store/BioScopeContext';

export function LiveSyncAuditDrawer() {
  const {
    isSyncAuditDrawerOpen,
    setIsSyncAuditDrawerOpen,
    syncAuditLogs,
    registryTimestamp,
    lastSyncedLabel,
    isSyncing,
    triggerLiveSync,
  } = useBioScope();

  if (!isSyncAuditDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={() => setIsSyncAuditDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Live Sync Audit and Delta Drawer"
        className="relative z-10 w-full max-w-lg h-full bio-elevated shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-slate-50">
                Live Sync Audit &amp; Delta Drawer
              </h2>
              <p className="text-xs font-mono-tabular text-slate-600 dark:text-slate-400">
                Registry: {registryTimestamp} · {lastSyncedLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSyncAuditDrawerOpen(false)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            aria-label="Close sync audit drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Banner */}
        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            5-second <code className="font-mono-tabular">AbortController</code> timeout · ClinicalTrials.gov v2 &amp; PubMed
          </div>
          <button
            type="button"
            onClick={triggerLiveSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white shrink-0"
          >
            {isSyncing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Activity className="w-3.5 h-3.5" />
            )}
            <span>{isSyncing ? 'Syncing...' : 'Run Sync Now'}</span>
          </button>
        </div>

        {/* Audit Log Timeline */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {syncAuditLogs.map((log) => {
            const isLive = log.mode === 'Live API Sync';
            return (
              <div
                key={log.id}
                className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      isLive
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {isLive ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <WifiOff className="w-3 h-3" />
                    )}
                    {log.mode}
                  </span>

                  <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {log.timestampUtc}
                  </span>
                </div>

                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Scope: {log.scopeLabel}
                </div>

                {/* Before / After Trial Delta */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg p-2 bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                      Before Trials
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-100">
                      {log.beforeTrialsCount}
                    </span>
                  </div>
                  <div className="rounded-lg p-2 bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                      After Trials
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-100">
                      {log.afterTrialsCount}
                    </span>
                  </div>
                  <div className="rounded-lg p-2 bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                      Delta / Added
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      +{log.deltaTrials} ({log.newRecordsAdded} files)
                    </span>
                  </div>
                </div>

                {/* Endpoint HTTP statuses */}
                <div className="space-y-1 text-[11px] font-mono-tabular text-slate-600 dark:text-slate-400 bg-white/70 dark:bg-slate-950/50 rounded-lg p-2.5 border border-slate-200/70 dark:border-slate-800/70">
                  <div>/api/v2/version: {log.ctVersionStatus}</div>
                  <div>/api/v2/studies: {log.ctStudiesStatus}</div>
                  <div>PubMed E-utils: {log.pubmedStatus}</div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {log.notes}
                </p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
