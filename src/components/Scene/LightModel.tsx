import React from 'react';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

export const LightModel: React.FC = () => {
  const length = useStore((s) => s.length);
  const position = useStore((s) => s.position);
  const rotation = useStore((s) => s.rotation);

  // Reconstruct transformation matrix
  const posVec = new THREE.Vector3(...position);
  const rotEuler = new THREE.Euler(...rotation);
  
  return (
    <group position={posVec} rotation={rotEuler}>
      {/* Visual representation of the strip light */}
      {/* Cylinder oriented along X-axis to match math derivation */}
      <mesh rotation={[0, 0, -Math.PI / 2]} position={[length / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, length, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffee" emissiveIntensity={2} />
      </mesh>
      
      {/* Direction Helper: Arrow indicating emission normal (Local Z) */}
      <arrowHelper args={[new THREE.Vector3(0, 0, 1), new THREE.Vector3(length/2, 0, 0), 0.5, 0xffff00]} />
    </group>
  );
};
