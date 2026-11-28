import { Dna } from 'lucide-react';
import { AudienceModeToggle } from './AudienceModeToggle';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-[#050914]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Dna className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                BioScope IQ
              </h1>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono-tabular font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/25">
                v2.0 · 3D Precision
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Clinical Biomarker Intelligence · Team SUSTAINERS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <AudienceModeToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
