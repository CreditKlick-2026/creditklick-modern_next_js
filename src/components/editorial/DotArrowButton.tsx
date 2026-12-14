import React from "react";
import Link from "next/link";
import s from "./Effects.module.css";

// 10 dots forming two chevrons (>>) inside a 14x16 box
const DOTS = [
  { cx: 2, cy: 2, d: 0 },
  { cx: 5, cy: 5, d: 0.05 },
  { cx: 8, cy: 8, d: 0.1 },
  { cx: 5, cy: 11, d: 0.15 },
  { cx: 2, cy: 14, d: 0.2 },
  { cx: 6, cy: 2, d: 0.05 },
  { cx: 9, cy: 5, d: 0.1 },
  { cx: 12, cy: 8, d: 0.15 },
  { cx: 9, cy: 11, d: 0.2 },
  { cx: 6, cy: 14, d: 0.25 },
];
const OFFSETS = [0, 0.12, 0.24, 0.36, 0.48];

interface DotArrowButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/** Dark primary button with an animated blue chevron pill that widens on hover. */
export function DotArrowButton({ href, children, className = "" }: DotArrowButtonProps) {
  return (
    <Link href={href} className={`${s.dotBtn} ${className}`}>
      <span className={s.dotBtnText}>{children}</span>
      <span className={s.dotBtnPill} aria-hidden="true">
        {OFFSETS.map((offset, i) => (
          <svg key={i} width="14" height="16" viewBox="0 0 14 16" className={s.dotBtnSvg}>
            <g fill="#ffffff">
              {DOTS.map((dot, j) => (
                <circle
                  key={j}
                  cx={dot.cx}
                  cy={dot.cy}
                  r="1"
                  className={s.dotBtnDot}
                  style={{ animationDelay: `${(dot.d + offset).toFixed(2)}s` }}
                />
              ))}
            </g>
          </svg>
        ))}
      </span>
    </Link>
  );
}
