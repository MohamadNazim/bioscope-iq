import { useMemo } from 'react';
import { AlertTriangle, Dna, Globe2, ShieldAlert } from 'lucide-react';
import { PGX_ALERTS } from '../../data/pgxAlerts';
import { isEthnicBridgingAlert } from '../../services/scoringEngine';
import { useBioScope } from '../../store/BioScopeContext';
import { TargetRegion } from '../../types/biomarker';
import { PlotlyChart, PlotlyClickPoint } from './PlotlyChart';

interface CountryHub {
  region: TargetRegion;
  label: string;
  lat: number;
  lon: number;
}

const COUNTRY_HUBS: CountryHub[] = [
  { region: 'United States', label: 'United States', lat: 39.8, lon: -98.5 },
  { region: 'European Union', label: 'European Union', lat: 50.1, lon: 10.4 },
  { region: 'India', label: 'India', lat: 20.6, lon: 78.9 },
  { region: 'South Africa', label: 'South Africa', lat: -28.5, lon: 24.7 },
  { region: 'Japan', label: 'Japan', lat: 36.2, lon: 138.2 },
  { region: 'China', label: 'China', lat: 35.8, lon: 104.2 },
  { region: 'Brazil', label: 'Brazil', lat: -14.2, lon: -51.9 },
];

export function GlobalTrialsEarth3D() {
  const {
    filteredBiomarkers,
    targetRegion,
    setTargetRegion,
    selectedStream,
    selectedIndication,
    theme,
  } = useBioScope();

  const isDark = theme === 'dark';
  const textColor = isDark ? '#E2E8F0' : '#1E293B';

  const regionStats = useMemo(() => {
    const count = filteredBiomarkers.length || 1;
    const avgUsEuShare =
      Math.round(
        (filteredBiomarkers.reduce((sum, b) => sum + b.usEuSharePct, 0) / count) * 10
      ) / 10;

    const hubShares = COUNTRY_HUBS.map((hub) => {
      const avgShare =
        Math.round(
          (filteredBiomarkers.reduce(
            (sum, b) => sum + (b.regionalShares[hub.region] ?? 0),
            0
          ) /
            count) *
            10
        ) / 10;
      const estimatedTrials = Math.round(
        filteredBiomarkers.reduce(
          (sum, b) => sum + (b.activeTrials * (b.regionalShares[hub.region] ?? 0)) / 100,
          0
        )
      );
      return {
        ...hub,
        avgShare,
        estimatedTrials,
      };
    });

    const activeShare =
      targetRegion === 'Global'
        ? 100
        : hubShares.find((h) => h.region === targetRegion)?.avgShare ?? 0;

    return {
      avgUsEuShare,
      bridgingAlert: isEthnicBridgingAlert(avgUsEuShare),
      hubShares,
      activeShare,
    };
  }, [filteredBiomarkers, targetRegion]);

  const activeHub = useMemo(() => {
    return (
      COUNTRY_HUBS.find((h) => h.region === targetRegion) ?? {
        region: 'India' as TargetRegion,
        label: 'Global',
        lat: 20.6,
        lon: 45.0,
      }
    );
  }, [targetRegion]);

  const traces = useMemo(() => {
    return [
      {
        type: 'scattergeo',
        mode: 'markers+text',
        lat: regionStats.hubShares.map((h) => h.lat),
        lon: regionStats.hubShares.map((h) => h.lon),
        customdata: regionStats.hubShares.map((h) => h.region),
        text: regionStats.hubShares.map((h) => `${h.label} (${h.avgShare}%)`),
        textposition: 'top center',
        textfont: {
          size: 11,
          family: 'JetBrains Mono, monospace',
          color: isDark ? '#F8FAFC' : '#0F172A',
        },
        hovertext: regionStats.hubShares.map(
          (h) =>
            `<b>${h.label}</b><br>` +
            `Regional Trial Share: <b>${h.avgShare}%</b><br>` +
            `Est. Active Biomarker Trials: <b>${h.estimatedTrials}</b><br>` +
            `<i>Click hub to filter Target Region</i>`
        ),
        hoverinfo: 'text',
        marker: {
          size: regionStats.hubShares.map((h) =>
            h.region === targetRegion
              ? 24
              : Math.max(11, Math.min(24, 10 + Math.sqrt(h.avgShare) * 2.2))
          ),
          color: regionStats.hubShares.map((h) =>
            h.region === targetRegion
              ? '#10B981'
              : h.avgShare < 8
                ? '#F59E0B'
                : '#3B82F6'
          ),
          opacity: 0.92,
          line: {
            color: '#FFFFFF',
            width: 2,
          },
        },
      },
    ];
  }, [regionStats.hubShares, targetRegion, isDark]);

  const layout = useMemo(() => {
    return {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      margin: { l: 8, r: 8, t: 8, b: 8 },
      geo: {
        scope: 'world',
        projection: {
          type: 'orthographic',
          rotation: {
            lon: activeHub.lon,
            lat: activeHub.lat * 0.45,
          },
        },
        showland: true,
        landcolor: isDark ? '#14223D' : '#E2E8F0',
        showocean: true,
        oceancolor: isDark ? '#070E1F' : '#EFF6FF',
        showcountries: true,
        countrycolor: isDark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.35)',
        showcoastlines: true,
        coastlinecolor: isDark ? 'rgba(59,130,246,0.35)' : 'rgba(37,99,235,0.35)',
        bgcolor: 'rgba(0,0,0,0)',
      },
      hoverlabel: {
        bgcolor: isDark ? '#0F1A30' : '#FFFFFF',
        bordercolor: isDark ? '#334155' : '#CBD5E1',
        font: { family: 'Inter, sans-serif', size: 12, color: textColor },
      },
    };
  }, [activeHub.lat, activeHub.lon, isDark, textColor]);

  const matchingPgxAlerts = useMemo(() => {
    const filtered = PGX_ALERTS.filter((alert) => {
      if (selectedStream !== 'all' && alert.stream !== selectedStream) return false;
      if (selectedIndication !== 'all' && alert.indication !== selectedIndication) return false;
      return true;
    });
    return filtered.length > 0 ? filtered : PGX_ALERTS;
  }, [selectedStream, selectedIndication]);

  const handlePointClick = (point: PlotlyClickPoint) => {
    if (typeof point.customdata === 'string') {
      setTargetRegion(point.customdata as TargetRegion);
    }
  };

  return (
    <div className="space-y-6">
      {/* Ethnic Bridging Alert Banner */}
      {regionStats.bridgingAlert && (
        <div className="rounded-2xl p-4 sm:p-5 bg-amber-500/12 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm sm:text-base font-extrabold text-amber-800 dark:text-amber-300">
                Ethnic Bridging Alert: {regionStats.avgUsEuShare}% US / EU Trial Concentration
              </h3>
              <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 mt-0.5">
                US &amp; EU sites account for &gt;85% of active biomarker trials in the current scope.
                {targetRegion !== 'Global' && targetRegion !== 'United States' && targetRegion !== 'European Union'
                  ? ` ${targetRegion} currently holds only ${regionStats.activeShare}% share — ICH E17 multi-regional bridging & local PGx calibration recommended.`
                  : ' Select an underrepresented hub (e.g. India, South Africa, Brazil) to inspect local PGx & hospital readiness.'}
              </p>
            </div>
          </div>
          <span className="font-mono-tabular text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-800 dark:text-amber-200 shrink-0">
            US/EU Share: {regionStats.avgUsEuShare}%
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D Orthographic Globe */}
        <section className="lg:col-span-7 bio-glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-blue-500" />
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
                  3D Global Trials Earth
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Drag to spin the orthographic globe · Click any glowing country hub to update regional share &amp; bridging risk
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              Active: {targetRegion} ({regionStats.activeShare}%)
            </span>
          </div>

          <PlotlyChart
            data={traces}
            layout={layout}
            className="w-full h-[420px]"
            onPointClick={handlePointClick}
          />

          {/* Interactive Hub Quick-Select Chips */}
          <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTargetRegion('Global')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                targetRegion === 'Global'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
              }`}
            >
              Global (100%)
            </button>
            {regionStats.hubShares.map((hub) => (
              <button
                key={hub.region}
                type="button"
                onClick={() => setTargetRegion(hub.region)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono-tabular font-semibold transition-colors ${
                  targetRegion === hub.region
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700'
                }`}
              >
                {hub.label}: {hub.avgShare}%
              </button>
            ))}
          </div>
        </section>

        {/* gnomAD v4.1 + ClinPGx Ancestry Alerts */}
        <section className="lg:col-span-5 bio-glass-card rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Dna className="w-5 h-5 text-emerald-500" />
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-50">
                gnomAD v4.1 + ClinPGx Alerts
              </h2>
            </div>
            <span className="text-[11px] font-mono-tabular font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              Ancestry PGx
            </span>
          </div>

          <div className="space-y-4 overflow-y-auto max-h-[480px] pr-1">
            {matchingPgxAlerts.map((alert) => {
              const isRegionMatch =
                targetRegion === alert.regionHighlight || targetRegion === 'Global';
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl p-4 border transition-colors ${
                    isRegionMatch
                      ? 'bg-slate-100/90 dark:bg-slate-900/80 border-amber-500/40'
                      : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-slate-50">
                          {alert.variant}
                        </span>
                        {isRegionMatch && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-300">
                            <ShieldAlert className="w-3 h-3" />
                            {alert.regionHighlight} Focus
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {alert.affectedDrugOrClass}
                      </p>
                    </div>
                  </div>

                  {/* Ancestry Frequency Bars */}
                  <div className="space-y-2 my-3">
                    {alert.ancestryFrequencies.map((freq) => {
                      const barColor =
                        freq.riskLevel === 'High'
                          ? 'bg-rose-500'
                          : freq.riskLevel === 'Moderate'
                            ? 'bg-amber-500'
                            : 'bg-blue-500';
                      return (
                        <div key={freq.population} className="text-xs">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-slate-700 dark:text-slate-300 font-medium">
                              {freq.population}
                            </span>
                            <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                              {freq.frequencyPct}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.min(100, freq.frequencyPct * 2)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white/70 dark:bg-slate-950/50 rounded-lg p-2.5 border border-slate-200/70 dark:border-slate-800/70">
                    {alert.clinicalAction}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                    <span>{alert.source}</span>
                    <span>Updated: {alert.lastUpdated}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
