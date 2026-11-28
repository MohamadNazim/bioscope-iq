import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { TherapeuticStreamId } from '../../types/biomarker';
import { FULL_BODY_CAMERA, ORGAN_DEFINITIONS } from './organConfig';

interface CameraRigProps {
  selectedStream: TherapeuticStreamId | 'all';
}

export function CameraRig({ selectedStream }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const isInteractingRef = useRef(false);
  const isFlyingRef = useRef(false);

  const desiredPosRef = useRef(new THREE.Vector3(...FULL_BODY_CAMERA.position));
  const desiredTargetRef = useRef(new THREE.Vector3(...FULL_BODY_CAMERA.target));

  const { camera } = useThree();

  useEffect(() => {
    if (selectedStream === 'all') {
      desiredPosRef.current.set(...FULL_BODY_CAMERA.position);
      desiredTargetRef.current.set(...FULL_BODY_CAMERA.target);
    } else {
      const organ = ORGAN_DEFINITIONS.find((o) => o.streamId === selectedStream);
      if (organ) {
        desiredPosRef.current.set(...organ.cameraPos);
        desiredTargetRef.current.set(...organ.cameraTarget);
      }
    }
    isFlyingRef.current = true;
  }, [selectedStream]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isFlyingRef.current && !isInteractingRef.current) {
      const dampFactor = 1 - Math.exp(-5.2 * delta);
      camera.position.lerp(desiredPosRef.current, dampFactor);
      controlsRef.current.target.lerp(desiredTargetRef.current, dampFactor);

      if (
        camera.position.distanceTo(desiredPosRef.current) < 0.015 &&
        controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.015
      ) {
        camera.position.copy(desiredPosRef.current);
        controlsRef.current.target.copy(desiredTargetRef.current);
        isFlyingRef.current = false;
      }
    }

    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={1.55}
      maxDistance={7.2}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.78}
      autoRotate={selectedStream === 'all'}
      autoRotateSpeed={0.55}
      onStart={() => {
        isInteractingRef.current = true;
        isFlyingRef.current = false;
      }}
      onEnd={() => {
        isInteractingRef.current = false;
      }}
    />
  );
}
