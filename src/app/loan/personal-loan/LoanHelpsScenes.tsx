import type { CSSProperties, ReactNode } from 'react'
import { Check, ExternalLink, Loader2, ShieldCheck, X } from 'lucide-react'
import hs from '../../credit-score/HelpsSection.module.css'
import s from './LoanHelpsScenes.module.css'

/* Small product scenes for "One free check, three ways it helps" on /loan/personal-loan.
   Same bracketed frame as the credit-score page. Demo values and generic lender types only. */

function Frame({ children }: { children: ReactNode }) {
    return (
        <div className={hs.frame} aria-hidden="true">
            <i className={hs.cTL} /><i className={hs.cTR} /><i className={hs.cBL} /><i className={hs.cBR} />
            {children}
        </div>
    )
}

/* 01 · Eligibility: one profile checked against several lenders, results landing one by one */
const CHECKS = [
    { code: 'PB', name: 'Private bank', ok: true },
    { code: 'NB', name: 'Leading NBFC', ok: true },
    { code: 'ST', name: 'Short-term lender', ok: false, why: 'Needs 750+' },
    { code: 'DL', name: 'Digital NBFC', ok: true },
]

export function EligibilityScene() {
    return (
        <Frame>
            <div className={s.profile}>
                <span><b>₹3,00,000</b></span>
                <span>36 mo</span>
                <span>Salaried</span>
            </div>
            <ul className={s.checks}>
                {CHECKS.map((c, i) => (
                    <li key={c.code} className={s.check} style={{ '--i': i } as CSSProperties}>
                        <span className={s.avatar}>{c.code}</span>
                        <span className={s.name}>{c.name}</span>
                        <span className={s.slot}>
                            <Loader2 className={s.pending} />
                            <span className={c.ok ? s.ok : s.no}>
                                {c.ok ? <><Check />Eligible</> : <><X />{c.why}</>}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
            <span className={s.foot}>3 of 4 lenders can lend · results in seconds</span>
        </Frame>
    )
}

/* 02 · Full cost: three priced offers, the best one highlighted, and what actually reaches the bank */
const PRICED = [
    { name: 'Private bank', roi: '11.5%', emi: '₹9,893', best: true },
    { name: 'Leading NBFC', roi: '15.9%', emi: '₹10,531' },
    { name: 'Digital NBFC', roi: '23.0%', emi: '₹11,612' },
]

export function CompareScene() {
    return (
        <Frame>
            <div className={s.tableHead}>
                <span>Lender</span><span>Interest</span><span>EMI</span>
            </div>
            <ul className={s.priced}>
                {PRICED.map((o, i) => (
                    <li key={o.name} className={`${s.pricedRow} ${o.best ? s.pricedBest : ''}`} style={{ '--i': i } as CSSProperties}>
                        <span className={s.pricedName}>{o.name}{o.best && <em>Lowest</em>}</span>
                        <span className={s.num}>{o.roi}</span>
                        <span className={s.num}>{o.emi}</span>
                    </li>
                ))}
            </ul>
            <div className={s.inhand}>
                <div className={s.inhandTop}>
                    <span>You get</span>
                    <b>₹2,94,000</b>
                </div>
                <div className={s.inhandBar}><span /></div>
                <div className={s.inhandScale}><span>Loan ₹3,00,000</span><span>Fee ₹6,000</span></div>
            </div>
        </Frame>
    )
}

/* 03 · Apply: the chosen offer, the secure hand-off to the lender and what happens there */
const STEPS = ['Opens the lender’s secure site', 'e-KYC with PAN & Aadhaar', 'Money in your bank account']

export function ApplyScene() {
    return (
        <Frame>
            <div className={s.chosen}>
                <span className={s.avatar}>PB</span>
                <span className={s.chosenText}>
                    <span className={s.pricedName}>Private bank</span>
                    <span className={s.sub}>11.5% p.a. · ₹9,893/mo</span>
                </span>
                <span className={s.applyBtn}>Apply <ExternalLink /></span>
            </div>
            <ol className={s.steps}>
                {STEPS.map((t, i) => (
                    <li key={t} className={s.step} style={{ '--i': i } as CSSProperties}>
                        <span className={s.stepDot}><Check /></span>{t}
                    </li>
                ))}
            </ol>
            <span className={s.secure}><ShieldCheck />Approval and rate are decided by the lender</span>
        </Frame>
    )
}
