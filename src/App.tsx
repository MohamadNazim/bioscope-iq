import { useState } from 'react';
import {
  Box,
  CalendarClock,
  Download,
  FileSearch,
  Globe2,
  LayoutGrid,
} from 'lucide-react';
import { HumanOrganExplorer } from './components/anatomy3d/HumanOrganExplorer';
import { BiomarkerCube3D } from './components/charts/BiomarkerCube3D';
import { GlobalTrialsEarth3D } from './components/charts/GlobalTrialsEarth3D';
import { BiomarkerGrid } from './components/dashboard/BiomarkerGrid';
import { BiomarkerModal } from './components/dashboard/BiomarkerModal';
import { DailyUpdatesTracker } from './components/dashboard/DailyUpdatesTracker';
import { KPIRibbon } from './components/dashboard/KPIRibbon';
import { ScopeBar } from './components/dashboard/ScopeBar';
import { LiveSyncAuditDrawer } from './components/drawers/LiveSyncAuditDrawer';
import { MomentumWeightDrawer } from './components/drawers/MomentumWeightDrawer';
import { Header } from './components/layout/Header';
import { Background3DCanvas } from './components/layout/Background3DCanvas';
import { GroundedQAAndBrief } from './components/research/GroundedQAAndBrief';
import { ResearchFilesExplorer } from './components/research/ResearchFilesExplorer';
import { SiteShortlist } from './components/research/SiteShortlist';
import { BioScopeProvider, useBioScope } from './store/BioScopeContext';

type ActiveTab =
  | 'overview'
  | 'daily-updates'
  | 'spatial-3d'
  | 'global-earth'
  | 'research-sites'
  | 'qa-brief';

const TABS: { id: ActiveTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Biomarkers', icon: LayoutGrid },
  { id: 'spatial-3d', label: 'Evidence Graph', icon: Box },
  { id: 'global-earth', label: 'Global Trials & PGx', icon: Globe2 },
  { id: 'research-sites', label: 'Research & Sites', icon: FileSearch },
  { id: 'daily-updates', label: 'Daily Updates', icon: CalendarClock },
  { id: 'qa-brief', label: 'Download Reports', icon: Download },
];

function BioScopeWorkspace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const { isMomentumDrawerOpen, setIsMomentumDrawerOpen, dailyChangedCount } = useBioScope();

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 45% at 50% 0%, color-mix(in srgb, var(--stream-accent) 10%, transparent), transparent)',
      }}
    >
      <Background3DCanvas />
      <div className="relative z-10 flex-1 flex flex-col">
        <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Division 1: Anatomical Explorer */}
        <section aria-label="Anatomical Explorer Division">
          <HumanOrganExplorer />
        </section>

        {/* Division 2: Clinical Scope & Key Metrics */}
        <section
          id="clinical-stats-section"
          aria-label="Clinical Scope and Metrics Division"
          className="space-y-5 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 scroll-mt-20"
        >
          <ScopeBar />
          <KPIRibbon />
        </section>

        {/* Division 3: Intelligence Workspace */}
        <section aria-label="Intelligence Workspace Division" className="space-y-5 pt-4 border-t-2 border-[#0B4D37]/25">
          <nav
            aria-label="BioScope IQ Intelligence Views"
            className="bg-white rounded-xl p-1.5 flex flex-wrap gap-1.5 border border-[#CBD5E1] shadow-sm"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0B4D37] text-white shadow-sm'
                      : 'text-[#0A2540] hover:bg-emerald-50 hover:text-[#0B4D37]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'daily-updates' && dailyChangedCount > 0 && (
                    <span
                      className={`font-mono-tabular text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#E3F3EB] text-[#0B4D37]'
                      }`}
                    >
                      {dailyChangedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Tab Content */}
          <div key={activeTab} className="panel-animate">
            {activeTab === 'overview' && <BiomarkerGrid />}
            {activeTab === 'daily-updates' && <DailyUpdatesTracker />}
            {activeTab === 'spatial-3d' && <BiomarkerCube3D />}
            {activeTab === 'global-earth' && <GlobalTrialsEarth3D />}
            {activeTab === 'research-sites' && (
              <div className="space-y-6">
                <ResearchFilesExplorer />
                <SiteShortlist />
              </div>
            )}
            {activeTab === 'qa-brief' && <GroundedQAAndBrief />}
          </div>
        </section>
      </main>

      <BiomarkerModal />
      <MomentumWeightDrawer
        isOpen={isMomentumDrawerOpen}
        onClose={() => setIsMomentumDrawerOpen(false)}
      />
      <LiveSyncAuditDrawer />
      </div>
    </div>
  );
}

export function App() {
  return (
    <BioScopeProvider>
      <BioScopeWorkspace />
    </BioScopeProvider>
  );
}

export default App;
