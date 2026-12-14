"use client";

import React, { useEffect, useRef } from "react";
import s from "./Effects.module.css";

interface DotMatrixBackgroundProps {
  /** Dot size in CSS px */
  square?: number;
  gap?: number;
  /** Share of dots that re-roll their opacity per second */
  flicker?: number;
  color?: string;
  maxOpacity?: number;
  /** Dots only: no 52px grid and no hero vignette (e.g. the footer band) */
  plain?: boolean;
  className?: string;
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [21, 93, 252];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Hero backdrop: faint 52px grid + a slowly flickering dot matrix on canvas,
 * with a centre vignette so the headline stays legible. Pauses off-screen,
 * runs at 20fps, and stays static for prefers-reduced-motion.
 */
export function DotMatrixBackground({
  square = 4.5,
  gap = 4.5,
  flicker = 0.22,
  color = "#3b7bff",
  maxOpacity = 0.28,
  plain = false,
  className = "",
}: DotMatrixBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const [r, g, b] = parseHex(color);
    const baseOp = 0.05;
    const frameInterval = 1000 / 20;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0;
    let rows = 0;
    let opacities = new Float32Array(0);
    let dpr = 1;
    let visible = false;
    let raf = 0;
    let lastTime = 0;
    let lastFrame = 0;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      cols = Math.ceil(w / (square + gap));
      rows = Math.ceil(h / (square + gap));
      opacities = new Float32Array(cols * rows);
      for (let i = 0; i < opacities.length; i++) {
        opacities[i] = baseOp + Math.random() * (maxOpacity - baseOp);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const size = Math.max(1, Math.floor(square * dpr));
      const step = (square + gap) * dpr;
      for (let c = 0; c < cols; c++) {
        for (let row = 0; row < rows; row++) {
          ctx.fillStyle = `rgba(${r},${g},${b},${opacities[c * rows + row]})`;
          ctx.fillRect(Math.floor(c * step), Math.floor(row * step), size, size);
        }
      }
    };

    const loop = (now: number) => {
      if (!visible) return;
      raf = requestAnimationFrame(loop);
      if (now - lastFrame < frameInterval) return;
      const chance = flicker * ((now - lastTime) / 1000);
      lastTime = now;
      lastFrame = now;
      for (let i = 0; i < opacities.length; i++) {
        if (Math.random() < chance) opacities[i] = baseOp + Math.random() * (maxOpacity - baseOp);
      }
      draw();
    };

    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(container);

    if (reduceMotion) return () => ro.disconnect();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        lastTime = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);

    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [square, gap, flicker, color, maxOpacity]);

  return (
    <div className={`${s.matrix} ${className}`} aria-hidden="true">
      {!plain && <div className={s.matrixGrid} />}
      <div ref={containerRef} className={s.matrixCanvasWrap}>
        <canvas ref={canvasRef} className={s.matrixCanvas} />
      </div>
      {!plain && <div className={s.matrixVignette} />}
    </div>
  );
}
