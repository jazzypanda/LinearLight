# 💡 LinearLight

**A High-Precision, Real-Time Illuminance Visualization Platform**

LinearLight is an interactive web application designed to simulate and visualize the photometric distribution of a **linear Lambertian light source** on a planar surface. Unlike standard rendering engines that often approximate area lights using point sampling, this project implements an **exact analytical solution** derived from integral photometry, ensuring infinite resolution and physical accuracy.

## ✨ Features

*   **Real-Time 3D Visualization**:
    *   Full 3D preview of the light source and target plane.
    *   GPU-accelerated heatmap rendering using custom **GLSL Fragment Shaders**.
    *   Supports multiple colormaps (Turbo, Viridis, Magma).
*   **Precision 2D Analysis**:
    *   Top-down orthographic view of the X-Z plane.
    *   **Interactive Data Picking**: Hover over any point to see the exact illuminance value in Lux.
    *   CPU-side implementation of the analytical integral for precise floating-point readout.
*   **Parametric Control**:
    *   **Geometry**: Adjust source length ($d$).
    *   **Photometry**: Adjust total Luminous Flux ($\Phi$).
    *   **Pose**: 6-DOF control (Position $X,Y,Z$ and Rotation $Roll, Pitch, Yaw$).
*   **Y-Up Coordinate System**: Aligned with standard 3D graphics conventions (Ground on $Y=0$, Height is $Y$).

## 📐 Mathematical Model

This simulator does not use Monte Carlo ray tracing or discrete sampling. Instead, it solves the integral of differential illuminance $dE$ over the length of the line source:

$$ E(P) = \int_0^d \frac{d\Phi}{\pi d} \frac{\cos \alpha \cos \beta}{r^2} dl $$

The application implements the closed-form analytical solution to this integral, involving arctangent terms to handle the near-field behaviors correctly.

*   📄 **Theory & Derivation**: See [doc/tech.md](./doc/tech.md) for the complete mathematical proof.
*   🏗️ **Architecture**: See [doc/design.md](./doc/design.md) for software design patterns.

## 🚀 Getting Started

### Prerequisites
*   Node.js (v16 or higher)
*   npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/linearlight.git
    cd linearlight
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the development server:
    ```bash
    npm run dev
    ```

4.  Open your browser at `http://localhost:5173`.

## 🛠️ Technology Stack

This project leverages the modern React ecosystem for high-performance graphics.

| Category | Technology | Usage |
| :--- | :--- | :--- |
| **Framework** | **React 18** + **Vite** | Core application structure and build tool. |
| **3D Engine** | **Three.js** | WebGL renderer. |
| **React Bindings** | **React Three Fiber (R3F)** | Declarative 3D scene graph. |
| **Helpers** | **Drei** | Camera controls (`OrbitControls`, `MapControls`) and helpers. |
| **State** | **Zustand** | Transient state management for high-frequency updates (60FPS). |
| **UI** | **Ant Design** | Professional UI components for the control panel. |
| **Compute** | **GLSL** + **TypeScript** | Dual-path calculation (Shader for vis, TS for logic). |

## 📂 Project Structure

```text
src/
├── components/
│   ├── Layout/          # Main Grid Layout
│   ├── Panels/          # Top-level UI containers
│   │   ├── Controls.tsx # Parameter inputs
│   │   ├── View3D.tsx   # Perspective view container
│   │   └── View2D.tsx   # Top-down analytical view
│   └── Scene/           # R3F Scene Objects
│       ├── HeatmapPlane.tsx # The ShaderMaterial surface
│       └── LightModel.tsx   # Visual representation of the source
├── logic/
│   ├── math.ts          # CPU analytical solution (TypeScript)
│   └── shaders/         # GPU analytical solution (GLSL)
├── store/               # Zustand state definition
└── App.tsx              # Entry point
```

## 🧠 Key Design Decisions

### The "Dual-Path" Strategy
To ensure the application remains responsive while handling computationally expensive integrals:
1.  **Visualization Path (GPU)**: The heatmap is rendered via a Fragment Shader. It calculates the color of every pixel in parallel on the graphics card. This ensures smooth 60 FPS rendering even when changing parameters.
2.  **Logic Path (CPU)**: A TypeScript implementation of the same math runs only when the mouse moves over the 2D plane. This provides the exact Lux value for the UI without the performance penalty of reading pixels back from the GPU.

## 📄 License

MIT

---

*Developed by LinearLight Team, 2025.*