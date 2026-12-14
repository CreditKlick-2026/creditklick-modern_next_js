import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, ArrowRight, Check, RefreshCw, ArrowLeftRight } from "lucide-react";
import { ed, cx, Section, SectionHeader, EdButton } from "@/components/editorial";
import { LEFT_NODES, RIGHT_NODES, type ServiceNode } from "./data/services.data";
import { ACCREDITATIONS } from "./data/security.data";
import { SecurityMaskingBoard } from "./security/SecurityMaskingBoard";
import { VerifyScene, ConsentScene, PlanScene } from "./steps/StepScenes";
import sp from "./steps/StepsPanel.module.css";
import h from "./Home.module.css";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.creditklick.creditklick";

interface TraceDef {
  id: string;
  d: string;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  delay: string;
}

// Smooth S-curves in a 1000 x 520 viewBox connecting each service card port to the outer hub ring (r = 104px)
const TRACES: readonly TraceDef[] = [
  { id: "l0", d: "M 275 70 C 350 70, 362 200, 419 211", sx: 275, sy: 70, ex: 419, ey: 211, delay: "0s" },
  { id: "l1", d: "M 295 197 C 352 197, 370 236, 410 242", sx: 295, sy: 197, ex: 410, ey: 242, delay: "0.9s" },
  { id: "l2", d: "M 295 323 C 352 323, 370 284, 410 278", sx: 295, sy: 323, ex: 410, ey: 278, delay: "1.8s" },
  { id: "l3", d: "M 275 450 C 350 450, 362 320, 419 309", sx: 275, sy: 450, ex: 419, ey: 309, delay: "2.7s" },
  { id: "r0", d: "M 725 70 C 650 70, 638 200, 581 211", sx: 725, sy: 70, ex: 581, ey: 211, delay: "0.45s" },
  { id: "r1", d: "M 705 197 C 648 197, 630 236, 590 242", sx: 705, sy: 197, ex: 590, ey: 242, delay: "1.35s" },
  { id: "r2", d: "M 705 323 C 648 323, 630 284, 590 278", sx: 705, sy: 323, ex: 590, ey: 278, delay: "2.25s" },
  { id: "r3", d: "M 725 450 C 650 450, 638 320, 581 309", sx: 725, sy: 450, ex: 581, ey: 309, delay: "3.15s" },
];

function CircuitTraces() {
  return (
    <svg className={h.traces} viewBox="0 0 1000 520" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs>
        <filter id="ckTraceGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {TRACES.map((t) => (
        <g key={t.id}>
          <path id={`trace-path-${t.id}`} d={t.d} className={h.traceBg} vectorEffect="non-scaling-stroke" />
          <path d={t.d} className={h.tracePulse} style={{ animationDelay: t.delay }} vectorEffect="non-scaling-stroke" />
          <circle cx={t.sx} cy={t.sy} r="4.2" className={h.tracePort} />
          <circle cx={t.ex} cy={t.ey} r="4.2" className={h.tracePort} />
          <circle r="3.4" className={h.traceOrbDot} filter="url(#ckTraceGlow)">
            <animateMotion dur="3.6s" begin={t.delay} repeatCount="indefinite">
              <mpath href={`#trace-path-${t.id}`} />
            </animateMotion>
          </circle>
        </g>
      ))}
    </svg>
  );
}

function NodeCard({ node, inner }: { node: ServiceNode; inner: boolean }) {
  const { Icon } = node;
  return (
    <Link href={node.href} className={cx(h.node, inner && h.nodeInner)}>
      <span className={h.nodeDot} aria-hidden="true" />
      <span className={h.nodeIcon}><Icon aria-hidden="true" /></span>
      <span className={h.nodeText}>
        <span className={h.nodeTitle}>{node.title}</span>
        <span className={h.nodeDesc}>{node.desc}</span>
      </span>
    </Link>
  );
}

const SERVICE_BADGES = [
  { Icon: RefreshCw, label: "Real-time sync" },
  { Icon: ShieldCheck, label: "100% confidential & safe" },
  { Icon: ArrowLeftRight, label: "Choose your roadmap" },
];

export function HomeServices() {
  return (
    <Section tone="white" id="services" className={h.servicesSection}>
      <SectionHeader
        eyebrow="How CreditKlick helps you"
        title="Everything between a low score and"
        accent="a loan approval."
        subtitle="Eight integrated services, each tackling one specific reason your credit is holding you back."
      />

      {/* Desktop: clean white circuit map, four services each side wired into the glowing CreditKlick orb */}
      <div className={h.board}>
        <CircuitTraces />
        <div className={cx(h.boardCol, h.boardLeft)}>
          {LEFT_NODES.map((node, i) => (
            <NodeCard key={node.title} node={node} inner={i === 1 || i === 2} />
          ))}
        </div>
        <div className={h.hub} aria-label="CreditKlick Core Engine">
          <div className={h.hubHalo} aria-hidden="true" />
          <div className={h.hubRing} aria-hidden="true" />
          <div className={h.hubEclipse} aria-hidden="true" />
          <span className={h.hubWordmark}>Credit<span>Klick</span></span>
          <span className={h.hubPill}>
            <i aria-hidden="true" /> 8 services synced
          </span>
        </div>
        <div className={cx(h.boardCol, h.boardRight)}>
          {RIGHT_NODES.map((node, i) => (
            <NodeCard key={node.title} node={node} inner={i === 1 || i === 2} />
          ))}
        </div>
      </div>

      {/* Tablet & phone: the same eight services as crisp white cards */}
      <div className={cx(ed.grid, h.serviceCards)}>
        {[...LEFT_NODES, ...RIGHT_NODES].map((node) => {
          const { Icon } = node;
          return (
            <Link key={node.title} href={node.href} className={h.serviceMobileCard}>
              <div className={h.serviceTop}>
                <span className={h.nodeIcon}><Icon aria-hidden="true" /></span>
                <span className={h.serviceMobileTag}>{node.tag}</span>
              </div>
              <h3 className={h.serviceMobileTitle}>{node.title}</h3>
              <p className={h.serviceMobileDesc}>{node.desc}</p>
              <span className={h.serviceMobileLink}>
                Learn more <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className={h.servicesFoot}>
        <p className={h.servicesLine}>
          End-to-end support, from the first counselling call to the day you are{" "}
          <span className={h.servicesAccent}>finally debt free.</span>
        </p>
        <ul className={h.servicesBadges}>
          {SERVICE_BADGES.map(({ Icon, label }) => (
            <li key={label} className={h.servicesBadge}>
              <Icon aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

const STEPS = [
  {
    title: "Verify your mobile",
    text: "Enter your mobile number and confirm it with a one-time password. No paperwork, no branch visit.",
    Scene: VerifyScene,
  },
  {
    title: "Give consent, we fetch your report",
    text: "With your explicit consent we pull your credit report from CRIF High Mark. Your own check never lowers your score.",
    Scene: ConsentScene,
  },
  {
    title: "Get your plan",
    text: "See your score, the factors behind it and the exact steps that will move it — then track your progress.",
    Scene: PlanScene,
  },
];

export function HomeHowItWorks() {
  return (
    <Section tone="beige" id="how-it-works">
      <SectionHeader
        eyebrow="How it works"
        title="Your score, explained in"
        accent="three steps."
      />
      <ol className={sp.grid}>
        {STEPS.map(({ title, text, Scene }, i) => (
          <li key={title} className={sp.cell}>
            <span className={sp.index}>
              <span className={sp.indexNum}>{i + 1}</span>Step
            </span>
            <h3 className={sp.title}>{title}</h3>
            <p className={sp.text}>{text}</p>
            <div className={sp.scene} role="img" aria-label={`Example: ${title.toLowerCase()}`}>
              <Scene />
            </div>
          </li>
        ))}
      </ol>
      <div className={cx(ed.actions, ed.actionsCenter)} style={{ marginTop: 40 }}>
        <EdButton href="/credit-score">Start my free check</EdButton>
      </div>
    </Section>
  );
}

const APP_POINTS = [
  "Your score and full CRIF report, always in your pocket",
  "Due-date reminders before a late payment hurts your score",
  "Track every loan and card, and raise disputes in one tap",
  "Talk to a credit advisor without leaving the app",
];

export function HomeApp() {
  return (
    <Section tone="dark" id="app">
      <div className={h.appGrid}>
        <div>
          <SectionHeader
            align="left"
            onDark
            eyebrow="The CreditKlick app"
            title="Your credit health,"
            accent="on your phone."
            subtitle="Everything on the website, plus reminders and live tracking. Free on Android."
          />
          <ul className={h.appList}>
            {APP_POINTS.map((p) => (
              <li key={p} className={h.appItem}>
                <Check aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <div className={h.appGet}>
            <EdButton href={PLAY_STORE_URL} variant="light" external>
              Get it on Google Play <ArrowRight size={16} aria-hidden="true" />
            </EdButton>
            <div className={h.qr}>
              <Image src="/images/qrcode.jpg" alt="QR code to download the CreditKlick app" width={64} height={64} />
              <span>Scan to<br />download</span>
            </div>
          </div>
        </div>
        <div className={h.appVisual}>
          <Image src="/images/App.webp" alt="CreditKlick app screens" width={840} height={840} sizes="(max-width: 768px) 90vw, 420px" />
        </div>
      </div>
    </Section>
  );
}

export function HomeSecurity() {
  return (
    <Section id="security">
      <SectionHeader
        eyebrow="Security & privacy"
        title="Your data is handled"
        accent="like a bank would."
        subtitle="We only fetch your report with your consent, encrypt it, and never sell your number or financial details. You can withdraw consent at any time."
      />
      <SecurityMaskingBoard />
      <div className={h.tags}>
        {ACCREDITATIONS.map((a) => (
          <span key={a} className={ed.tag}>{a}</span>
        ))}
      </div>
      <div className={cx(ed.actions, ed.actionsCenter)} style={{ marginTop: 28 }}>
        <Link href="/privacy-policy" className={ed.textLink}>
          Read our privacy policy <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </Section>
  );
}
