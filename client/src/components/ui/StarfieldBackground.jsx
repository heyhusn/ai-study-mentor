import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

export function StarfieldBackground() {
  const canvasRef = useRef(null);
  const { theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let stars = [];

    const initStars = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(95, Math.max(40, Math.floor((width * height) / 11000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.55,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.16 - 0.04,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.018 + 0.008,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = theme === 'dark';
      const starRgb = isDark ? '244, 244, 245' : '15, 35, 66';
      const lineRgb = isDark ? '212, 212, 216' : '15, 35, 66';

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        if (!prefersReduced) {
          s.x += s.vx;
          s.y += s.vy;
          s.phase += s.twinkleSpeed;
          if (s.y < -8) {
            s.y = height + 8;
            s.x = Math.random() * width;
          }
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
        }

        const alpha = (isDark ? 0.5 : 0.28) + Math.sin(s.phase) * (isDark ? 0.28 : 0.14);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${starRgb}, ${Math.max(0.08, alpha).toFixed(3)})`;
        ctx.fill();

        // Subtle constellation links for nearby stars
        for (let j = i + 1; j < stars.length; j += 1) {
          const o = stars[j];
          const dx = s.x - o.x;
          const dy = s.y - o.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 105) {
            const lineAlpha = (1 - dist / 105) * (isDark ? 0.11 : 0.065);
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(o.x, o.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    initStars();
    draw();

    const ro = new ResizeObserver(() => {
      initStars();
      if (prefersReduced) draw();
    });
    ro.observe(canvas);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    />
  );
}
