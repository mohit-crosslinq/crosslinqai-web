"use client";

import { useEffect, useRef, useState } from "react";

type StarfieldBackgroundProps = {
  className?: string;
};

export function StarfieldBackground({ className = "" }: StarfieldBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pointer, setPointer] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let stars: {
      x: number;
      y: number;
      r: number;
      a: number;
      vx: number;
      vy: number;
    }[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = [];
      const count = Math.floor((w * h) / 14000);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.2 + 0.2,
          a: Math.random() * 0.5 + 0.15,
          vx: (Math.random() - 0.5) * 0.04,
          vy: (Math.random() - 0.5) * 0.04,
        });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const tick = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.classList.contains("dark");
      ctx.fillStyle = isDark ? "rgba(226,232,240,0.5)" : "rgba(15,23,42,0.2)";
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x += w;
        if (s.x > w) s.x -= w;
        if (s.y < 0) s.y += h;
        if (s.y > h) s.y -= h;
        ctx.globalAlpha = s.a * (isDark ? 1 : 0.55);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPointer({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
    >
      <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
      <div
        className="absolute inset-0 opacity-45 transition-opacity duration-500 dark:opacity-60"
        style={{
          background:
            pointer.x === null || pointer.y === null
              ? `radial-gradient(440px circle at 50% 50%, rgba(59,130,246,0.16), transparent 64%)`
              : `radial-gradient(460px circle at ${pointer.x}px ${pointer.y}px, rgba(59,130,246,0.22), transparent 65%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.2] dark:opacity-[0.3]"
        style={{
          background:
            "radial-gradient(ellipse 78% 50% at 50% 122%, rgba(59,130,246,0.06), transparent 56%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.22]"
        style={{
          backgroundImage: `
            linear-gradient(to top, transparent 40%, var(--background) 92%),
            linear-gradient(to left, transparent 40%, var(--background) 92%),
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 31px,
              var(--grid-line) 31px,
              var(--grid-line) 32px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 31px,
              var(--grid-line) 31px,
              var(--grid-line) 32px
            )
          `,
          backgroundPosition: "bottom right",
          backgroundSize: "100% 100%, 100% 100%, 480px 480px, 480px 480px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 100% 100%, black 12%, transparent 62%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 100% 100%, black 12%, transparent 62%)",
        }}
      />
    </div>
  );
}
