import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SyncScanWaveProps {
  active: boolean;
  accentColor: string;
}

/**
 * Volumetric head-to-toe diagnostic scan plane swept across the 3D body
 * whenever the user triggers "Sync Live Data".
 */
export function SyncScanWave({ active, accentColor }: SyncScanWaveProps) {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!active) {
      progressRef.current = 0;
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;
    progressRef.current = (progressRef.current + delta * 0.55) % 1;
    // Sweep smoothly from head (y = 2.0) to toe (y = -1.55)
    const y = THREE.MathUtils.lerp(2.0, -1.55, progressRef.current);
    groupRef.current.position.y = y;
  });

  return (
    <group ref={groupRef} visible={false} name="sync-scan-wave">
      {/* Translucent glowing disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.92, 48]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Crisp outer laser ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.88, 0.94, 48]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={2.4}
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
