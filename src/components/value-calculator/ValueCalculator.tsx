"use client"

/**
 * Shared credit-card value calculator (editorial design). Each card is a config in ./cards.ts;
 * pages render <ValueCalculator slug="au" /> etc.
 */

import { useMemo, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { ArrowRight, Info, BadgePercent, RotateCcw, Check, Sparkles } from 'lucide-react'
import { ed, cx, SectionHeader } from '@/components/editorial'
import { CARDS, CARD_ORDER, type Ctx } from './cards'
import s from './ValueCalculator.module.css'

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`
const num = (n: number) => Math.round(n).toLocaleString('en-IN')

// Brand-led palette for the split bar; extras get the last colours
const PALETTE = ['#155dfc', '#3b7bff', '#93b4ff', '#0ea5e9', '#f59e0b', '#10b981', '#6366f1', '#ec4899']

export default function ValueCalculator({ slug }: { slug: string }) {
    const card = CARDS[slug]
    const [spends, setSpends] = useState<Record<string, number>>(card.presets[1]?.spends ?? {})

    const colour = useMemo(() => {
        const m: Record<string, string> = {}
        card.categories.forEach((c, i) => { m[c.key] = PALETTE[i % PALETTE.length] })
        card.extras.forEach((x, i) => { m[`x:${x.key}`] = PALETTE[(PALETTE.length - 1 - i + PALETTE.length) % PALETTE.length] })
        return m
    }, [card])

    const setSpend = (key: string, value: number, max: number) =>
        setSpends((cur) => ({ ...cur, [key]: Math.max(0, Math.min(max, Math.round(value) || 0)) }))

    const result = useMemo(() => {
        const rows = card.categories.map((c) => {
            const monthly = spends[c.key] || 0
            const perMonth = c.calc(monthly)
            const pointsYr = c.kind === 'points' ? perMonth * 12 : 0
            const valueYr = c.kind === 'points' ? pointsYr * card.rpValue : perMonth * 12
            return { ...c, monthly, pointsYr, valueYr }
        })
        const monthlyTotal = rows.reduce((t, r) => t + r.monthly, 0)
        const ctx: Ctx = {
            spends,
            monthlyTotal,
            annualTotal: monthlyTotal * 12,
            sum: (keys) => keys.reduce((t, k) => t + (spends[k] || 0), 0),
        }
        const extras = card.extras.map((x) => ({ ...x, ...x.calc(ctx) }))
        const total = rows.reduce((t, r) => t + r.valueYr, 0) + extras.reduce((t, x) => t + x.value, 0)
        const points = rows.reduce((t, r) => t + r.pointsYr, 0) + extras.reduce((t, x) => t + (x.points || 0), 0)
        return { rows, extras, monthlyTotal, annualTotal: ctx.annualTotal, total, points, returnPct: ctx.annualTotal ? (total / ctx.annualTotal) * 100 : 0 }
    }, [card, spends])

    const empty = Object.fromEntries(card.categories.map((c) => [c.key, 0]))
    const activePreset = card.presets.find((p) => card.categories.every((c) => (spends[c.key] || 0) === (p.spends[c.key] || 0)))?.key
    const segments = [
        ...result.rows.filter((r) => r.valueYr > 0).map((r) => ({ key: r.key, label: r.title, value: r.valueYr })),
        ...result.extras.filter((x) => x.value > 0).map((x) => ({ key: `x:${x.key}`, label: x.title, value: x.value })),
    ]
    const others = [
        ...CARD_ORDER.filter((k) => k !== slug).map((k) => ({ href: `/calculator/${k}`, label: `${CARDS[k].card} value` })),
        { href: '/calculator/emi-calculator', label: 'EMI calculator' },
    ]
    const cardName = `${card.bank} ${card.card}`

    return (
        <div className={s.page}>
            {/* ── Hero ── */}
            <section className={s.hero}>
                <div className={ed.container}>
                    <nav className={s.crumbs} aria-label="Breadcrumb">
                        <Link href="/">Home</Link><span>/</span>
                        <Link href="/calculators">Calculators</Link><span>/</span>
                        <span aria-current="page">{card.card}</span>
                    </nav>
                    <span className={s.kicker}>Credit card value calculator</span>
                    <h1 className={s.title}>{cardName} <em>value calculator.</em></h1>
                    <p className={s.sub}>
                        Enter what you spend in a typical month. See the reward points, discounts and milestone benefits
                        the card could give you in a year — category by category.
                    </p>
                </div>
            </section>

            {/* ── Calculator ── */}
            <section className={s.calcSection}>
                <div className={cx(ed.container, s.grid)}>
                    <div className={s.panel}>
                        <div className={s.panelHead}>
                            <div>
                                <h2 className={s.panelTitle}>Your monthly spends</h2>
                                <p className={s.panelSub}>Start from a profile, then adjust each category.</p>
                            </div>
                            <div className={s.presets} role="group" aria-label="Spending profile">
                                {card.presets.map((p) => (
                                    <button key={p.key} type="button" aria-pressed={activePreset === p.key}
                                        className={cx(s.preset, activePreset === p.key && s.presetOn)} onClick={() => setSpends(p.spends)}>
                                        {p.label}
                                    </button>
                                ))}
                                <button type="button" className={s.reset} onClick={() => setSpends(empty)} aria-label="Clear all spends" title="Clear all">
                                    <RotateCcw aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        <ul className={s.rows}>
                            {card.categories.map(({ key, Icon, title, hint, rule, max, step }) => {
                                const v = spends[key] || 0
                                const id = `spend-${slug}-${key}`
                                return (
                                    <li key={key} className={s.row}>
                                        <div className={s.rowTop}>
                                            <span className={ed.iconBox}><Icon aria-hidden="true" /></span>
                                            <div className={s.rowText}>
                                                <label htmlFor={id} className={s.rowTitle}>{title}</label>
                                                {hint && <span className={s.rowHint}>{hint}</span>}
                                                <span className={s.rowRule}>{rule}</span>
                                            </div>
                                            <div className={s.money}>
                                                <span aria-hidden="true">₹</span>
                                                <input id={id} inputMode="numeric" value={v ? v.toLocaleString('en-IN') : ''} placeholder="0"
                                                    onChange={(e) => setSpend(key, Number(e.target.value.replace(/\D/g, '')), max)} />
                                            </div>
                                        </div>
                                        <input type="range" min={0} max={max} step={step} value={Math.min(v, max)} className={s.range}
                                            style={{ '--p': `${(Math.min(v, max) / max) * 100}%` } as CSSProperties}
                                            onChange={(e) => setSpend(key, Number(e.target.value), max)} aria-label={`${title} monthly spend`} />
                                    </li>
                                )
                            })}
                        </ul>

                        <dl className={s.totals}>
                            <div><dt>Monthly spend</dt><dd>{inr(result.monthlyTotal)}</dd></div>
                            <div><dt>Annual spend</dt><dd>{inr(result.annualTotal)}</dd></div>
                        </dl>
                    </div>

                    <aside className={s.result} aria-live="polite">
                        <div className={s.resultCard}>
                            <span className={s.resultKicker}>Estimated value in a year</span>
                            <p className={s.resultTotal}>{inr(result.total)}</p>
                            <p className={s.resultMeta}>
                                <b>{result.returnPct.toFixed(1)}%</b> back on {inr(result.annualTotal)} a year · {num(result.points)} reward points
                            </p>

                            {segments.length > 0 ? (
                                <>
                                    <div className={s.bar} aria-hidden="true">
                                        {segments.map((g) => (
                                            <span key={g.key} style={{ width: `${(g.value / result.total) * 100}%`, background: colour[g.key] }} />
                                        ))}
                                    </div>
                                    <ul className={s.legend}>
                                        {segments.map((g) => (
                                            <li key={g.key}>
                                                <i style={{ background: colour[g.key] }} />
                                                <span>{g.label}</span>
                                                <b>{inr(g.value)}</b>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            ) : (
                                <p className={s.empty}>Enter your spends to see the value.</p>
                            )}

                            {result.extras.map((x) => (
                                <p key={x.key} className={cx(s.fee, x.met && s.feeOn)}>
                                    {x.met ? <Check aria-hidden="true" /> : <Info aria-hidden="true" />}
                                    {x.status}
                                </p>
                            ))}

                            {card.perks.length > 0 && (
                                <ul className={s.perks}>
                                    {card.perks.map((p) => <li key={p}><Sparkles aria-hidden="true" />{p} <small>(not counted)</small></li>)}
                                </ul>
                            )}

                            <Link href={card.applyHref} className={cx(ed.btn, ed.btnLight, s.apply)}>
                                Apply for {card.card} <ArrowRight className={s.icon16} aria-hidden="true" />
                            </Link>
                        </div>
                        <p className={s.disclaimer}>
                            Estimates only. Reward rates, discounts, caps and milestones are set by {card.bank} and can change; check the
                            latest terms on the card issuer’s site before applying.
                        </p>
                    </aside>
                </div>
            </section>

            {/* ── Breakdown ── */}
            <section className={cx(ed.section, ed.beige)}>
                <div className={ed.container}>
                    <SectionHeader eyebrow="Breakdown" title="Where your value" accent="comes from."
                        subtitle={`Every category uses only what you spend in it. Reward points are valued at ₹${card.rpValue} each.`} />
                    <div className={s.tableWrap}>
                        <table className={s.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Category</th>
                                    <th scope="col">Monthly spend</th>
                                    <th scope="col">How you earn</th>
                                    <th scope="col">Points / year</th>
                                    <th scope="col">Value / year</th>
                                </tr>
                            </thead>
                            <tbody>
                                {result.rows.map((r) => (
                                    <tr key={r.key}>
                                        <th scope="row"><span className={s.catCell}><i style={{ background: colour[r.key] }} />{r.title}</span></th>
                                        <td data-label="Monthly spend">{inr(r.monthly)}</td>
                                        <td data-label="How you earn" className={s.ruleCell}>{r.rule}</td>
                                        <td data-label="Points / year">{r.kind === 'points' ? num(r.pointsYr) : <span className={s.muted}>Discount</span>}</td>
                                        <td data-label="Value / year" className={s.valueCell}>{inr(r.valueYr)}</td>
                                    </tr>
                                ))}
                                {result.extras.map((x) => (
                                    <tr key={x.key}>
                                        <th scope="row"><span className={s.catCell}><i style={{ background: colour[`x:${x.key}`] }} />{x.title}</span></th>
                                        <td data-label="Monthly spend"><span className={s.muted}>—</span></td>
                                        <td data-label="How you earn" className={s.ruleCell}>{x.rule}</td>
                                        <td data-label="Points / year">{x.points ? num(x.points) : <span className={s.muted}>—</span>}</td>
                                        <td data-label="Value / year" className={s.valueCell}>{inr(x.value)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th scope="row">Total</th>
                                    <td data-label="Monthly spend">{inr(result.monthlyTotal)}</td>
                                    <td className={s.hideSm} />
                                    <td data-label="Points / year">{num(result.points)}</td>
                                    <td data-label="Value / year" className={s.valueCell}>{inr(result.total)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <div className={s.bottom}>
                        <div className={s.note}>
                            <BadgePercent aria-hidden="true" />
                            <p><b>Get the most from {card.card}:</b> {card.tip}</p>
                        </div>
                        <div className={s.others}>
                            <span>Other calculators</span>
                            <ul>
                                {others.map((c) => (
                                    <li key={c.href}><Link href={c.href}>{c.label} <ArrowRight aria-hidden="true" /></Link></li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* phones: value always in view */}
            <div className={s.mobileBar}>
                <div>
                    <span>Value in a year</span>
                    <b>{inr(result.total)}</b>
                </div>
                <Link href={card.applyHref} className={cx(ed.btn, ed.btnSolid, ed.btnSm)}>Apply</Link>
            </div>
        </div>
    )
}
