export const fragmentShader = `
varying vec2 vUv;
varying vec3 vPos;

uniform vec3 uSourcePos;       // t (start point)
uniform vec3 uSourceDir;       // u (tangent)
uniform vec3 uSourceNormal;    // n (emission normal)
uniform float uLength;         // d
uniform float uFlux;           // Phi
uniform vec3 uColorHigh;       // Color for high intensity
uniform vec3 uColorLow;        // Color for low intensity
uniform float uMaxLux;         // Normalization factor
uniform int uColormapType;     // 0=turbo, 1=viridis, 2=magma

const float PI = 3.14159265359;

// Analytic solution for Linear Lambertian Source
float calculateIlluminance(vec3 P) {
    vec3 h = P - uSourcePos; // Vector from start to target
    
    // Dot products
    float a = dot(h, uSourceDir);
    float h_sq = dot(h, h);
    float b_sq = h_sq - a * a;
    float b = sqrt(b_sq);
    
    // Geometric checks
    float nh = dot(uSourceNormal, h);
    
    // Back-face culling (if target is behind the source plane)
    if (nh <= 0.0) return 0.0;
    
    // Singularity check (point on the line)
    if (b < 0.001) return 0.0; // Theoretically infinity, clamp to 0 for vis
    
    // Integration constants
    // S_y(l) = t_y + l * u_y (Height relative to receiver plane Y=0)
    // Receiver Normal is (0,1,0)
    // cos_beta = (S_y) / r
    
    float uy = uSourceDir.y;
    float ty = uSourcePos.y;
    
    float C1 = ty + a * uy;
    float C2 = uy;
    
    // Distances squared at endpoints
    // r^2 = (l-a)^2 + b^2
    // l ranges from 0 to d.
    // at l=0, tau = -a
    // at l=d, tau = d-a
    
    float tau1 = -a;
    float tau2 = uLength - a;
    
    float r1_sq = tau1 * tau1 + b_sq;
    float r2_sq = tau2 * tau2 + b_sq;
    
    // Integral I2 (Odd part)
    float I2 = 0.5 * (1.0/r1_sq - 1.0/r2_sq);
    
    // Integral I1 (Even part)
    // Term 1: x / (2k^2(x^2+k^2))
    float term1_upper = tau2 / (2.0 * b_sq * r2_sq);
    float term1_lower = tau1 / (2.0 * b_sq * r1_sq);
    
    // Term 2: 1/(2k^3) * atan(x/k)
    float b3 = b_sq * b;
    float term2_upper = atan(tau2 / b) / (2.0 * b3);
    float term2_lower = atan(tau1 / b) / (2.0 * b3);
    
    float I1 = (term1_upper - term1_lower) + (term2_upper - term2_lower);
    
    // Final E
    float K = (uFlux * nh) / (PI * uLength);
    float E = K * (C1 * I1 + C2 * I2);
    
    return max(0.0, E);
}

vec3 turbo(float t) {
    t = clamp(t, 0.0, 1.0);
    const vec3 c0 = vec3(0.1140890109226559, 0.0628659869317483, 0.2248610940364118);
    const vec3 c1 = vec3(0.6699325558872516, 0.5920129712759364, -0.0096830343717960);
    const vec3 c2 = vec3(0.2123368817947159, 1.3781447780009663, 0.4227329579036512);
    const vec3 c3 = vec3(-2.8853616859470653, -2.4294435525120824, -5.8365612310357068);
    const vec3 c4 = vec3(6.4364504285706240, 5.2109722904309380, 12.1817921905747610);
    const vec3 c5 = vec3(-4.0201861529141185, -2.7305972320721240, -6.5059313768266366);
    return c0 + t * (c1 + t * (c2 + t * (c3 + t * (c4 + t * c5))));
}

vec3 viridis(float t) {
    t = clamp(t, 0.0, 1.0);
    const vec3 c0 = vec3(0.2777273272234177, 0.005407344544966578, 0.3340998053353061);
    const vec3 c1 = vec3(0.1050930431085774, 1.404613129877251, 1.384590162594685);
    const vec3 c2 = vec3(-0.3308618287255563, 0.214847559468213, 0.09509516302821972);
    const vec3 c3 = vec3(-4.634230498983486, -5.799100973351588, -19.33244095627987);
    const vec3 c4 = vec3(6.228269936347081, 14.17993336680509, 56.69055260068105);
    const vec3 c5 = vec3(4.776384997670288, -13.74514537774601, -65.35303263337234);
    const vec3 c6 = vec3(-5.435455855934631, 4.645852612178535, 26.3124352495832);
    return c0 + t * (c1 + t * (c2 + t * (c3 + t * (c4 + t * (c5 + t * c6)))));
}

vec3 magma(float t) {
    t = clamp(t, 0.0, 1.0);
    const vec3 c0 = vec3(-0.002136485053939582, -0.000749655052795221, -0.005386127855323933);
    const vec3 c1 = vec3(0.2516605407371642, 0.6775232436837668, 2.494026599312351);
    const vec3 c2 = vec3(0.8312680277744635, -2.712246324601662, -1.523423369407361);
    const vec3 c3 = vec3(-3.87387922468304, 9.630266240664467, -11.55833484888228);
    const vec3 c4 = vec3(3.895399554583764, -22.35416565138053, 38.33036305374521);
    const vec3 c5 = vec3(-0.1905386377227814, 25.43398703009139, -41.51739577777176);
    const vec3 c6 = vec3(-0.6276116045881401, -10.74815569905215, 17.4361285083957);
    return c0 + t * (c1 + t * (c2 + t * (c3 + t * (c4 + t * (c5 + t * c6)))));
}

void main() {
    // Current pixel position in world space
    // vPos is passed from vertex shader (assumed to be world position on plane z=0)
    vec3 P = vPos;
    
    float E = calculateIlluminance(P);
    
    // Normalize for visualization
    float normalized = E / uMaxLux;
    
    vec3 color;
    if (uColormapType == 1) {
        color = viridis(normalized);
    } else if (uColormapType == 2) {
        color = magma(normalized);
    } else {
        color = turbo(normalized);
    }
    
    gl_FragColor = vec4(color, 1.0);
}
`;

export const vertexShader = `
varying vec2 vUv;
varying vec3 vPos;

void main() {
    vUv = uv;
    // Standard projection
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;
