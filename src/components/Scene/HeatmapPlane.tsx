import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../../store/useStore';
import { vertexShader, fragmentShader } from '../../logic/shaders/illuminance';

export const HeatmapPlane: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Connect to store
  const length = useStore((s) => s.length);
  const flux = useStore((s) => s.flux);
  const position = useStore((s) => s.position);
  const rotation = useStore((s) => s.rotation);
  const maxLux = useStore((s) => s.maxLux);
  const colormap = useStore((s) => s.colormap);
  
  // Memoize uniforms to avoid recreating object every frame
  const uniforms = useMemo(() => ({
    uSourcePos: { value: new THREE.Vector3() },
    uSourceDir: { value: new THREE.Vector3() },
    uSourceNormal: { value: new THREE.Vector3() },
    uLength: { value: 0 },
    uFlux: { value: 0 },
    uMaxLux: { value: 100 },
    uColormapType: { value: 0 },
    uTime: { value: 0 }
  }), []);
  
  // Update uniforms every frame (or efficiently on prop change)
  useFrame(() => {
    if (!meshRef.current) return;
    
    // Update geometric uniforms based on current store state
    const posVec = new THREE.Vector3(...position);
    const rotEuler = new THREE.Euler(...rotation);
    const rotMat = new THREE.Matrix4().makeRotationFromEuler(rotEuler);
    
    const uVec = new THREE.Vector3(1, 0, 0).applyMatrix4(rotMat).normalize();
    const nVec = new THREE.Vector3(0, 0, 1).applyMatrix4(rotMat).normalize();
    
    const material = meshRef.current.material as THREE.ShaderMaterial;
    
    material.uniforms.uSourcePos.value.copy(posVec);
    material.uniforms.uSourceDir.value.copy(uVec);
    material.uniforms.uSourceNormal.value.copy(nVec);
    material.uniforms.uLength.value = length;
    material.uniforms.uFlux.value = flux;
    material.uniforms.uMaxLux.value = maxLux;
    
    // Map string to int
    let typeInt = 0;
    if (colormap === 'viridis') typeInt = 1;
    if (colormap === 'magma') typeInt = 2;
    material.uniforms.uColormapType.value = typeInt;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      {/* A large plane 20x20 meters */}
      <planeGeometry args={[20, 20, 1, 1]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
