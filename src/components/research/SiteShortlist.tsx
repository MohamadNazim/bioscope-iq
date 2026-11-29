import { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock, Globe, MapPin, X } from 'lucide-react';
import { VERIFIED_HOSPITAL_SITES } from '../../data/hospitalSites';
import { STREAM_METADATA } from '../../data/streams';
import { useBioScope } from '../../store/BioScopeContext';

type HospitalSiteRecord = (typeof VERIFIED_HOSPITAL_SITES)[number];

export function SiteShortlist() {
  const { selectedStream, selectedIndication, targetRegion } = useBioScope();
  const [showAllRegions, setShowAllRegions] = useState(false);
  const [selectedSite, setSelectedSite] = useState<HospitalSiteRecord | null>(null);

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
            <Building2 className="w-5 h-5 text-[#116549]" />
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0A2540]">
              Verified Recruiting Hospital Site Shortlist{' '}
              <span className="font-mono-tabular text-sm font-semibold text-[#5A6772]">
                ({filteredSites.length})
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5A6772] mt-0.5">
            Click any hospital center to inspect assay readiness, supported indications, and trial capacity.
          </p>
        </div>

        {targetRegion !== 'Global' && (
          <button
            type="button"
            onClick={() => setShowAllRegions((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-[#0A2540] border border-[#CBD5E1] hover:bg-slate-200 self-start sm:self-auto"
          >
            <Globe className="w-3.5 h-3.5" />
            {showAllRegions ? `Filter to ${targetRegion} Only` : 'Show All Global Sites'}
          </button>
        )}
      </div>

      {filteredSites.length === 0 ? (
        <div className="py-8 text-center text-sm text-[#5A6772]">
          No verified hospital sites match the current region/indication filter.{' '}
          {targetRegion !== 'Global' && !showAllRegions && (
            <button
              type="button"
              onClick={() => setShowAllRegions(true)}
              className="text-[#116549] font-semibold underline ml-1"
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
              onClick={() => setSelectedSite(site)}
              className="rounded-xl p-4 bg-[#E3F3EB] border border-[#95CEB3] border-l-4 border-l-[#0B4D37] hover:bg-[#D7EEE3] hover:border-[#0B4D37] cursor-pointer flex flex-col justify-between gap-3 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#0A2540]">
                    {site.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#334155] mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0B4D37]" />
                    <span>
                      {site.city}, {site.country}
                    </span>
                  </div>
                </div>
                <span className="font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0B4D37] text-white shrink-0">
                  {site.activeBiomarkerTrials} trials
                </span>
              </div>

              <div className="pt-2 border-t border-[#95CEB3] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#334155]">
                  <Clock className="w-3 h-3 text-[#0B4D37]" />
                  Verified: {site.lastVerified}
                </span>
                <span className="font-semibold text-[#0B4D37]">
                  Inspect details →
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Hospital Site Detail Modal */}
      {selectedSite && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSite(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-white border border-[#CBD5E1] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#116549]">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedSite.city}, {selectedSite.country}
                </div>
                <h3 className="font-display text-xl font-bold text-[#0A2540] mt-1">
                  {selectedSite.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSite(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selectedSite.streams.map((sId) => {
                const meta = STREAM_METADATA[sId];
                return (
                  <span
                    key={sId}
                    className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: `${meta.darkAccent}15`, color: meta.lightText }}
                  >
                    {meta.shortLabel}
                  </span>
                );
              })}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A6772] mb-2">
                Assay &amp; Diagnostic Readiness
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedSite.assayReadiness.map((assay) => (
                  <span
                    key={assay}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#EDF7F2] text-[#0A2540] border border-[#B7DFCB]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#116549]" />
                    {assay}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E3E8EF] flex items-center justify-between text-xs font-mono-tabular text-[#5A6772]">
              <span>Active Biomarker Trials: <strong>{selectedSite.activeBiomarkerTrials}</strong></span>
              <span>Verified: {selectedSite.lastVerified}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
