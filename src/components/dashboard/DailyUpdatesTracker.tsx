import { useMemo, useState } from 'react';
import { Calendar, RefreshCw, TrendingUp } from 'lucide-react';
import { STREAM_METADATA } from '../../data/streams';
import {
  compareSnapshots,
  getAvailableSnapshotDates,
} from '../../services/dailySnapshotService';
import { useBioScope } from '../../store/BioScopeContext';

export function DailyUpdatesTracker() {
  const {
    filteredBiomarkers,
    isSyncing,
    triggerLiveSync,
    setSelectedBiomarker,
    snapshotRevision,
  } = useBioScope();

  const availableDates = useMemo(() => {
    void snapshotRevision;
    return getAvailableSnapshotDates();
  }, [snapshotRevision]);

  const [selectedDate, setSelectedDate] = useState<string>(
    () => availableDates[0] ?? new Date().toISOString().slice(0, 10)
  );
  const [showChangedOnly, setShowChangedOnly] = useState<boolean>(true);

  const activeDate = availableDates.includes(selectedDate)
    ? selectedDate
    : availableDates[0] ?? selectedDate;

  const previousDate = useMemo(() => {
    const idx = availableDates.indexOf(activeDate);
    if (idx >= 0 && idx + 1 < availableDates.length) {
      return availableDates[idx + 1];
    }
    return activeDate;
  }, [availableDates, activeDate]);

  const scopedIds = useMemo(
    () => new Set(filteredBiomarkers.map((b) => b.id)),
    [filteredBiomarkers]
  );

  const biomarkerLookup = useMemo(() => {
    const map = new Map(filteredBiomarkers.map((b) => [b.id, b]));
    return map;
  }, [filteredBiomarkers]);

  const allDiffs = useMemo(() => {
    void snapshotRevision;
    return compareSnapshots(activeDate, previousDate, scopedIds);
  }, [activeDate, previousDate, scopedIds, snapshotRevision]);

  const changedRows = useMemo(
    () => allDiffs.filter((r) => r.hasChanged),
    [allDiffs]
  );

  const displayedRows = showChangedOnly ? changedRows : allDiffs;

  const netNewTrials = useMemo(
    () => allDiffs.reduce((sum, r) => sum + r.trialsDelta, 0),
    [allDiffs]
  );

  const topMover = useMemo(() => {
    const positive = [...allDiffs].sort((a, b) => b.scoreDelta - a.scoreDelta)[0];
    return positive && positive.scoreDelta > 0 ? positive : null;
  }, [allDiffs]);

  const changedPct =
    allDiffs.length > 0 ? Math.round((changedRows.length / allDiffs.length) * 100) : 0;

  const lastUpdatedAt = allDiffs[0]?.lastSyncedAt ?? 'Today';

  return (
    <section className="space-y-5">
      {/* Top Control Strip */}
      <div className="bio-glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border-t-4 border-t-[#0B4D37]">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0A2540]">
            Daily Biomarker Updates &amp; Delta Tracker
          </h2>
          <p className="text-xs text-[#5A6772] mt-0.5 font-mono-tabular">
            Comparing {activeDate} vs. {previousDate} · Last Snapshot: {lastUpdatedAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#0B4D37]" />
            <select
              aria-label="Select Snapshot Date"
              value={activeDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent font-mono-tabular font-semibold text-[#0A2540] focus:outline-none"
            >
              {availableDates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowChangedOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              showChangedOnly
                ? 'bg-[#E3F3EB] text-[#0B4D37] border-[#95CEB3]'
                : 'bg-white text-[#0A2540] border-[#CBD5E1] hover:bg-slate-50'
            }`}
          >
            {showChangedOnly ? `Changed Only (${changedRows.length})` : `Show All (${allDiffs.length})`}
          </button>

          <button
            type="button"
            onClick={() => void triggerLiveSync()}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#0B4D37] hover:bg-[#083B2A] disabled:opacity-60 text-white shadow-sm transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync & Snapshot Now'}</span>
          </button>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl p-4 bg-[#E3F3EB] border border-[#95CEB3] border-l-4 border-l-[#0B4D37]">
          <div className="text-xs font-semibold text-[#334155]">
            Biomarkers Changed ({activeDate})
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-tabular text-2xl font-bold text-[#0A2540]">
              {changedRows.length}
            </span>
            <span className="font-mono-tabular text-xs font-semibold text-[#0B4D37]">
              {changedPct}% of scoped portfolio
            </span>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-[#E3F3EB] border border-[#95CEB3] border-l-4 border-l-[#0B4D37]">
          <div className="text-xs font-semibold text-[#334155]">
            Net New Active Trials Detected
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-tabular text-2xl font-bold text-[#0A2540]">
              {netNewTrials >= 0 ? `+${netNewTrials}` : netNewTrials}
            </span>
            <span className="text-xs font-medium text-[#5A6772]">
              trials vs. {previousDate}
            </span>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-[#E3F3EB] border border-[#95CEB3] border-l-4 border-l-[#0B4D37]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#334155]">
            <span>Top Daily Mover</span>
            <TrendingUp className="w-4 h-4 text-[#0B4D37]" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-display text-base font-bold text-[#0A2540] truncate">
              {topMover ? topMover.name : 'No positive delta'}
            </span>
            {topMover && (
              <span className="font-mono-tabular text-sm font-bold text-[#0B4D37] shrink-0">
                +{topMover.scoreDelta}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-Side Daily Comparison Table */}
      <div className="bio-glass-card rounded-2xl overflow-hidden border border-[#CBD5E1]">
        {displayedRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5A6772]">
            No biomarker changes recorded for this filter scope on {activeDate}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E3E8EF] text-[11px] font-semibold uppercase tracking-wider text-[#5A6772]">
                  <th className="py-3 px-4">Biomarker &amp; Stream</th>
                  <th className="py-3 px-3">Change Trigger</th>
                  <th className="py-3 px-3">Yesterday &rarr; Today Score</th>
                  <th className="py-3 px-3">Active Trials Delta</th>
                  <th className="py-3 px-3">Pipeline Stage Shift</th>
                  <th className="py-3 px-4">Latest Registry / PubMed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8EF] bg-white">
                {displayedRows.map((row) => {
                  const streamMeta = STREAM_METADATA[row.stream];
                  const fullBiomarker = biomarkerLookup.get(row.id);

                  return (
                    <tr
                      key={row.id}
                      onClick={() => {
                        if (fullBiomarker) setSelectedBiomarker(fullBiomarker);
                      }}
                      className="hover:bg-[#E3F3EB]/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#0A2540]">{row.name}</div>
                        <span
                          className="inline-block mt-0.5 text-[11px] font-semibold"
                          style={{ color: streamMeta.lightText }}
                        >
                          {streamMeta.shortLabel}
                        </span>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            row.hasChanged
                              ? 'bg-[#E3F3EB] text-[#0B4D37] border-[#95CEB3]'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {row.changeType}
                        </span>
                      </td>

                      <td className="py-3 px-3 font-mono-tabular whitespace-nowrap">
                        <span className="text-[#5A6772]">{row.prevScore}</span>
                        <span className="mx-1.5 text-[#5A6772]">&rarr;</span>
                        <span className="font-bold text-[#0A2540]">{row.currScore}</span>
                        {row.scoreDelta !== 0 && (
                          <span
                            className={`ml-2 px-1.5 py-0.5 rounded text-[11px] font-bold ${
                              row.scoreDelta > 0
                                ? 'bg-[#E3F3EB] text-[#0B4D37]'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {row.scoreDelta > 0 ? `+${row.scoreDelta}` : row.scoreDelta}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 font-mono-tabular whitespace-nowrap">
                        <span className="font-semibold text-[#0A2540]">{row.currTrials}</span>
                        {row.trialsDelta !== 0 && (
                          <span className="ml-2 px-1.5 py-0.5 rounded text-[11px] font-bold bg-[#E3F3EB] text-[#0B4D37]">
                            {row.trialsDelta > 0 ? `+${row.trialsDelta}` : row.trialsDelta}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 font-mono-tabular text-xs text-[#334155] whitespace-nowrap">
                        {row.stageShift}
                      </td>

                      <td className="py-3 px-4 font-mono-tabular text-xs text-[#5A6772] whitespace-nowrap">
                        {row.latestTrialId} · {row.latestPubMedId}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
