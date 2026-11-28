import { useState } from 'react';
import {
  Box,
  FileSearch,
  Globe2,
  LayoutGrid,
  MessageSquareText,
} from 'lucide-react';
import { HumanOrganExplorer } from './components/anatomy3d/HumanOrganExplorer';
import { BiomarkerCube3D } from './components/charts/BiomarkerCube3D';
import { GlobalTrialsEarth3D } from './components/charts/GlobalTrialsEarth3D';
import { BiomarkerGrid } from './components/dashboard/BiomarkerGrid';
import { BiomarkerModal } from './components/dashboard/BiomarkerModal';
import { KPIRibbon } from './components/dashboard/KPIRibbon';
import { ScopeBar } from './components/dashboard/ScopeBar';
import { LiveSyncAuditDrawer } from './components/drawers/LiveSyncAuditDrawer';
import { MomentumWeightDrawer } from './components/drawers/MomentumWeightDrawer';
import { FreshnessBar } from './components/layout/FreshnessBar';
import { Header } from './components/layout/Header';
import { GroundedQAAndBrief } from './components/research/GroundedQAAndBrief';
import { ResearchFilesExplorer } from './components/research/ResearchFilesExplorer';
import { SiteShortlist } from './components/research/SiteShortlist';
import { BioScopeProvider, useBioScope } from './store/BioScopeContext';

type ActiveTab =
  | 'overview'
  | 'spatial-3d'
  | 'global-earth'
  | 'research-sites'
  | 'qa-brief';

const TABS: { id: ActiveTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview & Biomarkers', icon: LayoutGrid },
  { id: 'spatial-3d', label: '3D Spatial Cube', icon: Box },
  { id: 'global-earth', label: '3D Global Trials Earth & PGx', icon: Globe2 },
  { id: 'research-sites', label: 'Research Files & Hospital Sites', icon: FileSearch },
  { id: 'qa-brief', label: 'Grounded Q&A & Brief', icon: MessageSquareText },
];

function BioScopeWorkspace() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const { isMomentumDrawerOpen, setIsMomentumDrawerOpen } = useBioScope();

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 45% at 50% 0%, color-mix(in srgb, var(--stream-accent) 12%, transparent), transparent)',
      }}
    >
      <Header />
      <FreshnessBar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <HumanOrganExplorer />
        <ScopeBar />
        <KPIRibbon />

        {/* Tab Navigation */}
        <nav
          aria-label="BioScope IQ Intelligence Views"
          className="bio-glass-card rounded-2xl p-1.5 flex flex-wrap gap-1.5"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Tab Content */}
        {activeTab === 'overview' && <BiomarkerGrid />}
        {activeTab === 'spatial-3d' && <BiomarkerCube3D />}
        {activeTab === 'global-earth' && <GlobalTrialsEarth3D />}
        {activeTab === 'research-sites' && (
          <div className="space-y-6">
            <ResearchFilesExplorer />
            <SiteShortlist />
          </div>
        )}
        {activeTab === 'qa-brief' && <GroundedQAAndBrief />}
      </main>

      <BiomarkerModal />
      <MomentumWeightDrawer
        isOpen={isMomentumDrawerOpen}
        onClose={() => setIsMomentumDrawerOpen(false)}
      />
      <LiveSyncAuditDrawer />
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
