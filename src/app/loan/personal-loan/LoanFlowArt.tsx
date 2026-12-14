"use client"

/**
 * Animated SVG art for /loan/personal-loan, tied to the real Great.Cards flow:
 *   form → CreditKlick backend (secure) → BRE Basic / Advanced → lenders → offers back to the user.
 *
 *   HeroFlowArt     hero: the user's live form values travel to lenders and offers come back
 *   CheckingArt     while /loans/offers runs: radar sweep, progress follows the backend stages
 *   LenderMatchMap  results: every lender that wants to lend, drawn from the backend response
 *   UpgradeArt      Basic → priced offers: lock opens, rate tag slides out
 *   ImproveArt      no offers: bars and arrow rising
 *
 * CSS keyframes + SMIL only (no canvas, no extra deps). prefers-reduced-motion freezes everything.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Landmark, XCircle } from 'lucide-react'
import a from './LoanFlowArt.module.css'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
const inr = (n?: number) => (typeof n === 'number' && isFinite(n) ? `₹${Math.round(n).toLocaleString('en-IN')}` : '—')
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/* ───────────────────────────── shared bits ───────────────────────────── */

function ShieldGlyph({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 -13 L11 -8.5 V0.5 C11 7.5 6 11.5 0 14 C-6 11.5 -11 7.5 -11 0.5 V-8.5 Z" fill="#fff" />
            <path d="M-4.5 0.5 L-1 4 L5.5 -3" fill="none" stroke="var(--ed-brand)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={a.shieldTick} />
        </g>
    )
}

/** A dot that rides a path once per `dur`, visible only between t0 and t1 (fractions of the loop). */
function Packet({ d, dur, t0, t1, reverse, color, r = 3.2, begin = 0 }: {
    d: string; dur: number; t0: number; t1: number; reverse?: boolean; color: string; r?: number; begin?: number
}) {
    const k = (n: number) => Math.min(1, Math.max(0, n)).toFixed(3)
    const kp = reverse ? '1;1;0;0' : '0;0;1;1'
    return (
        <circle r={r} fill={color} opacity="0">
            <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={d}
                keyPoints={kp} keyTimes={`0;${k(t0)};${k(t1)};1`} calcMode="linear" />
            <animate attributeName="opacity" dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite"
                values="0;0;1;1;0;0" keyTimes={`0;${k(t0 - 0.001)};${k(t0)};${k(t1)};${k(t1 + 0.001)};1`} />
        </circle>
    )
}

/* ───────────────────────────── 1 · hero flow ───────────────────────────── */

const HERO_LENDERS = [
    { code: 'PB', name: 'Private bank', ok: true },
    { code: 'NB', name: 'Leading NBFC', ok: true },
    { code: 'SF', name: 'Small finance', ok: false },
    { code: 'DL', name: 'Digital lender', ok: true },
    { code: 'PS', name: 'PSU bank', ok: true },
]
const HERO_LOOP = 7
const EMP_SHORT: Record<string, string> = { salaried: 'Salaried', self_employed: 'Self-employed', student: 'Student' }

export function HeroFlowArt({ amount, tenure, employment, income }: {
    amount: number; tenure: number; employment?: string; income?: number
}) {
    const reduce = useReducedMotion()
    const ys = HERO_LENDERS.map((_, i) => 30 + i * 46)
    const hubX = 252, hubY = 122
    const paths = ys.map((y) => `M${hubX + 30} ${hubY} C ${hubX + 78} ${hubY}, ${hubX + 72} ${y}, 356 ${y}`)
    const youPath = `M166 ${hubY} L${hubX - 30} ${hubY}`
    const okCount = HERO_LENDERS.filter((l) => l.ok).length
    const sub = [employment ? EMP_SHORT[employment] : null, income && income >= 1000 ? `${inr(income)}/mo` : null].filter(Boolean).join(' · ')

    return (
        <svg viewBox="0 0 520 248" className={a.hero} role="img"
            aria-label="Your details go securely through CreditKlick to several banks and NBFCs, and the ones that can lend send offers back">
            <defs>
                <pattern id="plDots" width="14" height="14" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="1" fill="#0f172a" opacity="0.06" />
                </pattern>
                <linearGradient id="plHub" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="var(--ed-brand-dot)" />
                    <stop offset="1" stopColor="var(--ed-brand-deep)" />
                </linearGradient>
            </defs>
            <rect x="0" y="0" width="520" height="248" fill="url(#plDots)" />

            {/* links */}
            <path d={youPath} className={a.link} />
            <path d={youPath} className={a.flow} />
            {paths.map((d, i) => (
                <g key={i}>
                    <path d={d} className={a.link} />
                    <path d={d} className={cx(a.flow, !HERO_LENDERS[i].ok && a.flowMuted)} style={{ animationDelay: `${i * -0.2}s` }} />
                </g>
            ))}

            {/* packets: out to every lender, back from the ones that can lend, then to the user */}
            {!reduce && (
                <g>
                    <Packet d={youPath} dur={HERO_LOOP} t0={0.02} t1={0.1} color="var(--ed-brand)" />
                    {paths.map((d, i) => (
                        <Packet key={`o${i}`} d={d} dur={HERO_LOOP} t0={0.12 + i * 0.012} t1={0.27 + i * 0.012} color="var(--ed-brand)" />
                    ))}
                    {paths.map((d, i) => HERO_LENDERS[i].ok && (
                        <Packet key={`b${i}`} d={d} dur={HERO_LOOP} t0={0.44 + i * 0.012} t1={0.58 + i * 0.012} reverse color="var(--ed-success)" />
                    ))}
                    <Packet d={youPath} dur={HERO_LOOP} t0={0.62} t1={0.7} reverse color="var(--ed-success)" r={4} />
                </g>
            )}

            {/* you */}
            <g className={a.youCard}>
                <rect x="10" y="66" width="156" height="112" rx="6" className={a.card} />
                <circle cx="36" cy="94" r="14" className={a.avatarBg} />
                <circle cx="36" cy="90" r="4.6" fill="var(--ed-brand)" />
                <path d="M27.5 103 C28.5 97.5 32 95.5 36 95.5 C40 95.5 43.5 97.5 44.5 103" fill="var(--ed-brand)" />
                <text x="58" y="90" className={a.mono9}>YOUR REQUEST</text>
                <text x="58" y="104" className={a.label12}>{tenure} months</text>
                <line x1="20" y1="118" x2="156" y2="118" className={a.hair} />
                <text x="20" y="142" className={a.amount}>{inr(amount)}</text>
                <text x="20" y="162" className={a.mono9}>{sub || 'Personal loan'}</text>
                <g className={a.offersPill}>
                    <rect x="92" y="54" width="82" height="22" rx="11" fill="var(--ed-success)" />
                    <text x="133" y="69" textAnchor="middle" className={a.pillText}>{okCount} offers ✓</text>
                </g>
            </g>

            {/* hub */}
            <g>
                <circle cx={hubX} cy={hubY} r="42" className={a.hubRing} />
                <circle cx={hubX} cy={hubY} r="30" fill="url(#plHub)" className={a.hubCore} />
                <ShieldGlyph x={hubX} y={hubY} />
                <text x={hubX} y={hubY + 60} textAnchor="middle" className={a.mono9}>CREDITKLICK</text>
                <text x={hubX} y={hubY + 73} textAnchor="middle" className={a.mono9Faint}>ENCRYPTED CHECK</text>
            </g>

            {/* lenders */}
            {HERO_LENDERS.map((l, i) => (
                <g key={l.code} className={cx(a.lender, !l.ok && a.lenderNo)} style={{ '--i': i } as React.CSSProperties}>
                    <rect x="356" y={ys[i] - 17} width="158" height="34" rx="5" className={a.card} />
                    <rect x="364" y={ys[i] - 11} width="22" height="22" rx="3" className={a.avatarBg} />
                    <text x="375" y={ys[i] + 3.5} textAnchor="middle" className={a.code}>{l.code}</text>
                    <text x="394" y={ys[i] - 1} className={a.label11}>{l.name}</text>
                    <rect x="394" y={ys[i] + 5} width={l.ok ? 46 : 34} height="4" rx="2" className={a.bar} />
                    <g className={a.verdict} style={{ transformOrigin: `494px ${ys[i]}px` }}>
                        <circle cx="494" cy={ys[i]} r="8.5" fill={l.ok ? 'var(--ed-success)' : '#ef4444'} />
                        {l.ok
                            ? <path d={`M490 ${ys[i]} l2.8 2.8 l5 -5.2`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            : <path d={`M490.8 ${ys[i] - 3.2} l6.4 6.4 M497.2 ${ys[i] - 3.2} l-6.4 6.4`} stroke="#fff" strokeWidth="2" strokeLinecap="round" />}
                    </g>
                </g>
            ))}
        </svg>
    )
}

/* ───────────────────────────── 2 · checking radar ───────────────────────────── */

const RADAR = [
    { a: -60, r: 78 }, { a: -18, r: 54 }, { a: 22, r: 80 }, { a: 64, r: 58 },
    { a: 118, r: 78 }, { a: 160, r: 52 }, { a: 200, r: 80 }, { a: 250, r: 60 },
]

/** stage: 0 securing · 1 checking eligibility · 2 pricing / matching · 3 sorting */
export function CheckingArt({ stage }: { stage: number }) {
    const c = { x: 130, y: 100 }
    const pts = RADAR.map((p) => {
        const rad = (p.a * Math.PI) / 180
        return { x: c.x + Math.cos(rad) * p.r, y: c.y + Math.sin(rad) * p.r, delay: (((p.a + 90) % 360 + 360) % 360) / 360 * 2.4 }
    })
    const progress = Math.min(4, stage + 1) * 25
    return (
        <svg viewBox="0 0 260 200" className={a.radar} aria-hidden="true">
            <defs>
                <linearGradient id="plSweep" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="var(--ed-brand)" stopOpacity="0" />
                    <stop offset="1" stopColor="var(--ed-brand)" stopOpacity="0.28" />
                </linearGradient>
            </defs>
            {[30, 56, 82].map((r) => <circle key={r} cx={c.x} cy={c.y} r={r} className={cx(a.ring, r === 82 && a.ringDash)} />)}
            <line x1={c.x - 92} y1={c.y} x2={c.x + 92} y2={c.y} className={a.hair} />
            <line x1={c.x} y1={c.y - 92} x2={c.x} y2={c.y + 92} className={a.hair} />

            <g className={a.sweep} style={{ transformOrigin: `${c.x}px ${c.y}px` }}>
                <path d={`M${c.x} ${c.y} L${c.x} ${c.y - 82} A82 82 0 0 1 ${c.x + 82 * Math.sin(Math.PI / 4)} ${c.y - 82 * Math.cos(Math.PI / 4)} Z`} fill="url(#plSweep)" />
            </g>

            {pts.map((p, i) => (
                <line key={`l${i}`} x1={c.x} y1={c.y} x2={p.x} y2={p.y} pathLength={1}
                    className={cx(a.radarLink, stage >= 1 && a.radarLinkOn)} style={{ transitionDelay: `${i * 0.12}s` }} />
            ))}
            {pts.map((p, i) => (
                <g key={`d${i}`}>
                    <circle cx={p.x} cy={p.y} r="5" className={a.ping} style={{ animationDelay: `${p.delay}s`, transformOrigin: `${p.x}px ${p.y}px` }} />
                    <circle cx={p.x} cy={p.y} r="5" className={cx(a.blip, stage >= 2 && a.blipOn)} style={{ transitionDelay: `${i * 0.15}s` }} />
                    <rect x={p.x - 9} y={p.y + 8} width="18" height="3" rx="1.5" className={cx(a.blipBar, stage >= 3 && a.blipBarOn)} style={{ transitionDelay: `${i * 0.08}s` }} />
                </g>
            ))}

            <circle cx={c.x} cy={c.y} r="22" fill="#fff" stroke="var(--ed-line)" />
            <circle cx={c.x} cy={c.y} r="22" pathLength={100} className={a.progress}
                style={{ strokeDashoffset: 100 - progress, transform: 'rotate(-90deg)', transformOrigin: `${c.x}px ${c.y}px` }} />
            <g className={cx(a.lock, stage >= 1 && a.lockShut)}>
                <path d={`M${c.x - 5.5} ${c.y - 1} V${c.y - 5} a5.5 5.5 0 0 1 11 0 V${c.y - 1}`} className={a.shackle} />
                <rect x={c.x - 8} y={c.y - 2} width="16" height="12" rx="2.5" fill="var(--ed-brand)" />
                <circle cx={c.x} cy={c.y + 3.5} r="1.6" fill="#fff" />
            </g>
        </svg>
    )
}

/* ───────────────────────────── 3 · lender match map ───────────────────────────── */

export interface MapLender {
    offerId: number
    lenderName: string
    lenderImage?: string
    lenderCategory?: string
    approvalText?: string
    /** one short figure for the chip: "10.99% p.a." or "Up to ₹5L" */
    figure?: string
}

const toneOf = (t?: string) => {
    const k = (t || '').split(' ')[0]?.toLowerCase()
    return k === 'excellent' || k === 'high' ? 'good' : k === 'medium' ? 'mid' : k === 'low' ? 'low' : 'neutral'
}
const TONE_COLOR: Record<string, string> = { good: 'var(--ed-success)', mid: '#d97706', low: '#94a3b8', neutral: 'var(--ed-brand)' }

function MapLogo({ src, name }: { src?: string; name: string }) {
    const [broken, setBroken] = useState(false)
    return (
        <span className={a.mapLogo}>
            {src && !broken
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
                : <b>{initials(name) || <Landmark />}</b>}
        </span>
    )
}

export function LenderMatchMap({ lenders, rejectedCount, amount, tenure, basic, onPick, onShowRejected }: {
    lenders: MapLender[]; rejectedCount: number; amount?: number; tenure?: number; basic: boolean
    onPick: (offerId: number) => void; onShowRejected: () => void
}) {
    const reduce = useReducedMotion()
    const wrapRef = useRef<HTMLDivElement>(null)
    const youRef = useRef<HTMLDivElement>(null)
    const chipRefs = useRef<(HTMLButtonElement | null)[]>([])
    const [geo, setGeo] = useState<{ w: number; h: number; paths: { d: string; tone: string }[] }>({ w: 0, h: 0, paths: [] })

    // Lenders alternate left / right of the hub on wide screens; on phones they sit below it
    const left = lenders.filter((_, i) => i % 2 === 0)
    const right = lenders.filter((_, i) => i % 2 === 1)

    const measure = useCallback(() => {
        const wrap = wrapRef.current, you = youRef.current
        if (!wrap || !you) return
        const W = wrap.getBoundingClientRect()
        const Y = you.getBoundingClientRect()
        const yc = { x: Y.left + Y.width / 2 - W.left, y: Y.top + Y.height / 2 - W.top }
        const paths = lenders.map((l, i) => {
            const el = chipRefs.current[i]
            if (!el) return null
            const r = el.getBoundingClientRect()
            const cy = r.top + r.height / 2 - W.top
            const isLeft = r.left + r.width / 2 - W.left < yc.x
            const ex = isLeft ? r.right - W.left : r.left - W.left
            // phone layout: the chip sits under the hub (columns overlap it horizontally)
            const below = !(r.right <= Y.left + 1 || r.left >= Y.right - 1)
            let d: string
            if (below) {
                // phone: drop down from the hub, then turn into the chip's inner edge
                const sx = yc.x, sy = Y.bottom - W.top
                d = `M${sx} ${sy} C ${sx} ${cy}, ${sx} ${cy}, ${ex} ${cy}`
            } else {
                const sx = isLeft ? Y.left - W.left : Y.right - W.left
                const mx = (sx + ex) / 2
                d = `M${sx} ${yc.y} C ${mx} ${yc.y}, ${mx} ${cy}, ${ex} ${cy}`
            }
            return { d, tone: toneOf(l.approvalText) }
        }).filter(Boolean) as { d: string; tone: string }[]
        setGeo({ w: W.width, h: W.height, paths })
    }, [lenders])

    useLayoutEffect(() => { measure() }, [measure])
    useEffect(() => {
        const wrap = wrapRef.current
        if (!wrap || typeof ResizeObserver === 'undefined') return
        const ro = new ResizeObserver(() => measure())
        ro.observe(wrap)
        // logos load late and can change chip widths
        const t = setTimeout(measure, 400)
        return () => { ro.disconnect(); clearTimeout(t) }
    }, [measure])

    const chip = (l: MapLender, idx: number, side: 'l' | 'r') => {
        const tone = toneOf(l.approvalText)
        return (
            <button key={l.offerId} type="button" ref={(el) => { chipRefs.current[idx] = el }}
                className={cx(a.chip, side === 'l' ? a.chipL : a.chipR)} onClick={() => onPick(l.offerId)}
                style={{ '--i': idx, '--tone': TONE_COLOR[tone] } as React.CSSProperties}
                title={`See ${l.lenderName}'s offer`}>
                <MapLogo src={l.lenderImage} name={l.lenderName} />
                <span className={a.chipText}>
                    <b>{l.lenderName}</b>
                    <small>{l.figure || l.lenderCategory || 'Can lend'}</small>
                </span>
                <i className={a.chipDot} aria-hidden="true" />
            </button>
        )
    }

    if (!lenders.length) return null
    return (
        <section className={a.map} aria-label="Lenders that want to lend to you">
            <div className={a.mapHead}>
                <p className={a.mapKicker}>Your lender map</p>
                <p className={a.mapLegend}>
                    <span><i style={{ background: TONE_COLOR.good }} />High approval</span>
                    <span><i style={{ background: TONE_COLOR.mid }} />Medium</span>
                    <span><i style={{ background: TONE_COLOR.low }} />Low</span>
                </p>
            </div>
            <div ref={wrapRef} className={a.mapStage}>
                <svg className={a.mapLines} width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true">
                    {geo.paths.map((p, i) => (
                        <g key={i}>
                            <path d={p.d} className={a.mapLink} style={{ '--tone': TONE_COLOR[p.tone], animationDelay: `${0.1 + i * 0.06}s` } as React.CSSProperties} pathLength={1} />
                            <path d={p.d} className={a.mapFlow} style={{ '--tone': TONE_COLOR[p.tone] } as React.CSSProperties} />
                            {!reduce && (
                                <circle r="3" fill={TONE_COLOR[p.tone]}>
                                    <animateMotion dur="2.6s" begin={`${(i % 6) * 0.35}s`} repeatCount="indefinite" path={p.d} />
                                </circle>
                            )}
                        </g>
                    ))}
                </svg>

                <div className={a.mapCol}>{left.map((l) => chip(l, lenders.indexOf(l), 'l'))}</div>
                <div className={a.mapHubWrap}>
                    <div ref={youRef} className={a.mapHub}>
                        <span className={a.mapHubRing} aria-hidden="true" />
                        <span className={a.mapHubCount}>{lenders.length}</span>
                        <span className={a.mapHubLabel}>lender{lenders.length > 1 ? 's' : ''} {basic ? 'accept you' : 'want to lend'}</span>
                        {typeof amount === 'number' && <span className={a.mapHubSub}>{inr(amount)}{tenure ? ` · ${tenure} mo` : ''}</span>}
                    </div>
                </div>
                <div className={a.mapCol}>{right.map((l) => chip(l, lenders.indexOf(l), 'r'))}</div>
            </div>
            {rejectedCount > 0 && (
                <button type="button" className={a.mapRejected} onClick={onShowRejected}>
                    <XCircle aria-hidden="true" /> {rejectedCount} more lender{rejectedCount > 1 ? 's' : ''} checked your profile but can’t lend right now — see why
                </button>
            )}
        </section>
    )
}

/* ───────────────────────────── 4 · small scenes ───────────────────────────── */

export function UpgradeArt() {
    return (
        <svg viewBox="0 0 72 72" className={a.mini} aria-hidden="true">
            <rect x="1" y="1" width="70" height="70" rx="6" fill="var(--ed-brand-tint)" stroke="var(--ed-brand-soft)" />
            <g className={a.upShackle}>
                <path d="M24 36 V27 a9 9 0 0 1 18 0 V36" fill="none" stroke="var(--ed-brand)" strokeWidth="4.5" strokeLinecap="round" />
            </g>
            <rect x="18" y="34" width="30" height="24" rx="4" fill="var(--ed-brand)" />
            <circle cx="33" cy="44" r="3" fill="#fff" />
            <rect x="32" y="45" width="2" height="6" rx="1" fill="#fff" />
            <g className={a.upTag}>
                <rect x="40" y="10" width="28" height="18" rx="9" fill="var(--ed-success)" />
                <text x="54" y="22.5" textAnchor="middle" className={a.upTagText}>%</text>
            </g>
        </svg>
    )
}

export function ImproveArt() {
    return (
        <svg viewBox="0 0 72 72" className={a.mini} aria-hidden="true">
            <rect x="1" y="1" width="70" height="70" rx="6" fill="#fffbeb" stroke="#fde68a" />
            {[0, 1, 2].map((i) => (
                <rect key={i} x={14 + i * 16} y={22} width="11" height={36} rx="2" fill="#f59e0b" opacity={0.45 + i * 0.25}
                    className={a.growBar} style={{ animationDelay: `${i * 0.18}s`, transformOrigin: `${19 + i * 16}px 58px` }} />
            ))}
            <path d="M12 46 L28 36 L40 40 L60 18" fill="none" stroke="var(--ed-warn)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className={a.growLine} />
            <path d="M52 17 H61 V26" fill="none" stroke="var(--ed-warn)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={a.growHead} />
        </svg>
    )
}
