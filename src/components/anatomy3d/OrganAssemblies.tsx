import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STREAM_METADATA } from '../../data/streams';
import { AudienceMode, MomentumWeights, TherapeuticStreamId } from '../../types/biomarker';
import { getOrganTelemetry, ORGAN_DEFINITIONS, OrganDefinition } from './organConfig';

function createOrganicBumpMap(pattern: 'gyri' | 'alveolar' | 'fibrous'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'gyri') {
    // Cortical brain folds (gyri & sulci)
    ctx.strokeStyle = '#303030';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      let x = (i * 37) % size;
      let y = (i * 53) % size;
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += Math.sin(i + s * 1.3) * 26;
        y += Math.cos(i * 0.7 + s) * 22;
        ctx.quadraticCurveTo(x + 8, y - 8, x, y);
      }
      ctx.stroke();
    }
  } else if (pattern === 'alveolar') {
    // Subtle pulmonary lobular septa
    ctx.strokeStyle = '#585858';
    ctx.lineWidth = 2;
    for (let i = 0; i < 65; i++) {
      const cx = (i * 41) % size;
      const cy = (i * 67) % size;
      ctx.beginPath();
      ctx.arc(cx, cy, 12 + (i % 8), 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Myocardial / hepatic fibrous grain
    ctx.strokeStyle = '#606060';
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.33, y + 4, size * 0.66, y - 4, size, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

interface OrganAssembliesProps {
  selectedStream: TherapeuticStreamId | 'all';
  hoveredStream: TherapeuticStreamId | null;
  onHoverStream: (stream: TherapeuticStreamId | null) => void;
  onSelectStream: (stream: TherapeuticStreamId) => void;
  weights: MomentumWeights;
  audienceMode: AudienceMode;
  isDark: boolean;
  showLabels?: boolean;
}

interface OrganVisualProps {
  color: string;
  intensity: number;
  opacity: number;
}

function createCorticalHemisphereGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.105, 64, 48);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Flatten medial face along the longitudinal fissure
    if (side === -1 && x > 0.006) x = 0.006 + (x - 0.006) * 0.12;
    if (side === 1 && x < -0.006) x = -0.006 + (x + 0.006) * 0.12;

    // Anatomical elongation & inferior temporal/occipital flattening
    x *= 0.78;
    y *= 0.86;
    z *= 1.22;
    if (y < -0.04) y *= 0.72;

    // Deep Central Sulcus & Lateral Sylvian Fissure cuts
    const centralSulcus = Math.exp(-Math.pow((z - 0.01 + y * 0.25) * 28, 2));
    const sylvianFissure =
      y < 0.01 && z > -0.03
        ? Math.exp(-Math.pow((y + 0.025 - z * 0.32) * 34, 2))
        : 0;

    // Sharp cortical sulci crevices (real brain folds)
    const wave1 = Math.sin(x * 62 + z * 38) * Math.cos(y * 58 - z * 30);
    const wave2 = Math.sin(z * 54 + y * 36) * Math.cos(x * 48 + y * 24);
    const sulcus = Math.pow(1 - Math.abs(wave1 * 0.6 + wave2 * 0.4), 2.5);

    const disp = 1 - sulcus * 0.075 - centralSulcus * 0.08 - sylvianFissure * 0.095;
    pos.setXYZ(i, x * disp, y * disp, z * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

function BrainAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const gyriBump = useMemo(() => createOrganicBumpMap('gyri'), []);
  const leftHemisphere = useMemo(() => createCorticalHemisphereGeometry(-1), []);
  const rightHemisphere = useMemo(() => createCorticalHemisphereGeometry(1), []);
  const tissueColor = '#D9A1A1';
  const cerebellumColor = '#B57B82';

  return (
    <group>
      {/* Left & Right Sculpted Cerebral Hemispheres with Real 3D Gyri Folds */}
      <mesh geometry={leftHemisphere} position={[-0.052, 0.022, 0.008]} castShadow>
        <meshPhysicalMaterial
          color={tissueColor}
          bumpMap={gyriBump}
          bumpScale={0.014}
          emissive={color}
          emissiveIntensity={intensity * 0.14}
          transparent
          opacity={opacity}
          roughness={0.46}
          metalness={0.02}
          clearcoat={0.45}
          clearcoatRoughness={0.35}
        />
      </mesh>
      <mesh geometry={rightHemisphere} position={[0.052, 0.022, 0.008]} castShadow>
        <meshPhysicalMaterial
          color={tissueColor}
          bumpMap={gyriBump}
          bumpScale={0.014}
          emissive={color}
          emissiveIntensity={intensity * 0.14}
          transparent
          opacity={opacity}
          roughness={0.46}
          metalness={0.02}
          clearcoat={0.45}
          clearcoatRoughness={0.35}
        />
      </mesh>

      {/* Striated Cerebellum */}
      <mesh position={[0, -0.072, -0.052]} scale={[1.05, 0.62, 0.78]} castShadow>
        <sphereGeometry args={[0.068, 28, 22]} />
        <meshPhysicalMaterial
          color={cerebellumColor}
          bumpMap={gyriBump}
          bumpScale={0.01}
          emissive={color}
          emissiveIntensity={intensity * 0.12}
          transparent
          opacity={opacity * 0.98}
          roughness={0.55}
          clearcoat={0.35}
        />
      </mesh>
      {/* Pons & Brainstem */}
      <mesh position={[0, -0.125, -0.02]} rotation={[0.16, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.017, 0.10, 16]} />
        <meshPhysicalMaterial
          color="#CBB0AC"
          emissive={color}
          emissiveIntensity={intensity * 0.1}
          transparent
          opacity={opacity * 0.95}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}

function LungsOncologyAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const lungsGroupRef = useRef<THREE.Group>(null);
  const alveolarBump = useMemo(() => createOrganicBumpMap('alveolar'), []);
  const lungTissue = '#DC8E93';
  const tracheaColor = '#E2CCC8';

  const tracheaRings = useMemo(() => [-0.05, -0.02, 0.01, 0.04, 0.07], []);

  useFrame(({ clock }) => {
    if (!lungsGroupRef.current) return;
    const breath = 1 + Math.sin(clock.getElapsedTime() * 1.45) * 0.028;
    lungsGroupRef.current.scale.set(breath, 1 + (breath - 1) * 0.45, breath);
  });

  return (
    <group>
      {/* Trachea with Cartilaginous C-Rings */}
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.020, 0.022, 0.18, 18]} />
        <meshPhysicalMaterial
          color={tracheaColor}
          emissive={color}
          emissiveIntensity={intensity * 0.12}
          transparent
          opacity={opacity * 0.96}
          roughness={0.48}
          clearcoat={0.3}
        />
      </mesh>
      {tracheaRings.map((ry, idx) => (
        <mesh key={idx} position={[0, 0.17 + ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.021, 0.0035, 8, 20]} />
          <meshStandardMaterial color="#D4B8B4" roughness={0.55} />
        </mesh>
      ))}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`bronchus-${side}`}
          position={[side * 0.06, 0.065, 0]}
          rotation={[0, 0, side * -0.68]}
        >
          <cylinderGeometry args={[0.014, 0.018, 0.12, 14]} />
          <meshPhysicalMaterial
            color={tracheaColor}
            transparent
            opacity={opacity * 0.94}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* Anatomically Segmented Bilateral Lungs: Right (3 Lobes) & Left (2 Lobes + Cardiac Notch) */}
      <group ref={lungsGroupRef}>
        {/* Right Lung (3 distinct lobes separated by Horizontal & Oblique fissures) */}
        <group position={[-0.145, -0.015, -0.005]}>
          {/* Right Superior Lobe */}
          <mesh position={[0.01, 0.095, 0.005]} rotation={[0.08, 0, -0.14]} scale={[0.72, 0.62, 0.68]} castShadow>
            <sphereGeometry args={[0.115, 28, 24]} />
            <meshPhysicalMaterial
              color={lungTissue}
              bumpMap={alveolarBump}
              bumpScale={0.006}
              emissive={color}
              emissiveIntensity={intensity * 0.14}
              transparent
              opacity={opacity * 0.96}
              roughness={0.42}
              clearcoat={0.48}
            />
          </mesh>
          {/* Right Middle Lobe */}
          <mesh position={[-0.005, 0.005, 0.025]} rotation={[0.12, 0, -0.06]} scale={[0.80, 0.44, 0.72]} castShadow>
            <sphereGeometry args={[0.112, 26, 22]} />
            <meshPhysicalMaterial
              color="#D4848A"
              bumpMap={alveolarBump}
              bumpScale={0.006}
              emissive={color}
              emissiveIntensity={intensity * 0.14}
              transparent
              opacity={opacity * 0.96}
              roughness={0.42}
              clearcoat={0.48}
            />
          </mesh>
          {/* Right Inferior Lobe */}
          <mesh position={[-0.01, -0.09, -0.015]} rotation={[0.05, 0, -0.04]} scale={[0.88, 0.65, 0.76]} castShadow>
            <sphereGeometry args={[0.122, 28, 24]} />
            <meshPhysicalMaterial
              color={lungTissue}
              bumpMap={alveolarBump}
              bumpScale={0.006}
              emissive={color}
              emissiveIntensity={intensity * 0.14}
              transparent
              opacity={opacity * 0.96}
              roughness={0.42}
              clearcoat={0.48}
            />
          </mesh>
        </group>

        {/* Left Lung (2 distinct lobes separated by Oblique fissure + Cardiac Notch) */}
        <group position={[0.145, -0.015, -0.005]}>
          {/* Left Superior Lobe */}
          <mesh position={[-0.005, 0.07, 0.01]} rotation={[0.10, 0, 0.14]} scale={[0.76, 0.78, 0.70]} castShadow>
            <sphereGeometry args={[0.115, 28, 24]} />
            <meshPhysicalMaterial
              color={lungTissue}
              bumpMap={alveolarBump}
              bumpScale={0.006}
              emissive={color}
              emissiveIntensity={intensity * 0.14}
              transparent
              opacity={opacity * 0.96}
              roughness={0.42}
              clearcoat={0.48}
            />
          </mesh>
          {/* Left Inferior Lobe */}
          <mesh position={[0.015, -0.085, -0.015]} rotation={[0.06, 0, 0.05]} scale={[0.86, 0.70, 0.76]} castShadow>
            <sphereGeometry args={[0.118, 28, 24]} />
            <meshPhysicalMaterial
              color="#D4848A"
              bumpMap={alveolarBump}
              bumpScale={0.006}
              emissive={color}
              emissiveIntensity={intensity * 0.14}
              transparent
              opacity={opacity * 0.96}
              roughness={0.42}
              clearcoat={0.48}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function createConicalHeartGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.098, 40, 32);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Taper inferiorly into a pointed cardiac apex
    const normY = y / 0.098; // -1 (apex) to +1 (base)
    const cone = 0.65 + (normY + 1) * 0.26;
    x *= 0.88 * cone;
    z *= 0.78 * cone;
    y *= 1.24;

    // Anterior interventricular sulcus groove dividing LV & RV
    if (z > 0) {
      const sulcus = Math.exp(-Math.pow((x - 0.01 + y * 0.15) * 35, 2));
      z -= sulcus * 0.012;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createWedgeLiverGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.135, 44, 32);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Asymmetric wedge: thick on anatomical right (x < 0), tapering sharply to left (x > 0)
    const wedge = Math.max(0.28, 1.0 - (x / 0.135) * 0.42);
    x *= 1.38;
    y *= 0.72 * wedge;
    z *= 0.82 * wedge;

    // Sharp inferior border slant
    if (y < 0) y *= 0.75;

    // Falciform ligament cleft dividing Right & Left hepatic lobes
    const cleft = Math.exp(-Math.pow((x - 0.04) * 32, 2));
    z -= (z > 0 ? cleft * 0.018 : 0);

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function HeartLiverAssembly({ color, intensity, opacity }: OrganVisualProps) {
  const heartRef = useRef<THREE.Group>(null);
  const fibrousBump = useMemo(() => createOrganicBumpMap('fibrous'), []);
  const heartGeo = useMemo(() => createConicalHeartGeometry(), []);
  const liverGeo = useMemo(() => createWedgeLiverGeometry(), []);
  const myocardium = '#A83232';
  const aortaColor = '#BD4242';
  const liverColor = '#782F26';

  useFrame(({ clock }) => {
    if (!heartRef.current) return;
    const t = clock.getElapsedTime() * 3.1;
    const lub = Math.pow(Math.max(0, Math.sin(t)), 6);
    const dub = Math.pow(Math.max(0, Math.sin(t - 0.55)), 8) * 0.65;
    heartRef.current.scale.setScalar(1 + (lub + dub) * 0.075);
  });

  return (
    <group>
      {/* Sculpted Conical Heart with Interventricular Sulcus */}
      <group ref={heartRef} position={[0.035, 0.12, 0.025]}>
        <mesh geometry={heartGeo} rotation={[0.20, 0.12, -0.42]} castShadow>
          <meshPhysicalMaterial
            color={myocardium}
            bumpMap={fibrousBump}
            bumpScale={0.006}
            emissive={color}
            emissiveIntensity={intensity * 0.16}
            transparent
            opacity={opacity}
            roughness={0.36}
            metalness={0.04}
            clearcoat={0.68}
            clearcoatRoughness={0.24}
          />
        </mesh>
        {/* Aortic Arch */}
        <mesh position={[-0.018, 0.102, -0.01]} rotation={[0, 0, 0.25]}>
          <torusGeometry args={[0.048, 0.016, 14, 28, Math.PI]} />
          <meshPhysicalMaterial
            color={aortaColor}
            emissive={color}
            emissiveIntensity={intensity * 0.15}
            transparent
            opacity={opacity * 0.98}
            roughness={0.36}
            clearcoat={0.6}
          />
        </mesh>
        {/* Pulmonary Trunk */}
        <mesh position={[0.022, 0.085, 0.02]} rotation={[0.2, 0, 0.45]}>
          <cylinderGeometry args={[0.012, 0.015, 0.065, 12]} />
          <meshPhysicalMaterial color="#64748B" roughness={0.4} clearcoat={0.5} />
        </mesh>
        {/* Superior Arterial Branches */}
        {[-0.025, 0, 0.025].map((bx, i) => (
          <mesh key={i} position={[bx - 0.015, 0.155, -0.01]} rotation={[0, 0, bx * 2]}>
            <cylinderGeometry args={[0.006, 0.008, 0.04, 10]} />
            <meshPhysicalMaterial color={aortaColor} roughness={0.38} clearcoat={0.5} />
          </mesh>
        ))}
      </group>

      {/* Descending Aorta */}
      <mesh position={[0, -0.04, -0.025]}>
        <cylinderGeometry args={[0.016, 0.013, 0.26, 14]} />
        <meshPhysicalMaterial color={aortaColor} transparent opacity={opacity * 0.94} roughness={0.4} />
      </mesh>

      {/* Wedge-Shaped Liver with Falciform Cleft & Gallbladder */}
      <group position={[-0.105, -0.135, 0.025]}>
        <mesh geometry={liverGeo} rotation={[0.08, 0.16, 0.18]} castShadow>
          <meshPhysicalMaterial
            color={liverColor}
            bumpMap={fibrousBump}
            bumpScale={0.005}
            emissive={color}
            emissiveIntensity={intensity * 0.15}
            transparent
            opacity={opacity * 0.96}
            roughness={0.34}
            clearcoat={0.65}
            clearcoatRoughness={0.22}
          />
        </mesh>
        {/* Gallbladder */}
        <mesh position={[0.01, -0.055, 0.055]} rotation={[0.3, 0, -0.4]} scale={[0.7, 1.3, 0.7]}>
          <sphereGeometry args={[0.022, 14, 12]} />
          <meshPhysicalMaterial color="#4D7C4A" roughness={0.32} clearcoat={0.7} />
        </mesh>
      </group>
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
  showLabels = true,
}: OrganAssembliesProps) {
  const hoverOutTimerRef = useRef<number | null>(null);

  const handlePointerOver = (streamId: TherapeuticStreamId) => {
    if (hoverOutTimerRef.current) {
      window.clearTimeout(hoverOutTimerRef.current);
      hoverOutTimerRef.current = null;
    }
    onHoverStream(streamId);
  };

  const handlePointerOut = () => {
    if (hoverOutTimerRef.current) {
      window.clearTimeout(hoverOutTimerRef.current);
    }
    hoverOutTimerRef.current = window.setTimeout(() => {
      onHoverStream(null);
      hoverOutTimerRef.current = null;
    }, 240);
  };

  useEffect(() => {
    document.body.style.cursor = hoveredStream ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
      if (hoverOutTimerRef.current) window.clearTimeout(hoverOutTimerRef.current);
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

        const showCard = isHovered || isSelected;
        const telemetry = showCard
          ? getOrganTelemetry(organ.streamId, weights, audienceMode)
          : null;
        const streamLabel = STREAM_METADATA[organ.streamId].shortLabel;

        return (
          <group
            key={organ.streamId}
            position={organ.position}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              handlePointerOver(organ.streamId);
            }}
            onPointerOut={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              handlePointerOut();
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              if (hoverOutTimerRef.current) {
                window.clearTimeout(hoverOutTimerRef.current);
                hoverOutTimerRef.current = null;
              }
              onSelectStream(organ.streamId);
            }}
          >
            {/* Invisible Stabilized Hit Sphere to prevent pointer flickering */}
            <mesh visible={false}>
              <sphereGeometry args={[0.26, 12, 12]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>

            {renderOrganGeometry(organ, { color, intensity, opacity })}

            {/* Non-conflicting Therapeutic Stream Label Pill */}
            {showLabels && !showCard && (
              <Html
                position={organ.calloutOffset}
                center
                distanceFactor={5.2}
                style={{ pointerEvents: 'auto' }}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectStream(organ.streamId);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm border whitespace-nowrap transition-transform hover:scale-105 ${
                    isDark
                      ? 'bg-slate-900/90 text-slate-100 border-slate-600/70'
                      : 'bg-white/95 text-[#002B49] border-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: organ.accentDark }}
                  />
                  <span>{streamLabel}</span>
                </button>
              </Html>
            )}

            {/* Floating Stats Callout on Touch/Hover/Select with "See more" link */}
            {showCard && telemetry && (
              <Html
                position={organ.calloutOffset}
                center
                zIndexRange={[50, 0]}
                style={{ pointerEvents: 'auto' }}
              >
                <div
                  className={`w-64 rounded-xl p-3.5 shadow-2xl border backdrop-blur-xl transition-all ${
                    isDark
                      ? 'bg-[#0D1829]/95 border-slate-500/35 text-slate-50'
                      : 'bg-white/98 border-slate-200 text-[#002B49]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: organ.accentDark }}
                    />
                    <span className="font-display text-xs font-bold leading-tight flex-1 truncate">
                      {streamLabel}
                    </span>
                    <span className="font-mono-tabular text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-slate-500/15">
                      {telemetry.activeTrials} trials
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between text-[11px] py-1.5 border-y ${
                      isDark ? 'border-slate-700/70 text-slate-300' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="truncate pr-2">
                      Top: <strong className={isDark ? 'text-white' : 'text-[#002B49]'}>{telemetry.topBiomarkerName}</strong>
                    </span>
                    <span className="font-mono-tabular font-bold text-[#007BC2] dark:text-blue-400 shrink-0">
                      {telemetry.topScore}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStream(organ.streamId);
                        document
                          .getElementById('clinical-stats-section')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="text-[11px] font-bold text-[#0066B2] hover:underline cursor-pointer"
                    >
                      See more →
                    </button>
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
