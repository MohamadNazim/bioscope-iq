import { Suspense, useMemo, useState } from 'react';
import { Html, Line, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { ArrowUpDown, LineChart, MousePointerClick, Table2 } from 'lucide-react';
import { CURATED_BIOMARKERS } from '../../data/biomarkers';
import { STREAM_LIST, STREAM_METADATA } from '../../data/streams';
import { computeMomentumScore } from '../../services/scoringEngine';
import { ScoredBiomarker, useBioScope } from '../../store/BioScopeContext';

type SortKey = 'momentum' | 'trials' | 'velocity' | 'maturity' | 'access';

const GRAPH_SERIES_COLORS: Record<string, string> = {
  oncology: '#0066B2',        // Clinical Blue
  neurology: '#0B4D37',       // Forest Green
  cardiometabolic: '#0D9488', // Medical Teal
  immunology: '#B91C1C',      // Clinical Crimson
  rare: '#B45309',            // Warm Ochre
};

function MathXYGraph3DScene({
  biomarkers,
  onSelect,
}: {
  biomarkers: ScoredBiomarker[];
  onSelect: (b: ScoredBiomarker) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Map 0..100 values onto a 0..4.0 mathematical X-Y coordinate plane
  const toAxisCoord = (val: number) => (Math.max(0, Math.min(100, val)) / 100) * 4.0;
  const ticks = [20, 40, 60, 80, 100];

  // Group by stream along X (Velocity) vs Y (Momentum Score) with slight Z-depth separation
  const streamLines = useMemo(() => {
    return STREAM_LIST.map((stream, sIdx) => {
      const items = biomarkers
        .filter((b) => b.stream === stream.id)
        .sort((a, b) => a.factors.velocity - b.factors.velocity);
      const z = (sIdx - (STREAM_LIST.length - 1) / 2) * 0.45;
      const points: [number, number, number][] = items.map((b) => [
        toAxisCoord(b.factors.velocity),
        toAxisCoord(b.momentumScore),
        z,
      ]);
      return { stream, items, points, z };
    }).filter((g) => g.items.length > 0);
  }, [biomarkers]);

  return (
    <group position={[-2.0, -1.9, 0]}>
      {/* X-Axis Line (0 -> 100 Trial Velocity) */}
      <Line points={[[0, 0, 0], [4.2, 0, 0]]} color="#0A2540" lineWidth={2.5} />
      <Html position={[4.45, 0, 0]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
        <span className="text-[11px] font-bold text-[#0A2540] whitespace-nowrap">
          X: Velocity
        </span>
      </Html>

      {/* Y-Axis Line (0 -> 100 Momentum Score) */}
      <Line points={[[0, 0, 0], [0, 4.2, 0]]} color="#0A2540" lineWidth={2.5} />
      <Html position={[0, 4.45, 0]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
        <span className="text-[11px] font-bold text-[#0A2540] whitespace-nowrap">
          Y: Momentum
        </span>
      </Html>

      {/* Origin Label (0, 0) */}
      <Html position={[-0.22, -0.22, 0]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
        <span className="text-[10px] font-mono-tabular font-semibold text-[#5A6772]">0</span>
      </Html>

      {/* Mathematical X-Y Gridlines & Numbered Ticks */}
      {ticks.map((t) => {
        const c = toAxisCoord(t);
        return (
          <group key={t}>
            {/* Vertical gridline */}
            <Line points={[[c, 0, -1.0], [c, 4.0, -1.0]]} color="#E2E8F0" lineWidth={1} />
            <Html position={[c, -0.24, 0]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
              <span className="text-[10px] font-mono-tabular font-semibold text-[#5A6772]">{t}</span>
            </Html>

            {/* Horizontal gridline */}
            <Line points={[[0, c, -1.0], [4.0, c, -1.0]]} color="#E2E8F0" lineWidth={1} />
            <Html position={[-0.28, c, 0]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
              <span className="text-[10px] font-mono-tabular font-semibold text-[#5A6772]">{t}</span>
            </Html>
          </group>
        );
      })}

      {/* Differentiable 3D Line Trajectories per Therapeutic Stream */}
      {streamLines.map(({ stream, items, points }) => {
        const seriesColor = GRAPH_SERIES_COLORS[stream.id] ?? stream.darkAccent;
        return (
          <group key={stream.id}>
            {points.length >= 2 && (
              <Line points={points} color={seriesColor} lineWidth={2.5} />
            )}

            {items.map((b, i) => {
              const pos = points[i];
              const isHovered = hoveredId === b.id;

              return (
                <group key={b.id} position={pos}>
                  {/* Invisible larger hit-sphere for smooth, non-sensitive touch/hover */}
                  <mesh
                    visible={false}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      setHoveredId(b.id);
                      document.body.style.cursor = 'pointer';
                    }}
                    onPointerOut={(e) => {
                      e.stopPropagation();
                      setHoveredId(null);
                      document.body.style.cursor = 'auto';
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(b);
                    }}
                  >
                    <sphereGeometry args={[0.09, 12, 12]} />
                    <meshBasicMaterial transparent opacity={0} />
                  </mesh>

                  <mesh scale={isHovered ? 1.55 : 1}>
                    <sphereGeometry args={[0.048, 20, 16]} />
                    <meshStandardMaterial
                      color={seriesColor}
                      emissive={seriesColor}
                      emissiveIntensity={isHovered ? 0.45 : 0.12}
                      roughness={0.35}
                    />
                  </mesh>

                  {isHovered && (
                    <Html position={[0, 0.28, 0]} center distanceFactor={5.2} style={{ pointerEvents: 'none' }}>
                      <div className="w-56 rounded-xl p-3 bg-white/98 border border-slate-200 shadow-xl text-[#0A2540]">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold truncate">{b.clinicalName}</span>
                          <span className="font-mono-tabular text-xs font-bold shrink-0" style={{ color: seriesColor }}>
                            {b.momentumScore}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#5A6772] mb-1">
                          {stream.shortLabel} · X: {b.factors.velocity} · Y: {b.momentumScore}
                        </div>
                        <div className="text-[10px] font-semibold" style={{ color: seriesColor }}>
                          Click point to inspect details →
                        </div>
                      </div>
                    </Html>
                  )}
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

export function BiomarkerCube3D() {
  const { filteredBiomarkers, targetRegion, weights, setSelectedBiomarker } = useBioScope();
  const [viewMode, setViewMode] = useState<'3d' | 'table'>('3d');
  const [sortBy, setSortBy] = useState<SortKey>('momentum');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const leadershipRows = useMemo(() => {
    return STREAM_LIST.map((stream) => {
      const items = CURATED_BIOMARKERS.filter((b) => b.stream === stream.id);
      const count = items.length || 1;
      const avgMomentum =
        Math.round(
          (items.reduce((sum, b) => sum + computeMomentumScore(b, weights), 0) / count) * 10
        ) / 10;
      const totalTrials = items.reduce((sum, b) => sum + b.activeTrials, 0);
      const lateStageDepth = items.reduce(
        (sum, b) => sum + b.pipelineStages.phase3 + b.pipelineStages.approved,
        0
      );
      const driverCounts = new Map<string, number>();
      items.forEach((b) =>
        b.enablingDrivers.forEach((d) => driverCounts.set(d, (driverCounts.get(d) ?? 0) + 1))
      );
      const leadingDriver =
        [...driverCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'AI/ML';
      return { stream, avgMomentum, totalTrials, lateStageDepth, leadingDriver, count: items.length };
    }).sort((a, b) => b.avgMomentum - a.avgMomentum);
  }, [weights]);

  const sortedRows = useMemo(() => {
    const copy = [...filteredBiomarkers];
    copy.sort((a, b) => {
      let valA = a.momentumScore;
      let valB = b.momentumScore;
      if (sortBy === 'trials') {
        valA = a.activeTrials;
        valB = b.activeTrials;
      } else if (sortBy === 'velocity') {
        valA = a.factors.velocity;
        valB = b.factors.velocity;
      } else if (sortBy === 'maturity') {
        valA = a.factors.maturity;
        valB = b.factors.maturity;
      } else if (sortBy === 'access') {
        valA = a.factors.regionalAccess;
        valB = b.factors.regionalAccess;
      }
      return sortDesc ? valB - valA : valA - valB;
    });
    return copy;
  }, [filteredBiomarkers, sortBy, sortDesc]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDesc((d) => !d);
    } else {
      setSortBy(key);
      setSortDesc(true);
    }
  };

  return (
    <section className="bio-glass-card rounded-2xl p-5 sm:p-6 border-t-4 border-t-[#116549]">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-bold text-[#0A2540]">
              3D Clinical Evidence X–Y Graph
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono-tabular font-semibold bg-[#116549]/10 text-[#116549] border border-[#116549]/25">
              <MousePointerClick className="w-3 h-3" />
              Click point or row to inspect
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5A6772] mt-1">
            Mathematical X–Y coordinate line graph (X: Trial Velocity 0–100 · Y: Momentum Score 0–100) across {sortedRows.length} biomarkers.
          </p>
        </div>

        <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === '3d' ? 'bg-[#116549] text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            3D X–Y Graph
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'table' ? 'bg-[#116549] text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Table View
          </button>
        </div>
      </div>

      {viewMode === '3d' ? (
        <div>
          <div className="h-[460px] w-full rounded-xl border border-[#CBD5E1] bg-white overflow-hidden relative">
            <Canvas camera={{ position: [0.4, 0.3, 6.2], fov: 42 }} dpr={[1, 1.5]}>
              <ambientLight intensity={0.95} />
              <directionalLight position={[6, 10, 6]} intensity={1.15} />
              <Suspense fallback={null}>
                <MathXYGraph3DScene biomarkers={sortedRows} onSelect={setSelectedBiomarker} />
              </Suspense>
              <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
            </Canvas>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[#334155]">
            {STREAM_LIST.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-1.5 font-medium">
                <span
                  className="w-3 h-1 rounded-full"
                  style={{ backgroundColor: GRAPH_SERIES_COLORS[s.id] ?? s.darkAccent }}
                />
                {s.shortLabel}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E3E8EF]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E3E8EF] text-[11px] font-semibold uppercase tracking-wider text-[#5A6772]">
                <th className="py-3 px-4">Biomarker &amp; Indication</th>
                <th className="py-3 px-3">Stream</th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('trials')} className="inline-flex items-center gap-1 hover:text-[#0A2540]">
                    Trials <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('velocity')} className="inline-flex items-center gap-1 hover:text-[#0A2540]">
                    Velocity <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('maturity')} className="inline-flex items-center gap-1 hover:text-[#0A2540]">
                    Maturity <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('access')} className="inline-flex items-center gap-1 hover:text-[#0A2540]">
                    Access <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3">Pipeline (Pre→App)</th>
                <th className="py-3 px-4 text-right">
                  <button type="button" onClick={() => toggleSort('momentum')} className="inline-flex items-center gap-1 hover:text-[#0A2540]">
                    Momentum <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8EF] bg-white text-sm">
              {sortedRows.map((b: ScoredBiomarker) => {
                const streamMeta = STREAM_METADATA[b.stream];
                const regionalTrials =
                  targetRegion === 'Global'
                    ? b.activeTrials
                    : Math.round(b.activeTrials * ((b.regionalShares[targetRegion] ?? 0) / 100));

                return (
                  <tr
                    key={b.id}
                    onClick={() => setSelectedBiomarker(b)}
                    className="hover:bg-emerald-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0A2540]">{b.clinicalName}</div>
                      <div className="text-xs text-[#5A6772]">{b.indication}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: `${streamMeta.darkAccent}15`, color: streamMeta.lightText }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: streamMeta.darkAccent }} />
                        {streamMeta.shortLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono-tabular font-semibold text-[#0A2540]">{regionalTrials}</td>
                    <td className="py-3 px-3 font-mono-tabular text-xs text-[#334155]">{b.factors.velocity}</td>
                    <td className="py-3 px-3 font-mono-tabular text-xs text-[#334155]">{b.factors.maturity}</td>
                    <td className="py-3 px-3 font-mono-tabular text-xs text-[#334155]">{b.factors.regionalAccess}</td>
                    <td className="py-3 px-3 font-mono-tabular text-[11px] text-[#334155] whitespace-nowrap">
                      {b.pipelineStages.preclinical}/{b.pipelineStages.phase1}/{b.pipelineStages.phase2}/{b.pipelineStages.phase3}/{b.pipelineStages.approved}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg font-mono-tabular text-xs font-bold bg-[#116549] text-white">
                        {b.momentumScore}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Therapeutic Area Leadership Comparison */}
      <div className="mt-6 pt-5 border-t border-[#E3E8EF]">
        <div className="mb-3">
          <h3 className="font-display text-base font-bold text-[#0A2540]">
            Therapeutic Area Leadership Comparison
          </h3>
          <p className="text-xs text-[#5A6772]">
            Cross-stream ranking by average Momentum Score, active trial volume, Phase 3/Approved pipeline depth, and leading innovation driver.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#E3E8EF]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E3E8EF] uppercase tracking-wider text-[10px] font-semibold text-[#5A6772]">
                <th className="py-2.5 px-3">Rank &amp; Therapeutic Area</th>
                <th className="py-2.5 px-3">Avg Momentum</th>
                <th className="py-2.5 px-3">Active Trials</th>
                <th className="py-2.5 px-3">Phase 3 / Approved</th>
                <th className="py-2.5 px-3">Leading Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E8EF] bg-white">
              {leadershipRows.map((row, idx) => (
                <tr key={row.stream.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 font-semibold text-[#0A2540]">
                    #{idx + 1} · {row.stream.label} ({row.count})
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular font-bold text-[#0B4D37]">
                    {row.avgMomentum}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular text-[#334155]">
                    {row.totalTrials}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular text-[#334155]">
                    {row.lateStageDepth} trials
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-[#E3F3EB] text-[#0B4D37] font-semibold">
                      {row.leadingDriver}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
