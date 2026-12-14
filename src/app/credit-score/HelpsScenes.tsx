import type { CSSProperties, ReactNode } from "react";
import { AlertTriangle, ArrowUpRight, BellRing, Lightbulb } from "lucide-react";
import s from "./HelpsSection.module.css";

/* Small product scenes for "One free check, three ways it helps". Demo values only. */

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className={s.frame} aria-hidden="true">
      <i className={s.cTL} /><i className={s.cTR} /><i className={s.cBL} /><i className={s.cBR} />
      {children}
    </div>
  );
}

/* 01 · Monitoring: six monthly scores drawn as a line, with an alert landing on the last point */
const MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const SCORES = [662, 671, 668, 690, 704, 718];

export function MonitorScene() {
  const w = 260;
  const h = 96;
  const min = 640;
  const max = 730;
  const x = (i: number) => 10 + (i * (w - 20)) / (SCORES.length - 1);
  const y = (v: number) => h - 8 - ((v - min) / (max - min)) * (h - 20);
  const line = SCORES.map((v, i) => `${i ? "L" : "M"} ${x(i)} ${y(v)}`).join(" ");
  const area = `${line} L ${x(SCORES.length - 1)} ${h} L ${x(0)} ${h} Z`;
  const last = SCORES.length - 1;

  return (
    <Frame>
      <div className={s.monHead}>
        <span className={s.kicker}>Your score</span>
        <span className={s.monScore}>
          {SCORES[last]}
          <span className={s.up}><ArrowUpRight aria-hidden="true" />+{SCORES[last] - SCORES[0]}</span>
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h + 16}`} className={s.chart}>
        <defs>
          <linearGradient id="cs-mon-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" className={s.stopTop} />
            <stop offset="100%" className={s.stopBottom} />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#cs-mon-area)" />
        <path d={line} className={s.line} pathLength={1} />
        {SCORES.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={i === last ? 4.5 : 2.5} className={i === last ? s.dotLast : s.dot} />
        ))}
        {MONTHS.map((m, i) => (
          <text key={m} x={x(i)} y={h + 13} textAnchor="middle" className={s.axis}>{m}</text>
        ))}
      </svg>

      <span className={s.alert}>
        <BellRing aria-hidden="true" />
        Score updated · new report for November
      </span>
    </Frame>
  );
}

/* 02 · Education: the factor that hurts most, a meter, and the tip that fixes it */
export function EducateScene() {
  return (
    <Frame>
      <div className={s.insight}>
        <span className={s.insightHead}>
          <AlertTriangle aria-hidden="true" />
          High impact factor
        </span>
        <span className={s.insightTitle}>Credit card utilisation</span>

        <div className={s.meter} style={{ "--v": "68%" } as CSSProperties}>
          <span className={s.meterFill} />
          <span className={s.meterMark} style={{ left: "30%" }} />
        </div>
        <div className={s.meterScale}>
          <span>You: <b>68%</b></span>
          <span>Ideal: under 30%</span>
        </div>
      </div>

      <div className={s.tip}>
        <Lightbulb aria-hidden="true" />
        <span>Paying ₹18,000 on your card before the statement date brings it under 30%.</span>
      </div>
    </Frame>
  );
}

/* 03 · Offers: three card offers checked against the score, the best match highlighted */
const OFFERS = [
  { code: "RW", name: "Rewards card", note: "5% cashback on bills", match: "High match", best: true },
  { code: "TV", name: "Travel card", note: "Lounge access", match: "Good match" },
  { code: "LT", name: "Lifetime-free card", note: "No annual fee", match: "Good match" },
];

export function OffersScene() {
  return (
    <Frame>
      <span className={s.kicker}>Matched to score 718</span>
      <ul className={s.offers}>
        {OFFERS.map((o, i) => (
          <li
            key={o.code}
            className={`${s.offer} ${o.best ? s.offerBest : ""}`}
            style={{ "--i": i } as CSSProperties}
          >
            <span className={s.cardChip}>{o.code}</span>
            <span className={s.offerText}>
              <span className={s.offerName}>{o.name}</span>
              <span className={s.offerNote}>{o.note}</span>
            </span>
            <span className={`${s.match} ${o.best ? s.matchBest : ""}`}>{o.match}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
