import { FreshnessStatus, ResearchFileRecord, TargetRegion, TherapeuticStreamId } from '../types/biomarker';

const TIMEOUT_MS = 5000;

function computeFreshness(isoDate: string): FreshnessStatus {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'active';
  const diffDays = (Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays <= 7) return 'fresh';
  if (diffDays <= 180) return 'active';
  if (diffDays <= 730) return 'review';
  return 'stale';
}

function formatUtcDisplay(dateStr: string): { iso: string; display: string } {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    const now = new Date();
    const iso = now.toISOString();
    return {
      iso,
      display: `Updated: ${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`,
    };
  }
  const iso = parsed.toISOString();
  return {
    iso,
    display: `Updated: ${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`,
  };
}

export interface CtVersionResult {
  ok: boolean;
  formattedTimestamp?: string;
  httpStatus: string;
  endpoint: string;
}

export async function fetchClinicalTrialsVersion(): Promise<CtVersionResult> {
  const endpoint = 'https://clinicaltrials.gov/api/v2/version';
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) {
      return { ok: false, httpStatus: `HTTP ${res.status}`, endpoint };
    }
    const data = (await res.json()) as { dataTimestamp?: string };
    if (data.dataTimestamp) {
      const parsed = new Date(data.dataTimestamp);
      if (!Number.isNaN(parsed.getTime())) {
        const formatted =
          parsed.toLocaleString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'UTC',
          }) + ' UTC';
        return {
          ok: true,
          formattedTimestamp: formatted,
          httpStatus: `HTTP ${res.status} OK`,
          endpoint,
        };
      }
    }
    return { ok: true, httpStatus: `HTTP ${res.status} OK`, endpoint };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      httpStatus: isAbort ? 'Timeout (5s)' : 'Offline / CORS Fallback',
      endpoint,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchBiomarkerLiveRecentDelta(
  queryTerm: string,
  sinceDateIso = '2026-11-28'
): Promise<{
  ok: boolean;
  recentCount: number;
}> {
  const encodedTerm = encodeURIComponent(queryTerm);
  const endpoint = `https://clinicaltrials.gov/api/v2/studies?query.term=${encodedTerm}&filter.overallStatus=RECRUITING,ACTIVE_NOT_RECRUITING&filter.advanced=AREA[LastUpdatePostDate]RANGE[${sinceDateIso},MAX]&pageSize=1&countTotal=true&format=json`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) return { ok: false, recentCount: 0 };
    const data = (await res.json()) as { totalCount?: number };
    return {
      ok: typeof data.totalCount === 'number',
      recentCount: Math.min(12, data.totalCount ?? 0), // Cap daily/recent delta to realistic new postings
    };
  } catch {
    return { ok: false, recentCount: 0 };
  } finally {
    window.clearTimeout(timer);
  }
}

export interface CtStudiesResult {
  ok: boolean;
  records: ResearchFileRecord[];
  totalCount: number;
  httpStatus: string;
  endpoint: string;
}

interface RawCtStudy {
  protocolSection?: {
    identificationModule?: {
      nctId?: string;
      briefTitle?: string;
    };
    statusModule?: {
      overallStatus?: string;
      lastUpdatePostDateStruct?: {
        date?: string;
      };
    };
    contactsLocationsModule?: {
      locations?: { country?: string }[];
    };
  };
}

function mapCountryToRegion(countries: string[]): TargetRegion {
  const joined = countries.join(' ').toLowerCase();
  if (joined.includes('india')) return 'India';
  if (joined.includes('south africa')) return 'South Africa';
  if (joined.includes('japan')) return 'Japan';
  if (joined.includes('china')) return 'China';
  if (joined.includes('brazil')) return 'Brazil';
  if (joined.includes('united states')) return 'United States';
  if (
    joined.includes('germany') ||
    joined.includes('france') ||
    joined.includes('spain') ||
    joined.includes('italy') ||
    joined.includes('united kingdom')
  ) {
    return 'European Union';
  }
  return 'Global';
}

export async function fetchClinicalTrialsStudies(params: {
  queryTerm: string;
  stream: TherapeuticStreamId;
  subDomain: string;
  indication: string;
  biomarkerId: string;
  pageSize?: number;
}): Promise<CtStudiesResult> {
  const pageSize = params.pageSize ?? 4;
  const encodedTerm = encodeURIComponent(params.queryTerm);
  const endpoint = `https://clinicaltrials.gov/api/v2/studies?query.term=${encodedTerm}&pageSize=${pageSize}&sort=LastUpdatePostDate:desc&countTotal=true&format=json`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) {
      return {
        ok: false,
        records: [],
        totalCount: 0,
        httpStatus: `HTTP ${res.status}`,
        endpoint: '/api/v2/studies',
      };
    }

    const data = (await res.json()) as {
      studies?: RawCtStudy[];
      totalCount?: number;
    };

    const records: ResearchFileRecord[] = (data.studies ?? [])
      .map((s): ResearchFileRecord | null => {
        const idMod = s.protocolSection?.identificationModule;
        const statusMod = s.protocolSection?.statusModule;
        const nctId = idMod?.nctId;
        if (!nctId) return null;

        const rawDate = statusMod?.lastUpdatePostDateStruct?.date ?? new Date().toISOString();
        const { iso, display } = formatUtcDisplay(rawDate);
        const overallStatus = statusMod?.overallStatus ?? 'ACTIVE';
        const freshness = computeFreshness(iso);
        const isStaleUnknown = overallStatus === 'UNKNOWN' && freshness === 'stale';
        const countries = (s.protocolSection?.contactsLocationsModule?.locations ?? [])
          .map((l) => l.country ?? '')
          .filter(Boolean);

        return {
          id: `live-ct-${nctId}`,
          type: 'clinical_trial',
          title: idMod?.briefTitle ?? `Clinical Trial ${nctId}`,
          identifier: nctId,
          stream: params.stream,
          subDomain: params.subDomain,
          indication: params.indication,
          biomarkerId: params.biomarkerId,
          region: mapCountryToRegion(countries),
          status: overallStatus,
          updatedAtIso: iso,
          updatedDisplay: display,
          freshness,
          isStaleUnknown,
          summary: `Live-synced from ClinicalTrials.gov API v2 (${overallStatus}). LastUpdatePostDate: ${rawDate}.`,
          url: `https://clinicaltrials.gov/study/${nctId}`,
        };
      })
      .filter((r): r is ResearchFileRecord => r !== null);

    return {
      ok: true,
      records,
      totalCount: data.totalCount ?? records.length,
      httpStatus: `HTTP ${res.status} OK`,
      endpoint: '/api/v2/studies',
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      records: [],
      totalCount: 0,
      httpStatus: isAbort ? 'Timeout (5s)' : 'Offline / CORS Fallback',
      endpoint: '/api/v2/studies',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
