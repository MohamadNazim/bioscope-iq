import { Filter, Globe2 } from 'lucide-react';
import { STREAM_LIST, STREAM_METADATA, TARGET_REGIONS } from '../../data/streams';
import { useBioScope } from '../../store/BioScopeContext';
import { EnablingDriver, TargetRegion, TherapeuticStreamId } from '../../types/biomarker';

const ENABLING_DRIVERS: { id: EnablingDriver | 'all'; label: string }[] = [
  { id: 'all', label: 'All Drivers' },
  { id: 'AI/ML', label: 'AI/ML' },
  { id: 'Multi-Omics', label: 'Multi-Omics' },
  { id: 'Immunotherapy', label: 'Immunotherapy' },
  { id: 'CGT', label: 'CGT' },
  { id: 'Modern Trial Design', label: 'Modern Trial Design' },
];

export function ScopeBar() {
  const {
    selectedStream,
    setSelectedStream,
    selectedSubDomain,
    setSelectedSubDomain,
    selectedIndication,
    setSelectedIndication,
    selectedDriver,
    setSelectedDriver,
    targetRegion,
    setTargetRegion,
  } = useBioScope();

  const availableSubDomains =
    selectedStream === 'all'
      ? STREAM_LIST.flatMap((s) => s.subDomains)
      : STREAM_METADATA[selectedStream].subDomains;

  const availableIndications =
    selectedSubDomain === 'all'
      ? availableSubDomains.flatMap((sd) => sd.indications)
      : availableSubDomains.find((sd) => sd.label === selectedSubDomain)?.indications ?? [];

  return (
    <section
      aria-label="3-Tier Disease Isolation Scope Bar"
      className="bio-glass-card rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            3-Tier Disease Isolation Scope
          </h2>
          {selectedIndication === "Alzheimer's Disease" && (
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
              Isolated: Neurodegenerative · Migraine Excluded
            </span>
          )}
          {selectedIndication === 'Migraine' && (
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
              Isolated: Headache &amp; Pain · Alzheimer&apos;s Excluded
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Tier 1: Therapeutic Stream */}
        <div>
          <label
            htmlFor="scope-stream"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1"
          >
            1. Therapeutic Stream
          </label>
          <select
            id="scope-stream"
            value={selectedStream}
            onChange={(e) =>
              setSelectedStream(e.target.value as TherapeuticStreamId | 'all')
            }
            className="w-full rounded-xl px-3 py-2 text-sm font-medium bg-white dark:bg-[#0F1A30] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All 5 Therapeutic Streams</option>
            {STREAM_LIST.map((stream) => (
              <option key={stream.id} value={stream.id}>
                {stream.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tier 2: Sub-Domain */}
        <div>
          <label
            htmlFor="scope-subdomain"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1"
          >
            2. Sub-Domain
          </label>
          <select
            id="scope-subdomain"
            value={selectedSubDomain}
            onChange={(e) => setSelectedSubDomain(e.target.value)}
            className="w-full rounded-xl px-3 py-2 text-sm font-medium bg-white dark:bg-[#0F1A30] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Sub-Domains</option>
            {availableSubDomains.map((sd) => (
              <option key={sd.id} value={sd.label}>
                {sd.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tier 3: Specific Indication */}
        <div>
          <label
            htmlFor="scope-indication"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1"
          >
            3. Specific Indication
          </label>
          <select
            id="scope-indication"
            value={selectedIndication}
            onChange={(e) => setSelectedIndication(e.target.value)}
            className="w-full rounded-xl px-3 py-2 text-sm font-medium bg-white dark:bg-[#0F1A30] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Isolated Indications</option>
            {availableIndications.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        {/* Target Region */}
        <div>
          <label
            htmlFor="scope-region"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1"
          >
            <span className="inline-flex items-center gap-1">
              <Globe2 className="w-3 h-3" />
              Target Region
            </span>
          </label>
          <select
            id="scope-region"
            value={targetRegion}
            onChange={(e) => setTargetRegion(e.target.value as TargetRegion)}
            className="w-full rounded-xl px-3 py-2 text-sm font-medium bg-white dark:bg-[#0F1A30] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {TARGET_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Understated Enabling Driver Filter Pill Bar */}
      <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
          Driver:
        </span>
        {ENABLING_DRIVERS.map((drv) => {
          const active = selectedDriver === drv.id;
          return (
            <button
              key={drv.id}
              type="button"
              onClick={() => setSelectedDriver(drv.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#0B4D37] text-white'
                  : 'bg-slate-100 text-[#334155] hover:bg-slate-200'
              }`}
            >
              {drv.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
