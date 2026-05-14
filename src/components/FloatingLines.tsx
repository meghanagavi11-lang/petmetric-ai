import React, { useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';

// ─────────────────────────────────────────────────────────────────────────────
// FloatingLines — React Bits style canvas-based animated background
// Draws animated sine-wave lines in layered groups (top / middle / bottom),
// with mouse interactivity (bend-toward-cursor) and parallax depth.
// ─────────────────────────────────────────────────────────────────────────────

interface FloatingLinesProps {
  /** Which wave groups to render */
  enabledWaves?: ('top' | 'middle' | 'bottom')[];
  /** Number of lines per wave group */
  lineCount?: number;
  /** Vertical spacing between lines (px) */
  lineDistance?: number;
  /** Radius of mouse influence (normalised 0-10 scale → actual px = bendRadius * 60) */
  bendRadius?: number;
  /** Strength of the bend toward the cursor (negative = push away) */
  bendStrength?: number;
  /** Whether lines react to mouse movement */
  interactive?: boolean;
  /** Whether the canvas shifts slightly with mouse for depth illusion */
  parallax?: boolean;
  /** Overall animation speed multiplier */
  animationSpeed?: number;
  /** Start colour of the line gradient */
  gradientStart?: string;
  /** Mid colour of the line gradient */
  gradientMid?: string;
  /** End colour of the line gradient */
  gradientEnd?: string;
  className?: string;
}

// Parse a hex / rgb colour into [r,g,b] 0-255
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return [isNaN(r) ? 150 : r, isNaN(g) ? 150 : g, isNaN(b) ? 150 : b];
}

// Linear interpolation between two [r,g,b] colours
function lerpColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

const WAVE_Y_POSITIONS: Record<'top' | 'middle' | 'bottom', number> = {
  top: 0.2,      // 20% from top
  middle: 0.5,   // centre
  bottom: 0.8,   // 80% from top
};

// Each wave group has a unique phase offset and frequency so they move independently
const WAVE_CONFIG: Record<'top' | 'middle' | 'bottom', { freqX: number; freqY: number; phaseOffset: number; ampScale: number }> = {
  top:    { freqX: 0.0035, freqY: 0.6, phaseOffset: 0,          ampScale: 1.0 },
  middle: { freqX: 0.003,  freqY: 0.8, phaseOffset: Math.PI / 3, ampScale: 1.3 },
  bottom: { freqX: 0.004,  freqY: 0.5, phaseOffset: Math.PI / 1.5, ampScale: 0.85 },
};



const FloatingLines: React.FC<FloatingLinesProps> = ({
  enabledWaves = ['top', 'middle', 'bottom'],
  lineCount = 8,
  lineDistance = 8,
  bendRadius = 8,
  bendStrength = -2,
  interactive = true,
  parallax = true,
  animationSpeed = 1,
  gradientStart,
  gradientMid,
  gradientEnd,
  className = '',
}) => {
  const { theme } = useTheme();
  
  // Set default colors based on theme if not provided
  const defaultStart = theme === 'dark' ? '#e945f5' : '#7c3aed';
  const defaultMid = theme === 'dark' ? '#6f6f6f' : '#3b82f6';
  const defaultEnd = theme === 'dark' ? '#6a6a6a' : '#0891b2';

  const gStart = gradientStart || defaultStart;
  const gMid = gradientMid || defaultMid;
  const gEnd = gradientEnd || defaultEnd;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 }); // normalised 0-1
  const frameRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const colorStart = hexToRgb(gStart);
  const colorMid   = hexToRgb(gMid);
  const colorEnd   = hexToRgb(gEnd);

  // Colour for a line at index i out of total N
  const lineColor = useCallback((i: number, total: number, alpha = 0.7): string => {
    const t = total <= 1 ? 0 : i / (total - 1);
    const rgb = t < 0.5
      ? lerpColor(colorStart, colorMid, t * 2)
      : lerpColor(colorMid, colorEnd, (t - 0.5) * 2);
    const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
    return `rgba(${r},${g},${b},${alpha})`;
  }, [colorStart, colorMid, colorEnd]);

  const drawWave = useCallback((
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    group: 'top' | 'middle' | 'bottom',
    time: number
  ) => {
    const { freqX, freqY, phaseOffset, ampScale } = WAVE_CONFIG[group];
    const baseY  = WAVE_Y_POSITIONS[group] * H;
    const amp    = H * 0.06 * ampScale;
    const mx     = mouseRef.current.x * W;
    const my     = mouseRef.current.y * H;
    const influenceR = bendRadius * 60;                // px radius of mouse effect

    for (let li = 0; li < lineCount; li++) {
      // Vertical offset for each line within the group
      const yOffset = (li - lineCount / 2) * lineDistance;
      const baseLineY = baseY + yOffset;

      ctx.beginPath();
      ctx.lineWidth = li === Math.floor(lineCount / 2) ? 1.5 : 1.0;

      // Glow effect for the centre line of each group
      if (li === Math.floor(lineCount / 2)) {
        ctx.shadowColor = gStart;
        ctx.shadowBlur  = 12;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.strokeStyle = lineColor(li, lineCount, 0.45 + (li / lineCount) * 0.4);

      const steps = Math.ceil(W / 4) + 1; // draw every 4px for smoothness
      for (let xi = 0; xi <= steps; xi++) {
        const x = (xi / steps) * W;

        // Base sine wave
        const waveY =
          baseLineY +
          Math.sin(x * freqX + time * freqY * animationSpeed + phaseOffset) * amp +
          Math.sin(x * freqX * 1.7 + time * freqY * 0.6 * animationSpeed + phaseOffset + 1) * amp * 0.4;

        // Mouse interaction — bend the line toward/away from the cursor
        let finalY = waveY;
        if (interactive) {
          const dx   = x - mx;
          const dy   = waveY - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < influenceR) {
            const force  = (1 - dist / influenceR) ** 2;
            const pushY  = bendStrength * force * 80;
            finalY = waveY + pushY;
          }
        }

        if (xi === 0) ctx.moveTo(x, finalY);
        else           ctx.lineTo(x, finalY);
      }

    ctx.stroke();
    }
  }, [lineCount, lineDistance, bendRadius, bendStrength, interactive, animationSpeed, gStart, lineColor]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    // Apply parallax offset to the whole canvas transform
    let parallaxX = 0;
    let parallaxY = 0;
    if (parallax) {
      parallaxX = (mouseRef.current.x - 0.5) * 18;
      parallaxY = (mouseRef.current.y - 0.5) * 10;
    }

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(parallaxX, parallaxY);

    // Draw each enabled wave group
    (enabledWaves as ('top' | 'middle' | 'bottom')[]).forEach((group) => {
      drawWave(ctx, W, H, group, timeRef.current);
    });

    ctx.restore();
    timeRef.current += 0.015 * animationSpeed;
    frameRef.current = requestAnimationFrame(render);
  }, [enabledWaves, parallax, animationSpeed, drawWave]);

  // Resize handler
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width  = parent ? parent.clientWidth  : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Mouse tracking
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Start / stop animation loop
  useEffect(() => {
    frameRef.current = requestAnimationFrame(render);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ display: 'block' }}
    />
  );
};

export default FloatingLines;
