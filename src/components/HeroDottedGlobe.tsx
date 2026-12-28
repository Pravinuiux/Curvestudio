import { type RefObject, useEffect, useRef } from 'react';

interface GlobeParticle {
  // Base unit sphere coordinates (radius = 1)
  bx: number;
  by: number;
  bz: number;
  // Randomized burst outward direction & speed multiplier
  vx: number;
  vy: number;
  vz: number;
  burstSpeed: number;
  // Visual traits
  size: number;
  kind: 'ocean' | 'land' | 'india' | 'beacon';
  twinklePhase: number;
}

/**
 * Simplified accurate WGS84 perimeter of India [lon, lat] in degrees.
 * India is exclusively highlighted in Signal Orange (#FF5500).
 */
const INDIA_POLYGON: Array<[number, number]> = [
  [68.2, 23.8], [69.0, 22.8], [69.7, 22.3], [70.2, 21.0], [71.1, 20.7],
  [72.2, 21.2], [72.6, 20.4], [72.8, 19.0], [73.3, 17.0], [74.0, 15.0],
  [74.8, 12.8], [75.8, 11.2], [76.5, 9.5], [77.5, 8.1], [78.2, 8.9],
  [79.2, 9.3], [79.8, 10.4], [80.3, 12.0], [80.3, 13.3], [80.1, 14.8],
  [81.1, 16.0], [82.3, 17.0], [83.4, 17.8], [84.8, 19.0], [86.0, 20.2],
  [87.2, 21.4], [88.3, 21.6], [89.0, 22.0], [88.8, 23.2], [89.0, 25.0],
  [89.9, 25.8], [91.5, 25.2], [92.3, 24.4], [92.9, 23.0], [93.4, 22.0],
  [94.3, 24.2], [95.0, 26.2], [96.2, 27.6], [97.4, 28.1], [96.5, 29.0],
  [94.5, 29.1], [92.2, 28.0], [91.7, 27.7], [89.8, 27.4], [88.9, 27.9],
  [88.1, 27.4], [88.2, 26.4], [86.5, 26.6], [84.2, 27.3], [81.6, 28.1],
  [80.1, 29.2], [79.0, 30.8], [78.4, 31.6], [79.4, 32.8], [79.1, 34.4],
  [77.8, 35.5], [76.2, 36.8], [74.5, 37.0], [73.8, 35.2], [73.8, 33.4],
  [74.6, 32.6], [74.5, 31.2], [73.8, 29.8], [72.6, 28.5], [71.0, 27.4],
  [69.6, 26.4], [69.2, 24.8], [68.2, 23.8],
];

/**
 * Simplified WGS84 continent polygons [lon, lat] rendered strictly in neutral gray dots.
 */
const WORLD_POLYGONS: Array<Array<[number, number]>> = [
  // Eurasia (Europe + Asia + Middle East + SE Asia)
  [
    [-9, 38], [-9, 43], [-2, 48], [3, 51], [8, 54], [10, 57], [12, 56], [19, 55],
    [22, 60], [16, 65], [14, 68], [26, 71], [34, 69], [42, 67], [55, 69], [68, 72],
    [82, 74], [105, 76], [125, 73], [148, 71], [172, 67], [178, 63], [162, 56], [156, 51],
    [142, 53], [136, 44], [130, 39], [128, 35], [122, 38], [122, 31], [120, 25], [114, 22],
    [108, 20], [109, 13], [105, 9], [101, 13], [100, 7], [104, 1], [101, 3], [98, 10],
    [97, 17], [93, 21], [88, 22], [84, 19], [80, 10], [77, 8], [73, 16], [68, 23],
    [66, 25], [57, 26], [51, 29], [56, 24], [59, 22], [52, 16], [44, 13], [39, 21],
    [35, 30], [36, 36], [28, 37], [26, 40], [21, 38], [16, 41], [13, 44], [8, 44],
    [3, 42], [-2, 36], [-6, 36], [-9, 38],
  ],
  // UK & Ireland
  [[-6, 50], [-5, 55], [-2, 58], [1, 56], [2, 52], [-1, 50], [-6, 50]],
  // Sri Lanka
  [[79.7, 9.6], [80.8, 9.2], [81.8, 7.2], [80.6, 5.9], [79.8, 7.2], [79.7, 9.6]],
  // Japan
  [[130, 31], [132, 34], [136, 36], [140, 38], [142, 42], [145, 44], [141, 45], [139, 40], [134, 34], [130, 31]],
  // Indonesia (Sumatra + Java + Borneo + Sulawesi)
  [[95, 5], [100, 1], [105, -6], [103, -6], [98, -1], [95, 5]],
  [[106, -6], [114, -8], [115, -9], [106, -7], [106, -6]],
  [[109, 1], [115, 5], [119, 1], [116, -4], [110, -3], [109, 1]],
  // Philippines
  [[120, 18], [123, 18], [126, 8], [122, 7], [120, 14], [120, 18]],
  // Africa
  [
    [-17, 15], [-16, 21], [-10, 30], [-6, 36], [3, 37], [11, 37], [12, 33], [20, 32],
    [25, 32], [32, 31], [35, 25], [40, 15], [43, 12], [51, 11], [48, 5], [41, -1],
    [40, -10], [40, -16], [35, -20], [32, -26], [28, -33], [20, -35], [17, -33], [15, -26],
    [12, -16], [13, -6], [9, 1], [9, 5], [3, 6], [-4, 5], [-10, 6], [-15, 11], [-17, 15],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -20], [44, -25]],
  // Australia
  [
    [114, -22], [117, -20], [122, -17], [129, -14], [136, -12], [141, -16], [143, -11],
    [146, -18], [153, -26], [153, -32], [149, -38], [140, -38], [135, -35], [128, -32],
    [122, -34], [115, -34], [113, -26], [114, -22],
  ],
  // New Zealand
  [[167, -46], [172, -42], [174, -36], [178, -37], [175, -42], [170, -46], [167, -46]],
  // North America
  [
    [-168, 66], [-158, 70], [-140, 70], [-125, 70], [-108, 69], [-92, 68], [-82, 66],
    [-78, 61], [-65, 60], [-56, 52], [-66, 45], [-70, 42], [-75, 36], [-80, 32],
    [-81, 25], [-83, 29], [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-83, 15],
    [-80, 9], [-85, 11], [-92, 15], [-105, 19], [-110, 24], [-117, 32], [-123, 38],
    [-125, 48], [-131, 55], [-140, 60], [-152, 59], [-164, 55], [-166, 61], [-168, 66],
  ],
  // Greenland
  [[-44, 60], [-36, 66], [-22, 71], [-18, 80], [-35, 83], [-56, 81], [-68, 76], [-56, 68], [-44, 60]],
  // South America
  [
    [-79, 9], [-72, 12], [-62, 10], [-52, 4], [-48, 0], [-38, -4], [-35, -8], [-39, -15],
    [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-68, -55], [-73, -53],
    [-75, -46], [-72, -34], [-71, -20], [-81, -5], [-79, 4], [-79, 9],
  ],
];

// Central India focal anchor
const INDIA_CENTER_LON = 78.9;
const INDIA_CENTER_LAT = 21.5;

function pointInPolygon(lon: number, lat: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isWorldLand(lon: number, lat: number): boolean {
  for (let i = 0; i < WORLD_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, WORLD_POLYGONS[i])) return true;
  }
  return false;
}

function latLonToXYZ(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return [cosLat * Math.sin(lon), Math.sin(lat), cosLat * Math.cos(lon)];
}

/** Deterministic pseudo-random helper for consistent globe dot scatter */
function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createParticles(): GlobeParticle[] {
  const particles: GlobeParticle[] = [];

  // 1. World landmass & subtle ocean lattice (Fibonacci sphere for zero pole clumping)
  const totalBase = 3400;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < totalBase; i++) {
    const y = 1 - (i / (totalBase - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    const lat = (Math.asin(y) * 180) / Math.PI;
    const lon = (Math.atan2(x, z) * 180) / Math.PI;

    const inIndia = pointInPolygon(lon, lat, INDIA_POLYGON);
    const inLand = !inIndia && isWorldLand(lon, lat);

    // Keep oceans airy & subtle so gray continents + orange India pop cleanly
    if (!inIndia && !inLand && i % 3 !== 0) continue;

    const r1 = seeded(i * 3 + 1);
    const r2 = seeded(i * 3 + 2);
    const r3 = seeded(i * 3 + 3);

    const jx = (r1 - 0.5) * 1.15;
    const jy = (r2 - 0.5) * 0.95;
    const jz = (r3 - 0.5) * 1.05;
    const len = Math.hypot(x + jx, y + jy, z + jz) || 1;

    particles.push({
      bx: x,
      by: y,
      bz: z,
      vx: (x + jx) / len,
      vy: (y + jy) / len,
      vz: (z + jz) / len,
      burstSpeed: 1.0 + r1 * 2.6,
      size: inIndia ? 2.55 : inLand ? 1.85 : 1.05,
      kind: inIndia ? 'india' : inLand ? 'land' : 'ocean',
      twinklePhase: r3 * Math.PI * 2,
    });
  }

  // 2. Extra dense fine grid inside India so India stands out razor-sharp in Signal Orange
  let idx = 8000;
  for (let lat = 7.8; lat <= 37.2; lat += 1.15) {
    for (let lon = 68.0; lon <= 97.6; lon += 1.15) {
      if (!pointInPolygon(lon, lat, INDIA_POLYGON)) continue;
      const [bx, by, bz] = latLonToXYZ(lat, lon);
      const lift = 1.012;
      const r1 = seeded(idx * 2 + 1);
      const r2 = seeded(idx * 2 + 2);
      const jx = (r1 - 0.5) * 1.1;
      const jy = (r2 - 0.5) * 0.95;
      const jz = (seeded(idx * 5) - 0.5) * 1.0;
      const len = Math.hypot(bx + jx, by + jy, bz + jz) || 1;

      particles.push({
        bx: bx * lift,
        by: by * lift,
        bz: bz * lift,
        vx: (bx + jx) / len,
        vy: (by + jy) / len,
        vz: (bz + jz) / len,
        burstSpeed: 1.2 + r1 * 2.8,
        size: 2.35,
        kind: 'india',
        twinklePhase: r1 * Math.PI * 2,
      });
      idx++;
    }
  }

  // 3. India border outline dots for unmistakable silhouette precision
  INDIA_POLYGON.forEach(([lon, lat], i) => {
    const [bx, by, bz] = latLonToXYZ(lat, lon);
    const lift = 1.018;
    const r1 = seeded(12000 + i);
    particles.push({
      bx: bx * lift,
      by: by * lift,
      bz: bz * lift,
      vx: bx + (r1 - 0.5) * 0.6,
      vy: by + (seeded(13000 + i) - 0.5) * 0.6,
      vz: bz,
      burstSpeed: 1.35 + r1 * 2.2,
      size: 2.5,
      kind: 'india',
      twinklePhase: i * 0.25,
    });
  });

  // 4. Central India pulsing beacon anchor
  const [cx, cy, cz] = latLonToXYZ(INDIA_CENTER_LAT, INDIA_CENTER_LON);
  particles.push({
    bx: cx * 1.028,
    by: cy * 1.028,
    bz: cz * 1.028,
    vx: cx,
    vy: cy,
    vz: cz,
    burstSpeed: 1.8,
    size: 4.5,
    kind: 'beacon',
    twinklePhase: 0,
  });

  return particles;
}

interface HeroDottedGlobeProps {
  /** Ref to the full Hero <section>; canvas fills it completely so particles scatter with NO box clip */
  heroSectionRef: RefObject<HTMLElement | null>;
}

/**
 * Full-section frameless 3D Dotted World Globe Canvas:
 * - Renders the entire world map in neutral gray dots with ONLY India highlighted in Signal Orange (#FF5500).
 * - Positioned on the right side of desktop hero (and cleanly centered below text on mobile).
 * - Accessible via cursor hover tilt and drag-to-orbit anywhere on the hero canvas.
 * - Bursts and scatters freely across the ENTIRE 1st section when scrolling toward section 2,
 *   then smoothly springs back and recovers when scrolling back up.
 */
export function HeroDottedGlobe({ heroSectionRef }: HeroDottedGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = heroSectionRef.current;
    if (!canvas || !section || typeof window === 'undefined') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const particles = createParticles();

    // Base orientation facing India directly toward the user
    const homeYaw = -(INDIA_CENTER_LON * Math.PI) / 180;
    const homePitch = (INDIA_CENTER_LAT * Math.PI) / 180 - 0.08;

    let yaw = homeYaw;
    let pitch = homePitch;
    let velYaw = 0;
    let velPitch = 0;

    let pointerHoverX = 0;
    let pointerHoverY = 0;
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let userHasDragged = false;

    let burstTarget = 0;
    let burst = 0;

    let isDark = document.documentElement.classList.contains('dark');
    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Span the entire Hero section so bursting dots scatter freely with ZERO square clip
    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 760;

    const resize = () => {
      width = Math.max(section.clientWidth || window.innerWidth, 320);
      height = Math.max(section.clientHeight || 700, 480);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(section);

    // Burst smoothly as user leaves Section 1 toward Section 2; recover cleanly when returning
    const updateBurstTarget = () => {
      if (reducedMotion) {
        burstTarget = 0;
        return;
      }
      const rect = section.getBoundingClientRect();
      const scrollOut = Math.max(0, -rect.top);
      const startAt = Math.max(rect.height * 0.1, 60);
      const fullAt = Math.max(rect.height * 0.62, 380);
      const norm = Math.max(0, Math.min(1, (scrollOut - startAt) / Math.max(fullAt - startAt, 1)));
      burstTarget = norm;
    };

    updateBurstTarget();
    window.addEventListener('scroll', updateBurstTarget, { passive: true });
    window.addEventListener('resize', updateBurstTarget, { passive: true });

    // Cursor hover + drag interaction attached to hero section (ignoring clicks on buttons/links)
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, textarea, select')) return;
      isDragging = true;
      userHasDragged = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      velYaw = 0;
      velPitch = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerHoverX = Math.max(-1, Math.min(1, nx));
      pointerHoverY = Math.max(-1, Math.min(1, ny));

      if (!isDragging) return;
      const dx = e.clientX - lastDragX;
      const dy = e.clientY - lastDragY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;

      const sens = 0.0068;
      yaw += dx * sens;
      pitch = Math.max(-1.25, Math.min(1.25, pitch + dy * sens));
      velYaw = dx * sens;
      velPitch = dy * sens;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      pointerHoverX = 0;
      pointerHoverY = 0;
    };

    const onDoubleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button')) return;
      userHasDragged = false;
      velYaw = 0;
      velPitch = 0;
    };

    section.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    section.addEventListener('pointerleave', onPointerLeave);
    section.addEventListener('dblclick', onDoubleClick);

    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const t = (now - startTime) * 0.001;

      // Silky burst out & spring-back recovery
      const burstLerp = burstTarget > burst ? 0.11 : 0.085;
      burst += (burstTarget - burst) * burstLerp;
      if (Math.abs(burstTarget - burst) < 0.0005) burst = burstTarget;

      // Rotation update: drag inertia OR gentle sway + cursor tracking centered on India
      if (!isDragging) {
        if (userHasDragged) {
          yaw += velYaw;
          pitch = Math.max(-1.25, Math.min(1.25, pitch + velPitch));
          velYaw *= 0.94;
          velPitch *= 0.94;
          if (Math.abs(velYaw) < 0.0005 && !reducedMotion) {
            yaw += 0.0018;
          }
        } else {
          const swayYaw = reducedMotion ? 0 : Math.sin(t * 0.4) * 0.28;
          const swayPitch = reducedMotion ? 0 : Math.sin(t * 0.29) * 0.06;
          const targetYaw = homeYaw + swayYaw + pointerHoverX * 0.58;
          const targetPitch = homePitch + swayPitch + pointerHoverY * 0.28;
          yaw += (targetYaw - yaw) * 0.065;
          pitch += (targetPitch - pitch) * 0.065;
        }
      }

      const burstRot = burst * 0.65;
      const cosY = Math.cos(yaw + burstRot);
      const sinY = Math.sin(yaw + burstRot);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);

      ctx.clearRect(0, 0, width, height);

      // Anchor globe right-side on desktop; cleanly centered lower half on mobile/tablet
      const isDesktop = width >= 1024;
      const cx = isDesktop ? width * 0.72 : width * 0.5;
      const cy = isDesktop ? height * 0.5 : height * 0.74;
      const baseRadius = isDesktop
        ? Math.min(width * 0.22, height * 0.39, 285)
        : Math.min(width * 0.36, 185);
      const fov = 3.2;

      // Subtle atmospheric silhouette ring & faint orange radial glow behind India
      const intactAlpha = Math.max(0, 1 - burst * 1.4);
      if (intactAlpha > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * (1 + burst * 0.14), 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(255, 255, 255, ${(0.09 * intactAlpha).toFixed(3)})`
          : `rgba(0, 0, 0, ${(0.09 * intactAlpha).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const bgGrad = ctx.createRadialGradient(
          cx,
          cy,
          baseRadius * 0.1,
          cx,
          cy,
          baseRadius * 1.25
        );
        bgGrad.addColorStop(0, `rgba(255, 85, 0, ${(isDark ? 0.1 : 0.06) * intactAlpha})`);
        bgGrad.addColorStop(1, 'rgba(255, 85, 0, 0)');
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Full-section expanding orange shockwave ring during burst & recovery
      if (burst > 0.025 && burst < 0.94) {
        const waveP = Math.min(1, burst / 0.88);
        const waveRadius = baseRadius * (0.95 + waveP * 2.2);
        const waveAlpha = Math.sin(waveP * Math.PI) * 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, waveRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 85, 0, ${waveAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // Wide full-section scatter dispersion (spreads freely across the entire hero!)
      const burstDisp = Math.pow(burst, 0.78) * 3.1;
      const horizSpread = isDesktop ? 1.55 : 1.15;

      const projected: Array<{
        sx: number;
        sy: number;
        z: number;
        size: number;
        alpha: number;
        kind: GlobeParticle['kind'];
      }> = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const px = p.bx + p.vx * burstDisp * p.burstSpeed * horizSpread;
        const py = p.by + p.vy * burstDisp * p.burstSpeed;
        const pz = p.bz + p.vz * burstDisp * p.burstSpeed;

        // Y-axis yaw rotation
        const x1 = px * cosY + pz * sinY;
        const z1 = -px * sinY + pz * cosY;

        // X-axis pitch rotation
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        const scale = fov / Math.max(0.45, fov - z2);
        const sx = cx + x1 * baseRadius * scale;
        const sy = cy - y2 * baseRadius * scale;

        const depth = Math.max(0, Math.min(1, (z2 + 1) * 0.5));
        const burstFade = Math.max(0, 1 - Math.pow(burst, 1.38));
        if (burstFade <= 0.01) continue;

        let baseAlpha = 0.2;
        if (p.kind === 'india' || p.kind === 'beacon') {
          baseAlpha = 0.28 + depth * 0.72;
        } else if (p.kind === 'land') {
          // Crisp neutral gray world continents
          baseAlpha = (isDark ? 0.14 : 0.12) + depth * (isDark ? 0.44 : 0.42);
        } else {
          // Very subtle ocean frame dots so sphere volume reads clearly
          baseAlpha = (isDark ? 0.04 : 0.03) + depth * (isDark ? 0.12 : 0.1);
        }

        const twinkle =
          (p.kind === 'india' || p.kind === 'beacon') && !reducedMotion
            ? 0.9 + Math.sin(t * 2.2 + p.twinklePhase) * 0.1
            : 1;

        projected.push({
          sx,
          sy,
          z: z2,
          size: p.size * (0.68 + depth * 0.54) * (1 - burst * 0.25),
          alpha: baseAlpha * burstFade * twinkle,
          kind: p.kind,
        });
      }

      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        if (pt.sx < -40 || pt.sx > width + 40 || pt.sy < -40 || pt.sy > height + 40) {
          continue;
        }

        if (pt.kind === 'beacon' && pt.z > -0.15) {
          const pulse = reducedMotion ? 0 : (t * 0.7) % 1;
          const ringR = pt.size + pulse * 26;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 85, 0, ${((1 - pulse) * 0.72 * pt.alpha).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, pt.size + 4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 85, 0, ${(0.28 * pt.alpha).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, Math.max(0.55, pt.size), 0, Math.PI * 2);
        if (pt.kind === 'india' || pt.kind === 'beacon') {
          ctx.fillStyle = `rgba(255, 85, 0, ${pt.alpha.toFixed(3)})`;
        } else if (pt.kind === 'land') {
          // Neutral gray world landmass dots matching site monochrome theme
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${pt.alpha.toFixed(3)})`
            : `rgba(0, 0, 0, ${pt.alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${pt.alpha.toFixed(3)})`
            : `rgba(0, 0, 0, ${pt.alpha.toFixed(3)})`;
        }
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      ro?.disconnect();
      window.removeEventListener('scroll', updateBurstTarget);
      window.removeEventListener('resize', updateBurstTarget);
      section.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      section.removeEventListener('pointerleave', onPointerLeave);
      section.removeEventListener('dblclick', onDoubleClick);
    };
  }, [heroSectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D dotted world globe in gray with India highlighted in orange. Move or drag cursor to rotate."
      role="img"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
