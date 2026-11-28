import { useMemo, useState } from 'react';
import { Box, Grid2X2, MousePointerClick } from 'lucide-react';
import { STREAM_LIST, STREAM_METADATA } from '../../data/streams';
import { ScoredBiomarker, useBioScope } from '../../store/BioScopeContext';
import { PlotlyChart, PlotlyClickPoint } from './PlotlyChart';

export function BiomarkerCube3D() {
  const { filteredBiomarkers, audienceMode, theme, setSelectedBiomarker } = useBioScope();
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const isDark = theme === 'dark';
  const textColor = isDark ? '#E2E8F0' : '#1E293B';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.12)';
  const bgColor = 'rgba(0,0,0,0)';

  const biomarkerMap = useMemo(() => {
    const map = new Map<string, ScoredBiomarker>();
    filteredBiomarkers.forEach((b) => map.set(b.id, b));
    return map;
  }, [filteredBiomarkers]);

  const traces = useMemo(() => {
    return STREAM_LIST.map((stream) => {
      const items = filteredBiomarkers.filter((b) => b.stream === stream.id);
      if (items.length === 0) return null;

      const labels = items.map((b) =>
        audienceMode === 'simple' ? b.simpleName : b.clinicalName
      );
      const sizes = items.map((b) =>
        Math.max(10, Math.min(34, 8 + Math.sqrt(b.activeTrials) * 3.1))
      );
      const hoverTexts = items.map(
        (b, idx) =>
          `<b>${labels[idx]}</b><br>` +
          `Stream: ${stream.label}<br>` +
          `Indication: ${b.indication}<br>` +
          `Momentum: <b>${b.momentumScore}</b>/100<br>` +
          `Velocity: ${b.factors.velocity} · Maturity: ${b.factors.maturity} · Access: ${b.factors.regionalAccess}<br>` +
          `Active Trials: ${b.activeTrials}<br>` +
          `<i>Click marker to inspect details</i>`
      );

      if (viewMode === '3d') {
        return {
          type: 'scatter3d',
          mode: 'markers',
          name: stream.shortLabel,
          x: items.map((b) => b.factors.velocity),
          y: items.map((b) => b.factors.maturity),
          z: items.map((b) => b.factors.regionalAccess),
          customdata: items.map((b) => b.id),
          text: hoverTexts,
          hoverinfo: 'text',
          marker: {
            size: sizes,
            color: stream.darkAccent,
            opacity: 0.9,
            line: {
              color: isDark ? '#0F172A' : '#FFFFFF',
              width: 1.5,
            },
          },
        };
      }

      return {
        type: 'scatter',
        mode: 'markers+text',
        name: stream.shortLabel,
        x: items.map((b) => b.factors.velocity),
        y: items.map((b) => b.factors.maturity),
        customdata: items.map((b) => b.id),
        text: items.map((b) =>
          (audienceMode === 'simple' ? b.simpleName : b.clinicalName).slice(0, 22)
        ),
        textposition: 'top center',
        textfont: {
          size: 10,
          color: textColor,
          family: 'Inter, sans-serif',
        },
        hovertext: hoverTexts,
        hoverinfo: 'text',
        marker: {
          size: sizes.map((s) => s * 1.15),
          color: stream.darkAccent,
          opacity: 0.88,
          line: {
            color: isDark ? '#0F172A' : '#FFFFFF',
            width: 1.5,
          },
        },
      };
    }).filter((t): t is NonNullable<typeof t> => t !== null);
  }, [filteredBiomarkers, audienceMode, viewMode, isDark, textColor]);

  const layout = useMemo(() => {
    const base = {
      paper_bgcolor: bgColor,
      plot_bgcolor: bgColor,
      font: {
        family: 'Inter, sans-serif',
        color: textColor,
        size: 12,
      },
      margin: { l: 16, r: 16, t: 24, b: 16 },
      legend: {
        orientation: 'h',
        y: -0.05,
        x: 0.5,
        xanchor: 'center',
        font: { size: 12, color: textColor },
      },
      hoverlabel: {
        bgcolor: isDark ? '#0F1A30' : '#FFFFFF',
        bordercolor: isDark ? '#334155' : '#CBD5E1',
        font: { family: 'Inter, sans-serif', size: 12, color: textColor },
      },
    };

    if (viewMode === '3d') {
      return {
        ...base,
        scene: {
          bgcolor: bgColor,
          xaxis: {
            title: { text: 'Trial & Lit Velocity', font: { size: 11, color: textColor } },
            range: [40, 100],
            gridcolor: gridColor,
            zerolinecolor: gridColor,
            color: textColor,
          },
          yaxis: {
            title: { text: 'Pipeline Maturity', font: { size: 11, color: textColor } },
            range: [40, 100],
            gridcolor: gridColor,
            zerolinecolor: gridColor,
            color: textColor,
          },
          zaxis: {
            title: { text: 'Regional Access', font: { size: 11, color: textColor } },
            range: [40, 100],
            gridcolor: gridColor,
            zerolinecolor: gridColor,
            color: textColor,
          },
          camera: {
            eye: { x: 1.55, y: 1.55, z: 1.15 },
          },
        },
      };
    }

    return {
      ...base,
      margin: { l: 55, r: 24, t: 28, b: 56 },
      xaxis: {
        title: { text: 'Trial & Literature Velocity (0–100)', font: { size: 12, color: textColor } },
        range: [45, 102],
        gridcolor: gridColor,
        zerolinecolor: gridColor,
        color: textColor,
      },
      yaxis: {
        title: { text: 'Pipeline Maturity (0–100)', font: { size: 12, color: textColor } },
        range: [45, 102],
        gridcolor: gridColor,
        zerolinecolor: gridColor,
        color: textColor,
      },
      shapes: [
        {
          type: 'line',
          x0: 75,
          x1: 75,
          y0: 45,
          y1: 102,
          line: { color: gridColor, width: 1.5, dash: 'dot' },
        },
        {
          type: 'line',
          x0: 45,
          x1: 102,
          y0: 75,
          y1: 75,
          line: { color: gridColor, width: 1.5, dash: 'dot' },
        },
      ],
      annotations: [
        {
          x: 99,
          y: 99,
          xanchor: 'right',
          yanchor: 'top',
          text: 'High-Velocity · Phase 2/3 Ready',
          showarrow: false,
          font: { size: 11, color: isDark ? '#34D399' : '#047857' },
        },
      ],
    };
  }, [viewMode, textColor, gridColor, isDark]);

  const handlePointClick = (point: PlotlyClickPoint) => {
    if (typeof point.customdata === 'string') {
      const found = biomarkerMap.get(point.customdata);
      if (found) setSelectedBiomarker(found);
    }
  };

  return (
    <section className="bio-glass-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50">
              {viewMode === '3d'
                ? '3D Spatial Biomarker Landscape'
                : '2D Velocity vs. Maturity Quadrant'}
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono-tabular font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/25">
              <MousePointerClick className="w-3 h-3" />
              Click-to-Inspect
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            X: Velocity · Y: Pipeline Maturity · {viewMode === '3d' ? 'Z: Regional Access · ' : ''}
            Bubble size = Active Trial Volume · Color = Therapeutic Stream
          </p>
        </div>

        <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/70 dark:border-slate-700/70">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === '3d'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            3D Spatial Cube
          </button>
          <button
            type="button"
            onClick={() => setViewMode('2d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === '2d'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Grid2X2 className="w-3.5 h-3.5" />
            2D Quadrant View
          </button>
        </div>
      </div>

      {filteredBiomarkers.length === 0 ? (
        <div className="h-[420px] flex items-center justify-center text-sm text-slate-600 dark:text-slate-400">
          No biomarkers match the current filter scope.
        </div>
      ) : (
        <PlotlyChart
          data={traces}
          layout={layout}
          className="w-full h-[500px]"
          onPointClick={handlePointClick}
        />
      )}

      {/* Quick legend chips */}
      <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          {STREAM_LIST.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: STREAM_METADATA[s.id].darkAccent }}
              />
              <span>{s.shortLabel}</span>
            </span>
          ))}
        </div>
        <span className="font-mono-tabular">
          Showing {filteredBiomarkers.length} biomarkers · Drag to rotate 3D cube
        </span>
      </div>
    </section>
  );
}
