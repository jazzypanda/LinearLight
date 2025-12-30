import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import * as THREE from 'three';
import { HeatmapPlane } from '../Scene/HeatmapPlane';
import { useStore } from '../../store/useStore';
import { calculateIlluminanceAtPoint } from '../../logic/math';

export const View2D: React.FC = () => {
  const setHoveredLux = useStore((s) => s.setHoveredLux);
  const hoveredLux = useStore((s) => s.hoveredLux);
  
  // Need access to current params for CPU calculation
  const length = useStore((s) => s.length);
  const flux = useStore((s) => s.flux);
  const position = useStore((s) => s.position);
  const rotation = useStore((s) => s.rotation);
  
  const [cursorPos, setCursorPos] = useState<{x: number, y: number} | null>(null);

  const handlePointerMove = (e: any) => {
    // e.point is the intersection point in world space
    const point = e.point;
    
    // CPU Calculation
    const lux = calculateIlluminanceAtPoint(
      point,
      {
        length,
        flux,
        position: new THREE.Vector3(...position),
        rotation: new THREE.Euler(...rotation),
      }
    );
    
    setHoveredLux(lux);
    setCursorPos({ x: point.x, y: point.z }); // Use Z for the 2D plane coordinate
  };
  
  const handlePointerLeave = () => {
    setHoveredLux(null);
    setCursorPos(null);
  };

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', position: 'relative' }}>
      {/* Top-down Orthographic Camera: Positioned on Y axis, looking down (-Y) */}
      <Canvas orthographic camera={{ zoom: 40, position: [0, 10, 0], rotation: [-Math.PI/2, 0, 0], up: [0, 0, -1] }}>
        <color attach="background" args={['#000']} />
        
        {/* Invisible plane for raycasting, sits exactly on top of visual plane */}
        <mesh 
            visible={false} 
            rotation={[-Math.PI / 2, 0, 0]} 
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
        >
             <planeGeometry args={[20, 20]} />
             <meshBasicMaterial />
        </mesh>

        <HeatmapPlane />
        
        {/* Grid for measurement reference */}
        <gridHelper args={[20, 20, 0x888888, 0x222222]} />
        
        <MapControls enableRotate={false} screenSpacePanning={true} />
      </Canvas>
      
      {/* HUD Overlay */}
      <div style={{ position: 'absolute', top: 10, left: 10, color: 'white', pointerEvents: 'none', background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: 4 }}>
        2D Analysis
      </div>
      
      {cursorPos && hoveredLux !== null && (
        <div style={{ 
            position: 'absolute', 
            bottom: 20, 
            right: 20, 
            color: '#0f0', 
            fontFamily: 'monospace',
            background: 'rgba(0,0,0,0.8)',
            padding: 10,
            border: '1px solid #0f0',
            borderRadius: 4,
            pointerEvents: 'none'
        }}>
            X: {cursorPos.x.toFixed(2)} m<br/>
            Z: {cursorPos.y.toFixed(2)} m<br/>
            <strong>E: {hoveredLux.toFixed(2)} Lux</strong>
        </div>
      )}
    </div>
  );
};
