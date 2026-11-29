import { History, RefreshCw } from 'lucide-react';
import { useBioScope } from '../../store/BioScopeContext';

export function FreshnessBar() {
  const {
    isSyncing,
    triggerLiveSync,
    setIsSyncAuditDrawerOpen,
  } = useBioScope();

  return (
    <div className="border-b border-[#E3E8EF] bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-end gap-2.5 text-xs">
        <button
          type="button"
          onClick={() => setIsSyncAuditDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium bg-slate-100 text-[#0A2540] hover:bg-slate-200 transition-colors"
        >
          <History className="w-3.5 h-3.5 text-slate-600" />
          <span>Sync Audit Log</span>
        </button>

        <button
          type="button"
          onClick={triggerLiveSync}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold bg-[#0066B2] hover:bg-[#004F8C] disabled:opacity-60 text-white shadow-sm transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Syncing Registry...' : 'Sync Registry'}</span>
        </button>
      </div>
    </div>
  );
}
