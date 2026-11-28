import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudienceMode, MomentumWeights, TherapeuticStreamId } from '../../types/biomarker';
import { getOrganTelemetry, ORGAN_DEFINITIONS, OrganDefinition } from './organConfig';

interface OrganAssembliesProps {
  selectedStream: TherapeuticStreamId | 'all';
  hoveredStream: TherapeuticStreamId | null;
  onHoverStream: (stream: TherapeuticStreamId | null) => void;
  onSelectStream: (stream: TherapeuticStreamId) => void;
  weights: MomentumWeights;
  audienceMode: AudienceMode;
  isDark: boolean;
}

interface OrganVisualProps {
  color: string;
  intensity: number;
  opacity: number;
}

function BrainAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const pulseRef = useRef<THREE.Group>(null);

  const synapticNodes = useMemo(
    () =>
      [
        [-0.12, 0.08, 0.08],
        [0.12, 0.09, 0.06],
        [-0.08, -0.02, -0.08],
        [0.1, -0.01, -0.07],
        [0, 0.12, -0.02],
        [-0.14, 0.03, -0.02],
        [0.14, 0.03, 0.01],
      ] as [number, number, number][],
    []
  );

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    pulseRef.current.rotation.y = clock.getElapsedTime() * 0.45;
  });

  return (
    <group>
      {/* Left & Right Cerebral Hemispheres */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.075, 0.02, 0]} scale={[0.85, 0.92, 1.15]}>
          <sphereGeometry args={[0.115, 24, 20]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={intensity}
            transparent
            opacity={opacity}
            roughness={0.28}
            metalness={0.15}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Cerebellum / Brainstem */}
      <mesh position={[0, -0.09, -0.04]} scale={[1.1, 0.72, 0.85]}>
        <sphereGeometry args={[0.075, 16, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity * 0.85}
          transparent
          opacity={opacity * 0.9}
          roughness={0.35}
          toneMapped={false}
        />
      </mesh>
      {/* Synaptic Pulse Particles */}
      <group ref={pulseRef}>
        {synapticNodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial
              color="#F3E8FF"
              emissive={color}
              emissiveIntensity={intensity * 1.9}
              transparent
              opacity={opacity}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function LungsOncologyAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const ctDnaRingRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ctDnaRingRef.current) return;
    const t = clock.getElapsedTime();
    ctDnaRingRef.current.rotation.z = t * 0.55;
    ctDnaRingRef.current.rotation.x = Math.sin(t * 0.4) * 0.25;
  });

  return (
    <group>
      {/* Trachea & Bronchial Bifurcation */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.024, 0.028, 0.18, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity * 0.8}
          transparent
          opacity={opacity * 0.85}
          toneMapped={false}
        />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`bronchus-${side}`}
          position={[side * 0.07, 0.06, 0]}
          rotation={[0, 0, side * -0.65]}
        >
          <cylinderGeometry args={[0.016, 0.02, 0.14, 12]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={intensity * 0.85}
            transparent
            opacity={opacity * 0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Bilateral Lung Lobes */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`lung-${side}`}
          position={[side * 0.19, -0.02, 0]}
          rotation={[0, 0, side * -0.14]}
          scale={[0.82, 1.35, 0.72]}
        >
          <sphereGeometry args={[0.175, 24, 20]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={intensity}
            transparent
            opacity={opacity * 0.82}
            roughness={0.25}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Tumor Microenvironment Node + ctDNA Circulating Orbit */}
      <mesh position={[0.21, 0.02, 0.08]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshStandardMaterial
          color="#93C5FD"
          emissive={color}
          emissiveIntensity={intensity * 2.1}
          transparent
          opacity={opacity}
          toneMapped={false}
        />
      </mesh>
      <group ref={ctDnaRingRef} position={[0.21, 0.02, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.11, 0.007, 10, 32]} />
          <meshStandardMaterial
            color="#DBEAFE"
            emissive={color}
            emissiveIntensity={intensity * 1.6}
            transparent
            opacity={opacity * 0.9}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function HeartLiverAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const heartRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!heartRef.current) return;
    // Realistic lub-dub double heartbeat oscillation
    const t = clock.getElapsedTime() * 3.2;
    const lub = Math.pow(Math.max(0, Math.sin(t)), 6);
    const dub = Math.pow(Math.max(0, Math.sin(t - 0.55)), 8) * 0.65;
    const scale = 1 + (lub + dub) * 0.095;
    heartRef.current.scale.setScalar(scale);
  });

  return (
    <group>
      {/* Beating Heart */}
      <group ref={heartRef} position={[0.03, 0.12, 0.02]}>
        <mesh rotation={[0.15, 0, -0.35]} scale={[0.9, 1.15, 0.85]}>
          <sphereGeometry args={[0.105, 22, 18]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={intensity * 1.2}
            transparent
            opacity={opacity}
            roughness={0.22}
            toneMapped={false}
          />
        </mesh>
        {/* Aortic Arch */}
        <mesh position={[-0.02, 0.11, -0.01]} rotation={[0, 0, 0.3]}>
          <torusGeometry args={[0.055, 0.018, 12, 24, Math.PI]} />
          <meshStandardMaterial
            color="#5EEAD4"
            emissive={color}
            emissiveIntensity={intensity * 1.1}
            transparent
            opacity={opacity * 0.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Vascular Descending Trunk */}
      <mesh position={[0, -0.04, -0.02]}>
        <cylinderGeometry args={[0.018, 0.014, 0.28, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity * 0.85}
          transparent
          opacity={opacity * 0.8}
          toneMapped={false}
        />
      </mesh>

      {/* Metabolic Liver Zone */}
      <mesh position={[-0.14, -0.14, 0.02]} rotation={[0.1, 0.2, 0.35]} scale={[1.35, 0.72, 0.82]}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity * 0.9}
          transparent
          opacity={opacity * 0.78}
          roughness={0.32}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function LymphaticImmuneAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const orbitalsRef = useRef<THREE.Group>(null);

  const nodes = useMemo(
    () =>
      [
        [0.24, 0.28, 0.04], // Thymus central-right
        [-0.06, -0.05, -0.02], // Spleen zone
        [0.08, 0.42, 0.02],
        [-0.1, 0.22, 0.06],
        [0.12, -0.22, 0.04],
        [-0.12, -0.26, 0.02],
      ] as [number, number, number][],
    []
  );

  useFrame(({ clock }) => {
    if (!orbitalsRef.current) return;
    orbitalsRef.current.rotation.y = clock.getElapsedTime() * 0.65;
    orbitalsRef.current.rotation.z = clock.getElapsedTime() * 0.25;
  });

  return (
    <group>
      {/* Spleen Core */}
      <mesh position={[-0.05, -0.04, 0]} scale={[0.9, 1.25, 0.75]}>
        <sphereGeometry args={[0.095, 20, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity * 1.05}
          transparent
          opacity={opacity * 0.9}
          roughness={0.28}
          toneMapped={false}
        />
      </mesh>

      {/* Lymphatic Node Constellation */}
      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.034, 14, 14]} />
          <meshStandardMaterial
            color="#FDA4AF"
            emissive={color}
            emissiveIntensity={intensity * 1.4}
            transparent
            opacity={opacity}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Pulsing White-Cell Orbitals */}
      <group ref={orbitalsRef} position={[0.02, 0.05, 0]}>
        <mesh rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[0.24, 0.006, 10, 40]} />
          <meshStandardMaterial
            color="#FFE4E6"
            emissive={color}
            emissiveIntensity={intensity * 1.4}
            transparent
            opacity={opacity * 0.75}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.24, 0, 0]}>
          <sphereGeometry args={[0.02, 10, 10]} />
          <meshStandardMaterial
            color="#FFF1F2"
            emissive={color}
            emissiveIntensity={intensity * 2.0}
            transparent
            opacity={opacity}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function DnaHelixSpineAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const helixRef = useRef<THREE.Group>(null);

  const rungs = useMemo(() => {
    const items: { y: number; angle: number }[] = [];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const y = -0.45 + (i / (count - 1)) * 1.05;
      const angle = i * 0.52;
      items.push({ y, angle });
    }
    return items;
  }, []);

  useFrame(({ clock }) => {
    if (!helixRef.current) return;
    helixRef.current.rotation.y = clock.getElapsedTime() * 0.45;
  });

  return (
    <group ref={helixRef}>
      {rungs.map(({ y, angle }, idx) => {
        const radius = 0.085;
        const x1 = Math.cos(angle) * radius;
        const z1 = Math.sin(angle) * radius;
        const x2 = -x1;
        const z2 = -z1;

        return (
          <group key={idx} position={[0, y, 0]}>
            {/* Strand A Node */}
            <mesh position={[x1, 0, z1]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshStandardMaterial
                color="#6EE7B7"
                emissive={color}
                emissiveIntensity={intensity * 1.3}
                transparent
                opacity={opacity}
                toneMapped={false}
              />
            </mesh>
            {/* Strand B Node */}
            <mesh position={[x2, 0, z2]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshStandardMaterial
                color="#A7F3D0"
                emissive={color}
                emissiveIntensity={intensity * 1.3}
                transparent
                opacity={opacity}
                toneMapped={false}
              />
            </mesh>
            {/* Base-Pair Rung */}
            <mesh rotation={[0, -angle, Math.PI / 2]}>
              <cylinderGeometry args={[0.007, 0.007, radius * 2, 8]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={intensity * 0.95}
                transparent
                opacity={opacity * 0.85}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function renderOrganGeometry(organ: OrganDefinition, visual: OrganVisualProps) {
  switch (organ.streamId) {
    case 'neurology':
      return <BrainAssembly {...visual} />;
    case 'oncology':
      return <LungsOncologyAssembly {...visual} />;
    case 'cardiometabolic':
      return <HeartLiverAssembly {...visual} />;
    case 'immunology':
      return <LymphaticImmuneAssembly {...visual} />;
    case 'rare':
      return <DnaHelixSpineAssembly {...visual} />;
  }
}

export function OrganAssemblies({
  selectedStream,
  hoveredStream,
  onHoverStream,
  onSelectStream,
  weights,
  audienceMode,
  isDark,
}: OrganAssembliesProps) {
  useEffect(() => {
    document.body.style.cursor = hoveredStream ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredStream]);

  const activeFocus = hoveredStream ?? (selectedStream === 'all' ? null : selectedStream);

  return (
    <group name="organ-assemblies">
      {ORGAN_DEFINITIONS.map((organ) => {
        const isHovered = hoveredStream === organ.streamId;
        const isSelected = selectedStream === organ.streamId;
        const isDimmed = activeFocus !== null && activeFocus !== organ.streamId;

        const intensity = isHovered
          ? 2.25
          : isSelected
            ? 1.85
            : isDimmed
              ? 0.45
              : 1.15;

        const opacity = isDimmed ? 0.36 : 0.94;
        const color = organ.accentDark;

        const telemetry = isHovered
          ? getOrganTelemetry(organ.streamId, weights, audienceMode)
          : null;

        return (
          <group
            key={organ.streamId}
            position={organ.position}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              onHoverStream(organ.streamId);
            }}
            onPointerOut={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              onHoverStream(null);
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onSelectStream(organ.streamId);
            }}
          >
            {renderOrganGeometry(organ, { color, intensity, opacity })}

            {/* Frosted-Glass Floating Callout on Hover */}
            {isHovered && telemetry && (
              <Html
                position={organ.calloutOffset}
                center
                distanceFactor={4.5}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`w-64 rounded-2xl p-3.5 shadow-2xl border backdrop-blur-xl transition-all ${
                    isDark
                      ? 'bg-[#0F1A30]/92 border-slate-400/25 text-slate-50'
                      : 'bg-white/95 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: organ.accentDark,
                        boxShadow: `0 0 10px ${organ.accentDark}`,
                      }}
                    />
                    <span className="font-display text-xs font-bold leading-tight flex-1 truncate">
                      {organ.name}
                    </span>
                    <span className="font-mono-tabular text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-slate-500/15">
                      {telemetry.activeTrials} trials
                    </span>
                  </div>

                  <p
                    className={`text-[11px] mb-2 ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {audienceMode === 'simple'
                      ? organ.simpleSubtitle
                      : organ.clinicalSubtitle}
                  </p>

                  <div
                    className={`rounded-xl p-2 text-[11px] border ${
                      isDark
                        ? 'bg-slate-950/60 border-slate-700/60'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] uppercase tracking-wider font-semibold ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        Top Biomarker
                      </span>
                      <span
                        className="font-mono-tabular font-bold"
                        style={{
                          color: isDark ? organ.accentDark : organ.accentLight,
                        }}
                      >
                        Score {telemetry.topScore}
                      </span>
                    </div>
                    <div className="font-semibold truncate mt-0.5">
                      {telemetry.topBiomarkerName}
                    </div>
                  </div>

                  <div
                    className={`mt-2 flex items-center justify-between text-[10px] font-mono-tabular ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    <span>Updated: {telemetry.lastUpdated}</span>
                    <span className="font-semibold">Click to focus →</span>
                  </div>
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
