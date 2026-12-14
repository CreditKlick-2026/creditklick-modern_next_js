import type { CSSProperties, ReactNode } from "react";
import { Check } from "lucide-react";
import s from "./StepScenes.module.css";

/* One small scene per "How it works" step, in a bracketed frame (pattern from the Wapine problem cards).
   Demo data only, every value masked or illustrative. */

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className={s.frame} aria-hidden="true">
      <i className={s.cornerTL} /><i className={s.cornerTR} /><i className={s.cornerBL} /><i className={s.cornerBR} />
      {children}
    </div>
  );
}

/* 01 · mobile number + OTP boxes filling in, then "verified" */
const OTP = ["4", "8", "2", "9", "1", "6"];

export function VerifyScene() {
  return (
    <Frame>
      <div className={s.stack}>
        <span className={s.label}>Mobile number</span>
        <span className={s.input}>
          <span className={s.prefix}>+91</span>98*** **210
        </span>

        <span className={s.label}>Enter OTP</span>
        <span className={s.otp}>
          {OTP.map((d, i) => (
            <span key={i} className={s.otpBox} style={{ "--i": i } as CSSProperties}>
              <span className={s.otpDigit}>{d}</span>
            </span>
          ))}
        </span>

        <span className={`${s.chip} ${s.chipOk} ${s.verified}`}>
          <Check size={13} strokeWidth={2.6} /> Mobile verified
        </span>
      </div>
    </Frame>
  );
}

/* 02 · consent ticked, then CreditKlick ↔ CRIF High Mark wired up with data flowing */
export function ConsentScene() {
  return (
    <Frame>
      <div className={s.stack}>
        <span className={s.consent}>
          <span className={s.checkbox}><Check size={12} strokeWidth={3} /></span>
          <span>I allow CreditKlick to fetch my credit report from CRIF High Mark</span>
        </span>

        <svg className={s.wire} viewBox="0 0 280 92">
          <g className={s.bracket}>
            <path d="M8 22 v-8 h8 M64 14 h8 v8 M8 70 v8 h8 M64 78 h8 v-8" />
            <path d="M208 22 v-8 h8 M264 14 h8 v8 M208 70 v8 h8 M264 78 h8 v-8" />
          </g>
          <rect x="14" y="20" width="52" height="52" rx="6" className={s.ckTile} />
          <text x="40" y="51" textAnchor="middle" className={s.ckText}>CK</text>
          <rect x="214" y="20" width="52" height="52" rx="6" className={s.bureauTile} />
          <text x="240" y="51" textAnchor="middle" className={s.bureauText}>CRIF</text>

          <path className={s.cable} d="M66 46 C 110 46, 110 30, 140 30 S 170 46, 214 46" />
          <path className={s.cableFlow} d="M66 46 C 110 46, 110 30, 140 30 S 170 46, 214 46" />
          <g className={s.lockBadge}>
            <circle cx="140" cy="30" r="11" />
            <rect x="135.5" y="29" width="9" height="7" rx="1.2" className={s.lockBody} />
            <path d="M137.5 29 v-2.2 a2.5 2.5 0 0 1 5 0 v2.2" className={s.lockShackle} />
          </g>
        </svg>

        <span className={`${s.chip} ${s.chipOk}`}>
          <Check size={13} strokeWidth={2.6} /> Report received · encrypted
        </span>
      </div>
    </Frame>
  );
}

/* 03 · score gauge + the factors behind it + the next step */
const SCORE = 712;
const MIN = 300;
const MAX = 900;

export function PlanScene() {
  // Semi-circle gauge: arc length of a radius-44 half circle
  const arc = Math.PI * 44;
  const filled = ((SCORE - MIN) / (MAX - MIN)) * arc;
  return (
    <Frame>
      <div className={s.plan}>
        <div className={s.gauge}>
          <svg viewBox="0 0 108 62" className={s.gaugeSvg}>
            <path d="M10 56 A 44 44 0 0 1 98 56" className={s.gaugeTrack} />
            <path
              d="M10 56 A 44 44 0 0 1 98 56"
              className={s.gaugeFill}
              style={{ strokeDasharray: `${filled} ${arc}`, "--arc": arc, "--filled": filled } as CSSProperties}
            />
          </svg>
          <span className={s.score}>{SCORE}</span>
          <span className={s.scoreLabel}>Good · out of 900</span>
        </div>

        <ul className={s.factors}>
          <li className={s.factor}>
            <span>On-time payments</span>
            <span className={`${s.tag} ${s.tagOk}`}>100% · Good</span>
          </li>
          <li className={s.factor}>
            <span>Card utilisation</span>
            <span className={`${s.tag} ${s.tagWarn}`}>68% · Fix first</span>
          </li>
        </ul>

        <span className={s.next}>
          <span className={s.nextLabel}>Next step</span>
          Bring card utilisation under 30%
        </span>
      </div>
    </Frame>
  );
}
