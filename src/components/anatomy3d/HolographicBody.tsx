import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HolographicBodyProps {
  accentColor: string;
  isDark?: boolean;
  showLabels?: boolean;
}

const BODY_VERTEX = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const BODY_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    float ndotv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
    float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 1.85);
    vec3 aquaBlue = vec3(0.02, 0.52, 0.82); // Crisp aqua-cerulean
    vec3 deepNavy = vec3(0.04, 0.16, 0.30); // Deep clinical navy
    vec3 rimCol = mix(aquaBlue, uColor, 0.35);
    vec3 finalColor = mix(deepNavy, rimCol, 0.68 + fresnel * 0.32);
    float alpha = (fresnel * 0.60 + 0.12) * uOpacity;
    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.70));
  }
`;

/**
 * Balanced muscular male anatomical silhouette with aqua-blue Fresnel
 * clinical shading, sculpted jawline, strong trapezius/chest, solid core,
 * and muscular arms and legs.
 */
export function HolographicBody({ accentColor }: HolographicBodyProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(accentColor) },
      uOpacity: { value: 0.92 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Well-proportioned rounded head & smooth jawline
  const headGeometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.235, 48, 36);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      x *= 0.90;
      y *= 1.05;
      z *= 0.96;

      // Gentle chin/jawline taper
      if (y < -0.04) {
        const t = Math.min(1, (-y - 0.04) / 0.20);
        x *= 1.0 - t * 0.20;
        if (z < 0) z *= 1.0 - t * 0.32;
      }

      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Balanced muscular male torso (strong chest, solid obliques/core, natural hips)
  const torsoGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.28, -0.34), // Pelvis / gluteal base
      new THREE.Vector2(0.35, -0.20), // Muscular hip / iliac
      new THREE.Vector2(0.33, 0.00),  // Solid obliques
      new THREE.Vector2(0.32, 0.22),  // Strong core / waist (balanced, not pinched)
      new THREE.Vector2(0.37, 0.48),  // Lower ribcage / lats
      new THREE.Vector2(0.44, 0.76),  // Full pectorals & upper back
      new THREE.Vector2(0.47, 0.96),  // Broad muscular shoulders
      new THREE.Vector2(0.27, 1.12),  // Thick trapezius
      new THREE.Vector2(0.13, 1.24),  // Muscular neck
      new THREE.Vector2(0.115, 1.42), // Upper neck
    ];
    const geo = new THREE.LatheGeometry(pts, 64);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      x *= 1.15;
      z *= 0.64;

      // Full pectoral chest muscle contour
      if (z > 0 && y > 0.48 && y < 0.94) {
        const chestArch = Math.sin(((y - 0.48) / 0.46) * Math.PI);
        const sternumDip = 1 - 0.26 * Math.exp(-Math.pow(x * 13, 2));
        z += 0.052 * chestArch * sternumDip;
      }

      // Subtle rectus abdominis / linea alba
      if (z > 0 && y > -0.08 && y < 0.48) {
        z -= 0.012 * Math.exp(-Math.pow(x * 15, 2));
      }

      // Posterior spinal groove
      if (z < 0 && Math.abs(x) < 0.11 && y > -0.08 && y < 1.06) {
        z += 0.028 * Math.cos((x / 0.11) * (Math.PI / 2));
      }

      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Muscular male arm with smooth relaxed free-hand taper
  const armGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.018, -0.58), // Natural relaxed hand tip
      new THREE.Vector2(0.042, -0.51), // Palm contour
      new THREE.Vector2(0.036, -0.44), // Wrist
      new THREE.Vector2(0.060, -0.24), // Forearm
      new THREE.Vector2(0.062, -0.02), // Elbow
      new THREE.Vector2(0.094, 0.22),  // Bicep / tricep
      new THREE.Vector2(0.112, 0.40),  // Deltoid cap
      new THREE.Vector2(0.075, 0.49),  // Shoulder blend
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  // Muscular male leg (full quadriceps, knee, muscular calf)
  const legGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.038, -0.86), // Foot
      new THREE.Vector2(0.048, -0.78), // Ankle
      new THREE.Vector2(0.092, -0.46), // Muscular calf
      new THREE.Vector2(0.076, -0.22), // Knee
      new THREE.Vector2(0.128, 0.12),  // Thick quadriceps
      new THREE.Vector2(0.150, 0.42),  // Upper thigh
      new THREE.Vector2(0.115, 0.54),  // Hip blend
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uColor.value.lerp(
      new THREE.Color(accentColor),
      Math.min(1, delta * 4)
    );
  });

  return (
    <group name="muscular-male-figure">
      <shaderMaterial
        ref={matRef}
        vertexShader={BODY_VERTEX}
        fragmentShader={BODY_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />

      {/* Rounded Head */}
      <mesh geometry={headGeometry} position={[0, 1.66, 0.015]}>
        <shaderMaterial
          vertexShader={BODY_VERTEX}
          fragmentShader={BODY_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Muscular Torso */}
      <mesh geometry={torsoGeometry}>
        <shaderMaterial
          vertexShader={BODY_VERTEX}
          fragmentShader={BODY_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Muscular Arms with Smooth Free-Hand Contour */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`arm-${side}`}
          geometry={armGeometry}
          position={[side * 0.50, 0.50, -0.01]}
          rotation={[0.05, 0, side * -0.15]}
        >
          <shaderMaterial
            vertexShader={BODY_VERTEX}
            fragmentShader={BODY_FRAGMENT}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Muscular Legs */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`leg-${side}`}
          geometry={legGeometry}
          position={[side * 0.175, -0.78, 0]}
          rotation={[0, 0, side * 0.025]}
        >
          <shaderMaterial
            vertexShader={BODY_VERTEX}
            fragmentShader={BODY_FRAGMENT}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
