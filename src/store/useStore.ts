import { create } from 'zustand';

interface LightState {
  length: number;
  flux: number;
  position: [number, number, number];
  rotation: [number, number, number]; // Euler angles in radians
}

interface ViewState {
  maxLux: number;
  colormap: 'turbo' | 'viridis' | 'magma';
  hoveredLux: number | null;
}

interface AppStore extends LightState, ViewState {
  setLength: (v: number) => void;
  setFlux: (v: number) => void;
  setPosition: (axis: 0 | 1 | 2, v: number) => void;
  setRotation: (axis: 0 | 1 | 2, v: number) => void; // Input in degrees, stored as radians
  setMaxLux: (v: number) => void;
  setColormap: (v: 'turbo' | 'viridis' | 'magma') => void;
  setHoveredLux: (v: number | null) => void;
}

export const useStore = create<AppStore>((set) => ({
  // Initial Light Params
  length: 1.0,     // 1 meter
  flux: 1000,      // 1000 lumens
  position: [0, 2, 0], // 2 meters high (Y-up)
  rotation: [0, 0, 0],
  
  // Initial View Params
  maxLux: 200,
  colormap: 'turbo',
  hoveredLux: null,
  
  // Actions
  setLength: (v) => set({ length: v }),
  setFlux: (v) => set({ flux: v }),
  setPosition: (axis, v) => set((state) => {
    const newPos = [...state.position] as [number, number, number];
    newPos[axis] = v;
    return { position: newPos };
  }),
  setRotation: (axis, v) => set((state) => {
    const newRot = [...state.rotation] as [number, number, number];
    // Convert degrees to radians for storage
    newRot[axis] = v * (Math.PI / 180); 
    return { rotation: newRot };
  }),
  setMaxLux: (v) => set({ maxLux: v }),
  setColormap: (v) => set({ colormap: v }),
  setHoveredLux: (v) => set({ hoveredLux: v }),
}));
