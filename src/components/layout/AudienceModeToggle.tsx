import { FlaskConical, Users } from 'lucide-react';
import { useBioScope } from '../../store/BioScopeContext';

export function AudienceModeToggle() {
  const { audienceMode, setAudienceMode } = useBioScope();

  return (
    <div
      role="group"
      aria-label="Audience View Mode"
      className="inline-flex items-center rounded-xl p-1 border border-slate-300/70 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-900/90"
    >
      <button
        type="button"
        onClick={() => setAudienceMode('simple')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
          audienceMode === 'simple'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <Users className="w-3.5 h-3.5" />
        <span>Simple View (Everyone)</span>
      </button>
      <button
        type="button"
        onClick={() => setAudienceMode('clinical')}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
          audienceMode === 'clinical'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <FlaskConical className="w-3.5 h-3.5" />
        <span>Clinical R&amp;D View</span>
      </button>
    </div>
  );
}
