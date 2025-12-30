import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { HeatmapPlane } from '../Scene/HeatmapPlane';
import { LightModel } from '../Scene/LightModel';

export const View3D: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', background: '#111' }}>
      <Canvas camera={{ position: [5, 5, 5], fov: 45 }}>
        <color attach="background" args={['#1a1a1a']} />
        
        {/* Basic Scene Lighting for the LightModel mesh itself */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        {/* Scene Objects */}
        <LightModel />
        <HeatmapPlane />
        
        {/* Helpers */}
        <gridHelper args={[20, 20, 0x444444, 0x222222]} />
        <axesHelper args={[2]} />
        
        <OrbitControls makeDefault />
      </Canvas>
      <div style={{ position: 'absolute', top: 10, left: 10, color: 'white', pointerEvents: 'none' }}>
        3D Preview
      </div>
    </div>
  );
};
