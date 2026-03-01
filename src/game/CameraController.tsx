import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { CameraMode, FlightState } from './types';

interface CameraControllerProps {
  flightState: React.MutableRefObject<FlightState>;
  mode: CameraMode;
}

export function CameraController({ flightState, mode }: CameraControllerProps) {
  const { camera } = useThree();
  const smoothPos = useRef(new THREE.Vector3(0, 200, 30));
  const smoothLookAt = useRef(new THREE.Vector3(0, 200, 0));

  useFrame((_, delta) => {
    const s = flightState.current;
    const dt = Math.min(delta, 0.05);

    let targetPos = new THREE.Vector3();
    let targetLookAt = new THREE.Vector3();

    const forward = new THREE.Vector3(0, 0, -1).applyEuler(s.rotation);
    const up = new THREE.Vector3(0, 1, 0);

    switch (mode) {
      case 'chase': {
        const behind = forward.clone().multiplyScalar(-25);
        const above = up.clone().multiplyScalar(8);
        targetPos.copy(s.position).add(behind).add(above);
        targetLookAt.copy(s.position).addScaledVector(forward, 20);
        break;
      }
      case 'cockpit': {
        targetPos.copy(s.position).addScaledVector(forward, 2).add(new THREE.Vector3(0, 0.8, 0));
        targetLookAt.copy(s.position).addScaledVector(forward, 50);
        break;
      }
      case 'cinematic': {
        const angle = Date.now() * 0.0001;
        const dist = 40;
        targetPos.set(
          s.position.x + Math.cos(angle) * dist,
          s.position.y + 15,
          s.position.z + Math.sin(angle) * dist
        );
        targetLookAt.copy(s.position);
        break;
      }
    }

    const lerpSpeed = mode === 'cockpit' ? 10 : 3;
    smoothPos.current.lerp(targetPos, 1 - Math.exp(-lerpSpeed * dt));
    smoothLookAt.current.lerp(targetLookAt, 1 - Math.exp(-lerpSpeed * dt));

    camera.position.copy(smoothPos.current);
    camera.lookAt(smoothLookAt.current);
  });

  return null;
}
