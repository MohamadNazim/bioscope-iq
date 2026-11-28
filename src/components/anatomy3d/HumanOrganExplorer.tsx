import { Suspense, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { Activity, RotateCcw, Sparkles } from 'lucide-react';
import { STREAM_LIST, STREAM_METADATA } from '../../data/streams';
import { useBioScope } from '../../store/BioScopeContext';
import { TherapeuticStreamId } from '../../types/biomarker';
import { CameraRig } from './CameraRig';
import { HolographicBody } from './HolographicBody';
import { ORGAN_DEFINITIONS } from './organConfig';
import { OrganAssemblies } from './OrganAssemblies';
import { SyncScanWave } from './SyncScanWave';
import { CUSTOM_ANATOMY_GLB_PATH, useOptionalAnatomyModel } from './useOptionalGltf';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

function CustomAnatomyGltf() {
  const gltf = useGLTF(CUSTOM_ANATOMY_GLB_PATH);
  return <primitive object={gltf.scene} scale={1} position={[0, -0.2, 0]} />;
}

export function HumanOrganExplorer() {
  const {
    theme,
    audienceMode,
    selectedStream,
    setSelectedStream,
    weights,
    isSyncing,
    filteredBiomarkers,
  } = useBioScope();

  const [hoveredStream, setHoveredStream] = useState<TherapeuticStreamId | null>(null);
  const { hasCustomModel } = useOptionalAnatomyModel();

  const isDark = theme === 'dark';
  const activeStreamId = hoveredStream ?? (selectedStream === 'all' ? null : selectedStream);
  const activeAccent = activeStreamId
    ? STREAM_METADATA[activeStreamId].darkAccent
    : '#3B82F6';

  const activeOrgan = activeStreamId
    ? ORGAN_DEFINITIONS.find((o) => o.streamId === activeStreamId)
    : null;

  return (
    <section
      aria-label="3D Interactive Human Organ Explorer"
      className="bio-glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6"
    >
      {/* Ambient Radial Glow Synced to Active Therapeutic Stream */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: isDark
            ? `radial-gradient(circle at 62% 48%, ${activeAccent}22 0%, transparent 62%)`
            : `radial-gradient(circle at 62% 48%, ${activeAccent}14 0%, transparent 62%)`,
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left Info & Quick Stream Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border border-slate-300/60 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70">
            <Sparkles className="w-3.5 h-3.5" style={{ color: activeAccent }} />
            <span>Interactive 3D Precision Anatomy</span>
            {hasCustomModel && (
              <span className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                GLB Active
              </span>
            )}
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 leading-tight">
              {activeOrgan
                ? activeOrgan.name
                : 'Whole-Body Clinical Biomarker Atlas'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeOrgan
                ? audienceMode === 'simple'
                  ? `${activeOrgan.simpleSubtitle} — showing ${filteredBiomarkers.length} curated biomarkers in this system.`
                  : `${activeOrgan.clinicalSubtitle} — platform filtered to ${filteredBiomarkers.length} active biomarkers.`
                : audienceMode === 'simple'
                  ? 'Hover any glowing organ to preview active trials and top tests. Click an organ to zoom in and explore biomarkers for that body system.'
                  : 'Hover any anatomical assembly for live trial telemetry and top Momentum biomarkers. Click an organ to fly the camera and isolate its therapeutic stream.'}
            </p>
          </div>

          {/* 5-Organ Stream Pills */}
          <div className="flex flex-wrap gap-2">
            {STREAM_LIST.map((stream) => {
              const isSelected = selectedStream === stream.id;
              return (
                <button
                  key={stream.id}
                  type="button"
                  onMouseEnter={() => setHoveredStream(stream.id)}
                  onMouseLeave={() => setHoveredStream(null)}
                  onClick={() =>
                    setSelectedStream(isSelected ? 'all' : stream.id)
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    isSelected
                      ? 'text-white shadow-md'
                      : 'bg-white/75 dark:bg-slate-900/65 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: stream.darkAccent,
                          borderColor: stream.darkAccent,
                          boxShadow: `0 6px 20px -4px ${stream.darkAccent}80`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: isSelected ? '#FFFFFF' : stream.darkAccent,
                    }}
                  />
                  <span>{stream.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Reset Full Body View + Sync Status */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {selectedStream !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedStream('all')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-opacity shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Full Body View
              </button>
            )}

            {isSyncing && (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-blue-600 dark:text-blue-400">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                Volumetric Registry Scan Active...
              </span>
            )}
          </div>
        </div>

        {/* Right 3D Canvas Viewport */}
        <div className="lg:col-span-7 relative h-[390px] sm:h-[440px] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 bg-slate-950/[0.03] dark:bg-[#030712]/80">
          <WebGLErrorBoundary
            selectedStream={selectedStream}
            onSelectStream={setSelectedStream}
          >
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0.25, 5.15], fov: 42, near: 0.1, far: 40 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={isDark ? 0.45 : 0.75} />
              <directionalLight position={[4, 6, 4]} intensity={isDark ? 1.1 : 1.35} />
              <pointLight
                position={[-3, 2, 3]}
                intensity={isDark ? 1.4 : 0.8}
                color={activeAccent}
              />

              <Suspense fallback={null}>
                {hasCustomModel ? (
                  <CustomAnatomyGltf />
                ) : (
                  <HolographicBody accentColor={activeAccent} isDark={isDark} />
                )}

                <OrganAssemblies
                  selectedStream={selectedStream}
                  hoveredStream={hoveredStream}
                  onHoverStream={setHoveredStream}
                  onSelectStream={(stream) => setSelectedStream(stream)}
                  weights={weights}
                  audienceMode={audienceMode}
                  isDark={isDark}
                />

                <SyncScanWave active={isSyncing} accentColor={activeAccent} />
              </Suspense>

              <CameraRig selectedStream={selectedStream} />

              <EffectComposer multisampling={0}>
                <Bloom
                  intensity={isDark ? 0.65 : 0.3}
                  luminanceThreshold={0.55}
                  luminanceSmoothing={0.35}
                  mipmapBlur
                />
                <Vignette eskil={false} offset={0.22} darkness={isDark ? 0.48 : 0.16} />
              </EffectComposer>
            </Canvas>
          </WebGLErrorBoundary>

          {/* Subtle Bottom-Right Interaction Hint */}
          <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-mono-tabular bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/70 backdrop-blur-md">
            Drag to orbit · Scroll to zoom · Click organ to focus
          </div>
        </div>
      </div>
    </section>
  );
}
