'use client';

import React from "react";
import {
    ShieldCheck,
    TrendingUp,
    CheckCircle2,
    ArrowRight,
    Building2,
    UserCheck,
    Check,
    Clock,
    ShieldAlert,
    Search,
    CreditCard,
    Landmark,
    Fingerprint,
    Activity,
    MapPin,
    Loader2,
    FileSearch,
} from "lucide-react";
import { Section, SectionHeader, EdButton, ed, cx } from "@/components/editorial";
import legacy from "./RefinePage.module.css";
import s from "./Refine.module.css";
import { RefineScoreChart } from "./RefineScoreChart";

// ─────────────────────────── content (unchanged copy) ───────────────────────────

interface ErrorItem {
    id: string;
    title: string;
    desc: string;
    fix: string;
    iconType: "clock" | "shield" | "scan" | "radar" | "card" | "bank";
}

const ERROR_ITEMS: ErrorItem[] = [
    { id: "dpd", title: "Wrong DPD & Late Payments", desc: "Banks mistakenly reporting 30+, 60+, or 90+ Days Past Due (DPD) on accounts that were cleared on time.", fix: "Deleted via Bureau Dispute", iconType: "clock" },
    { id: "settled", title: "Settled / Written-Off Status", desc: "Settled accounts remain toxic on your report for 7 years. Lenders treat settlement as a partial default.", fix: "Rectified to Closed / Clean NOC", iconType: "shield" },
    { id: "identity", title: "PAN & Identity Mix-ups", desc: "A clerical error by a lender linking someone else's default, overdue loan, or card to your PAN or Aadhaar.", fix: "Complete Bureau Scrub & De-link", iconType: "scan" },
    { id: "inquiry", title: "Unauthorized Hard Inquiries", desc: "Aggressive DSA agents or unapproved lenders pulling your credit report repeatedly, dragging your score down.", fix: "Fraudulent Inquiries Removed", iconType: "radar" },
    { id: "zombie", title: "Zombie Overdue on Closed Cards", desc: "Cards closed years ago showing residual interest or annual fee dues that silently destroy your credit score.", fix: "Zero-Due Bank NOC Procured", iconType: "card" },
    { id: "loan-status", title: "Wrong Loan Account Status", desc: "Fully repaid vehicle, personal, or education loans still reported as 'Active' or 'Overdue' by banks.", fix: "Updated to 'Closed with 0 Overdue'", iconType: "bank" },
];

const PROCESS_STEPS = [
    { step: "01", title: "4-Bureau Forensic Audit", desc: "We analyze your official reports across CIBIL, Experian, Equifax, and CRIF to isolate every clerical error, wrong DPD, and damaging remark." },
    { step: "02", title: "RBI-Compliant Dispute Filing", desc: "Our regulatory team drafts formal legal notices and Section 17 dispute petitions backed by RBI Banking Ombudsman guidelines." },
    { step: "03", title: "Bank Nodal Escalation", desc: "We follow up directly with bank Principal Nodal Officers (PNO) and legal desks to ensure wrongful tags are deleted and clean NOCs issued." },
    { step: "04", title: "Bureau Correction & 750+ Score", desc: "Bureaus reflect your clean records. Your credit score jumps by an average of 78+ points, unlocking low-interest personal & home loans." },
];

const SUCCESS_STORIES = [
    { name: "Vikram Sharma", city: "Delhi NCR", before: 585, after: 768, time: "65 Days", quote: "HDFC reported 90 DPD on an auto loan I had already paid. CreditKlick escalated directly to the Nodal Desk. Remarks were deleted and my score jumped to 768! Got my ₹45L home loan sanctioned at 8.40%.", outcome: "Approved for ₹45L Home Loan" },
    { name: "Pooja Hegde", city: "Bengaluru", before: 610, after: 780, time: "80 Days", quote: "An old ICICI credit card had a 'Settled' tag from 2021. No bank would give me a business loan. CreditKlick negotiated a clean NOC and converted it to 'Closed'. My score is now 780.", outcome: "Unlocked ₹15L Business Credit" },
    { name: "Rahul Verma", city: "Mumbai", before: 630, after: 792, time: "45 Days", quote: "There were 14 hard inquiries that I never applied for, plus a mismatched personal loan on my PAN. The Credit Refine Guru handled the disputes seamlessly. Everything was cleared within 6 weeks.", outcome: "Axis Bank Neo Card with ₹3L limit" },
];

const FAQS = [
    { q: "What exactly is CreditKlick Credit Refine™?", a: "Credit Refine is CreditKlick's specialized credit improvement service that audits your official credit reports across all 4 RBI-licensed bureaus (CIBIL, Experian, Equifax, CRIF), identifies false or negative remarks, and provides assisted dispute filing with banks to restore your credit health." },
    { q: "How does Credit Refine improve my score to 750+?", a: "Over 80% of poor credit scores in India are caused by inaccurate bureau reporting, wrong DPDs (Days Past Due), duplicate loan accounts, or unresolved settlement tags. Our dedicated Credit Gurus prepare formal challenges under RBI regulations to rectify these errors. As banks update bureau records, your score naturally rebounds." },
    { q: "How much time does it take to see results?", a: "Under RBI guidelines, credit bureaus and banks must resolve credit disputes within 30 days. Most of our clients see substantial score increases (average 50 to 90 points) within 45 to 90 days." },
    { q: "Which plan is best for Credit Refine?", a: "Our PRO plan is specifically designed for Credit Refine. It gives you a dedicated 1-on-1 human Credit Guru, assisted dispute filing for wrong remarks and DPDs, overdue status rectification, and continuous monthly monitoring." },
    { q: "Is Credit Refine 100% legal and RBI compliant?", a: "Yes, absolutely. We operate in strict compliance with the Credit Information Companies (Regulation) Act, 2005 (CICRA) and RBI Banking Ombudsman guidelines. We challenge genuine errors and negotiate lawful bank settlements." },
];

const TRUST = [
    { Icon: ShieldCheck, label: "100% RBI & CICRA Compliant" },
    { Icon: TrendingUp, label: "Avg. +78 Points in 60-90 Days" },
    { Icon: Building2, label: "All 4 RBI Bureaus Covered" },
    { Icon: UserCheck, label: "Dedicated Credit Guru" },
];

// ─────────────────────────── pieces ───────────────────────────

/* Animated icons kept from the previous design (styles live in RefinePage.module.css) */
function RenderAnimatedIcon({ type }: { type: ErrorItem["iconType"] }) {
    switch (type) {
        case "clock":
            return <div className={`${legacy.animIconBox} ${legacy.animBoxClock}`}><Clock className={legacy.animSvgClock} size={22} /><span className={legacy.animPulseRing} /></div>;
        case "shield":
            return <div className={`${legacy.animIconBox} ${legacy.animBoxShield}`}><ShieldAlert className={legacy.animSvgShield} size={22} /><span className={legacy.animRadarWave} /></div>;
        case "scan":
            return <div className={`${legacy.animIconBox} ${legacy.animBoxScan}`}><Fingerprint className={legacy.animSvgScan} size={22} /><span className={legacy.animLaserBeam} /></div>;
        case "radar":
            return <div className={`${legacy.animIconBox} ${legacy.animBoxRadar}`}><Search className={legacy.animSvgRadar} size={22} /><span className={legacy.animRadarSweep} /></div>;
        case "card":
            return <div className={`${legacy.animIconBox} ${legacy.animBoxCard}`}><CreditCard className={legacy.animSvgCard} size={22} /><span className={legacy.animCardShine} /></div>;
        case "bank":
            return <div className={`${legacy.animIconBox} ${legacy.animBoxBank}`}><Landmark className={legacy.animSvgBank} size={22} /><CheckCircle2 className={legacy.animCheckBadge} size={13} /></div>;
        default:
            return <Activity size={22} />;
    }
}

/* Hero visual: one sample dispute case moving through the four stages */
const CASE_STAGES = [
    { label: "Report audit", note: "2 errors found", state: "done" },
    { label: "Dispute filed", note: "With the bureau", state: "done" },
    { label: "Bank nodal escalation", note: "Awaiting bank reply", state: "active" },
    { label: "Bureau update", note: "Score recalculated", state: "next" },
] as const;

function CaseTracker() {
    return (
        <div className={s.tracker} aria-hidden="true">
            <div className={s.trackerHead}>
                <span className={s.trackerLabel}>Dispute case · CK-2481</span>
                <span className={s.sample}>Sample</span>
            </div>

            <div className={s.trackerIssue}>
                <span className={s.issueIcon}><FileSearch /></span>
                <span>
                    <span className={s.issueTitle}>Wrong 90 DPD on a closed auto loan</span>
                    <span className={s.issueMeta}>Reported by lender · account closed on time</span>
                </span>
            </div>

            <ol className={s.stages}>
                {CASE_STAGES.map((st, i) => (
                    <li key={st.label} className={cx(s.stage, s[`stage_${st.state}`])} style={{ "--i": i } as React.CSSProperties}>
                        <span className={s.stageDot}>
                            {st.state === "done" ? <Check /> : st.state === "active" ? <Loader2 className={s.spin} /> : <span className={s.stageNum}>{i + 1}</span>}
                        </span>
                        <span className={s.stageText}>
                            <span className={s.stageLabel}>{st.label}</span>
                            <span className={s.stageNote}>{st.note}</span>
                        </span>
                    </li>
                ))}
            </ol>

            <div className={s.trackerScore}>
                <span className={s.scoreLabel}>Score</span>
                <span className={s.scoreFrom}>585</span>
                <ArrowRight className={s.scoreArrow} />
                <span className={s.scoreTo}>768</span>
                <span className={s.scoreDelta}>+183</span>
            </div>
        </div>
    );
}

const pct = (v: number) => ((v - 300) / 600) * 100;
const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

// ─────────────────────────── page ───────────────────────────

export default function RefinePage() {
    return (
        <>
            {/* ── 1. Hero ── */}
            <section className={s.hero}>
                <div className={s.heroInner}>
                    <div className={s.heroCopy}>
                        <span className={s.eyebrow}>
                            <ShieldCheck aria-hidden="true" /> Credit Refine™ · Credit score improvement
                        </span>
                        <h1 className={s.h1}>
                            Fix bureau errors. <span className={s.accent}>Recover your score to 750+.</span>
                        </h1>
                        <p className={s.lead}>
                            India&apos;s trusted RBI-compliant credit improvement &amp; dispute resolution service. Our Credit Gurus
                            handle the paperwork and bank follow-ups to delete wrong DPDs, settlement tags, and unauthorized inquiries.
                        </p>
                        <div className={s.ctas}>
                            <EdButton href="/credit-score">
                                Check credit score free <ArrowRight size={16} aria-hidden="true" />
                            </EdButton>
                            <EdButton href="/pricing" variant="outline">View Refine plans</EdButton>
                        </div>
                        <ul className={s.trust}>
                            {TRUST.map(({ Icon, label }) => (
                                <li key={label} className={s.trustItem}>
                                    <Icon aria-hidden="true" />
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <CaseTracker />
                </div>
            </section>

            {/* ── 2. Recovery chart ── */}
            <Section tone="beige" id="recovery">
                <SectionHeader eyebrow="Sample recovery" title="What a refine journey" accent="looks like." />
                <RefineScoreChart />
            </Section>

            {/* ── 3. What we fix ── */}
            <Section id="errors">
                <SectionHeader
                    eyebrow="What we fix"
                    title="Damaging credit report errors,"
                    accent="solved."
                    subtitle="Over 1 in 4 credit reports in India contain bank reporting errors that drag your score down. Credit Refine systematically fixes these:"
                />
                <div className={cx(ed.grid, ed.grid3)}>
                    {ERROR_ITEMS.map((item) => (
                        <div key={item.id} className={cx(ed.cell, s.errorCell)}>
                            <RenderAnimatedIcon type={item.iconType} />
                            <h3 className={ed.cellTitle}>{item.title}</h3>
                            <p className={ed.cellText}>{item.desc}</p>
                            <span className={s.fix}><Check aria-hidden="true" /> {item.fix}</span>
                        </div>
                    ))}
                </div>
            </Section>

            {/* ── 4. How it works ── */}
            <Section tone="beige" id="how-it-works">
                <SectionHeader
                    eyebrow="Simple process"
                    title="How Credit Refine"
                    accent="works."
                    subtitle="A transparent, legally backed dispute engine designed to get bank errors corrected fast."
                />
                <ol className={s.steps}>
                    {PROCESS_STEPS.map((st, i) => (
                        <li key={st.step} className={s.step} style={{ "--i": i } as React.CSSProperties}>
                            <span className={s.stepNum}>{st.step}</span>
                            <h3 className={s.stepTitle}>{st.title}</h3>
                            <p className={s.stepText}>{st.desc}</p>
                        </li>
                    ))}
                </ol>
            </Section>

            {/* ── 5. Success stories ── */}
            <Section id="stories">
                <SectionHeader
                    eyebrow="Success stories"
                    title="Real borrowers."
                    accent="Real score growth."
                    subtitle="Verified stories of Indian borrowers who resolved credit errors and secured their dream loan terms."
                />
                <div className={s.stories}>
                    {SUCCESS_STORIES.map((st) => (
                        <figure key={st.name} className={s.story}>
                            <div className={s.storyOutcome}>
                                <div className={s.storyTop}>
                                    <span className={s.storyTime}>In {st.time.toLowerCase()}</span>
                                    <span className={s.storyDelta}>+{st.after - st.before} pts</span>
                                </div>
                                <div className={s.storyScores}>
                                    <span className={s.storyFrom}>{st.before}</span>
                                    <span className={s.storyArrow} aria-hidden="true">→</span>
                                    <span className={s.storyTo}>{st.after}</span>
                                </div>
                                <div
                                    className={s.track}
                                    role="img"
                                    aria-label={`Score went from ${st.before} to ${st.after} on a 300 to 900 scale`}
                                    style={{ "--from": `${pct(st.before)}%`, "--to": `${pct(st.after)}%` } as React.CSSProperties}
                                >
                                    <span className={s.trackFill} />
                                    <span className={cx(s.marker, s.markerFrom)} />
                                    <span className={cx(s.marker, s.markerTo)} />
                                </div>
                            </div>
                            <blockquote className={s.storyQuote}>{st.quote}</blockquote>
                            <span className={s.storyResult}><CheckCircle2 aria-hidden="true" /> {st.outcome}</span>
                            <figcaption className={s.storyBy}>
                                <span className={s.avatar} aria-hidden="true">{initials(st.name)}</span>
                                <span>
                                    <span className={s.storyName}>{st.name}</span>
                                    <span className={s.storyCity}><MapPin aria-hidden="true" /> {st.city}</span>
                                </span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </Section>

            {/* ── 6. FAQ ── */}
            <Section tone="beige" id="faq">
                <SectionHeader
                    eyebrow="FAQ"
                    title="Frequently asked"
                    accent="questions."
                    subtitle="Got questions? Here is how Credit Refine helps you legally repair and elevate your score."
                />
                <div className={s.faq}>
                    {FAQS.map((f, i) => (
                        <details key={f.q} className={s.faqItem} open={i === 0}>
                            <summary className={s.faqQ}>
                                {f.q}
                                <span className={s.faqIcon} aria-hidden="true" />
                            </summary>
                            <p className={s.faqA}>{f.a}</p>
                        </details>
                    ))}
                </div>
                <div className={cx(ed.actions, ed.actionsCenter)} style={{ marginTop: 36 }}>
                    <EdButton href="/credit-score">
                        Start with a free credit check <ArrowRight size={16} aria-hidden="true" />
                    </EdButton>
                </div>
            </Section>
        </>
    );
}
