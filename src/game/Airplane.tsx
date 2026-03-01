import { useRef } from 'react';
import * as THREE from 'three';

interface AirplaneProps {
  groupRef: React.RefObject<THREE.Group>;
  throttle: number;
  isStalling: boolean;
  emergency: string;
}

export function Airplane({ groupRef, throttle, isStalling, emergency }: AirplaneProps) {
  const propellerRef = useRef<THREE.Mesh>(null);

  // Animate propeller
  if (propellerRef.current && throttle > 0) {
    propellerRef.current.rotation.z += throttle * 0.8;
  }

  const bodyColor = emergency === 'fire' ? '#cc3333' : '#e8e8e8';

  return (
    <group ref={groupRef}>
      {/* Fuselage */}
      <mesh castShadow>
        <cylinderGeometry args={[0.8, 0.6, 8, 8]} />
        <meshStandardMaterial color={bodyColor} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, -4.5]} castShadow>
        <coneGeometry args={[0.6, 2, 8]} />
        <meshStandardMaterial color={bodyColor} metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Wings */}
      <mesh position={[0, -0.1, 0]} castShadow>
        <boxGeometry args={[16, 0.15, 2]} />
        <meshStandardMaterial color="#d0d0d0" metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Tail wing horizontal */}
      <mesh position={[0, 0.3, 3.5]} castShadow>
        <boxGeometry args={[5, 0.1, 1]} />
        <meshStandardMaterial color="#d0d0d0" metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Tail fin vertical */}
      <mesh position={[0, 1.2, 3.5]} castShadow>
        <boxGeometry args={[0.1, 2, 1.2]} />
        <meshStandardMaterial color="#cc2222" metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Engines */}
      {[-3.5, 3.5].map((x) => (
        <group key={x} position={[x, -0.5, -0.5]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.4, 0.4, 1.5, 8]} />
            <meshStandardMaterial color="#666666" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Engine glow */}
          {throttle > 0.1 && emergency !== 'engine_failure' && (
            <mesh position={[0, 0.8, 0]}>
              <sphereGeometry args={[0.25, 8, 8]} />
              <meshBasicMaterial color="#ff8800" transparent opacity={throttle * 0.6} />
            </mesh>
          )}
        </group>
      ))}

      {/* Cockpit windows */}
      <mesh position={[0, 0.4, -3]} castShadow>
        <sphereGeometry args={[0.5, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#4488cc" metalness={0.8} roughness={0.1} transparent opacity={0.7} />
      </mesh>

      {/* Propeller (nose) */}
      <mesh ref={propellerRef} position={[0, 0, -5.5]} rotation={[0, 0, 0]}>
        <boxGeometry args={[3, 0.1, 0.1]} />
        <meshStandardMaterial color="#333333" />
      </mesh>

      {/* Stall warning visual */}
      {isStalling && (
        <mesh position={[0, 2, 0]}>
          <sphereGeometry args={[0.3, 8, 8]} />
          <meshBasicMaterial color="#ff0000" transparent opacity={0.8 + Math.sin(Date.now() * 0.01) * 0.2} />
        </mesh>
      )}

      {/* Fire effect */}
      {emergency === 'fire' && (
        <group position={[3.5, -0.5, 0.5]}>
          {Array.from({ length: 5 }).map((_, i) => (
            <mesh key={i} position={[Math.random() * 0.5, Math.random() * 0.5 + 0.5, Math.random() * 0.5]}>
              <sphereGeometry args={[0.15 + Math.random() * 0.2, 6, 6]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#ff4400' : '#ffaa00'} transparent opacity={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {/* Smoke trail */}
      {(emergency === 'engine_failure' || emergency === 'fire') && (
        <group position={[0, 0, 4]}>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[0, i * 0.3, i * 1.5]}>
              <sphereGeometry args={[0.3 + i * 0.15, 6, 6]} />
              <meshBasicMaterial color="#555555" transparent opacity={0.4 - i * 0.04} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
