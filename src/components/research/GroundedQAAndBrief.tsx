import { Download, FileSpreadsheet, FileText, FileJson } from 'lucide-react';
import { STREAM_METADATA } from '../../data/streams';
import { useBioScope } from '../../store/BioScopeContext';

export function GroundedQAAndBrief() {
  const {
    filteredBiomarkers,
    filteredResearchFiles,
    selectedStream,
    targetRegion,
    registryTimestamp,
  } = useBioScope();

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadMarkdownBrief = () => {
    const streamLabel =
      selectedStream === 'all' ? 'All Therapeutic Streams' : STREAM_METADATA[selectedStream].label;
    const lines = [
      `# BioScope IQ — Clinical Biomarker Intelligence Brief`,
      `Generated: ${new Date().toISOString()}`,
      `Scope: ${streamLabel} | Region: ${targetRegion} | Registry: ${registryTimestamp}`,
      ``,
      `## Top Ranked Biomarkers (${filteredBiomarkers.length})`,
      ...filteredBiomarkers.slice(0, 10).map(
        (b, i) =>
          `${i + 1}. **${b.clinicalName}** (${b.indication}) — Momentum: ${b.momentumScore}/100 | Trials: ${b.activeTrials} | Updated: ${b.dataUpdatedAt}`
      ),
      ``,
      `## Supporting Research Records (${filteredResearchFiles.length})`,
      ...filteredResearchFiles.slice(0, 10).map(
        (r) => `- [${r.identifier}] ${r.title} (${r.status} · ${r.updatedDisplay})`
      ),
    ];
    triggerDownload('bioscope-iq-clinical-brief.md', lines.join('\n'), 'text/markdown;charset=utf-8');
  };

  const downloadCsvDataset = () => {
    const headers = [
      'ID',
      'Clinical Name',
      'Stream',
      'Indication',
      'Momentum Score',
      'Active Trials',
      'Velocity',
      'Maturity',
      'Regional Access',
      'Data Updated',
    ];
    const rows = filteredBiomarkers.map((b) => [
      b.id,
      `"${b.clinicalName.replace(/"/g, '""')}"`,
      STREAM_METADATA[b.stream].shortLabel,
      `"${b.indication.replace(/"/g, '""')}"`,
      b.momentumScore,
      b.activeTrials,
      b.factors.velocity,
      b.factors.maturity,
      b.factors.regionalAccess,
      b.dataUpdatedAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    triggerDownload('bioscope-iq-biomarkers.csv', csv, 'text/csv;charset=utf-8');
  };

  const downloadJsonSnapshot = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      scope: { stream: selectedStream, region: targetRegion },
      biomarkers: filteredBiomarkers,
      researchFiles: filteredResearchFiles,
    };
    triggerDownload(
      'bioscope-iq-registry-snapshot.json',
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <section className="bio-glass-card rounded-2xl p-6 border-t-4 border-t-[#116549]">
      <div className="mb-6">
        <h2 className="font-display text-xl font-bold text-[#0A2540]">
          Clinical Reports &amp; Data Export
        </h2>
        <p className="text-sm text-[#5A6772] mt-1">
          Download the current {filteredBiomarkers.length} filtered biomarkers and {filteredResearchFiles.length} research records for offline clinical review.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={downloadMarkdownBrief}
          className="text-left rounded-xl p-5 border border-[#CBD5E1] bg-white hover:border-[#116549] hover:bg-emerald-50/30 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#116549]/10 text-[#116549] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <Download className="w-4 h-4 text-[#5A6772] group-hover:text-[#116549]" />
          </div>
          <div className="font-bold text-[#0A2540]">Executive Clinical Brief</div>
          <p className="text-xs text-[#5A6772] mt-1">
            Formatted Markdown summary of top biomarkers, trial counts, and citations (.md).
          </p>
        </button>

        <button
          type="button"
          onClick={downloadCsvDataset}
          className="text-left rounded-xl p-5 border border-[#CBD5E1] bg-white hover:border-[#116549] hover:bg-emerald-50/30 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#116549]/10 text-[#116549] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <Download className="w-4 h-4 text-[#5A6772] group-hover:text-[#116549]" />
          </div>
          <div className="font-bold text-[#0A2540]">Biomarker Evidence CSV</div>
          <p className="text-xs text-[#5A6772] mt-1">
            Spreadsheet-ready table of Momentum scores, velocity, maturity, and trial volume (.csv).
          </p>
        </button>

        <button
          type="button"
          onClick={downloadJsonSnapshot}
          className="text-left rounded-xl p-5 border border-[#CBD5E1] bg-white hover:border-[#116549] hover:bg-emerald-50/30 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#116549]/10 text-[#116549] flex items-center justify-center">
              <FileJson className="w-5 h-5" />
            </div>
            <Download className="w-4 h-4 text-[#5A6772] group-hover:text-[#116549]" />
          </div>
          <div className="font-bold text-[#0A2540]">Full Registry Snapshot</div>
          <p className="text-xs text-[#5A6772] mt-1">
            Complete structured JSON payload including biomarkers and research files (.json).
          </p>
        </button>
      </div>
    </section>
  );
}
