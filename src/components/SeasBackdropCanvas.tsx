import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  isAmber: boolean;
}

export function SeasBackdropCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Particle[] = Array.from({ length: 52 }, (_, i) => ({
      x: ((i * 197) % 1000) / 1000,
      y: ((i * 353) % 1000) / 1000,
      z: 0.4 + ((i * 73) % 100) / 100,
      vx: ((i % 5) - 2) * 0.00016,
      vy: -0.00014 - (i % 4) * 0.00006,
      r: (i % 3) + 1.1,
      alpha: 0.16 + (i % 5) * 0.07,
      isAmber: i % 3 !== 0,
    }));

    let scrollRatio = 0;
    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollRatio = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      drawFrame(0);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.00045;
      ctx.clearRect(0, 0, width, height);

      // Warm pendant-lamp caramel radial glow matching bakery interior lighting
      const glowY = height * (0.26 + scrollRatio * 0.36);
      const glowRadius = Math.min(width, height) * 0.48;
      const rad = ctx.createRadialGradient(
        width * 0.52,
        glowY,
        10,
        width * 0.52,
        glowY,
        glowRadius
      );
      rad.addColorStop(0, 'rgba(245, 185, 99, 0.14)');
      rad.addColorStop(0.45, 'rgba(232, 131, 74, 0.08)');
      rad.addColorStop(1, 'rgba(13, 7, 4, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(
        width * 0.52 - glowRadius,
        glowY - glowRadius,
        glowRadius * 2,
        glowRadius * 2
      );

      // Golden crust contour ribbons with subtle 3D perspective compression
      ctx.lineWidth = 1;
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseY = height * (0.36 + w * 0.16) - scrollRatio * 140;
        ctx.strokeStyle =
          w === 1
            ? 'rgba(245, 185, 99, 0.16)'
            : 'rgba(255, 232, 204, 0.07)';
        for (let x = 0; x <= width; x += 28) {
          const depthScale = 0.65 + 0.35 * Math.sin((x / width) * Math.PI);
          const y =
            baseY +
            (Math.sin(x * 0.0045 + t + w * 1.4) * 26 +
              Math.cos(x * 0.002 + t * 0.7) * 14) *
              depthScale;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Floating warm sugar-gold & cocoa motes with 3D parallax depth
      for (const p of particles) {
        if (!prefersReduced) {
          p.x = (p.x + p.vx * p.z + 1) % 1;
          p.y = (p.y + p.vy * p.z + 1) % 1;
        }
        const px = p.x * width;
        const py = ((p.y * height - scrollRatio * 80 * p.z) % height + height) % height;
        ctx.beginPath();
        ctx.arc(px, py, p.r * (0.7 + p.z * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = p.isAmber
          ? `rgba(245, 185, 99, ${p.alpha + 0.1})`
          : `rgba(255, 240, 224, ${p.alpha})`;
        ctx.fill();
      }
    };

    drawFrame(0);
    if (prefersReduced) {
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      };
    }

    let rafId = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      if (now - lastDraw >= 33) {
        lastDraw = now;
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      id="gl"
      ref={canvasRef}
      data-testid="seas-backdrop-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-0 h-screen w-screen pointer-events-none"
    />
  );
}
