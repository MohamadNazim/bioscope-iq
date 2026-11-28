import { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Clock,
  Dna,
  ExternalLink,
  FileText,
  FlaskConical,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { STREAM_METADATA } from '../../data/streams';
import { useBioScope } from '../../store/BioScopeContext';
import { FreshnessStatus, ResearchFileRecord } from '../../types/biomarker';

const TYPE_META: Record<
  ResearchFileRecord['type'],
  { label: string; icon: typeof FlaskConical; badgeClass: string }
> = {
  clinical_trial: {
    label: 'Clinical Trial Protocol',
    icon: FlaskConical,
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  pubmed_paper: {
    label: 'PubMed Paper Record',
    icon: FileText,
    badgeClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
  regulatory_doc: {
    label: 'Regulatory Guidance',
    icon: ShieldCheck,
    badgeClass: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
  },
  genomic_brief: {
    label: 'Genomic Brief',
    icon: Dna,
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
};

const FRESHNESS_PILL: Record<
  FreshnessStatus,
  { label: string; pillClass: string }
> = {
  fresh: {
    label: 'Fresh (< 7 days)',
    pillClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  },
  active: {
    label: 'Active (< 6 months)',
    pillClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35',
  },
  review: {
    label: 'Review (> 12 months)',
    pillClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
  },
  stale: {
    label: 'Stale UNKNOWN (> 24 months — Isolated)',
    pillClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
  },
};

export function ResearchFilesExplorer() {
  const { filteredResearchFiles, isolatedStaleCount, excludeStaleUnknown, theme } =
    useBioScope();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ResearchFileRecord['type']>('all');
  const [sortMostRecent, setSortMostRecent] = useState(true);

  const displayedFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = filteredResearchFiles.filter((rf) => {
      if (typeFilter !== 'all' && rf.type !== typeFilter) return false;
      if (!q) return true;
      return (
        rf.title.toLowerCase().includes(q) ||
        rf.identifier.toLowerCase().includes(q) ||
        rf.indication.toLowerCase().includes(q) ||
        rf.summary.toLowerCase().includes(q) ||
        rf.region.toLowerCase().includes(q)
      );
    });

    if (sortMostRecent) {
      return [...list].sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
    }
    return [...list].sort((a, b) => a.identifier.localeCompare(b.identifier));
  }, [filteredResearchFiles, searchQuery, typeFilter, sortMostRecent]);

  return (
    <section className="bio-glass-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
            Research Files &amp; Trial Registry Explorer{' '}
            <span className="font-mono-tabular text-sm font-semibold text-slate-500 dark:text-slate-400">
              ({displayedFiles.length})
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Every ClinicalTrials.gov NCT/CTRI/PACTR protocol, PubMed record, FDA guidance &amp; gnomAD brief displays its exact Updated UTC timestamp and freshness tier.
            {excludeStaleUnknown && isolatedStaleCount > 0 && (
              <span className="ml-1 font-mono-tabular text-amber-600 dark:text-amber-400 font-semibold">
                ({isolatedStaleCount} stale &gt;24m UNKNOWN isolated)
              </span>
            )}
          </p>
        </div>

        {/* Sort by Most Recently Updated toggle */}
        <button
          type="button"
          onClick={() => setSortMostRecent((prev) => !prev)}
          aria-pressed={sortMostRecent}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors self-start lg:self-auto ${
            sortMostRecent
              ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
              : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
          }`}
        >
          <ArrowDownUp className="w-3.5 h-3.5" />
          Sort by Most Recently Updated: {sortMostRecent ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Search & Record Type Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search NCT ID, PMID, biomarker, indication, or region..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Types' },
              { id: 'clinical_trial', label: 'Trials' },
              { id: 'pubmed_paper', label: 'PubMed' },
              { id: 'regulatory_doc', label: 'Regulatory' },
              { id: 'genomic_brief', label: 'Genomic' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                typeFilter === tab.id
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Records List */}
      {displayedFiles.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">
          No research files match your current search or scope filters.
        </div>
      ) : (
        <div className="space-y-3">
          {displayedFiles.map((rf) => {
            const typeMeta = TYPE_META[rf.type];
            const TypeIcon = typeMeta.icon;
            const freshness = FRESHNESS_PILL[rf.freshness];
            const streamMeta = STREAM_METADATA[rf.stream];
            const accent = theme === 'dark' ? streamMeta.darkAccent : streamMeta.lightText;

            return (
              <article
                key={rf.id}
                className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${typeMeta.badgeClass}`}
                      title={typeMeta.label}
                    >
                      <TypeIcon className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold text-slate-900 dark:text-slate-100">
                          {rf.identifier}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${typeMeta.badgeClass}`}
                        >
                          {typeMeta.label}
                        </span>
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: accent }}
                        >
                          {streamMeta.shortLabel} · {rf.indication}
                        </span>
                        <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {rf.region}
                        </span>
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 leading-snug">
                        {rf.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rf.summary}
                      </p>
                    </div>
                  </div>

                  {/* Right column: Freshness Pill + Exact Updated Date & Time */}
                  <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${freshness.pillClass}`}
                    >
                      {freshness.label}
                    </span>

                    <div className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{rf.updatedDisplay}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {rf.status}
                      </span>
                      {rf.url && (
                        <a
                          href={rf.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Source
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
