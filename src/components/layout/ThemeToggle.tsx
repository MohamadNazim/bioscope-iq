import { Moon, Sun } from 'lucide-react';
import { useBioScope } from '../../store/BioScopeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useBioScope();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'Light Clinical' : 'Dark Bio-Glass'} mode`}
      className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all border border-slate-300/60 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100 hover:border-blue-500/60 shadow-sm"
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Light Clinical</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-blue-600" />
          <span className="hidden sm:inline">Dark Bio-Glass</span>
        </>
      )}
    </button>
  );
}
