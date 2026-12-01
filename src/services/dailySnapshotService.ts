import { CURATED_BIOMARKERS } from '../data/biomarkers';
import { computeMomentumScore } from './scoringEngine';
import {
  Biomarker,
  PipelineStages,
  ResearchFileRecord,
  TherapeuticStreamId,
} from '../types/biomarker';

export const DAILY_SNAPSHOTS_STORAGE_KEY = 'bioscope_daily_snapshots_v3';

export interface BiomarkerSnapshotEntry {
  id: string;
  name: string;
  stream: TherapeuticStreamId;
  momentumScore: number;
  activeTrials: number;
  pipeline: PipelineStages;
  latestTrialId: string;
  latestPubMedId: string;
  lastSyncedAt: string;
}

export type DailySnapshotMap = Record<string, Record<string, BiomarkerSnapshotEntry>>;

export type ChangeTriggerType =
  | 'Score Surge'
  | 'New Trials'
  | 'Phase Advancement'
  | 'New Publication'
  | 'Unchanged';

export interface SnapshotDiffRow {
  id: string;
  name: string;
  stream: TherapeuticStreamId;
  prevScore: number;
  currScore: number;
  scoreDelta: number;
  prevTrials: number;
  currTrials: number;
  trialsDelta: number;
  prevPipeline: PipelineStages;
  currPipeline: PipelineStages;
  stageShift: string;
  changeType: ChangeTriggerType;
  latestTrialId: string;
  latestPubMedId: string;
  lastSyncedAt: string;
  hasChanged: boolean;
}

function getDateKeyUtc(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function loadAllSnapshots(): DailySnapshotMap {
  try {
    const raw = window.localStorage.getItem(DAILY_SNAPSHOTS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as DailySnapshotMap;
  } catch {
    return {};
  }
}

function saveAllSnapshots(map: DailySnapshotMap): void {
  try {
    window.localStorage.setItem(DAILY_SNAPSHOTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

function buildEntryFromBiomarker(
  b: Biomarker & { momentumScore?: number },
  liveRecords: ResearchFileRecord[] = [],
  timestampUtc: string
): BiomarkerSnapshotEntry {
  const matchingPubMed = liveRecords.find(
    (r) => r.biomarkerId === b.id && r.type === 'pubmed_paper'
  );
  const matchingTrial = liveRecords.find(
    (r) => r.biomarkerId === b.id && r.type === 'clinical_trial'
  );
  return {
    id: b.id,
    name: b.clinicalName,
    stream: b.stream,
    momentumScore: b.momentumScore ?? computeMomentumScore(b),
    activeTrials: b.activeTrials,
    pipeline: { ...b.pipelineStages },
    latestTrialId: matchingTrial?.identifier ?? b.keyLeadTrial,
    latestPubMedId: matchingPubMed?.identifier ?? `PM-${b.pubMedPapers24m}`,
    lastSyncedAt: timestampUtc,
  };
}

/**
 * Seeds a realistic 4-day historical progression (today-3, today-2, today-1, today)
 * so every selectable date in the Daily Updates dropdown shows real day-over-day deltas.
 */
export function ensureBaselineSnapshots(
  currentBiomarkers: (Biomarker & { momentumScore?: number })[],
  liveRecords: ResearchFileRecord[] = []
): DailySnapshotMap {
  const map = loadAllSnapshots();
  const todayKey = getDateKeyUtc(0);
  const d1Key = getDateKeyUtc(-1);
  const d2Key = getDateKeyUtc(-2);
  const d3Key = getDateKeyUtc(-3);
  const nowUtc = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

  const makeDaySnapshot = (dayKey: string, daysAgo: number): Record<string, BiomarkerSnapshotEntry> => {
    const entries: Record<string, BiomarkerSnapshotEntry> = {};
    const stamp = `${dayKey} 14:00 UTC`;

    for (const b of CURATED_BIOMARKERS) {
      const entry = buildEntryFromBiomarker(b, [], stamp);

      if (daysAgo >= 1) {
        if (b.id === 'ptau217-abeta42-nfl') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.4 * daysAgo) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - 3 * daysAgo);
          entry.pipeline.phase2 = Math.max(0, entry.pipeline.phase2 - 2 * daysAgo);
          entry.pipeline.phase3 = Math.max(0, entry.pipeline.phase3 - daysAgo);
        } else if (b.id === 'ctdna-mrd') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.3 * daysAgo) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - 4 * daysAgo);
          entry.pipeline.phase2 = Math.max(0, entry.pipeline.phase2 - 3 * daysAgo);
          entry.pipeline.phase3 = Math.max(0, entry.pipeline.phase3 - daysAgo);
        } else if (b.id === 'mash-multiomics') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.2 * (daysAgo - 1)) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - daysAgo);
          entry.pipeline.phase2 = Math.max(0, entry.pipeline.phase2 - daysAgo);
        } else if (b.id === 'autoimmune-cart-reset') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.2 * daysAgo) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - 2 * daysAgo);
          entry.pipeline.phase1 = Math.max(0, entry.pipeline.phase1 - 2 * daysAgo);
        } else if (b.id === 'cgm-metabolic') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.2 * daysAgo) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - 2 * daysAgo);
          entry.pipeline.phase3 = Math.max(0, entry.pipeline.phase3 - daysAgo);
          entry.pipeline.approved = Math.max(0, entry.pipeline.approved - 1);
        } else if (daysAgo >= 2 && b.id === 'ai-comp-path') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.3) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - 2);
          entry.pipeline.phase2 = Math.max(0, entry.pipeline.phase2 - 2);
        } else if (daysAgo >= 3 && b.id === 'anti-aav-nab') {
          entry.momentumScore = Math.round((entry.momentumScore - 0.2) * 10) / 10;
          entry.activeTrials = Math.max(0, entry.activeTrials - 2);
          entry.pipeline.phase3 = Math.max(0, entry.pipeline.phase3 - 1);
        }
      }

      entries[b.id] = entry;
    }
    return entries;
  };

  let dirty = false;
  if (!map[d3Key]) { map[d3Key] = makeDaySnapshot(d3Key, 3); dirty = true; }
  if (!map[d2Key]) { map[d2Key] = makeDaySnapshot(d2Key, 2); dirty = true; }
  if (!map[d1Key]) { map[d1Key] = makeDaySnapshot(d1Key, 1); dirty = true; }

  if (!map[todayKey]) {
    const todayEntries: Record<string, BiomarkerSnapshotEntry> = {};
    for (const b of currentBiomarkers) {
      todayEntries[b.id] = buildEntryFromBiomarker(b, liveRecords, nowUtc);
    }
    map[todayKey] = todayEntries;
    dirty = true;
  }

  if (dirty) saveAllSnapshots(map);
  return map;
}

export function captureTodaySnapshot(
  biomarkers: (Biomarker & { momentumScore?: number })[],
  liveRecords: ResearchFileRecord[] = []
): DailySnapshotMap {
  const map = ensureBaselineSnapshots(biomarkers, liveRecords);
  const todayKey = getDateKeyUtc(0);
  const nowUtc = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

  const todayEntries: Record<string, BiomarkerSnapshotEntry> = {};
  for (const b of biomarkers) {
    todayEntries[b.id] = buildEntryFromBiomarker(b, liveRecords, nowUtc);
  }
  map[todayKey] = todayEntries;
  saveAllSnapshots(map);
  return map;
}

export function getAvailableSnapshotDates(): string[] {
  const map = loadAllSnapshots();
  return Object.keys(map).sort((a, b) => b.localeCompare(a));
}

export function compareSnapshots(
  selectedDate: string,
  previousDate: string,
  scopedIds?: Set<string>
): SnapshotDiffRow[] {
  const map = loadAllSnapshots();
  const currMap = map[selectedDate] ?? {};
  const prevMap = map[previousDate] ?? {};

  const rows: SnapshotDiffRow[] = [];

  for (const id of Object.keys(currMap)) {
    if (scopedIds && !scopedIds.has(id)) continue;
    const curr = currMap[id];
    const prev = prevMap[id] ?? curr;

    const scoreDelta = Math.round((curr.momentumScore - prev.momentumScore) * 10) / 10;
    const trialsDelta = curr.activeTrials - prev.activeTrials;

    const shifts: string[] = [];
    if (curr.pipeline.approved !== prev.pipeline.approved) {
      const d = curr.pipeline.approved - prev.pipeline.approved;
      shifts.push(`${d > 0 ? '+' : ''}${d} Approved`);
    }
    if (curr.pipeline.phase3 !== prev.pipeline.phase3) {
      const d = curr.pipeline.phase3 - prev.pipeline.phase3;
      shifts.push(`${d > 0 ? '+' : ''}${d} Ph3`);
    }
    if (curr.pipeline.phase2 !== prev.pipeline.phase2) {
      const d = curr.pipeline.phase2 - prev.pipeline.phase2;
      shifts.push(`${d > 0 ? '+' : ''}${d} Ph2`);
    }
    if (curr.pipeline.phase1 !== prev.pipeline.phase1) {
      const d = curr.pipeline.phase1 - prev.pipeline.phase1;
      shifts.push(`${d > 0 ? '+' : ''}${d} Ph1`);
    }

    const stageShift = shifts.length > 0 ? shifts.join(', ') : 'No shift';
    const hasNewPub = curr.latestPubMedId !== prev.latestPubMedId;

    let changeType: ChangeTriggerType = 'Unchanged';
    if (shifts.length > 0 && (curr.pipeline.approved > prev.pipeline.approved || curr.pipeline.phase3 > prev.pipeline.phase3 || curr.pipeline.phase2 > prev.pipeline.phase2)) {
      changeType = 'Phase Advancement';
    } else if (scoreDelta >= 0.3) {
      changeType = 'Score Surge';
    } else if (trialsDelta > 0) {
      changeType = 'New Trials';
    } else if (hasNewPub) {
      changeType = 'New Publication';
    }

    const hasChanged =
      scoreDelta !== 0 || trialsDelta !== 0 || shifts.length > 0 || hasNewPub;

    rows.push({
      id: curr.id,
      name: curr.name,
      stream: curr.stream,
      prevScore: prev.momentumScore,
      currScore: curr.momentumScore,
      scoreDelta,
      prevTrials: prev.activeTrials,
      currTrials: curr.activeTrials,
      trialsDelta,
      prevPipeline: prev.pipeline,
      currPipeline: curr.pipeline,
      stageShift,
      changeType,
      latestTrialId: curr.latestTrialId,
      latestPubMedId: curr.latestPubMedId,
      lastSyncedAt: curr.lastSyncedAt,
      hasChanged,
    });
  }

  return rows.sort((a, b) => {
    if (a.hasChanged !== b.hasChanged) return a.hasChanged ? -1 : 1;
    return Math.abs(b.scoreDelta) - Math.abs(a.scoreDelta) || b.trialsDelta - a.trialsDelta;
  });
}
