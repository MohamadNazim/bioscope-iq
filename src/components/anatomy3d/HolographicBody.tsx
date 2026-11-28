import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HolographicBodyProps {
  accentColor: string;
  isDark: boolean;
}

const FRESNEL_VERTEX = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRESNEL_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOpacity;

  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    float ndotv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
    float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 2.35);

    // Subtle horizontal holographic scanlines
    float scanline = 0.85 + 0.15 * sin(vWorldPos.y * 42.0 - uTime * 2.2);
    float alpha = (fresnel * 0.72 + 0.045) * scanline * uOpacity;

    vec3 finalColor = uColor * (0.75 + fresnel * 1.15);
    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.85));
  }
`;

/**
 * High-detail procedural 3D holographic human silhouette with Fresnel rim
 * shading, faint wireframe contours, and axial scan rings.
 */
export function HolographicBody({ accentColor, isDark }: HolographicBodyProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(accentColor) },
      uTime: { value: 0 },
      uOpacity: { value: isDark ? 0.9 : 0.55 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame(({ clock }, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    matRef.current.uniforms.uColor.value.lerp(new THREE.Color(accentColor), Math.min(1, delta * 5));
    matRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uOpacity.value,
      isDark ? 0.92 : 0.55,
      Math.min(1, delta * 5)
    );
  });

  const wireColor = isDark ? accentColor : '#334155';
  const wireOpacity = isDark ? 0.09 : 0.1;

  return (
    <group name="holographic-body-shell">
      {/* Shared Fresnel ShaderMaterial */}
      <shaderMaterial
        ref={matRef}
        vertexShader={FRESNEL_VERTEX}
        fragmentShader={FRESNEL_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />

      {/* Cranium */}
      <mesh position={[0, 1.54, 0.02]} scale={[0.88, 1.08, 0.96]}>
        <sphereGeometry args={[0.31, 32, 24]} />
        <shaderMaterial
          vertexShader={FRESNEL_VERTEX}
          fragmentShader={FRESNEL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>

      {/* Cranial wireframe contour */}
      <mesh position={[0, 1.54, 0.02]} scale={[0.89, 1.09, 0.97]}>
        <sphereGeometry args={[0.31, 18, 14]} />
        <meshBasicMaterial color={wireColor} wireframe transparent opacity={wireOpacity} depthWrite={false} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.125, 0.155, 0.24, 24]} />
        <shaderMaterial
          vertexShader={FRESNEL_VERTEX}
          fragmentShader={FRESNEL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>

      {/* Upper Torso / Ribcage */}
      <mesh position={[0, 0.64, 0]} scale={[1.28, 1.0, 0.72]}>
        <cylinderGeometry args={[0.45, 0.36, 0.84, 32, 12, true]} />
        <shaderMaterial
          vertexShader={FRESNEL_VERTEX}
          fragmentShader={FRESNEL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>

      {/* Ribcage faint wireframe */}
      <mesh position={[0, 0.64, 0]} scale={[1.29, 1.0, 0.73]}>
        <cylinderGeometry args={[0.45, 0.36, 0.84, 20, 8, true]} />
        <meshBasicMaterial color={wireColor} wireframe transparent opacity={wireOpacity} depthWrite={false} />
      </mesh>

      {/* Shoulder Dome */}
      <mesh position={[0, 1.02, 0]} scale={[1.38, 0.32, 0.76]}>
        <sphereGeometry args={[0.42, 28, 16]} />
        <shaderMaterial
          vertexShader={FRESNEL_VERTEX}
          fragmentShader={FRESNEL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>

      {/* Abdomen & Pelvis */}
      <mesh position={[0, -0.06, 0]} scale={[1.14, 1.0, 0.68]}>
        <cylinderGeometry args={[0.37, 0.42, 0.62, 32, 8, true]} />
        <shaderMaterial
          vertexShader={FRESNEL_VERTEX}
          fragmentShader={FRESNEL_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>

      {/* Left & Right Upper Arms */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 0.69, 0.56, -0.02]} rotation={[0, 0, side * -0.14]}>
          <mesh>
            <capsuleGeometry args={[0.115, 0.64, 10, 20]} />
            <shaderMaterial
              vertexShader={FRESNEL_VERTEX}
              fragmentShader={FRESNEL_FRAGMENT}
              uniforms={uniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Left & Right Thighs */}
      {([-1, 1] as const).map((side) => (
        <group key={`leg-${side}`} position={[side * 0.23, -0.82, 0]} rotation={[0, 0, side * 0.04]}>
          <mesh>
            <capsuleGeometry args={[0.155, 0.82, 10, 20]} />
            <shaderMaterial
              vertexShader={FRESNEL_VERTEX}
              fragmentShader={FRESNEL_FRAGMENT}
              uniforms={uniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Axial Holographic Contour Rings */}
      {[1.54, 0.96, 0.52, 0.08, -0.38].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[idx === 0 ? 0.34 : 0.56, idx === 0 ? 0.352 : 0.575, 48]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={isDark ? 0.16 : 0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
