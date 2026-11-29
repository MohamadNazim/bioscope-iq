import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function FloatingMolecularField() {
  const fieldRef = useRef<THREE.Group>(null);
  const helixRef = useRef<THREE.Group>(null);

  const nodes = useMemo(
    () => [
      { pos: [-4.4, 2.5, -3.2] as [number, number, number], r: 0.28, col: '#BAE6FD' },
      { pos: [4.6, 2.1, -3.5] as [number, number, number], r: 0.34, col: '#99F6E4' },
      { pos: [-4.0, -1.9, -2.8] as [number, number, number], r: 0.24, col: '#CBD5E1' },
      { pos: [4.1, -2.2, -3.0] as [number, number, number], r: 0.30, col: '#BAE6FD' },
      { pos: [0.4, 3.2, -4.0] as [number, number, number], r: 0.22, col: '#99F6E4' },
      { pos: [-2.0, 0.4, -3.8] as [number, number, number], r: 0.18, col: '#BAE6FD' },
      { pos: [2.2, 0.5, -3.6] as [number, number, number], r: 0.20, col: '#CBD5E1' },
      { pos: [-0.8, -2.9, -3.4] as [number, number, number], r: 0.25, col: '#BAE6FD' },
    ],
    []
  );

  // DNA double-helix rungs floating in the right-hand background
  const helixRungs = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const y = -2.6 + i * 0.31;
        const angle = i * 0.48;
        const r = 0.48;
        return {
          y,
          angle,
          x1: Math.cos(angle) * r,
          z1: Math.sin(angle) * r,
          x2: -Math.cos(angle) * r,
          z2: -Math.sin(angle) * r,
        };
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fieldRef.current) {
      fieldRef.current.rotation.y = Math.sin(t * 0.12) * 0.1;
      fieldRef.current.position.y = Math.sin(t * 0.35) * 0.14;
    }
    if (helixRef.current) {
      helixRef.current.rotation.y = t * 0.22;
      helixRef.current.position.y = Math.cos(t * 0.3) * 0.12;
    }
  });

  return (
    <group>
      <group ref={fieldRef}>
        {nodes.map((n, idx) => (
          <mesh key={idx} position={n.pos}>
            <sphereGeometry args={[n.r, 24, 20]} />
            <meshPhysicalMaterial
              color={n.col}
              transparent
              opacity={0.32}
              roughness={0.22}
              clearcoat={0.75}
              depthWrite={false}
            />
          </mesh>
        ))}
        {/* Molecular Orbital Rings */}
        <mesh position={[0, 0.2, -3.9]} rotation={[0.35, 0.25, 0.2]}>
          <torusGeometry args={[3.6, 0.012, 10, 80]} />
          <meshBasicMaterial color="#94A3B8" transparent opacity={0.14} depthWrite={false} />
        </mesh>
        <mesh position={[-1.5, -0.4, -4.2]} rotation={[-0.4, 0.3, -0.2]}>
          <torusGeometry args={[2.2, 0.01, 10, 64]} />
          <meshBasicMaterial color="#0066B2" transparent opacity={0.10} depthWrite={false} />
        </mesh>
      </group>

      {/* Subtle Ambient 3D DNA Double Helix */}
      <group ref={helixRef} position={[-3.4, 0.1, -3.5]} rotation={[0.1, 0, 0.22]}>
        {helixRungs.map((rung, idx) => (
          <group key={idx}>
            <mesh position={[rung.x1, rung.y, rung.z1]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshPhysicalMaterial
                color="#0066B2"
                transparent
                opacity={0.24}
                roughness={0.3}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[rung.x2, rung.y, rung.z2]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshPhysicalMaterial
                color="#0D9488"
                transparent
                opacity={0.24}
                roughness={0.3}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, rung.y, 0]} rotation={[0, -rung.angle, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.92, 8]} />
              <meshBasicMaterial color="#94A3B8" transparent opacity={0.16} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function Background3DCanvas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <Canvas
        dpr={[1, 1.25]}
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 5, 5]} intensity={0.85} />
        <FloatingMolecularField />
      </Canvas>
    </div>
  );
}
