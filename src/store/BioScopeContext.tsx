import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CURATED_BIOMARKERS } from '../data/biomarkers';
import { CURATED_RESEARCH_FILES } from '../data/researchFiles';
import { STREAM_METADATA } from '../data/streams';
import {
  fetchClinicalTrialsStudies,
  fetchClinicalTrialsVersion,
} from '../services/clinicalTrialsApi';
import { fetchPubMedRecentPapers } from '../services/pubmedApi';
import { DEFAULT_MOMENTUM_WEIGHTS, computeMomentumScore } from '../services/scoringEngine';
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
}

const BioScopeContext = createContext<BioScopeContextValue | null>(null);

export function BioScopeProvider({ children }: { children: React.ReactNode }) {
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
    'Nov 28, 2026 · 14:00 UTC'
  );
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>('Just now');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedBiomarker, setSelectedBiomarker] = useState<ScoredBiomarker | null>(null);
  const [liveRecords, setLiveRecords] = useState<ResearchFileRecord[]>([]);
  const [isMomentumDrawerOpen, setIsMomentumDrawerOpen] = useState<boolean>(false);
  const [isSyncAuditDrawerOpen, setIsSyncAuditDrawerOpen] = useState<boolean>(false);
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
    return CURATED_BIOMARKERS.filter((b) => {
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
  }, [selectedStream, selectedSubDomain, selectedIndication, selectedDriver, weights]);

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
    setIsSyncing(false);
  };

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
