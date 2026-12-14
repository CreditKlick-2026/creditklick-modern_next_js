"use client";

import React, { useCallback, useRef } from "react";
import s from "./Effects.module.css";

interface SectionGapProps {
  height?: number;
  className?: string;
}

/**
 * Dotted spacer band between page sections: 10px dot grid, a periodic blue
 * sweep, and a spotlight that follows the cursor.
 */
export function SectionGap({ height = 64, className = "" }: SectionGapProps) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div
      ref={ref}
      className={`${s.gap} ${className}`}
      style={{ height }}
      onPointerEnter={onPointerMove}
      onPointerMove={onPointerMove}
      aria-hidden="true"
    />
  );
}
