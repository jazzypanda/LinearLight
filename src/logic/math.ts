import * as THREE from 'three';

interface LightParams {
  length: number;
  flux: number;
  position: THREE.Vector3;
  rotation: THREE.Euler; // We derive u and n from this
}

export const calculateIlluminanceAtPoint = (
  P: THREE.Vector3,
  params: LightParams
): number => {
  const { length, flux, position, rotation } = params;

  // 1. Derive u (tangent) and n (normal) from rotation
  // Default strip lies along X axis (1,0,0), emitting in Z (0,0,1)
  const rotationMatrix = new THREE.Matrix4().makeRotationFromEuler(rotation);
  
  const u = new THREE.Vector3(1, 0, 0).applyMatrix4(rotationMatrix).normalize();
  const n = new THREE.Vector3(0, 0, 1).applyMatrix4(rotationMatrix).normalize();
  
  // 2. Vector h: from source start (S) to target (P)
  // S is position (t in the paper)
  const h = new THREE.Vector3().subVectors(P, position);
  
  // 3. Dot products and distances
  const a = h.dot(u); // Projection of h onto line axis
  const h_sq = h.lengthSq();
  const b_sq = h_sq - a * a;
  
  // Handle singularity (point on line)
  if (b_sq < 1e-6) return 0;
  const b = Math.sqrt(b_sq);
  
  // 4. Geometric checks
  const nh = n.dot(h); // Perpendicular distance to plane containing strip
  
  // Back-face culling
  if (nh <= 0) return 0;
  
  // 5. Integral setup
  // cos(beta) = S_y(l) / r (assuming P_y = 0)
  // S_y(l) = t_y + l * u_y
  // C1 = t_y + a * u_y
  // C2 = u_y
  const uy = u.y;
  const ty = position.y;
  const C1 = ty + a * uy;
  const C2 = uy;
  
  // Integration limits relative to projection 'a'
  const tau1 = -a;
  const tau2 = length - a;
  
  const r1_sq = tau1 * tau1 + b_sq;
  const r2_sq = tau2 * tau2 + b_sq;
  
  // 6. Evaluate Integrals
  // I2 (Odd part)
  const I2 = 0.5 * (1.0 / r1_sq - 1.0 / r2_sq);
  
  // I1 (Even part)
  // Term 1: tau / (2*b^2*r^2)
  const term1_upper = tau2 / (2.0 * b_sq * r2_sq);
  const term1_lower = tau1 / (2.0 * b_sq * r1_sq);
  
  // Term 2: atan(tau/b) / (2*b^3)
  const b3 = b_sq * b;
  const term2_upper = Math.atan(tau2 / b) / (2.0 * b3);
  const term2_lower = Math.atan(tau1 / b) / (2.0 * b3);
  
  const I1 = (term1_upper - term1_lower) + (term2_upper - term2_lower);
  
  // 7. Final Calculation
  const K = (flux * nh) / (Math.PI * length);
  const E = K * (C1 * I1 + C2 * I2);
  
  return Math.max(0, E);
};
