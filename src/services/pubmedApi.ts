import { ResearchFileRecord, TherapeuticStreamId } from '../types/biomarker';

const TIMEOUT_MS = 5000;

export interface PubMedSyncResult {
  ok: boolean;
  records: ResearchFileRecord[];
  httpStatus: string;
}

export async function fetchPubMedRecentPapers(params: {
  queryTerm: string;
  stream: TherapeuticStreamId;
  subDomain: string;
  indication: string;
  biomarkerId: string;
  retmax?: number;
}): Promise<PubMedSyncResult> {
  const retmax = params.retmax ?? 3;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const term = encodeURIComponent(params.queryTerm);
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${term}&retmax=${retmax}&sort=pub+date&retmode=json`;
    const searchRes = await fetch(searchUrl, { signal: controller.signal });
    if (!searchRes.ok) {
      return { ok: false, records: [], httpStatus: `HTTP ${searchRes.status}` };
    }

    const searchJson = (await searchRes.json()) as {
      esearchresult?: { idlist?: string[] };
    };
    const ids = searchJson.esearchresult?.idlist ?? [];
    if (ids.length === 0) {
      return { ok: true, records: [], httpStatus: 'HTTP 200 OK (0 results)' };
    }

    const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`;
    const summaryRes = await fetch(summaryUrl, { signal: controller.signal });
    if (!summaryRes.ok) {
      return { ok: false, records: [], httpStatus: `HTTP ${summaryRes.status}` };
    }

    const summaryJson = (await summaryRes.json()) as {
      result?: Record<
        string,
        {
          uid?: string;
          title?: string;
          pubdate?: string;
          source?: string;
        }
      >;
    };

    const resultObj = summaryJson.result ?? {};
    const nowIso = new Date().toISOString();
    const records: ResearchFileRecord[] = ids
      .map((pmid): ResearchFileRecord | null => {
        const item = resultObj[pmid];
        if (!item) return null;
        return {
          id: `live-pmid-${pmid}`,
          type: 'pubmed_paper',
          title: item.title ?? `PubMed Article ${pmid}`,
          identifier: `PMID ${pmid}`,
          stream: params.stream,
          subDomain: params.subDomain,
          indication: params.indication,
          biomarkerId: params.biomarkerId,
          region: 'Global',
          status: item.source ? `Published · ${item.source}` : 'Peer-Reviewed',
          updatedAtIso: nowIso,
          updatedDisplay: `Updated: ${nowIso.slice(0, 10)} ${nowIso.slice(11, 16)} UTC`,
          freshness: 'fresh',
          isStaleUnknown: false,
          summary: `Live-synced from NCBI PubMed E-utilities (${item.pubdate ?? 'Recent'}).`,
          url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
        };
      })
      .filter((r): r is ResearchFileRecord => r !== null);

    return {
      ok: true,
      records,
      httpStatus: `HTTP 200 OK (${records.length} papers)`,
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      records: [],
      httpStatus: isAbort ? 'Timeout (5s)' : 'Offline / Fallback',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
