import React from "react";
import { BadgeCheck, MapPin, TrendingUp } from "lucide-react";
import { Section, SectionHeader, cx } from "@/components/editorial";
import { TESTIMONIALS_DATA, type TestimonialItem } from "../data/testimonials.data";
import s from "./HomeTestimonials.module.css";

/* Credit-score stories only: one featured with its score journey, three as cards.
   Layout grows out of the Wapine "Hear it from our customers" cards. */
const FEATURED_ID = 1;
const CARD_IDS = [4, 3, 2];

const SCORE_MIN = 300;
const SCORE_MAX = 900;

/** "Score 520 → 765" → { from: 520, to: 765 } ; "+145 Pts Restored" → { delta: 145 } */
function parseOutcome(text: string): { from?: number; to?: number; delta?: number } {
  const range = /(\d{3})\s*→\s*(\d{3})/.exec(text);
  if (range) return { from: Number(range[1]), to: Number(range[2]) };
  const delta = /\+(\d+)\s*pts?/i.exec(text);
  if (delta) return { delta: Number(delta[1]) };
  return {};
}

const pct = (score: number) => ((score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100;

function initials(name: string) {
  return name
    .replace(/\./g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function Person({ t, large }: { t: TestimonialItem; large?: boolean }) {
  return (
    <figcaption className={cx(s.person, large && s.personLarge)}>
      <span className={s.avatar} aria-hidden="true">{initials(t.name)}</span>
      <span className={s.who}>
        <span className={s.name}>{t.name}</span>
        <span className={s.meta}>
          <MapPin aria-hidden="true" />
          {t.location}
        </span>
      </span>
    </figcaption>
  );
}

/* Card header: a 300–900 track with the before → after segment, or a points badge, or a plain outcome tag */
function Outcome({ t }: { t: TestimonialItem }) {
  const o = parseOutcome(t.company);

  if (o.from && o.to) {
    return (
      <div className={s.outcome}>
        <div className={s.outcomeTop}>
          <span className={s.outcomeLabel}>{t.service}</span>
          <span className={s.outcomeDelta}>+{o.to - o.from} pts</span>
        </div>
        <div className={s.scores}>
          <span className={s.scoreFrom}>{o.from}</span>
          <span className={s.arrow} aria-hidden="true">→</span>
          <span className={s.scoreTo}>{o.to}</span>
        </div>
        <div
          className={s.track}
          role="img"
          aria-label={`Credit score went from ${o.from} to ${o.to} on a scale of ${SCORE_MIN} to ${SCORE_MAX}`}
          style={{ "--from": `${pct(o.from)}%`, "--to": `${pct(o.to)}%` } as React.CSSProperties}
        >
          <span className={s.trackFill} />
          <span className={cx(s.marker, s.markerFrom)} />
          <span className={cx(s.marker, s.markerTo)} />
        </div>
        <div className={s.trackScale} aria-hidden="true"><span>{SCORE_MIN}</span><span>{SCORE_MAX}</span></div>
      </div>
    );
  }

  if (o.delta) {
    return (
      <div className={s.outcome}>
        <div className={s.outcomeTop}>
          <span className={s.outcomeLabel}>{t.service}</span>
        </div>
        <div className={s.scores}>
          <span className={s.bigDelta}>
            <TrendingUp aria-hidden="true" />+{o.delta}
          </span>
          <span className={s.bigDeltaUnit}>points</span>
        </div>
        <span className={s.outcomeNote}>{t.company.replace(/^\+\d+\s*pts?\s*/i, "")}</span>
      </div>
    );
  }

  return (
    <div className={s.outcome}>
      <div className={s.outcomeTop}>
        <span className={s.outcomeLabel}>{t.service}</span>
      </div>
      <div className={s.scores}>
        <span className={s.fixed}>
          <BadgeCheck aria-hidden="true" />
          {t.company}
        </span>
      </div>
    </div>
  );
}

/* Featured story: quote on the left, the score journey drawn as a line on the right */
function Featured({ t }: { t: TestimonialItem }) {
  const o = parseOutcome(t.company);
  const from = o.from ?? 520;
  const to = o.to ?? 765;
  // Chart box 320 × 180; y maps 300–900 to 170–10
  const y = (score: number) => 170 - ((score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 160;
  const y0 = y(from);
  const y1 = y(to);
  const line = `M 20 ${y0} C 110 ${y0}, 170 ${y1 + 40}, 300 ${y1}`;
  const area = `${line} L 300 170 L 20 170 Z`;
  const bands = [
    { score: 550, label: "550" },
    { score: 650, label: "650" },
    { score: 750, label: "750" },
  ];

  return (
    <figure className={s.featured}>
      <div className={s.featuredCopy}>
        <span className={s.featuredTag}>Featured story · {t.service}</span>
        <blockquote className={s.featuredQuote}>{t.content}</blockquote>
        <Person t={t} large />
      </div>

      <div className={s.chart} role="img" aria-label={`Score journey from ${from} to ${to}`}>
        <div className={s.chartHead}>
          <span className={s.chartLabel}>Score journey</span>
          <span className={s.chartDelta}>+{to - from} pts</span>
        </div>
        <svg viewBox="0 0 320 190" className={s.chartSvg} aria-hidden="true">
          <defs>
            <linearGradient id="tst-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" className={s.stopTop} />
              <stop offset="100%" className={s.stopBottom} />
            </linearGradient>
          </defs>
          {bands.map((b) => (
            <g key={b.score}>
              <line x1="20" x2="300" y1={y(b.score)} y2={y(b.score)} className={s.gridLine} />
              <text x="306" y={y(b.score) + 3} className={s.gridText}>{b.label}</text>
            </g>
          ))}
          <path d={area} fill="url(#tst-area)" className={s.area} />
          <path d={line} className={s.line} pathLength={1} />
          <circle cx="20" cy={y0} r="5" className={s.dotFrom} />
          <circle cx="300" cy={y1} r="6" className={s.dotTo} />
          <text x="20" y={y0 - 12} className={s.pointText}>{from}</text>
          <text x="300" y={y1 - 14} textAnchor="end" className={cx(s.pointText, s.pointTextTo)}>{to}</text>
          <text x="20" y="186" className={s.axisText}>Before</text>
          <text x="300" y="186" textAnchor="end" className={s.axisText}>After</text>
        </svg>
      </div>
    </figure>
  );
}

export function HomeTestimonials() {
  const featured = TESTIMONIALS_DATA.find((t) => t.id === FEATURED_ID);
  const cards = CARD_IDS.map((id) => TESTIMONIALS_DATA.find((t) => t.id === id)).filter(
    (t): t is TestimonialItem => Boolean(t)
  );

  return (
    <Section tone="beige" id="testimonials">
      <SectionHeader eyebrow="Customer stories" title="Real reports, real" accent="score changes." />

      {featured && <Featured t={featured} />}

      <div className={s.grid}>
        {cards.map((t) => (
          <figure key={t.id} className={s.card}>
            <Outcome t={t} />
            <blockquote className={s.quote}>{t.content}</blockquote>
            <Person t={t} />
          </figure>
        ))}
      </div>
    </Section>
  );
}
