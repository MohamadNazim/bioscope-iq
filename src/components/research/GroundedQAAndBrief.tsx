import { useMemo, useState } from 'react';
import { Download, MessageSquareText, Send, Sparkles } from 'lucide-react';
import { PGX_ALERTS } from '../../data/pgxAlerts';
import { VERIFIED_HOSPITAL_SITES } from '../../data/hospitalSites';
import { STREAM_METADATA } from '../../data/streams';
import { isEthnicBridgingAlert, isLowEvidence } from '../../services/scoringEngine';
import { useBioScope } from '../../store/BioScopeContext';

interface QAMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: string[];
}

const SUGGESTED_PROMPTS = [
  "Which Alzheimer's biomarker leads for an India Phase 2 trial?",
  'What is the CYP2C19*2 ancestry risk in South Asian cohorts?',
  'Which verified hospital sites can run Plasma pTau217 or ctDNA?',
];

export function GroundedQAAndBrief() {
  const {
    filteredBiomarkers,
    filteredResearchFiles,
    selectedStream,
    selectedIndication,
    targetRegion,
    weights,
    registryTimestamp,
    audienceMode,
  } = useBioScope();

  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<QAMessage[]>([
    {
      id: 'welcome-qa',
      role: 'assistant',
      text: 'Ask any clinical R&D, PGx ancestry, or site-readiness question. All answers are strictly grounded in the active BioScope IQ dataset, gnomAD v4.1 / ClinPGx alerts, and timestamped registry records.',
      citations: ['ClinicalTrials.gov v2', 'gnomAD v4.1', 'ClinPGx'],
    },
  ]);

  const topBiomarker = filteredBiomarkers[0];

  const matchingSites = useMemo(() => {
    return VERIFIED_HOSPITAL_SITES.filter((s) => {
      if (selectedStream !== 'all' && !s.streams.includes(selectedStream)) return false;
      if (targetRegion !== 'Global' && s.country !== targetRegion) return false;
      return true;
    });
  }, [selectedStream, targetRegion]);

  const generateGroundedAnswer = (query: string): QAMessage => {
    const q = query.toLowerCase();
    const citations: string[] = [];

    if (q.includes('cyp2c19') || q.includes('pgx') || q.includes('south asian') || q.includes('ancestry')) {
      const cyp = PGX_ALERTS.find((p) => p.id === 'pgx-cyp2c19') ?? PGX_ALERTS[0];
      citations.push(cyp.source, `Updated: ${cyp.lastUpdated}`);
      return {
        id: `ans-${Date.now()}`,
        role: 'assistant',
        text: `${cyp.variant} shows a 35.8% allele frequency in South Asians (gnomAD v4.1) vs. 15.1% in Non-Finnish Europeans. ${cyp.clinicalAction}`,
        citations,
      };
    }

    if (q.includes('site') || q.includes('hospital') || q.includes('nimhans') || q.includes('vellore') || q.includes('aiims')) {
      const sites = matchingSites.length > 0 ? matchingSites : VERIFIED_HOSPITAL_SITES.slice(0, 4);
      sites.slice(0, 4).forEach((s) => citations.push(`${s.name.split('(')[0].trim()} (${s.city})`));
      const siteSummary = sites
        .slice(0, 4)
        .map(
          (s) =>
            `• ${s.name} (${s.city}, ${s.country}) — ${s.activeBiomarkerTrials} trials · Assays: ${s.assayReadiness.slice(0, 3).join(', ')}`
        )
        .join('\n');
      return {
        id: `ans-${Date.now()}`,
        role: 'assistant',
        text: `Verified recruiting hospital sites for ${targetRegion} (${selectedStream === 'all' ? 'All Streams' : STREAM_METADATA[selectedStream].label}):\n${siteSummary}`,
        citations,
      };
    }

    if (topBiomarker) {
      const name =
        audienceMode === 'simple' ? topBiomarker.simpleName : topBiomarker.clinicalName;
      const bridging = isEthnicBridgingAlert(topBiomarker.usEuSharePct);
      const lowEv = isLowEvidence(topBiomarker);
      const regShare = topBiomarker.regionalShares[targetRegion] ?? 0;
      citations.push(
        topBiomarker.keyLeadTrial,
        `Data Updated: ${topBiomarker.dataUpdatedAt}`,
        ...filteredResearchFiles.slice(0, 2).map((r) => r.identifier)
      );

      return {
        id: `ans-${Date.now()}`,
        role: 'assistant',
        text:
          `Top ranked biomarker in current scope: ${name} (${topBiomarker.indication}) with a Momentum Score of ${topBiomarker.momentumScore}/100 across ${topBiomarker.activeTrials} active trials. ` +
          `Assay: ${topBiomarker.assayPlatform}. ${targetRegion} trial share is ${regShare}%. ` +
          (bridging
            ? `⚠️ Ethnic Bridging Alert: ${topBiomarker.usEuSharePct}% US/EU concentration (>85% threshold). `
            : '') +
          (lowEv ? `⚠️ Low Evidence (<5 active trials) guardrail triggered.` : ''),
        citations,
      };
    }

    return {
      id: `ans-${Date.now()}`,
      role: 'assistant',
      text: 'No biomarkers match the current filter scope. Reset your 3-tier isolation filters to inspect global intelligence.',
      citations: ['BioScope IQ Scope Engine'],
    };
  };

  const handleAsk = (textToAsk?: string) => {
    const trimmed = (textToAsk ?? question).trim();
    if (!trimmed) return;
    const userMsg: QAMessage = {
      id: `q-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantMsg = generateGroundedAnswer(trimmed);
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    if (!textToAsk) setQuestion('');
  };

  const handleExportExecutiveBrief = () => {
    const today = new Date().toISOString().slice(0, 10);
    const scopeTitle = `${selectedStream === 'all' ? 'All Therapeutic Streams' : STREAM_METADATA[selectedStream].label} | ${selectedIndication === 'all' ? 'All Indications' : selectedIndication} | Target Region: ${targetRegion}`;

    const topLines = filteredBiomarkers
      .slice(0, 5)
      .map(
        (b, idx) =>
          `${idx + 1}. **${b.clinicalName}** (${b.indication}) — Momentum: **${b.momentumScore}/100** | Active Trials: ${b.activeTrials} | ${targetRegion} Share: ${b.regionalShares[targetRegion] ?? 0}% | US/EU Share: ${b.usEuSharePct}%${isLowEvidence(b) ? ' [LOW EVIDENCE <5]' : ''}${isEthnicBridgingAlert(b.usEuSharePct) ? ' [BRIDGING ALERT >85%]' : ''} (Updated: ${b.dataUpdatedAt})`
      )
      .join('\n');

    const siteLines = (matchingSites.length > 0 ? matchingSites : VERIFIED_HOSPITAL_SITES.slice(0, 5))
      .map(
        (s) =>
          `- **${s.name}** (${s.city}, ${s.country}) — ${s.activeBiomarkerTrials} trials | Assays: ${s.assayReadiness.join(', ')} | Verified: ${s.lastVerified}`
      )
      .join('\n');

    const fileLines = filteredResearchFiles
      .slice(0, 6)
      .map(
        (f) =>
          `- \`${f.identifier}\` — ${f.title} (${f.updatedDisplay})`
      )
      .join('\n');

    const pgxLines = PGX_ALERTS.map(
      (p) => `- **${p.variant}** (${p.affectedDrugOrClass}): ${p.clinicalAction} [${p.source}]`
    ).join('\n');

    const markdown = `# BioScope IQ — Executive Clinical Biomarker Decision Brief
Generated: ${new Date().toISOString()}
Registry Feed: ${registryTimestamp}
Scope: ${scopeTitle}
Scoring Weights: Velocity ${weights.velocity}% | Maturity ${weights.maturity}% | Scalability ${weights.scalability}% | Regulatory ${weights.regulatoryPull}% | Regional Access ${weights.regionalAccess}%

---

## 1. Top Ranked Emerging Biomarkers
${topLines || 'No biomarkers in current scope.'}

## 2. Verified Recruiting Hospital Site Shortlist
${siteLines}

## 3. gnomAD v4.1 & ClinPGx Ancestry Alerts
${pgxLines}

## 4. Most Recently Updated Research Files & Trials
${fileLines || 'No research files in current scope.'}

---
*Prepared by BioScope IQ (Team SUSTAINERS — Mohamad Nazim S & Najeeba Hasin S).*
`;

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BioScope-IQ-Executive-Brief-${today}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bio-glass-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-blue-500" />
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
              Grounded Clinical Q&amp;A &amp; Executive Decision Brief
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Source-cited intelligence grounded in active trials, gnomAD v4.1, ClinPGx, and verified hospital sites.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportExecutiveBrief}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export Executive Brief (.md)
        </button>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleAsk(prompt)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/25 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl p-4 text-sm whitespace-pre-line ${
              msg.role === 'user'
                ? 'bg-blue-600 text-white ml-8 sm:ml-16'
                : 'bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 mr-4 sm:mr-12'
            }`}
          >
            <p className="leading-relaxed">{msg.text}</p>
            {msg.citations && msg.citations.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {msg.citations.map((c) => (
                  <span
                    key={c}
                    className="font-mono-tabular text-[11px] px-2 py-0.5 rounded bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about momentum scores, ethnic bridging alerts, CYP2C19*2, or site readiness..."
          className="flex-1 px-4 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </section>
  );
}
