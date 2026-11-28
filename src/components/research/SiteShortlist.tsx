import { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock, Globe, MapPin } from 'lucide-react';
import { VERIFIED_HOSPITAL_SITES } from '../../data/hospitalSites';
import { STREAM_METADATA } from '../../data/streams';
import { useBioScope } from '../../store/BioScopeContext';

export function SiteShortlist() {
  const { selectedStream, selectedIndication, targetRegion, theme } = useBioScope();
  const [showAllRegions, setShowAllRegions] = useState(false);

  const filteredSites = useMemo(() => {
    return VERIFIED_HOSPITAL_SITES.filter((site) => {
      if (selectedStream !== 'all' && !site.streams.includes(selectedStream)) return false;
      if (
        selectedIndication !== 'all' &&
        !site.indications.includes(selectedIndication)
      ) {
        return false;
      }
      if (!showAllRegions && targetRegion !== 'Global' && site.country !== targetRegion) {
        return false;
      }
      return true;
    });
  }, [selectedStream, selectedIndication, targetRegion, showAllRegions]);

  return (
    <section className="bio-glass-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-500" />
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
              Verified Recruiting Hospital Site Shortlist{' '}
              <span className="font-mono-tabular text-sm font-semibold text-slate-500 dark:text-slate-400">
                ({filteredSites.length})
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Assay-qualified clinical centers including NIMHANS Bengaluru, AIIMS New Delhi, CMC Vellore, Mayo Clinic &amp; Charité Berlin.
          </p>
        </div>

        {targetRegion !== 'Global' && (
          <button
            type="button"
            onClick={() => setShowAllRegions((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-300/70 dark:hover:bg-slate-700 self-start sm:self-auto"
          >
            <Globe className="w-3.5 h-3.5" />
            {showAllRegions ? `Filter to ${targetRegion} Only` : 'Show All Global Sites'}
          </button>
        )}
      </div>

      {filteredSites.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-600 dark:text-slate-400">
          No verified hospital sites match the current region/indication filter.{' '}
          {targetRegion !== 'Global' && !showAllRegions && (
            <button
              type="button"
              onClick={() => setShowAllRegions(true)}
              className="text-blue-600 dark:text-blue-400 font-semibold underline ml-1"
            >
              Show all global sites
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSites.map((site) => (
            <article
              key={site.id}
              className="rounded-xl p-4 bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                      {site.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                      <span>
                        {site.city}, {site.country}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                    {site.activeBiomarkerTrials} trials
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                  {site.streams.map((s) => {
                    const meta = STREAM_METADATA[s];
                    const accent = theme === 'dark' ? meta.darkAccent : meta.lightText;
                    const bg = theme === 'dark' ? meta.badgeBgDark : meta.badgeBgLight;
                    return (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{ backgroundColor: bg, color: accent }}
                      >
                        {meta.shortLabel}
                      </span>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 block">
                    Assay Readiness
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {site.assayReadiness.map((assay) => (
                      <span
                        key={assay}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono-tabular bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      >
                        <CheckCircle2 className="w-3 h-3 text-teal-500" />
                        {assay}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-medium">{site.accreditation}</span>
                <span className="font-mono-tabular inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Verified: {site.lastVerified}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
