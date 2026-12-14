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

// Connector paths in a 1000 x 480 box (stretched to the board): card edge -> short run -> hub
// Cards are inset 2% from the sides and 16px top/bottom, so their centres sit at y 62 / 181 / 299 / 418
const LEFT_TRACES = [
  "M 280 62 H 350 L 425 205",
  "M 300 181 H 360 L 425 230",
  "M 300 299 H 360 L 425 250",
  "M 280 418 H 350 L 425 275",
];
const RIGHT_TRACES = [
  "M 720 62 H 650 L 575 205",
  "M 700 181 H 640 L 575 230",
  "M 700 299 H 640 L 575 250",
  "M 720 418 H 650 L 575 275",
];
// Small accent bars sitting on the straight run of each trace
const ACCENTS = [
  { x: 304, y: 59 },
  { x: 322, y: 178 },
  { x: 322, y: 296 },
  { x: 304, y: 415 },
];

function CircuitTraces() {
  const all = [...LEFT_TRACES, ...RIGHT_TRACES];
  return (
    <svg className={h.traces} viewBox="0 0 1000 480" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {all.map((d) => (
        <path key={`bg-${d}`} d={d} className={h.traceBg} vectorEffect="non-scaling-stroke" />
      ))}
      {all.map((d) => (
        <path key={`fx-${d}`} d={d} className={h.tracePulse} vectorEffect="non-scaling-stroke" />
      ))}
      {ACCENTS.flatMap(({ x, y }) => [
        <rect key={`l-${x}-${y}`} x={x} y={y} width="18" height="6" rx="1" className={h.traceAccent} />,
        <rect key={`r-${x}-${y}`} x={1000 - x - 18} y={y} width="18" height="6" rx="1" className={h.traceAccent} />,
      ])}
    </svg>
  );
}

function NodeCard({ node, inner }: { node: ServiceNode; inner: boolean }) {
  const { Icon } = node;
  return (
    <Link href={node.href} className={cx(h.node, inner && h.nodeInner)}>
      <span className={cx(h.bracket, h.bracketTl)} aria-hidden="true" />
      <span className={cx(h.bracket, h.bracketBr)} aria-hidden="true" />
      <span className={ed.iconBox}><Icon aria-hidden="true" /></span>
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
    <Section id="services">
      <SectionHeader
        eyebrow="How CreditKlick helps you"
        title="Everything between a low score and"
        accent="a loan approval."
        subtitle="Eight integrated services, each tackling one specific reason your credit is holding you back."
      />

      {/* Desktop: circuit map, four services each side wired into the CreditKlick hub */}
      <div className={h.board}>
        <CircuitTraces />
        <div className={cx(h.boardCol, h.boardLeft)}>
          {LEFT_NODES.map((node, i) => (
            <NodeCard key={node.title} node={node} inner={i === 1 || i === 2} />
          ))}
        </div>
        <div className={h.hub}>
          <Image src="/images/CK.png" alt="CreditKlick" width={120} height={60} className={h.hubLogo} />
        </div>
        <div className={cx(h.boardCol, h.boardRight)}>
          {RIGHT_NODES.map((node, i) => (
            <NodeCard key={node.title} node={node} inner={i === 1 || i === 2} />
          ))}
        </div>
      </div>

      {/* Tablet & phone: the same eight services as cards */}
      <div className={cx(ed.grid, h.serviceCards)}>
        {[...LEFT_NODES, ...RIGHT_NODES].map((node) => {
          const { Icon } = node;
          return (
            <Link key={node.title} href={node.href} className={ed.cell}>
              <div className={h.serviceTop}>
                <span className={ed.iconBox}><Icon aria-hidden="true" /></span>
                <span className={cx(ed.tag, ed.tagBrand)}>{node.tag}</span>
              </div>
              <h3 className={ed.cellTitle}>{node.title}</h3>
              <p className={ed.cellText}>{node.desc}</p>
              <span className={cx(ed.textLink, ed.cellFoot)}>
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
