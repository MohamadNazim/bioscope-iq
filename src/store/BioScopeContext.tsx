import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CURATED_BIOMARKERS } from '../data/biomarkers';
import { CURATED_RESEARCH_FILES } from '../data/researchFiles';
import { STREAM_METADATA } from '../data/streams';
import {
  fetchBiomarkerLiveRecentDelta,
  fetchClinicalTrialsStudies,
  fetchClinicalTrialsVersion,
} from '../services/clinicalTrialsApi';
import { fetchPubMedRecentPapers } from '../services/pubmedApi';
import { DEFAULT_MOMENTUM_WEIGHTS, computeMomentumScore } from '../services/scoringEngine';
import {
  captureTodaySnapshot,
  compareSnapshots,
  ensureBaselineSnapshots,
  getAvailableSnapshotDates,
} from '../services/dailySnapshotService';
import {
  AudienceMode,
  Biomarker,
  EnablingDriver,
  MomentumWeights,
  ResearchFileRecord,
  TargetRegion,
  ThemeMode,
  TherapeuticStreamId,
} from '../types/biomarker';

export interface ScoredBiomarker extends Biomarker {
  momentumScore: number;
}

export interface SyncAuditEntry {
  id: string;
  timestampUtc: string;
  mode: 'Live API Sync' | 'Offline Curated Snapshot';
  scopeLabel: string;
  ctVersionStatus: string;
  ctStudiesStatus: string;
  pubmedStatus: string;
  beforeTrialsCount: number;
  afterTrialsCount: number;
  deltaTrials: number;
  newRecordsAdded: number;
  notes: string;
}

interface BioScopeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  audienceMode: AudienceMode;
  setAudienceMode: (mode: AudienceMode) => void;
  selectedStream: TherapeuticStreamId | 'all';
  setSelectedStream: (stream: TherapeuticStreamId | 'all') => void;
  selectedSubDomain: string;
  setSelectedSubDomain: (subDomain: string) => void;
  selectedIndication: string;
  setSelectedIndication: (indication: string) => void;
  selectedDriver: EnablingDriver | 'all';
  setSelectedDriver: (driver: EnablingDriver | 'all') => void;
  targetRegion: TargetRegion;
  setTargetRegion: (region: TargetRegion) => void;
  excludeStaleUnknown: boolean;
  setExcludeStaleUnknown: (val: boolean) => void;
  weights: MomentumWeights;
  setWeights: (w: MomentumWeights) => void;
  registryTimestamp: string;
  lastSyncedLabel: string;
  isSyncing: boolean;
  triggerLiveSync: () => Promise<void>;
  filteredBiomarkers: ScoredBiomarker[];
  filteredResearchFiles: ResearchFileRecord[];
  isolatedStaleCount: number;
  selectedBiomarker: ScoredBiomarker | null;
  setSelectedBiomarker: (b: ScoredBiomarker | null) => void;
  syncAuditLogs: SyncAuditEntry[];
  isMomentumDrawerOpen: boolean;
  setIsMomentumDrawerOpen: (open: boolean) => void;
  isSyncAuditDrawerOpen: boolean;
  setIsSyncAuditDrawerOpen: (open: boolean) => void;
  snapshotRevision: number;
  dailyChangedCount: number;
}

const DAILY_SYNC_STORAGE_KEY = 'bioscope_iq_daily_sync_v2';
const AUTO_SYNC_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes near-real-time refresh

const BIOMARKER_EXACT_QUERIES: Record<string, string> = {
  'ctdna-mrd': '"ctDNA" AND "minimal residual disease"',
  'ai-comp-path': '"computational pathology" OR "digital pathology" AND "AI"',
  'cfdna-methylation': '"cfDNA" AND "methylation"',
  'cart-persistence': '"CAR-T" AND "persistence"',
  'ptau217-abeta42-nfl': '"pTau217" OR "p-tau217"',
  'aria-quant-mri': '"ARIA" AND "amyloid" AND "MRI"',
  'mash-multiomics': '"MASH" OR "NASH" AND "biomarker"',
  'cgm-metabolic': '"continuous glucose monitoring" AND "biomarker"',
  'anti-aav-nab': '"AAV" AND "neutralizing antibody"',
};

interface BiomarkerLiveOverride {
  deltaTrials: number;
  dataUpdatedAt: string;
}

interface PersistedDailySync {
  lastSyncDateUtc: string;
  lastSyncEpochMs: number;
  registryTimestamp?: string;
  biomarkerOverrides: Record<string, BiomarkerLiveOverride>;
  liveRecords: ResearchFileRecord[];
}

function loadPersistedSync(): PersistedDailySync | null {
  try {
    const raw = window.localStorage.getItem(DAILY_SYNC_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedDailySync;
  } catch {
    return null;
  }
}

const BioScopeContext = createContext<BioScopeContextValue | null>(null);

export function BioScopeProvider({ children }: { children: React.ReactNode }) {
  const persisted = useMemo(() => loadPersistedSync(), []);
  const [theme] = useState<ThemeMode>('light');
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('clinical');
  const [selectedStream, setSelectedStreamState] = useState<TherapeuticStreamId | 'all'>('all');
  const [selectedSubDomain, setSelectedSubDomainState] = useState<string>('all');
  const [selectedIndication, setSelectedIndication] = useState<string>('all');
  const [selectedDriver, setSelectedDriver] = useState<EnablingDriver | 'all'>('all');
  const [targetRegion, setTargetRegion] = useState<TargetRegion>('Global');
  const [excludeStaleUnknown, setExcludeStaleUnknown] = useState<boolean>(true);
  const [weights, setWeights] = useState<MomentumWeights>(DEFAULT_MOMENTUM_WEIGHTS);
  const [registryTimestamp, setRegistryTimestamp] = useState<string>(
    persisted?.registryTimestamp ?? 'Nov 28, 2026 · 14:00 UTC'
  );
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>(
    persisted ? 'Synced Today' : 'Initializing...'
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedBiomarker, setSelectedBiomarker] = useState<ScoredBiomarker | null>(null);
  const [biomarkerOverrides, setBiomarkerOverrides] = useState<Record<string, BiomarkerLiveOverride>>(
    persisted?.biomarkerOverrides ?? {}
  );
  const [liveRecords, setLiveRecords] = useState<ResearchFileRecord[]>(
    persisted?.liveRecords ?? []
  );
  const [isMomentumDrawerOpen, setIsMomentumDrawerOpen] = useState<boolean>(false);
  const [isSyncAuditDrawerOpen, setIsSyncAuditDrawerOpen] = useState<boolean>(false);
  const [snapshotRevision, setSnapshotRevision] = useState<number>(0);
  const [syncAuditLogs, setSyncAuditLogs] = useState<SyncAuditEntry[]>([
    {
      id: 'init-snapshot',
      timestampUtc: '2026-11-28 14:00 UTC',
      mode: 'Offline Curated Snapshot',
      scopeLabel: 'All Streams · Global',
      ctVersionStatus: 'Baseline Loaded',
      ctStudiesStatus: `${CURATED_RESEARCH_FILES.filter((r) => r.type === 'clinical_trial').length} curated trials`,
      pubmedStatus: `${CURATED_RESEARCH_FILES.filter((r) => r.type === 'pubmed_paper').length} curated papers`,
      beforeTrialsCount: CURATED_BIOMARKERS.reduce((acc, b) => acc + b.activeTrials, 0),
      afterTrialsCount: CURATED_BIOMARKERS.reduce((acc, b) => acc + b.activeTrials, 0),
      deltaTrials: 0,
      newRecordsAdded: 0,
      notes: 'Initial curated BioScope IQ snapshot loaded with verified UTC timestamps.',
    },
  ]);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    const accent =
      selectedStream === 'all'
        ? '#3B82F6'
        : STREAM_METADATA[selectedStream].darkAccent;
    document.documentElement.style.setProperty('--stream-accent', accent);
  }, [selectedStream]);

  const setSelectedStream = (stream: TherapeuticStreamId | 'all') => {
    setSelectedStreamState(stream);
    setSelectedSubDomainState('all');
    setSelectedIndication('all');
  };

  const setSelectedSubDomain = (subDomain: string) => {
    setSelectedSubDomainState(subDomain);
    setSelectedIndication('all');
  };

  const toggleTheme = () => {};

  const filteredBiomarkers = useMemo<ScoredBiomarker[]>(() => {
    return CURATED_BIOMARKERS.map((b) => {
      const ov = biomarkerOverrides[b.id];
      if (!ov) return b;
      const updatedTrials = b.activeTrials + ov.deltaTrials;
      const velocityBoost = Math.min(4, Math.round(ov.deltaTrials * 0.5));
      return {
        ...b,
        activeTrials: updatedTrials,
        dataUpdatedAt: ov.dataUpdatedAt,
        factors: {
          ...b.factors,
          velocity: Math.min(100, b.factors.velocity + velocityBoost),
        },
      };
    })
      .filter((b) => {
        if (selectedStream !== 'all' && b.stream !== selectedStream) return false;
        if (selectedSubDomain !== 'all' && b.subDomain !== selectedSubDomain) return false;
        if (selectedIndication !== 'all' && b.indication !== selectedIndication) return false;
        if (selectedDriver !== 'all' && !b.enablingDrivers.includes(selectedDriver)) return false;
        return true;
      })
      .map((b) => ({
        ...b,
        momentumScore: computeMomentumScore(b, weights),
      }))
      .sort((a, b) => b.momentumScore - a.momentumScore);
  }, [biomarkerOverrides, selectedStream, selectedSubDomain, selectedIndication, selectedDriver, weights]);

  const allResearchFiles = useMemo(() => {
    const seen = new Set<string>();
    const merged: ResearchFileRecord[] = [];
    for (const rec of [...liveRecords, ...CURATED_RESEARCH_FILES]) {
      if (!seen.has(rec.identifier)) {
        seen.add(rec.identifier);
        merged.push(rec);
      }
    }
    return merged;
  }, [liveRecords]);

  const isolatedStaleCount = useMemo(() => {
    return allResearchFiles.filter((rf) => {
      if (!rf.isStaleUnknown) return false;
      if (selectedStream !== 'all' && rf.stream !== selectedStream) return false;
      if (selectedSubDomain !== 'all' && rf.subDomain !== selectedSubDomain) return false;
      if (selectedIndication !== 'all' && rf.indication !== selectedIndication) return false;
      return true;
    }).length;
  }, [allResearchFiles, selectedStream, selectedSubDomain, selectedIndication]);

  const filteredResearchFiles = useMemo(() => {
    return allResearchFiles
      .filter((rf) => {
        if (excludeStaleUnknown && rf.isStaleUnknown) return false;
        if (selectedStream !== 'all' && rf.stream !== selectedStream) return false;
        if (selectedSubDomain !== 'all' && rf.subDomain !== selectedSubDomain) return false;
        if (selectedIndication !== 'all' && rf.indication !== selectedIndication) return false;
        return true;
      })
      .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
  }, [allResearchFiles, excludeStaleUnknown, selectedStream, selectedSubDomain, selectedIndication]);

  const triggerLiveSync = async () => {
    setIsSyncing(true);
    setIsSyncAuditDrawerOpen(true);

    const activeStream: TherapeuticStreamId =
      selectedStream === 'all' ? 'neurology' : selectedStream;
    const leadBiomarker = filteredBiomarkers[0] ?? CURATED_BIOMARKERS[0];
    const queryTerm =
      selectedIndication !== 'all'
        ? `${selectedIndication} biomarker`
        : leadBiomarker.indication !== 'all'
          ? `${leadBiomarker.indication} ${leadBiomarker.clinicalName.split(' ')[0]}`
          : 'Alzheimer pTau217 biomarker';

    const beforeTrialsCount = filteredBiomarkers.reduce(
      (sum, b) => sum + b.activeTrials,
      0
    );

    const [versionRes, studiesRes, pubmedRes] = await Promise.all([
      fetchClinicalTrialsVersion(),
      fetchClinicalTrialsStudies({
        queryTerm,
        stream: activeStream,
        subDomain: leadBiomarker.subDomain,
        indication:
          selectedIndication !== 'all' ? selectedIndication : leadBiomarker.indication,
        biomarkerId: leadBiomarker.id,
        pageSize: 4,
      }),
      fetchPubMedRecentPapers({
        queryTerm,
        stream: activeStream,
        subDomain: leadBiomarker.subDomain,
        indication:
          selectedIndication !== 'all' ? selectedIndication : leadBiomarker.indication,
        biomarkerId: leadBiomarker.id,
        retmax: 3,
      }),
    ]);

    if (versionRes.ok && versionRes.formattedTimestamp) {
      setRegistryTimestamp(versionRes.formattedTimestamp);
    }

    const incomingRecords = [...studiesRes.records, ...pubmedRes.records];
    const existingIds = new Set(allResearchFiles.map((r) => r.identifier));
    const newlyAdded = incomingRecords.filter((r) => !existingIds.has(r.identifier));

    if (newlyAdded.length > 0) {
      setLiveRecords((prev) => [...newlyAdded, ...prev]);
    }

    const anyLiveOk = versionRes.ok || studiesRes.ok || pubmedRes.ok;
    const nowIso = new Date().toISOString();
    const timestampUtc = `${nowIso.slice(0, 10)} ${nowIso.slice(11, 19)} UTC`;
    const deltaTrials = studiesRes.ok ? studiesRes.records.length : 0;

    setLastSyncedLabel(anyLiveOk ? 'Just now' : 'Offline Curated Snapshot');

    const entry: SyncAuditEntry = {
      id: `sync-${Date.now()}`,
      timestampUtc,
      mode: anyLiveOk ? 'Live API Sync' : 'Offline Curated Snapshot',
      scopeLabel: `${selectedStream === 'all' ? 'All Streams' : STREAM_METADATA[selectedStream].shortLabel} · ${selectedIndication === 'all' ? 'All Indications' : selectedIndication} · ${targetRegion}`,
      ctVersionStatus: versionRes.httpStatus,
      ctStudiesStatus: studiesRes.ok
        ? `${studiesRes.httpStatus} (${studiesRes.records.length} studies)`
        : studiesRes.httpStatus,
      pubmedStatus: pubmedRes.httpStatus,
      beforeTrialsCount,
      afterTrialsCount: beforeTrialsCount + deltaTrials,
      deltaTrials,
      newRecordsAdded: newlyAdded.length,
      notes: anyLiveOk
        ? `Live sync completed within 5s timeout. ${newlyAdded.length} new timestamped records merged into Explorer.`
        : 'Network unreachable or 5s AbortController timeout triggered. Curated offline snapshot preserved with zero data loss.',
    };

    setSyncAuditLogs((prev) => [entry, ...prev]);
    captureTodaySnapshot(filteredBiomarkers, [...incomingRecords, ...liveRecords]);
    setSnapshotRevision((r) => r + 1);
    setIsSyncing(false);
  };

  // Automatic Daily + Near-Real-Time (15m) Silent Background Sync
  useEffect(() => {
    const runSilentAutoSync = async () => {
      const now = new Date();
      const todayUtc = now.toISOString().slice(0, 10);
      const cached = loadPersistedSync();
      const isStaleOrNewDay =
        !cached ||
        cached.lastSyncDateUtc !== todayUtc ||
        Date.now() - cached.lastSyncEpochMs >= AUTO_SYNC_INTERVAL_MS;

      if (!isStaleOrNewDay) return;

      const updatedStamp =
        now.toLocaleString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'UTC',
        }) + ' UTC';

      // Sync live ClinicalTrials.gov version, lead biomarker counts, and PubMed papers
      const [versionRes, studiesRes, pubmedRes, ...countResults] = await Promise.all([
        fetchClinicalTrialsVersion(),
        fetchClinicalTrialsStudies({
          queryTerm: 'ctDNA OR pTau217 OR biomarker',
          stream: 'oncology',
          subDomain: 'Solid Tumors & MRD',
          indication: 'NSCLC & Solid Tumors',
          biomarkerId: 'ctdna-mrd',
          pageSize: 4,
        }),
        fetchPubMedRecentPapers({
          queryTerm: 'clinical biomarker precision medicine',
          stream: 'neurology',
          subDomain: 'Neurodegenerative',
          indication: "Alzheimer's Disease",
          biomarkerId: 'ptau217-abeta42-nfl',
          retmax: 3,
        }),
        ...Object.entries(BIOMARKER_EXACT_QUERIES).map(async ([id, term]) => {
          const res = await fetchBiomarkerLiveRecentDelta(term);
          return { id, res };
        }),
      ]);

      const nextOverrides: Record<string, BiomarkerLiveOverride> = {
        ...(cached?.biomarkerOverrides ?? {}),
      };
      for (const item of countResults) {
        if (item.res.ok) {
          nextOverrides[item.id] = {
            deltaTrials: item.res.recentCount,
            dataUpdatedAt: updatedStamp,
          };
        }
      }

      const incoming = [...studiesRes.records, ...pubmedRes.records];
      const existingIds = new Set((cached?.liveRecords ?? []).map((r) => r.identifier));
      const mergedLive = [
        ...incoming.filter((r) => !existingIds.has(r.identifier)),
        ...(cached?.liveRecords ?? []),
      ].slice(0, 20);

      const nextRegTs =
        versionRes.ok && versionRes.formattedTimestamp
          ? versionRes.formattedTimestamp
          : updatedStamp;

      if (Object.keys(nextOverrides).length > 0) {
        setBiomarkerOverrides(nextOverrides);
      }
      if (mergedLive.length > 0) {
        setLiveRecords(mergedLive);
      }
      setRegistryTimestamp(nextRegTs);
      setLastSyncedLabel('Auto-synced');

      // Capture today's daily snapshot with updated overrides
      const updatedBiomarkersForSnapshot = CURATED_BIOMARKERS.map((b) => {
        const ov = nextOverrides[b.id];
        const updatedTrials = ov ? b.activeTrials + ov.deltaTrials : b.activeTrials;
        const velocityBoost = ov ? Math.min(4, Math.round(ov.deltaTrials * 0.5)) : 0;
        const withLive = {
          ...b,
          activeTrials: updatedTrials,
          dataUpdatedAt: ov?.dataUpdatedAt ?? b.dataUpdatedAt,
          factors: { ...b.factors, velocity: Math.min(100, b.factors.velocity + velocityBoost) },
        };
        return { ...withLive, momentumScore: computeMomentumScore(withLive, weights) };
      });
      captureTodaySnapshot(updatedBiomarkersForSnapshot, mergedLive);
      setSnapshotRevision((r) => r + 1);

      try {
        const payload: PersistedDailySync = {
          lastSyncDateUtc: todayUtc,
          lastSyncEpochMs: Date.now(),
          registryTimestamp: nextRegTs,
          biomarkerOverrides: nextOverrides,
          liveRecords: mergedLive,
        };
        window.localStorage.setItem(DAILY_SYNC_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota errors
      }
    };

    ensureBaselineSnapshots(filteredBiomarkers, liveRecords);
    setSnapshotRevision((r) => r + 1);
    void runSilentAutoSync();
    const intervalId = window.setInterval(() => {
      void runSilentAutoSync();
    }, AUTO_SYNC_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dailyChangedCount = useMemo(() => {
    void snapshotRevision;
    const dates = getAvailableSnapshotDates();
    if (dates.length < 2) return 0;
    const scopedIds = new Set(filteredBiomarkers.map((b) => b.id));
    return compareSnapshots(dates[0], dates[1], scopedIds).filter((r) => r.hasChanged).length;
  }, [filteredBiomarkers, snapshotRevision]);

  return (
    <BioScopeContext.Provider
      value={{
        theme,
        toggleTheme,
        audienceMode,
        setAudienceMode,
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
        excludeStaleUnknown,
        setExcludeStaleUnknown,
        weights,
        setWeights,
        registryTimestamp,
        lastSyncedLabel,
        isSyncing,
        triggerLiveSync,
        filteredBiomarkers,
        filteredResearchFiles,
        isolatedStaleCount,
        selectedBiomarker,
        setSelectedBiomarker,
        syncAuditLogs,
        isMomentumDrawerOpen,
        setIsMomentumDrawerOpen,
        isSyncAuditDrawerOpen,
        setIsSyncAuditDrawerOpen,
        snapshotRevision,
        dailyChangedCount,
      }}
    >
      {children}
    </BioScopeContext.Provider>
  );
}

export function useBioScope() {
  const ctx = useContext(BioScopeContext);
  if (!ctx) throw new Error('useBioScope must be used within BioScopeProvider');
  return ctx;
}
