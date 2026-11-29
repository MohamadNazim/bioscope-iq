import { Suspense, useMemo, useRef, useState } from 'react';
import { Environment, useGLTF } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { Activity, ArrowDown, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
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

function AmbientMedicalGraphics({ accentColor }: { accentColor: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const nodes = useMemo(
    () => [
      { pos: [-1.8, 1.3, -1.6] as [number, number, number], r: 0.14 },
      { pos: [1.9, 1.1, -1.8] as [number, number, number], r: 0.18 },
      { pos: [-1.6, -0.8, -1.5] as [number, number, number], r: 0.12 },
      { pos: [1.7, -0.9, -1.7] as [number, number, number], r: 0.15 },
      { pos: [0.2, 1.8, -2.2] as [number, number, number], r: 0.11 },
      { pos: [-0.9, 0.2, -2.0] as [number, number, number], r: 0.09 },
      { pos: [1.2, 0.3, -2.1] as [number, number, number], r: 0.10 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.12;
    groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.06;
  });

  return (
    <group ref={groupRef}>
      {nodes.map((n, idx) => (
        <mesh key={idx} position={n.pos}>
          <sphereGeometry args={[n.r, 24, 20]} />
          <meshPhysicalMaterial
            color={idx % 2 === 0 ? '#BAE6FD' : accentColor}
            transparent
            opacity={0.22}
            roughness={0.2}
            clearcoat={0.8}
            depthWrite={false}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.2, -2.1]} rotation={[0.4, 0.2, 0.3]}>
        <torusGeometry args={[1.65, 0.008, 10, 64]} />
        <meshBasicMaterial color="#94A3B8" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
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
      className="relative min-h-[calc(100vh-8.5rem)] flex items-center py-4 lg:py-6"
    >
      <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Hero Typography, Stream Controls & Primary Explore Stats CTA */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-4">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-[#002B49] dark:text-slate-50 leading-[1.08] tracking-tight">
              {activeOrgan ? (
                activeOrgan.name
              ) : (
                <>
                  Clinical{' '}
                  <span className="text-[#007BC2] dark:text-blue-400">
                    Biomarker Atlas
                  </span>
                </>
              )}
            </h2>
            <p className="text-base sm:text-lg text-[#334155] dark:text-slate-300 leading-relaxed max-w-xl">
              {activeOrgan
                ? `${activeOrgan.clinicalSubtitle} — filtered to ${filteredBiomarkers.length} active biomarkers.`
                : 'Select an anatomical system to inspect active clinical trials, Momentum scores, and curated research biomarkers.'}
            </p>
          </div>

          {/* Primary CTA: Explore Stats */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById('clinical-stats-section')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-base font-bold bg-[#007BC2] hover:bg-[#005A9C] text-white shadow-lg shadow-[#007BC2]/25 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Explore Stats</span>
              <ArrowDown className="w-5 h-5" />
            </button>

            {selectedStream !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedStream('all')}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:opacity-90 transition-opacity shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Body
              </button>
            )}
          </div>

          {/* 5-Organ Stream Pills */}
          <div className="flex flex-wrap gap-2.5 pt-1">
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

          {isSyncing && (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-[#007BC2] dark:text-blue-400">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              Registry Scan Active...
            </span>
          )}
        </div>

        {/* Right 3D Frameless Screen Viewport */}
        <div className="lg:col-span-6 relative h-[480px] sm:h-[580px]">
          <WebGLErrorBoundary
            selectedStream={selectedStream}
            onSelectStream={setSelectedStream}
          >
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0.2, 5.8], fov: 40, near: 0.1, far: 40 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <hemisphereLight
                args={[isDark ? '#E2E8F0' : '#FFFFFF', isDark ? '#0F172A' : '#CBD5E1', isDark ? 0.65 : 0.9]}
              />
              <directionalLight position={[4, 6, 4]} intensity={isDark ? 1.4 : 1.5} castShadow />
              <directionalLight position={[-4, 3, -3]} intensity={isDark ? 0.75 : 0.6} color="#cbd5e1" />
              <pointLight
                position={[-3, 2, 3]}
                intensity={isDark ? 0.5 : 0.35}
                color={activeAccent}
              />

              <Suspense fallback={null}>
                <Environment preset="studio" environmentIntensity={0.45} />
                <AmbientMedicalGraphics accentColor={activeAccent} />
                {hasCustomModel ? (
                  <CustomAnatomyGltf />
                ) : (
                  <HolographicBody accentColor={activeAccent} isDark={isDark} showLabels />
                )}

                <OrganAssemblies
                  selectedStream={selectedStream}
                  hoveredStream={hoveredStream}
                  onHoverStream={setHoveredStream}
                  onSelectStream={(stream) => setSelectedStream(stream)}
                  weights={weights}
                  audienceMode={audienceMode}
                  isDark={isDark}
                  showLabels
                />

                <SyncScanWave active={isSyncing} accentColor={activeAccent} />
              </Suspense>

              <CameraRig selectedStream={selectedStream} />

              <EffectComposer multisampling={0}>
                <Bloom
                  intensity={isDark ? 0.22 : 0.08}
                  luminanceThreshold={0.78}
                  luminanceSmoothing={0.35}
                  mipmapBlur
                />
              </EffectComposer>
            </Canvas>
          </WebGLErrorBoundary>

          {/* Subtle Interaction Hint */}
          <div className="pointer-events-none absolute bottom-2 right-2 px-2.5 py-1 text-[10px] font-mono-tabular text-slate-500 dark:text-slate-400">
            Drag to orbit · Scroll to zoom · Click organ to focus
          </div>
        </div>
      </div>
    </section>
  );
}
