import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function generateHeight(x: number, z: number): number {
  // Multi-octave noise approximation
  let h = 0;
  h += Math.sin(x * 0.005) * Math.cos(z * 0.005) * 40;
  h += Math.sin(x * 0.02 + 1.3) * Math.cos(z * 0.015 + 0.7) * 15;
  h += Math.sin(x * 0.05 + 3.1) * Math.cos(z * 0.04 + 2.1) * 5;
  h += Math.sin(x * 0.1) * Math.cos(z * 0.1) * 2;
  
  // Ocean area (negative heights become water)
  if (x > 300) {
    h = Math.min(h, -2 + (x - 300) * -0.05);
  }
  
  return Math.max(h, -0.5);
}

function getTerrainColor(height: number, nx: number, nz: number): THREE.Color {
  if (height < 0) return new THREE.Color(0.1, 0.3, 0.6); // water
  if (height < 2) return new THREE.Color(0.76, 0.7, 0.5); // sand
  if (height < 15) return new THREE.Color(0.2, 0.45, 0.15); // grass
  if (height < 30) return new THREE.Color(0.35, 0.3, 0.25); // rock
  return new THREE.Color(0.9, 0.9, 0.95); // snow
}

export function Terrain() {
  const SIZE = 2000;
  const SEGMENTS = 200;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS);
    geo.rotateX(-Math.PI / 2);

    const positions = geo.attributes.position;
    const colors = new Float32Array(positions.count * 3);

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const h = generateHeight(x, z);
      positions.setY(i, h);

      const color = getTerrainColor(h, x, z);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        vertexColors
        roughness={0.85}
        metalness={0.05}
        flatShading
      />
    </mesh>
  );
}

export function Ocean() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[4000, 4000]} />
      <meshStandardMaterial
        color="#1a4a7a"
        transparent
        opacity={0.8}
        roughness={0.1}
        metalness={0.6}
      />
    </mesh>
  );
}

// Simple runway
export function Runway() {
  return (
    <group position={[0, 0.1, 200]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 300]} />
        <meshStandardMaterial color="#333333" roughness={0.9} />
      </mesh>
      {/* Center line */}
      {Array.from({ length: 15 }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, -140 + i * 20]}
        >
          <planeGeometry args={[0.5, 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}
