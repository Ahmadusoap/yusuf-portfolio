import { useEffect, useRef } from 'react';
import type { Theme } from '../hooks/useTheme';

interface EyeSpec {
  id: number;
  side: 'left' | 'right' | 'top' | 'bottom';
  /** Base position in CSS px */
  x: number;
  y: number;
  /** Horizontal & vertical half-axes in CSS px */
  rx: number;
  ry: number;
  /** Tilt in radians */
  angle: number;
  /** Parallax depth factor (0.45..1.35) */
  depth: number;
  /** Deterministic sketch jitter seed */
  seed: number;
  /** Live lerped pupil/iris offset in local eye CSS px (up to 38% of rx/ry) */
  currentOffsetX: number;
  currentOffsetY: number;
  /** Proximity pupil dilation multiplier (1.0..1.28) */
  dilation: number;
  /** Blink state (0 = open, 1 = closed) */
  blink: number;
  blinkPhase: 'idle' | 'closing' | 'opening';
  blinkTimer: number;
  doubleBlinkQueued: boolean;
  /** Iris radius proportion */
  irisRatio: number;
}

interface EyeWallCanvasProps {
  theme: Theme;
  reducedMotion: boolean;
  routeKey?: string;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Populates 32–40 organic, varied-size eyes continuously down both vertical edges on desktop
 * (18–22 on tablet, 14–16 framing top & bottom margins on mobile), strictly outside the text corridor.
 */
function buildLayout(
  vw: number,
  vh: number,
  corridorLeft: number,
  corridorRight: number,
  heroTop: number,
  heroBottom: number,
): {
  eyes: EyeSpec[];
  mode: 'desktop' | 'tablet' | 'mobile';
  leftLimit: number;
  rightLimit: number;
  periodH: number;
} {
  const rand = mulberry32(20261214);
  const eyes: EyeSpec[] = [];
  const periodH = vh + 140;

  if (vw < 768) {
    // Mobile: non-overlapping 14-eye perimeter arching across top & bottom hero margins
    const topCeil = 66;
    const topFloor = clamp(heroTop - 18, 114, 170);
    const botCeil = clamp(heroBottom + 20, vh - 148, vh - 86);
    const botFloor = vh - 22;

    const topAnchors = [
      { x: 34, y: topCeil + 10, rx: 26, ry: 12, angle: 0.22 },
      { x: 112, y: Math.min(topFloor - 14, topCeil + 22), rx: 20, ry: 9.5, angle: 0.12 },
      { x: vw * 0.5, y: topCeil + 8, rx: 20, ry: 9.4, angle: 0 },
      { x: vw - 112, y: Math.min(topFloor - 14, topCeil + 22), rx: 20, ry: 9.5, angle: -0.12 },
      { x: vw - 34, y: topCeil + 10, rx: 26, ry: 12, angle: -0.22 },
      { x: 46, y: Math.min(topFloor - 4, topCeil + 52), rx: 20, ry: 9.5, angle: 0.18 },
      { x: vw - 46, y: Math.min(topFloor - 4, topCeil + 52), rx: 20, ry: 9.5, angle: -0.18 },
    ];

    topAnchors.forEach((s, idx) => {
      eyes.push({
        id: idx,
        side: 'top',
        x: s.x,
        y: s.y,
        rx: s.rx,
        ry: s.ry,
        angle: s.angle,
        depth: 0.7,
        seed: 1100 + idx * 137,
        currentOffsetX: 0,
        currentOffsetY: 0,
        dilation: 1,
        blink: 0,
        blinkPhase: 'idle',
        blinkTimer: 1.2 + rand() * 5.4,
        doubleBlinkQueued: false,
        irisRatio: 0.4 + rand() * 0.05,
      });
    });

    if (botFloor - botCeil >= 36) {
      const midBot = (botCeil + botFloor) * 0.5;
      const botAnchors = [
        { x: 36, y: midBot - 16, rx: 28, ry: 13, angle: -0.18 },
        { x: 114, y: botFloor - 8, rx: 21, ry: 10, angle: -0.1 },
        { x: vw * 0.5, y: midBot - 6, rx: 21, ry: 9.8, angle: 0 },
        { x: vw - 114, y: botFloor - 8, rx: 21, ry: 10, angle: 0.1 },
        { x: vw - 36, y: midBot - 16, rx: 28, ry: 13, angle: 0.18 },
        { x: 52, y: botFloor - 2, rx: 19, ry: 9, angle: -0.12 },
        { x: vw - 52, y: botFloor - 2, rx: 19, ry: 9, angle: 0.12 },
      ];

      botAnchors.forEach((s, idx) => {
        const id = eyes.length;
        eyes.push({
          id,
          side: 'bottom',
          x: s.x,
          y: s.y,
          rx: s.rx,
          ry: s.ry,
          angle: s.angle,
          depth: 0.75,
          seed: 2200 + idx * 149,
          currentOffsetX: 0,
          currentOffsetY: 0,
          dilation: 1,
          blink: 0,
          blinkPhase: 'idle',
          blinkTimer: 1.4 + rand() * 5.8,
          doubleBlinkQueued: false,
          irisRatio: 0.4 + rand() * 0.05,
        });
      });
    }

    return { eyes, mode: 'mobile', leftLimit: 0, rightLimit: vw, periodH };
  }

  const isTablet = vw < 1024;
  const safetyBuffer = isTablet ? 20 : 26;
  const leftLimit = Math.max(54, corridorLeft - safetyBuffer);
  const rightLimit = Math.min(vw - 54, corridorRight + safetyBuffer);
  const sideWidth = Math.min(leftLimit, vw - rightLimit);
  let idCounter = 0;

  /**
   * Two horizontally separated parallax lanes per side:
   * - Outer lane (near viewport edge, depth = 1.05): faster foreground drift
   * - Inner lane (closer to corridor, depth = 0.52): gentler background drift
   * Because all eyes inside a given lane share the same depth speed, eyes NEVER
   * overtake or collide with each other even after scrolling 10,000px!
   */
  const populateSide = (side: 'left' | 'right') => {
    const hasTwoLanes = !isTablet && sideWidth >= 195;

    if (!hasTwoLanes) {
      const laneCount = isTablet ? 10 : 14;
      for (let i = 0; i < laneCount; i++) {
        const vNorm = (i + 0.5) / laneCount;
        const y = -45 + vNorm * (periodH - 20) + (rand() - 0.5) * 14;
        const rx = clamp((isTablet ? 21 : 28) * (0.86 + rand() * 0.26), 17, sideWidth * 0.36);
        const ry = rx * (0.45 + rand() * 0.09);
        const inset = lerp(rx * 0.85, Math.max(rx * 0.95, sideWidth - rx * 1.16), (i % 2) * 0.55 + rand() * 0.35);
        const x = side === 'left' ? inset : vw - inset;
        if (side === 'left' && x + rx * 1.14 > leftLimit) continue;
        if (side === 'right' && x - rx * 1.14 < rightLimit) continue;

        eyes.push({
          id: idCounter++,
          side,
          x,
          y,
          rx,
          ry,
          angle: (side === 'left' ? 0.14 : -0.14) + (rand() - 0.5) * 0.28,
          depth: 0.78,
          seed: 600 + idCounter * 211,
          currentOffsetX: 0,
          currentOffsetY: 0,
          dilation: 1,
          blink: 0,
          blinkPhase: 'idle',
          blinkTimer: 1.3 + rand() * 6.4,
          doubleBlinkQueued: false,
          irisRatio: 0.39 + rand() * 0.06,
        });
      }
      return;
    }

    // Outer foreground lane: 11 varied larger/medium eyes (depth = 1.08)
    const outerCount = 11;
    const outerMaxCenter = sideWidth * 0.44;
    for (let i = 0; i < outerCount; i++) {
      const vNorm = (i + 0.5) / outerCount;
      const step = periodH / outerCount;
      const y = -48 + (i + 0.5) * step + (rand() - 0.5) * (step * 0.26);
      const scaleGrow = lerp(0.84, 1.16, vNorm);
      const rx = clamp(34 * scaleGrow * (0.86 + rand() * 0.24), 25, Math.min(46, outerMaxCenter * 0.68));
      const ry = rx * (0.45 + rand() * 0.09);
      const minX = rx * 0.8;
      const maxX = Math.max(minX + 2, outerMaxCenter - rx * 0.22);
      const inset = lerp(minX, maxX, 0.2 + rand() * 0.75);
      const x = side === 'left' ? inset : vw - inset;

      const naturalTilt =
        side === 'left'
          ? lerp(0.26, -0.15, vNorm) + (rand() - 0.5) * 0.2
          : lerp(-0.26, 0.15, vNorm) + (rand() - 0.5) * 0.2;

      eyes.push({
        id: idCounter++,
        side,
        x,
        y,
        rx,
        ry,
        angle: naturalTilt,
        depth: 1.08,
        seed: 700 + idCounter * 211,
        currentOffsetX: 0,
        currentOffsetY: 0,
        dilation: 1,
        blink: 0,
        blinkPhase: 'idle',
        blinkTimer: 1.2 + rand() * 6.2,
        doubleBlinkQueued: false,
        irisRatio: 0.39 + rand() * 0.06,
      });
    }

    // Inner background lane: 8 medium/smaller peering eyes (depth = 0.50), horizontally separated from outer lane!
    const innerCount = 8;
    const innerMinCenter = sideWidth * 0.60;
    for (let i = 0; i < innerCount; i++) {
      const vNorm = (i + 0.5) / innerCount;
      const step = periodH / innerCount;
      const y = -36 + (i + 0.5) * step + (rand() - 0.5) * (step * 0.28);
      const taper = lerp(0.76, 0.98, Math.pow(vNorm, 0.75));
      const rx = clamp((21 + rand() * 9) * taper, 18, 29);
      const ry = rx * (0.45 + rand() * 0.1);
      const maxCenter = Math.max(innerMinCenter + 2, sideWidth * taper - rx * 1.16);
      if (maxCenter < innerMinCenter - 4) continue;

      const inset = lerp(innerMinCenter, Math.max(innerMinCenter, maxCenter), 0.15 + rand() * 0.78);
      const x = side === 'left' ? inset : vw - inset;
      if (side === 'left' && x + rx * 1.14 > leftLimit) continue;
      if (side === 'right' && x - rx * 1.14 < rightLimit) continue;

      const naturalTilt =
        side === 'left'
          ? lerp(0.24, -0.12, vNorm) + (rand() - 0.5) * 0.22
          : lerp(-0.24, 0.12, vNorm) + (rand() - 0.5) * 0.22;

      eyes.push({
        id: idCounter++,
        side,
        x,
        y,
        rx,
        ry,
        angle: naturalTilt,
        depth: 0.50,
        seed: 1600 + idCounter * 179,
        currentOffsetX: 0,
        currentOffsetY: 0,
        dilation: 1,
        blink: 0,
        blinkPhase: 'idle',
        blinkTimer: 1.6 + rand() * 6.8,
        doubleBlinkQueued: false,
        irisRatio: 0.4 + rand() * 0.06,
      });
    }
  };

  populateSide('left');
  populateSide('right');

  return {
    eyes,
    mode: isTablet ? 'tablet' : 'desktop',
    leftLimit,
    rightLimit,
    periodH,
  };
}

/**
 * Pre-renders a reusable radial charcoal socket halo sprite so every parallaxing eye
 * carries its own velvety hand-rubbed charcoal shadow at 60fps without per-frame gradient allocation.
 */
function createSocketSprite(isDark: boolean): HTMLCanvasElement {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const sctx = c.getContext('2d');
  if (!sctx) return c;

  const half = size / 2;
  const inkRGB = isDark ? '236, 236, 240' : '12, 12, 14';
  const g = sctx.createRadialGradient(half, half, half * 0.14, half, half, half);
  g.addColorStop(0, `rgba(${inkRGB}, ${isDark ? 0.24 : 0.76})`);
  g.addColorStop(0.5, `rgba(${inkRGB}, ${isDark ? 0.09 : 0.32})`);
  g.addColorStop(1, `rgba(${inkRGB}, 0)`);
  sctx.fillStyle = g;
  sctx.beginPath();
  sctx.arc(half, half, half, 0, Math.PI * 2);
  sctx.fill();

  return c;
}

/**
 * Pre-renders the continuous outer vertical charcoal wash, stipple flecks, and graphite edge grain.
 */
function paintEdgeCharcoalWash(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  mode: 'desktop' | 'tablet' | 'mobile',
  leftLimit: number,
  rightLimit: number,
  isDark: boolean,
) {
  ctx.clearRect(0, 0, vw, vh);
  if (mode === 'mobile') return;

  const rand = mulberry32(99173);
  const inkRGB = isDark ? '236, 236, 240' : '12, 12, 14';
  const deepWashAlpha = isDark ? 0.18 : 0.88;
  const midWashAlpha = isDark ? 0.08 : 0.42;

  const leftEdgeGrad = ctx.createLinearGradient(0, 0, leftLimit * 0.94, 0);
  leftEdgeGrad.addColorStop(0, `rgba(${inkRGB}, ${deepWashAlpha})`);
  leftEdgeGrad.addColorStop(0.32, `rgba(${inkRGB}, ${midWashAlpha})`);
  leftEdgeGrad.addColorStop(0.7, `rgba(${inkRGB}, ${isDark ? 0.035 : 0.12})`);
  leftEdgeGrad.addColorStop(1, `rgba(${inkRGB}, 0)`);
  ctx.fillStyle = leftEdgeGrad;
  ctx.fillRect(0, 0, leftLimit, vh);

  const rightEdgeGrad = ctx.createLinearGradient(vw, 0, vw - (vw - rightLimit) * 0.94, 0);
  rightEdgeGrad.addColorStop(0, `rgba(${inkRGB}, ${deepWashAlpha})`);
  rightEdgeGrad.addColorStop(0.32, `rgba(${inkRGB}, ${midWashAlpha})`);
  rightEdgeGrad.addColorStop(0.7, `rgba(${inkRGB}, ${isDark ? 0.035 : 0.12})`);
  rightEdgeGrad.addColorStop(1, `rgba(${inkRGB}, 0)`);
  ctx.fillStyle = rightEdgeGrad;
  ctx.fillRect(rightLimit, 0, vw - rightLimit, vh);

  // Subtle lower-corner charcoal density
  const leftCorner = ctx.createRadialGradient(0, vh * 0.9, 16, 0, vh * 0.9, leftLimit * 1.18);
  leftCorner.addColorStop(0, `rgba(${inkRGB}, ${isDark ? 0.2 : 0.68})`);
  leftCorner.addColorStop(0.55, `rgba(${inkRGB}, ${isDark ? 0.07 : 0.22})`);
  leftCorner.addColorStop(1, `rgba(${inkRGB}, 0)`);
  ctx.fillStyle = leftCorner;
  ctx.fillRect(0, 0, leftLimit, vh);

  const rightCorner = ctx.createRadialGradient(
    vw,
    vh * 0.9,
    16,
    vw,
    vh * 0.9,
    (vw - rightLimit) * 1.18,
  );
  rightCorner.addColorStop(0, `rgba(${inkRGB}, ${isDark ? 0.2 : 0.68})`);
  rightCorner.addColorStop(0.55, `rgba(${inkRGB}, ${isDark ? 0.07 : 0.22})`);
  rightCorner.addColorStop(1, `rgba(${inkRGB}, 0)`);
  ctx.fillStyle = rightCorner;
  ctx.fillRect(rightLimit, 0, vw - rightLimit, vh);

  // Directional charcoal cross-hatching strokes along both outer margins
  ctx.save();
  ctx.lineCap = 'round';
  const strokeTotal = mode === 'desktop' ? 420 : 180;
  for (let i = 0; i < strokeTotal; i++) {
    const isLeft = i % 2 === 0;
    const y = rand() * vh;
    const bandW = isLeft ? leftLimit * 0.85 : (vw - rightLimit) * 0.85;
    const distFromEdge = Math.pow(rand(), 1.35) * bandW;
    const x = isLeft ? distFromEdge : vw - distFromEdge;
    const len = 10 + rand() * 22;
    const ang = (isLeft ? 0.25 : -0.25) + (rand() - 0.5) * 0.95;

    ctx.strokeStyle = `rgba(${inkRGB}, ${(isDark ? 0.1 : 0.24) * (1 - distFromEdge / Math.max(1, bandW * 1.15))})`;
    ctx.lineWidth = 0.55 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5);
    ctx.lineTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // Sparse ink splatter flecks near the inner charcoal feather
  const fleckCount = mode === 'desktop' ? 115 : 48;
  for (let i = 0; i < fleckCount; i++) {
    const isLeft = i % 2 === 0;
    const y = rand() * vh;
    const maxReach = isLeft ? leftLimit * 0.94 : (vw - rightLimit) * 0.94;
    const offset = rand() * maxReach;
    const x = isLeft ? offset : vw - offset;
    const r = 0.65 + rand() * 1.5;
    ctx.fillStyle = `rgba(${inkRGB}, ${(isDark ? 0.18 : 0.46) * (0.4 + rand() * 0.6)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws a hand-sketched almond eye at (eye.x, renderY) with its live cursor-tracked
 * iris/pupil offset (up to 38% of rx/ry) and continuous angerLevel transformation
 * (crimson iris, furrowed glaring lids, pinpoint pupil, manga wedge cut, micro-tremor, tension ticks).
 */
function drawSketchedEye(
  ctx: CanvasRenderingContext2D,
  socketSprite: HTMLCanvasElement,
  eye: EyeSpec,
  renderY: number,
  isDark: boolean,
  angerLevel: number,
  now: number,
) {
  const { x, rx, ry, angle, currentOffsetX, currentOffsetY, dilation, blink, seed, irisRatio } = eye;
  const r = mulberry32(seed);

  // Stamp velvety socket halo moving in lockstep with the eye
  const haloR = rx * 1.85;
  ctx.drawImage(socketSprite, x - haloR, renderY - haloR * 0.82, haloR * 2, haloR * 1.64);

  // Suppress casual blinking during an angry glare and narrow lids inward
  const effectiveBlink = blink * (1 - angerLevel * 0.9);
  const glareNarrow = 1 - angerLevel * 0.34;
  const openFactor = clamp((1 - effectiveBlink) * glareNarrow, 0.02, 1);

  const baseTopY = -ry * 1.48 * openFactor + ry * 0.18 * effectiveBlink;
  const botCtrlY = ry * 1.32 * (1 - effectiveBlink * 0.28) * (1 - angerLevel * 0.22);

  // Asymmetric furrowed brow slant toward the center corridor when angry (manga glare silhouette)
  const slantDir = eye.side === 'right' ? -1 : 1;
  const furrowDrop = ry * 0.56 * angerLevel;
  const furrowLift = ry * 0.22 * angerLevel;
  const cp1X = -rx * 0.38;
  const cp2X = rx * 0.38;
  const cp1Y = baseTopY + (slantDir > 0 ? -furrowLift : furrowDrop);
  const cp2Y = baseTopY + (slantDir > 0 ? furrowDrop : -furrowLift);

  const inkStroke = isDark ? 'rgba(244, 244, 245, 0.90)' : 'rgba(10, 10, 12, 0.95)';
  const softStroke = isDark ? 'rgba(244, 244, 245, 0.44)' : 'rgba(14, 14, 16, 0.52)';
  const scleraColor = isDark ? '#141419' : '#FFFFFF';
  const cornerShade =
    angerLevel > 0.02
      ? `rgba(${Math.round(lerp(isDark ? 244 : 10, 185, angerLevel))}, ${Math.round(
          lerp(isDark ? 244 : 10, 20, angerLevel),
        )}, ${Math.round(lerp(isDark ? 245 : 12, 20, angerLevel))}, ${lerp(
          isDark ? 0.16 : 0.28,
          0.36,
          angerLevel,
        ).toFixed(3)})`
      : isDark
        ? 'rgba(244, 244, 245, 0.16)'
        : 'rgba(10, 10, 12, 0.28)';

  ctx.save();
  ctx.translate(x, renderY);
  // Subtle inward aggressive tilt boost while held
  ctx.rotate(angle + slantDir * 0.075 * angerLevel);

  const traceAperture = (jitter = 0) => {
    const j1 = (r() - 0.5) * jitter;
    const j2 = (r() - 0.5) * jitter;
    ctx.beginPath();
    ctx.moveTo(-rx, j1);
    ctx.bezierCurveTo(cp1X, cp1Y + j2, cp2X, cp2Y - j2, rx, -j1);
    ctx.quadraticCurveTo(0, botCtrlY - j2, -rx, j1);
    ctx.closePath();
  };

  // 1. Sclera fill
  traceAperture(0);
  ctx.fillStyle = scleraColor;
  ctx.fill();

  // Clip iris & pupil inside live eyelid aperture
  ctx.save();
  ctx.clip();

  // Graphite / crimson-tinted corner shading
  const leftCorner = ctx.createRadialGradient(-rx * 0.86, 0, rx * 0.06, -rx * 0.72, 0, rx * 0.62);
  leftCorner.addColorStop(0, cornerShade);
  leftCorner.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftCorner;
  ctx.fillRect(-rx, -ry * 1.5, rx * 2, ry * 3);

  const rightCorner = ctx.createRadialGradient(rx * 0.86, 0, rx * 0.06, rx * 0.72, 0, rx * 0.62);
  rightCorner.addColorStop(0, cornerShade);
  rightCorner.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightCorner;
  ctx.fillRect(-rx, -ry * 1.5, rx * 2, ry * 3);

  // Top lid cast shadow
  const lidShadow = ctx.createLinearGradient(0, -ry, 0, ry * 0.08);
  lidShadow.addColorStop(0, isDark ? 'rgba(0,0,0,0.52)' : `rgba(10,10,12,${0.22 + angerLevel * 0.16})`);
  lidShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lidShadow;
  ctx.fillRect(-rx, -ry * 1.3, rx * 2, ry * 1.4);

  // 2. Cursor-tracking Iris & Pupil + Agitated Micro-Tremor when angry
  const tremorX = angerLevel > 0.01 ? Math.sin(now * 0.095 + eye.id * 3.7) * 1.25 * angerLevel : 0;
  const tremorY = angerLevel > 0.01 ? Math.cos(now * 0.115 + eye.id * 2.3) * 1.15 * angerLevel : 0;
  const irisR = Math.min(ry * 0.74, rx * irisRatio * 0.56);
  const ix = currentOffsetX + tremorX;
  const iy = currentOffsetY + tremorY;

  // Crimson inner sclera glow around iris while angry
  if (angerLevel > 0.02) {
    const redGlow = ctx.createRadialGradient(ix, iy, irisR * 0.2, ix, iy, irisR * 1.65);
    redGlow.addColorStop(0, `rgba(220, 38, 38, ${(0.34 * angerLevel).toFixed(3)})`);
    redGlow.addColorStop(0.65, `rgba(239, 68, 68, ${(0.14 * angerLevel).toFixed(3)})`);
    redGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = redGlow;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR * 1.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iris fill transitioning smoothly from monochrome graphite wash to vivid crimson (#DC2626 / #EF4444)
  if (angerLevel > 0.02) {
    const irisGrad = ctx.createRadialGradient(ix, iy, irisR * 0.18, ix, iy, irisR);
    irisGrad.addColorStop(0, `rgba(239, 68, 68, ${(0.92 * angerLevel + 0.12 * (1 - angerLevel)).toFixed(3)})`);
    irisGrad.addColorStop(0.7, `rgba(220, 38, 38, ${(0.88 * angerLevel + 0.10 * (1 - angerLevel)).toFixed(3)})`);
    irisGrad.addColorStop(1, `rgba(153, 27, 27, ${(0.95 * angerLevel + 0.12 * (1 - angerLevel)).toFixed(3)})`);
    ctx.fillStyle = irisGrad;
  } else {
    ctx.fillStyle = isDark ? 'rgba(244, 244, 245, 0.12)' : 'rgba(14, 14, 16, 0.11)';
  }
  ctx.beginPath();
  ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
  ctx.fill();

  const crimsonRingOuter = `rgba(${Math.round(lerp(isDark ? 244 : 10, 185, angerLevel))}, ${Math.round(
    lerp(isDark ? 244 : 10, 24, angerLevel),
  )}, ${Math.round(lerp(isDark ? 245 : 12, 24, angerLevel))}, 0.95)`;
  const crimsonRingInner = `rgba(${Math.round(lerp(isDark ? 244 : 14, 254, angerLevel))}, ${Math.round(
    lerp(isDark ? 244 : 14, 202, angerLevel),
  )}, ${Math.round(lerp(isDark ? 245 : 16, 202, angerLevel))}, ${lerp(0.48, 0.62, angerLevel).toFixed(3)})`;

  for (let ring = 0; ring < 3; ring++) {
    const rr = irisR * (1 - ring * 0.18);
    ctx.strokeStyle = ring === 0 ? crimsonRingOuter : crimsonRingInner;
    ctx.lineWidth = ring === 0 ? 1.65 : 0.8;
    ctx.beginPath();
    ctx.arc(ix + (r() - 0.5) * 0.6, iy + (r() - 0.5) * 0.6, rr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radial iris striations
  ctx.strokeStyle =
    angerLevel > 0.05
      ? `rgba(127, 29, 29, ${(0.35 + angerLevel * 0.45).toFixed(3)})`
      : isDark
        ? 'rgba(244, 244, 245, 0.28)'
        : 'rgba(12, 12, 14, 0.32)';
  ctx.lineWidth = 0.6;
  for (let s = 0; s < 12; s++) {
    const sa = (s / 12) * Math.PI * 2 + (r() - 0.5) * 0.18;
    const innerR = irisR * lerp(0.42, 0.26, angerLevel);
    const outerR = irisR * (0.88 + r() * 0.08);
    ctx.beginPath();
    ctx.moveTo(ix + Math.cos(sa) * innerR, iy + Math.sin(sa) * innerR);
    ctx.lineTo(ix + Math.cos(sa) * outerR, iy + Math.sin(sa) * outerR);
    ctx.stroke();
  }

  // Pupil: constricts to a fierce jet-black pinpoint inside the crimson iris as angerLevel -> 1
  const normalPupilRatio = 0.48 * dilation;
  const angryPinpointRatio = 0.25;
  const pupilR = irisR * lerp(normalPupilRatio, angryPinpointRatio, angerLevel);

  if (angerLevel > 0.15) {
    // Always deep obsidian black pinpoint inside glowing red iris (both light & dark themes)
    ctx.fillStyle = '#050507';
  } else {
    ctx.fillStyle = isDark ? '#F4F4F5' : '#050507';
  }
  ctx.beginPath();
  ctx.arc(ix, iy, pupilR, 0, Math.PI * 2);
  ctx.fill();

  // Manga specular wedge cut slicing into iris when angry (referencing download (1).jpeg)
  if (angerLevel > 0.08) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.9 * angerLevel).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(ix + irisR * 0.98, iy - irisR * 0.22);
    ctx.lineTo(ix + pupilR * 0.75, iy - pupilR * 0.08);
    ctx.lineTo(ix + irisR * 0.92, iy + irisR * 0.16);
    ctx.closePath();
    ctx.fill();
  }

  // Crisp tiny catchlight glint
  ctx.fillStyle = angerLevel > 0.15 ? '#FFFFFF' : isDark ? '#09090B' : '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ix - pupilR * 0.34, iy - pupilR * 0.34, Math.max(1.15, pupilR * 0.28), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // End sclera clip

  // 3. Multi-pass hand-sketched eyelid strokes & creases
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) {
    traceAperture(pass === 0 ? 0.55 : 2.0);
    ctx.strokeStyle = pass === 0 ? inkStroke : softStroke;
    ctx.lineWidth = pass === 0 ? 1.85 + angerLevel * 0.35 : 0.75;
    ctx.stroke();
  }

  // Heavy furrowed upper lash line
  ctx.beginPath();
  ctx.moveTo(-rx * 1.04, 0.4);
  ctx.bezierCurveTo(cp1X, cp1Y - 1.2, cp2X, cp2Y - 1.2, rx * 1.04, -0.4);
  ctx.strokeStyle = inkStroke;
  ctx.lineWidth = 2.25 + angerLevel * 0.55;
  ctx.stroke();

  // Upper crease fold (sharpens into furrowed brow ridge when angry)
  ctx.beginPath();
  ctx.moveTo(-rx * 0.88, -ry * 0.22);
  ctx.bezierCurveTo(
    cp1X,
    cp1Y - ry * (0.28 + 0.12 * openFactor),
    cp2X,
    cp2Y - ry * (0.28 + 0.12 * openFactor),
    rx * 0.88,
    -ry * 0.18,
  );
  ctx.strokeStyle = softStroke;
  ctx.lineWidth = 0.85 + angerLevel * 0.35;
  ctx.stroke();

  // Lower crease line
  ctx.beginPath();
  ctx.moveTo(-rx * 0.72, ry * 0.44);
  ctx.quadraticCurveTo(0, botCtrlY + ry * 0.24, rx * 0.72, ry * 0.38);
  ctx.strokeStyle = isDark ? 'rgba(244, 244, 245, 0.25)' : 'rgba(12, 12, 14, 0.30)';
  ctx.lineWidth = 0.7 + angerLevel * 0.25;
  ctx.stroke();

  // 4. Sketchy Manga Ink Tension Ticks around eye corners & furrowed ridge while held
  if (angerLevel > 0.04) {
    const tickAlpha = (angerLevel * (isDark ? 0.72 : 0.82)).toFixed(3);
    ctx.strokeStyle = isDark ? `rgba(244, 244, 245, ${tickAlpha})` : `rgba(12, 12, 14, ${tickAlpha})`;
    ctx.lineWidth = 1.05;
    const ticks = [
      [-rx * 1.08, -ry * 0.14, -rx * 1.24, -ry * 0.32],
      [-rx * 1.05, ry * 0.18, -rx * 1.2, ry * 0.34],
      [rx * 1.08, -ry * 0.14, rx * 1.24, -ry * 0.32],
      [rx * 1.05, ry * 0.18, rx * 1.2, ry * 0.34],
      [-rx * 0.35, cp1Y - ry * 0.32, -rx * 0.44, cp1Y - ry * 0.56],
      [rx * 0.35, cp2Y - ry * 0.32, rx * 0.44, cp2Y - ry * 0.56],
    ];
    for (const [x1, y1, x2, y2] of ticks) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function EyeWallCanvas({ theme, reducedMotion, routeKey = 'home' }: EyeWallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<Theme>(theme);
  const reducedRef = useRef<boolean>(reducedMotion);

  themeRef.current = theme;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const backingCanvas = document.createElement('canvas');
    const backingCtx = backingCanvas.getContext('2d', { alpha: true });
    if (!backingCtx) return;

    let socketSprite = createSocketSprite(themeRef.current === 'dark');

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let eyes: EyeSpec[] = [];
    let mode: 'desktop' | 'tablet' | 'mobile' = 'desktop';
    let leftLimit = 0;
    let rightLimit = vw;
    let corridorLeft = 0;
    let corridorRight = vw;
    let periodH = vh + 140;

    // Live cursor coordinates in CSS pixels + press/hold "Mad Red Eyes" state
    const pointer = {
      x: vw * 0.5,
      y: vh * 0.45,
      hasMoved: false,
    };

    const pressState = {
      down: false,
      minHoldUntil: 0,
      angerLevel: 0,
    };

    let rafId = 0;
    let frameCounter = 0;
    let lastTime = performance.now();

    const measureCorridor = () => {
      const corridorEl = document.getElementById('editorial-corridor');
      const heroBoxEl = document.getElementById('hero-content-box');
      if (corridorEl) {
        const rect = corridorEl.getBoundingClientRect();
        corridorLeft = rect.left;
        corridorRight = rect.right;
      } else {
        const maxW = Math.min(vw - 48, 780);
        corridorLeft = (vw - maxW) / 2;
        corridorRight = corridorLeft + maxW;
      }

      let heroTop = 165;
      let heroBottom = vh - 140;
      if (heroBoxEl) {
        const hRect = heroBoxEl.getBoundingClientRect();
        heroTop = hRect.top + window.scrollY;
        heroBottom = hRect.bottom + window.scrollY;
      }
      return { heroTop, heroBottom };
    };

    const rebuild = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      backingCanvas.width = Math.round(vw * dpr);
      backingCanvas.height = Math.round(vh * dpr);

      if (!pointer.hasMoved) {
        pointer.x = vw * 0.5;
        pointer.y = vh * 0.45;
      }

      socketSprite = createSocketSprite(themeRef.current === 'dark');

      const { heroTop, heroBottom } = measureCorridor();
      const built = buildLayout(vw, vh, corridorLeft, corridorRight, heroTop, heroBottom);
      eyes = built.eyes;
      mode = built.mode;
      leftLimit = built.leftLimit;
      rightLimit = built.rightLimit;
      periodH = built.periodH;

      backingCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintEdgeCharcoalWash(
        backingCtx,
        vw,
        vh,
        mode,
        leftLimit,
        rightLimit,
        themeRef.current === 'dark',
      );
    };

    const renderFrame = (now: number, singleStatic = false) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      frameCounter += 1;

      const isDark = themeRef.current === 'dark';
      const scrollY = window.scrollY;
      const docMax = Math.max(1, document.documentElement.scrollHeight - vh);

      let globalOpacity = 0.96;
      if (mode === 'mobile') {
        const fadeOut = clamp(1 - (scrollY - 60) / 240, 0, 1);
        globalOpacity = fadeOut * (isDark ? 0.84 : 0.92);
      } else {
        const heroEnd = vh * 0.78;
        const footerStart = Math.max(heroEnd + 200, docMax - vh * 0.9);
        const readingOpacity = mode === 'tablet' ? 0.34 : 0.54;
        const heroOpacity = mode === 'tablet' ? 0.72 : 0.96;
        const footerOpacity = mode === 'tablet' ? 0.48 : 0.76;

        if (scrollY <= heroEnd) {
          const t = clamp(scrollY / heroEnd, 0, 1);
          globalOpacity = lerp(heroOpacity, readingOpacity, t * t * (3 - 2 * t));
        } else if (scrollY >= footerStart) {
          const t = clamp((scrollY - footerStart) / Math.max(1, docMax - footerStart), 0, 1);
          globalOpacity = lerp(readingOpacity, footerOpacity, t);
        } else {
          globalOpacity = readingOpacity;
        }
      }

      // Interpolate Mad Red Eyes angerLevel (0.0 -> 1.0) on click / hold
      const wantAnger = !singleStatic && (pressState.down || now < pressState.minHoldUntil) ? 1 : 0;
      if (wantAnger === 1) {
        pressState.angerLevel += (1 - pressState.angerLevel) * (1 - Math.exp(-22 * dt));
      } else {
        pressState.angerLevel += (0 - pressState.angerLevel) * (1 - Math.exp(-6.5 * dt));
        if (pressState.angerLevel < 0.002) pressState.angerLevel = 0;
      }

      // Boost global visibility slightly during angry crimson state so scrolled sections feel electric too
      if (pressState.angerLevel > 0.02 && mode !== 'mobile') {
        globalOpacity = lerp(globalOpacity, Math.max(globalOpacity, 0.88), pressState.angerLevel);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      if (globalOpacity <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = globalOpacity;

      // Continuous outer charcoal edge wash
      ctx.drawImage(backingCanvas, 0, 0, vw, vh);

      // Cursor target in pure CSS pixels (never disabled unless reducedMotion is active!)
      const mouseX = singleStatic
        ? vw * 0.5
        : mode === 'mobile' && !pointer.hasMoved
          ? vw * 0.5 + Math.sin(now * 0.0007) * (vw * 0.3)
          : pointer.x;
      const mouseY = singleStatic
        ? vh * 0.45
        : mode === 'mobile' && !pointer.hasMoved
          ? vh * 0.45 + Math.cos(now * 0.00055) * (vh * 0.22)
          : pointer.y;

      // Frame-rate normalized lerp = 0.14 at 60fps
      const lerpAlpha = 1 - Math.pow(1 - 0.14, dt * 60);

      let sumWorldGazeX = 0;
      let sumWorldGazeY = 0;

      for (const eye of eyes) {
        // Multi-layer continuous scroll-linked parallax
        let renderY = eye.y;
        if (!singleStatic && mode !== 'mobile') {
          const parallaxShift = -scrollY * (0.07 + eye.depth * 0.14);
          renderY = (((eye.y + parallaxShift + 70) % periodH) + periodH) % periodH - 70;
        }

        const worldDx = mouseX - eye.x;
        const worldDy = mouseY - renderY;
        const worldDist = Math.hypot(worldDx, worldDy);

        // Rotate world cursor vector into the eye's local tilted coordinate frame
        const cosA = Math.cos(-eye.angle);
        const sinA = Math.sin(-eye.angle);
        const localDx = worldDx * cosA - worldDy * sinA;
        const localDy = worldDx * sinA + worldDy * cosA;
        const localAngle = Math.atan2(localDy, localDx);

        // Full 38% travel authority across the sclera
        const distNorm = singleStatic ? 0.55 : clamp(worldDist / 125, 0, 1);
        const maxOffsetX = eye.rx * 0.38;
        const maxOffsetY = eye.ry * 0.38;

        const targetOffsetX = Math.cos(localAngle) * maxOffsetX * distNorm;
        const targetOffsetY = Math.sin(localAngle) * maxOffsetY * distNorm;

        if (singleStatic) {
          eye.currentOffsetX = targetOffsetX;
          eye.currentOffsetY = targetOffsetY;
          eye.dilation = 1;
          eye.blink = 0;
        } else {
          eye.currentOffsetX += (targetOffsetX - eye.currentOffsetX) * lerpAlpha;
          eye.currentOffsetY += (targetOffsetY - eye.currentOffsetY) * lerpAlpha;

          // Proximity pupil dilation when hovering directly over/near an eye
          const proximity = mode !== 'mobile' ? clamp(1 - worldDist / 150, 0, 1) : 0;
          const targetDilation = 1 + proximity * 0.28;
          eye.dilation += (targetDilation - eye.dilation) * (1 - Math.exp(-8 * dt));

          // Staggered natural blinking
          if (eye.blinkPhase === 'idle') {
            eye.blinkTimer -= dt;
            if (eye.blinkTimer <= 0) {
              eye.blinkPhase = 'closing';
              eye.doubleBlinkQueued = Math.random() < 0.14;
            }
          } else if (eye.blinkPhase === 'closing') {
            eye.blink += dt / 0.085;
            if (eye.blink >= 1) {
              eye.blink = 1;
              eye.blinkPhase = 'opening';
            }
          } else {
            eye.blink -= dt / 0.165;
            if (eye.blink <= 0) {
              eye.blink = 0;
              if (eye.doubleBlinkQueued) {
                eye.doubleBlinkQueued = false;
                eye.blinkPhase = 'closing';
              } else {
                eye.blinkPhase = 'idle';
                eye.blinkTimer = 2.5 + Math.random() * 5.8;
              }
            }
          }
        }

        // Convert local offset back to world normalized gaze vector for telemetry inspection
        const normLocalX = eye.currentOffsetX / Math.max(1, maxOffsetX);
        const normLocalY = eye.currentOffsetY / Math.max(1, maxOffsetY);
        const cosPos = Math.cos(eye.angle);
        const sinPos = Math.sin(eye.angle);
        sumWorldGazeX += normLocalX * cosPos - normLocalY * sinPos;
        sumWorldGazeY += normLocalX * sinPos + normLocalY * cosPos;

        // Skip off-viewport wrapped eyes
        if (renderY < -eye.ry * 2.4 || renderY > vh + eye.ry * 2.4) continue;

        drawSketchedEye(ctx, socketSprite, eye, renderY, isDark, pressState.angerLevel, now);
      }

      ctx.restore();

      // Update lightweight DOM telemetry for verifiable cursor-tracking & angry-eye QA
      if ((frameCounter % 6 === 0 || pressState.angerLevel > 0.01) && eyes.length > 0) {
        const avgGx = (sumWorldGazeX / eyes.length).toFixed(3);
        const avgGy = (sumWorldGazeY / eyes.length).toFixed(3);
        canvas.dataset.gaze = `${Math.round(mouseX)},${Math.round(mouseY)}|${avgGx},${avgGy}|${eyes.length}`;
        canvas.dataset.anger = pressState.angerLevel.toFixed(2);
      }

      // Strict Paper-Ground Corridor Wipe Guarantee
      if (mode !== 'mobile') {
        const bgHex = isDark ? '9, 9, 11' : '250, 250, 250';
        const feather = 24;
        const maskLeft = Math.max(0, corridorLeft - feather);
        const maskRight = Math.min(vw, corridorRight + feather);
        const span = Math.max(1, maskRight - maskLeft);
        const wipeGrad = ctx.createLinearGradient(maskLeft, 0, maskRight, 0);
        const featherStop = clamp(feather / span, 0.02, 0.14);

        wipeGrad.addColorStop(0, `rgba(${bgHex}, 0)`);
        wipeGrad.addColorStop(featherStop, `rgba(${bgHex}, 1)`);
        wipeGrad.addColorStop(1 - featherStop, `rgba(${bgHex}, 1)`);
        wipeGrad.addColorStop(1, `rgba(${bgHex}, 0)`);

        ctx.fillStyle = wipeGrad;
        ctx.fillRect(maskLeft, 0, span, vh);
      }
    };

    const updateMouse = (clientX: number, clientY: number) => {
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.hasMoved = true;
    };

    const onMouseMove = (e: MouseEvent) => updateMouse(e.clientX, e.clientY);
    const onPointerMove = (e: PointerEvent) => updateMouse(e.clientX, e.clientY);
    const onPressStart = (clientX: number, clientY: number) => {
      updateMouse(clientX, clientY);
      pressState.down = true;
      pressState.minHoldUntil = performance.now() + 280;
    };
    const onPointerDown = (e: PointerEvent) => onPressStart(e.clientX, e.clientY);
    const onMouseDown = (e: MouseEvent) => onPressStart(e.clientX, e.clientY);
    const onPressEnd = () => {
      pressState.down = false;
    };
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onPressStart(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateMouse(t.clientX, t.clientY);
    };

    let resizeTimer = 0;
    const scheduleRebuild = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        rebuild();
        if (reducedRef.current) {
          renderFrame(performance.now(), true);
        }
      }, 60);
    };

    const corridorEl = document.getElementById('editorial-corridor');
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleRebuild) : null;
    if (corridorEl && ro) ro.observe(corridorEl);

    rebuild();

    const loop = (now: number) => {
      renderFrame(now, false);
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (reducedRef.current || document.hidden || rafId !== 0) return;
      lastTime = performance.now();
      canvas.dataset.paused = 'false';
      rafId = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      canvas.dataset.paused = 'true';
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        pressState.down = false;
        stopLoop();
      } else {
        startLoop();
      }
    };

    if (reducedRef.current) {
      canvas.dataset.paused = 'true';
      renderFrame(performance.now(), true);
    } else if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('pointerup', onPressEnd, { passive: true });
    window.addEventListener('mouseup', onPressEnd, { passive: true });
    window.addEventListener('pointercancel', onPressEnd, { passive: true });
    window.addEventListener('blur', onPressEnd);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onPressEnd, { passive: true });
    window.addEventListener('resize', scheduleRebuild, { passive: true });

    return () => {
      stopLoop();
      window.clearTimeout(resizeTimer);
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('pointerup', onPressEnd);
      window.removeEventListener('mouseup', onPressEnd);
      window.removeEventListener('pointercancel', onPressEnd);
      window.removeEventListener('blur', onPressEnd);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPressEnd);
      window.removeEventListener('resize', scheduleRebuild);
    };
  }, [theme, reducedMotion, routeKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none"
    />
  );
}
