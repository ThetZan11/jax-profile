"use client";

import { useEffect, useRef } from "react";

type Layer = {
  token: string;
  opacity: number;
  depth: number;
  points: [number, number][];
};

const LAYERS: Layer[] = [
  {
    token: "--sunset-layer-1",
    opacity: 0.32,
    depth: 18,
    points: [
      [-0.1, -0.1],
      [0.55, -0.1],
      [0.78, 0.35],
      [-0.1, 0.18],
    ],
  },
  {
    token: "--sunset-layer-2",
    opacity: 0.28,
    depth: 28,
    points: [
      [0.42, -0.1],
      [1.15, -0.1],
      [1.15, 0.42],
      [0.62, 0.26],
    ],
  },
  {
    token: "--sunset-layer-3",
    opacity: 0.26,
    depth: 38,
    points: [
      [-0.15, 0.12],
      [0.68, 0.28],
      [0.38, 0.72],
      [-0.15, 0.58],
    ],
  },
  {
    token: "--sunset-layer-4",
    opacity: 0.3,
    depth: 48,
    points: [
      [0.62, 0.22],
      [1.15, 0.1],
      [1.15, 0.75],
      [0.46, 0.66],
    ],
  },
  {
    token: "--sunset-layer-5",
    opacity: 0.28,
    depth: 55,
    points: [
      [-0.12, 0.45],
      [0.48, 0.36],
      [0.88, 0.85],
      [-0.12, 0.76],
    ],
  },
  {
    token: "--sunset-layer-6",
    opacity: 0.32,
    depth: 34,
    points: [
      [-0.12, 0.72],
      [0.52, 0.62],
      [0.32, 1.15],
      [-0.12, 1.15],
    ],
  },
  {
    token: "--sunset-layer-7",
    opacity: 0.35,
    depth: 44,
    points: [
      [0.35, 0.66],
      [1.15, 0.58],
      [1.15, 1.15],
      [0.22, 1.15],
    ],
  },
];

export function SunsetBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let gradientColors: string[] = [];
    let layerColors: string[] = [];
    let layerOpacity = 1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      const val = (name: string) => styles.getPropertyValue(name).trim();
      layerOpacity = Number(val("--sunset-layer-opacity")) || 1;
      gradientColors = ["--sunset-top", "--sunset-middle", "--sunset-bottom"].map(
        val,
      );
      layerColors = LAYERS.map((layer) => val(layer.token));
    };

    const draw = (time: number) => {
      const t = still ? 0 : time * 0.00048;
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.globalAlpha = 1;
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradientColors.forEach((color, i) => {
        if (color) gradient.addColorStop(i / 2, color);
      });
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      LAYERS.forEach((layer, i) => {
        const dx = still
          ? 0
          : pointer.x * layer.depth + Math.sin(t + i * 1.1) * 6;
        const dy = still
          ? 0
          : pointer.y * layer.depth + Math.cos(t * 0.8 + i * 1.4) * 6;

        ctx.beginPath();
        layer.points.forEach(([px, py], n) => {
          const x = px * width + dx;
          const y = py * height + dy;
          if (n === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.globalAlpha = layer.opacity * layerOpacity;
        ctx.fillStyle = layerColors[i] || "transparent";
        ctx.fill();
      });
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };

    const onPointer = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.targetY = (event.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    const loop = (time: number) => {
      draw(time);
      frame = window.requestAnimationFrame(loop);
    };

    readColors();
    resize();
    if (!still) frame = window.requestAnimationFrame(loop);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });

    const observer = new MutationObserver(() => {
      readColors();
      draw(performance.now());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-linear-to-b from-[var(--sunset-top)] via-[var(--sunset-middle)] to-[var(--sunset-bottom)]"
    />
  );
}
