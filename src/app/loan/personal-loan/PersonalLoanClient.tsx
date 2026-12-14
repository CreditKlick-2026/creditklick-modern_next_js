"use client"

/**
 * /loan/personal-loan — personal-loan offers via Great.Cards (BankKaro / CashKaro).
 * The browser only talks to /api/v1/loans/* (Next proxy → CreditKlick backend → partner BRE).
 *   - credit-check consent ticked  → BRE Advanced: priced offers (ROI, EMI, fees, in-hand amount)
 *   - no credit-check consent      → BRE Basic: eligible lenders only (loan range, tenure, fee %, approval chance)
 * Partner key/token and offer redirect URLs never reach the browser until the user clicks Apply.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Cookies from 'js-cookie'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ShieldCheck, Landmark, ArrowRight, ArrowLeft, Loader2, CheckCircle2, XCircle, ChevronDown,
    Info, Clock3, Scale, BadgePercent, Lock, X, Check, ExternalLink,
    Briefcase, User, Wallet, SlidersHorizontal, SearchCheck, Sparkles, Zap, AlertTriangle, RefreshCw,
    Store, GraduationCap, Smartphone, FileText, Banknote, Building2, CalendarDays, MapPin, Calculator, BadgeCheck, FileCheck2,
} from 'lucide-react'
import { ed, cx, SectionHeader } from '@/components/editorial'
import { LOAN_DATA_SHARE_CONSENT, LOAN_BUREAU_CONSENT } from '@/lib/loanConsent'
import { PL_FAQS, PL_DISCLOSURE_FALLBACK } from './content'
import { EligibilityScene, CompareScene, ApplyScene } from './LoanHelpsScenes'
import { HeroFlowArt, CheckingArt, LenderMatchMap, UpgradeArt, ImproveArt, type MapLender } from './LoanFlowArt'
import { FField, IconInput, Tiles, Pills, SwitchRow, ConsentBox } from './LoanFormParts'
import s from './PersonalLoan.module.css'
import f from './LoanForm.module.css'
import hs from '../../credit-score/HelpsSection.module.css'

// ─────────────────────────── types ───────────────────────────
interface Offer {
    offerId: number
    lenderName: string
    lenderImage?: string
    lenderCategory?: string
    approvalText?: string
    tags: string[]
    loanAmountApplied?: number
    loanOfferedUpto?: number
    minInterestRate?: number
    maxInterestRate?: number
    emi?: number
    processingFee?: number
    processingFeeLabel?: string
    amountYouWillGet?: number
    totalInterest?: number
    totalPayable?: number
    minTenure?: number
    maxTenure?: number
    minTotalInterest?: number
    maxTotalInterest?: number
    minTotalPayable?: number
    maxTotalPayable?: number
    minLoanAllowed?: number
    maxLoanAllowed?: number
    /** Disbursal speed from the partner's tag keyword, e.g. "Urgent (Today-Tomorrow)" */
    speed?: string
    tagDetails?: { name: string; keyword?: string; description?: string }[]
    /** Lender's published criteria for the applicant's employment type */
    criteria?: {
        minIncome?: number; minCreditScore?: number; minAge?: number; maxAge?: number
        salaryModes?: string[]; employmentTypes?: string[]; documents?: string
    }
    /** BRE Basic: the lender's published rate range for this amount (basis 'amount' | 'range' | 'fixed') */
    indicativeRoi?: { min: number; max: number; basis?: string }
}
interface Rejected { lenderName: string; lenderCategory?: string; lenderImage?: string; reason: string; reasonCode?: string }
/** 'advanced' = priced offers, 'basic' = eligible lenders without pricing (no credit-check consent) */
type Stage = 'advanced' | 'basic'
interface Result { requestId: string; stage: Stage; isEligible: boolean; offers: Offer[]; rejected: Rejected[] }

type Employment = 'salaried' | 'self_employed' | 'student'
type SalaryMode = 'bank' | 'cash' | 'cheque' | 'upi'
type FormState = {
    /** email comes only from the signed-in prefill; the form no longer asks for it */
    name: string; phone: string; email: string
    /** typed as DD/MM/YYYY, sent to the backend as YYYY-MM-DD */
    dob: string
    loanAmount: number; tenureMonths: number
    employmentStatus: '' | Employment
    monthlyIncome: string; salaryMode: '' | SalaryMode
    companyName: string; pincode: string; officePincode: string
    /** office / business pincode is the home pincode (one field less for most people) */
    sameOffice: boolean
    knowsCreditScore: boolean; consentDataShare: boolean; consentBureau: boolean
}
type Errors = Partial<Record<keyof FormState, string>>

// Most applicants are salaried with salary by bank transfer: both are pre-selected and one tap to change
const INITIAL: FormState = {
    name: '', phone: '', email: '', dob: '',
    loanAmount: 200000, tenureMonths: 24,
    employmentStatus: 'salaried', monthlyIncome: '', salaryMode: 'bank',
    companyName: '', pincode: '', officePincode: '', sameOffice: true,
    knowsCreditScore: false, consentDataShare: false, consentBureau: false,
}

const AMOUNT_MIN = 5000
const AMOUNT_MAX = 5000000
const DEFAULT_TENURES = [6, 12, 18, 24, 36, 48, 60]

// DD/MM/YYYY typing mask ↔ ISO date
const maskDob = (raw: string) => {
    const d = raw.replace(/\D/g, '').slice(0, 8)
    return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
const dobToIso = (text: string) => {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
    if (!m) return ''
    const iso = `${m[3]}-${m[2]}-${m[1]}`
    const t = new Date(`${iso}T00:00:00Z`)
    return !isNaN(t.getTime()) && t.toISOString().slice(0, 10) === iso ? iso : ''
}
const isoToDob = (iso?: string) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '')
    return m ? `${m[3]}/${m[2]}/${m[1]}` : ''
}
const QUICK_AMOUNTS = [50000, 100000, 200000, 500000, 1000000]

// ─────────────────────────── helpers ───────────────────────────
const isNum = (n?: number): n is number => typeof n === 'number' && isFinite(n)
const inr = (n?: number) => (isNum(n) ? `₹${Math.round(n).toLocaleString('en-IN')}` : '—')
const inrShort = (n: number) =>
    n >= 10000000 ? `₹${+(n / 10000000).toFixed(2)} Cr` : n >= 100000 ? `₹${+(n / 100000).toFixed(2)} L` : `₹${(n / 1000).toFixed(0)}K`
const pct = (n?: number) => (isNum(n) ? `${+n.toFixed(2)}%` : '—')
const roiText = (o: Offer) =>
    !isNum(o.minInterestRate) ? '—'
        : isNum(o.maxInterestRate) && o.maxInterestRate !== o.minInterestRate
            ? `${pct(o.minInterestRate)} – ${pct(o.maxInterestRate)}` : pct(o.minInterestRate)
const rangeText = (a?: number, b?: number) =>
    isNum(a) && isNum(b) && Math.round(a) !== Math.round(b) ? `${inr(a)} – ${inr(b)}` : inr(isNum(a) ? a : b)

const emiOf = (p: number, annualRate: number, months: number) => {
    const r = annualRate / 1200
    if (!p || !months) return 0
    if (!r) return p / months
    const f = Math.pow(1 + r, months)
    return (p * r * f) / (f - 1)
}

// Log-scale slider so ₹5K…₹50L is usable
const LOG_MIN = Math.log(AMOUNT_MIN)
const LOG_MAX = Math.log(AMOUNT_MAX)
const toSlider = (v: number) => Math.round(((Math.log(Math.min(Math.max(v, AMOUNT_MIN), AMOUNT_MAX)) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000)
const fromSlider = (x: number) => {
    const raw = Math.exp(LOG_MIN + (x / 1000) * (LOG_MAX - LOG_MIN))
    const step = raw < 50000 ? 1000 : raw < 500000 ? 5000 : raw < 2000000 ? 25000 : 50000
    return Math.min(AMOUNT_MAX, Math.max(AMOUNT_MIN, Math.round(raw / step) * step))
}

const approvalTone = (t?: string) => {
    const k = (t || '').split(' ')[0]?.toLowerCase()
    return k === 'excellent' || k === 'high' ? s.toneGood : k === 'medium' ? s.toneMid : k === 'low' ? s.toneLow : s.toneNeutral
}
const approvalRank = (t?: string) => ({ excellent: 0, high: 1, medium: 2, low: 3 }[(t || '').split(' ')[0]?.toLowerCase()] ?? 4)

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const REASON_TIPS: Record<string, string> = {
    credit_score: 'A higher credit score unlocks more lenders and lower rates.',
    income: 'Some lenders need a higher monthly income — a co-applicant or a smaller amount can help.',
    amount: 'Try a smaller amount or a longer tenure to bring the EMI within lender limits.',
    pincode: 'A few lenders don’t serve every pincode yet; others in the list may.',
    age: 'Lenders have minimum and maximum age limits for personal loans.',
    employment: 'Some lenders only lend to certain employment types — the lenders above that accepted you are your best bet.',
    salary_mode: 'Several lenders need your income credited to a bank account. Salary by bank transfer opens up more lenders.',
    employer: 'Lenders keep lists of approved employers; it varies by lender, so others may still accept you.',
    duplicate: 'If you already applied with a lender recently, continue that application on its site instead of starting again.',
}

const EMP_NAMES: Record<string, string> = { salaried: 'Salaried', self_employed: 'Self-employed', student: 'Student' }
const MODE_NAMES: Record<string, string> = { bank: 'Bank', upi: 'UPI', cheque: 'Cheque', cash: 'Cash' }
const roiRangeText = (r?: { min: number; max: number }) =>
    !r ? '—' : r.min === r.max ? pct(r.min) : `${pct(r.min)} – ${pct(r.max)}`
// Partner tenure is in months; a 0–2 range is not a usable personal-loan tenure, so hide it
const hasTenure = (o: Offer) => isNum(o.maxTenure) && o.maxTenure >= 3
const tenureOutside = (o: Offer, months?: number) =>
    hasTenure(o) && isNum(months) && (months > o.maxTenure! || (isNum(o.minTenure) && o.minTenure > 0 && months < o.minTenure))

// ─────────────────────────── small UI pieces ───────────────────────────
function LenderLogo({ src, name, small }: { src?: string; name: string; small?: boolean }) {
    const [broken, setBroken] = useState(false)
    return (
        <span className={cx(s.logo, small && s.logoSm)}>
            {src && !broken
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
                : <span className={s.logoText}>{initials(name) || <Landmark />}</span>}
        </span>
    )
}

// ─────────────────────────── loading ───────────────────────────
const LOADING_STEPS = ['Securing your details', 'Checking eligibility with banks & NBFCs', 'Pricing each offer for your profile', 'Sorting by lowest interest']
const LOADING_STEPS_BASIC = ['Securing your details', 'Checking eligibility with banks & NBFCs', 'Matching lender criteria', 'Sorting by approval chance']

function CheckingPanel({ priced }: { priced: boolean }) {
    const STEPS_NOW = priced ? LOADING_STEPS : LOADING_STEPS_BASIC
    const [i, setI] = useState(0)
    useEffect(() => {
        const t = setInterval(() => setI((n) => Math.min(n + 1, LOADING_STEPS.length - 1)), 3500)
        return () => clearInterval(t)
    }, [])
    return (
        <div className={s.checking} role="status" aria-live="polite">
            <span className={s.scanLine} aria-hidden="true" />
            <CheckingArt stage={i} />
            <p className={s.checkingTitle}>Checking with lenders…</p>
            <ul className={s.checkingList}>
                {STEPS_NOW.map((t, n) => (
                    <li key={t} className={cx(n < i && s.stepDone, n === i && s.stepNow)}>
                        <span className={s.stepDot}>{n < i ? <Check /> : null}</span>{t}
                    </li>
                ))}
            </ul>
            <p className={s.checkingNote}>This can take up to 30 seconds. Please don’t close the page.</p>
        </div>
    )
}

// ─────────────────────────── offer card ───────────────────────────
const loanRange = (o: Offer) =>
    isNum(o.minLoanAllowed) && isNum(o.maxLoanAllowed) ? `${inrShort(o.minLoanAllowed)} – ${inrShort(o.maxLoanAllowed)}` : inr(o.maxLoanAllowed)
const tenureRange = (o: Offer) =>
    !isNum(o.maxTenure) ? '—' : isNum(o.minTenure) && o.minTenure > 0 ? `${o.minTenure}–${o.maxTenure} months` : `Up to ${o.maxTenure} months`
// Partner label is a percentage ("2%") or a flat rupee amount ("120")
const feeLabel = (l?: string) => (!l ? '—' : /^\d+(\.\d+)?$/.test(l.trim()) ? `${inr(Number(l))} flat` : l)
const feePct = (l?: string) => (l && l.includes('%') ? parseFloat(l) : undefined)

function CriteriaList({ offer }: { offer: Offer }) {
    const c = offer.criteria
    const rows: [string, string][] = []
    if (c?.minIncome) rows.push(['Min. monthly income', inr(c.minIncome)])
    if (c?.minCreditScore) rows.push(['Min. credit score', `${c.minCreditScore}+`])
    if (c?.minAge && c?.maxAge) rows.push(['Age', `${c.minAge}–${c.maxAge} years`])
    if (c?.salaryModes?.length) rows.push(['Income via', c.salaryModes.map((m) => MODE_NAMES[m] || m).join(', ')])
    if (c?.employmentTypes?.length) rows.push(['Lends to', c.employmentTypes.map((e) => EMP_NAMES[e] || e).join(', ')])
    if (isNum(offer.minLoanAllowed) && isNum(offer.maxLoanAllowed)) rows.push(['Loan range', loanRange(offer)])
    if (hasTenure(offer)) rows.push(['Tenure', tenureRange(offer)])
    const described = (offer.tagDetails || []).filter((t) => t.description)
    if (!rows.length && !described.length && !c?.documents) return null
    return (
        <div className={s.criteria}>
            <p className={s.criteriaTitle}>Lender criteria</p>
            {rows.length > 0 && (
                <dl className={s.criteriaGrid}>
                    {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
            )}
            {c?.documents && <p className={s.criteriaDocs}><b>Documents:</b> {c.documents}</p>}
            {described.length > 0 && (
                <ul className={s.tagNotes}>
                    {described.map((t) => <li key={t.name}><Check aria-hidden="true" /><span><b>{t.name}{t.keyword ? ` · ${t.keyword}` : ''}</b> — {t.description}</span></li>)}
                </ul>
            )}
        </div>
    )
}

function OfferCard({ offer, badge, onApply, applying, compared, onCompare, compareDisabled, basic, requested, flash }: {
    offer: Offer; badge?: string; onApply: () => void; applying: boolean
    compared: boolean; onCompare: () => void; compareDisabled: boolean; basic: boolean
    requested?: { amount: number; tenure: number } | null
    /** briefly highlighted after the user picks this lender on the lender map */
    flash?: boolean
}) {
    const [open, setOpen] = useState(false)
    // Advanced prices the loan the lender will actually give, which can be below what was asked
    // (Basic: the lender's published maximum is below the request)
    const cap = basic ? offer.maxLoanAllowed : offer.loanOfferedUpto
    const reduced = isNum(cap) && isNum(requested?.amount) && cap < requested!.amount
    const pricedOn = reduced ? cap : requested?.amount
    const outside = tenureOutside(offer, requested?.tenure)
    const iroi = offer.indicativeRoi
    const estBase = isNum(requested?.amount) ? Math.min(requested!.amount, offer.maxLoanAllowed ?? Infinity) : undefined
    const estLo = basic && iroi && isNum(estBase) && requested ? emiOf(estBase, iroi.min, requested.tenure) : undefined
    const estHi = basic && iroi && isNum(estBase) && requested ? emiOf(estBase, iroi.max, requested.tenure) : undefined
    const tagList: { name: string; description?: string }[] = offer.tagDetails?.length ? offer.tagDetails : offer.tags.map((name) => ({ name }))
    return (
        <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            id={`offer-${offer.offerId}`} className={cx(s.offer, badge && s.offerBest, flash && s.offerFlash)}>
            {badge && <span className={s.offerBadge}>{badge}</span>}
            <header className={s.offerHead}>
                <LenderLogo src={offer.lenderImage} name={offer.lenderName} />
                <div className={s.offerTitleWrap}>
                    <h3 className={s.offerTitle}>{offer.lenderName}</h3>
                    <div className={s.offerMeta}>
                        {offer.lenderCategory && <span className={ed.tag}>{offer.lenderCategory}</span>}
                        {offer.approvalText && <span className={cx(s.approval, approvalTone(offer.approvalText))}>{offer.approvalText}</span>}
                        {offer.speed && <span className={s.speed} title="Typical time to receive the money"><Zap aria-hidden="true" />{offer.speed}</span>}
                    </div>
                </div>
                <label className={cx(s.compareToggle, compareDisabled && !compared && s.compareDisabled)}>
                    <input type="checkbox" checked={compared} disabled={compareDisabled && !compared} onChange={onCompare} />
                    Compare
                </label>
            </header>

            {basic ? (
                <dl className={s.stats}>
                    <div>
                        <dt>{iroi ? 'Indicative rate' : 'Interest & EMI'}</dt>
                        {iroi
                            ? <dd className={s.statStrong}>{roiRangeText(iroi)}<small className={s.statSub}> p.a.</small></dd>
                            : <dd className={s.statLocked}><Lock aria-hidden="true" /> After credit check</dd>}
                    </div>
                    <div><dt>Est. EMI</dt><dd>{isNum(estLo) && isNum(estHi) ? rangeText(estLo, estHi) : '—'}</dd></div>
                    <div><dt>Loan range</dt><dd>{loanRange(offer)}</dd></div>
                    <div><dt>Processing fee</dt><dd>{feeLabel(offer.processingFeeLabel)}</dd></div>
                </dl>
            ) : (
                <dl className={s.stats}>
                    <div><dt>Interest p.a.</dt><dd className={s.statStrong}>{roiText(offer)}</dd></div>
                    <div><dt>Monthly EMI</dt><dd className={s.statStrong}>{inr(offer.emi)}</dd></div>
                    <div><dt>You get</dt><dd>{inr(offer.amountYouWillGet)}</dd></div>
                    <div><dt>Loan up to</dt><dd>{inr(offer.loanOfferedUpto)}</dd></div>
                </dl>
            )}

            {(reduced || outside) && (
                <ul className={s.notes}>
                    {reduced && (
                        <li><AlertTriangle aria-hidden="true" />
                            {basic ? 'Lends' : 'Offers'} up to {inr(cap)}, less than the {inr(requested?.amount)} you asked for. {basic ? 'Estimate is' : 'EMI and fee are'} for {inr(pricedOn)}.
                        </li>
                    )}
                    {outside && (
                        <li><Info aria-hidden="true" />
                            This lender lends for {tenureRange(offer).replace('Up to', 'up to')}; {basic ? 'estimate' : 'EMI'} shown for your {requested?.tenure} months. The lender sets the final tenure.
                        </li>
                    )}
                </ul>
            )}

            {tagList.length > 0 && (
                <ul className={s.tags}>
                    {tagList.slice(0, 4).map((t) => <li key={t.name} title={t.description || undefined}><Check aria-hidden="true" />{t.name}</li>)}
                </ul>
            )}

            <AnimatePresence initial={false}>
                {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className={s.costWrap}>
                        {!basic && (
                            <>
                                <dl className={s.cost}>
                                    <div><dt>Amount applied</dt><dd>{inr(offer.loanAmountApplied)}</dd></div>
                                    <div><dt>Processing fee</dt><dd>{inr(offer.processingFee)}{offer.processingFeeLabel ? <small> ({feeLabel(offer.processingFeeLabel)})</small> : null}</dd></div>
                                    <div><dt>Total interest</dt><dd>{rangeText(offer.minTotalInterest ?? offer.totalInterest, offer.maxTotalInterest)}</dd></div>
                                    <div><dt>Total payable</dt><dd>{rangeText(offer.minTotalPayable ?? offer.totalPayable, offer.maxTotalPayable)}</dd></div>
                                    {hasTenure(offer) && <div><dt>Tenure allowed</dt><dd>{tenureRange(offer)}</dd></div>}
                                </dl>
                                <p className={s.costNote}>EMI and totals are at the lowest rate quoted. The lender confirms the final rate after verification.</p>
                            </>
                        )}
                        {basic && iroi && (
                            <p className={s.costNote}>
                                {iroi.basis === 'amount' ? 'Rate the lender publishes for this loan amount.' : iroi.basis === 'fixed' ? 'Rate the lender publishes.' : 'Full range the lender publishes; your rate depends on your credit profile and employer.'}
                                {' '}EMI is an estimate at {requested?.tenure} months — allow a credit check to see your actual price.
                            </p>
                        )}
                        <CriteriaList offer={offer} />
                    </motion.div>
                )}
            </AnimatePresence>

            <footer className={s.offerFoot}>
                <button type="button" className={s.linkBtn} onClick={() => setOpen(!open)} aria-expanded={open}>
                    {open ? 'Hide details' : basic ? 'Rates & lender criteria' : 'Full cost & criteria'} <ChevronDown className={cx(s.chev, open && s.chevOpen)} aria-hidden="true" />
                </button>
                <button type="button" onClick={onApply} disabled={applying} className={cx(ed.btn, ed.btnSolid, s.applyBtn)}>
                    {applying ? <Loader2 className={s.spinSm} aria-hidden="true" /> : null}
                    Apply with {offer.lenderName}
                    <ExternalLink className={s.icon16} aria-hidden="true" />
                </button>
            </footer>
        </motion.article>
    )
}

// ─────────────────────────── compare ───────────────────────────
const COMPARE_ROWS: { label: string; get: (o: Offer) => string; best?: (o: Offer) => number | undefined }[] = [
    { label: 'Interest p.a.', get: roiText, best: (o) => o.minInterestRate },
    { label: 'Monthly EMI', get: (o) => inr(o.emi), best: (o) => o.emi },
    { label: 'Processing fee', get: (o) => `${inr(o.processingFee)}${o.processingFeeLabel ? ` (${feeLabel(o.processingFeeLabel)})` : ''}`, best: (o) => o.processingFee },
    { label: 'You get', get: (o) => inr(o.amountYouWillGet), best: (o) => (isNum(o.amountYouWillGet) ? -o.amountYouWillGet : undefined) },
    { label: 'Total interest', get: (o) => inr(o.minTotalInterest ?? o.totalInterest), best: (o) => o.minTotalInterest ?? o.totalInterest },
    { label: 'Total payable', get: (o) => inr(o.minTotalPayable ?? o.totalPayable), best: (o) => o.minTotalPayable ?? o.totalPayable },
    { label: 'Loan up to', get: (o) => inr(o.loanOfferedUpto), best: (o) => (isNum(o.loanOfferedUpto) ? -o.loanOfferedUpto : undefined) },
    { label: 'Tenure allowed', get: (o) => (hasTenure(o) ? tenureRange(o) : '—') },
    { label: 'Approval chance', get: (o) => o.approvalText || '—', best: (o) => approvalRank(o.approvalText) },
    { label: 'Money in', get: (o) => o.speed || '—' },
    { label: 'Min. credit score', get: (o) => (o.criteria?.minCreditScore ? `${o.criteria.minCreditScore}+` : '—') },
]

// BRE Basic has no pricing — compare what the lender publishes
const COMPARE_ROWS_BASIC: typeof COMPARE_ROWS = [
    { label: 'Approval chance', get: (o) => o.approvalText || '—', best: (o) => approvalRank(o.approvalText) },
    { label: 'Indicative rate', get: (o) => roiRangeText(o.indicativeRoi), best: (o) => o.indicativeRoi?.min },
    { label: 'Lender type', get: (o) => o.lenderCategory || '—' },
    { label: 'Loan range', get: loanRange, best: (o) => (isNum(o.maxLoanAllowed) ? -o.maxLoanAllowed : undefined) },
    { label: 'Tenure allowed', get: (o) => (hasTenure(o) ? tenureRange(o) : '—'), best: (o) => (hasTenure(o) ? -o.maxTenure! : undefined) },
    { label: 'Processing fee', get: (o) => feeLabel(o.processingFeeLabel), best: (o) => feePct(o.processingFeeLabel) },
    { label: 'Money in', get: (o) => o.speed || '—' },
    { label: 'Min. income', get: (o) => (o.criteria?.minIncome ? `${inr(o.criteria.minIncome)}/mo` : '—') },
    { label: 'Min. credit score', get: (o) => (o.criteria?.minCreditScore ? `${o.criteria.minCreditScore}+` : '—') },
    { label: 'Features', get: (o) => o.tags.slice(0, 3).join(', ') || '—' },
]

function CompareModal({ offers, onClose, onApply, applyingId, basic }: { offers: Offer[]; onClose: () => void; onApply: (o: Offer) => void; applyingId: number | null; basic: boolean }) {
    const rows = basic ? COMPARE_ROWS_BASIC : COMPARE_ROWS
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
        document.addEventListener('keydown', onKey)
        const prev = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
    }, [onClose])

    return (
        <motion.div className={s.modalBackdrop} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} data-lenis-prevent>
            <motion.div role="dialog" aria-modal="true" aria-label="Compare offers" className={s.modal}
                initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
                <div className={s.modalHead}>
                    <h2>Compare offers</h2>
                    <button type="button" onClick={onClose} className={s.iconBtn} aria-label="Close"><X /></button>
                </div>
                <div className={s.tableScroll}>
                    <table className={s.compareTable}>
                        <thead>
                            <tr>
                                <th scope="col"><span className={s.srOnly}>Field</span></th>
                                {offers.map((o) => (
                                    <th key={o.offerId} scope="col">
                                        <LenderLogo src={o.lenderImage} name={o.lenderName} small />
                                        <span>{o.lenderName}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => {
                                const vals = row.best ? offers.map(row.best) : []
                                const finite = vals.filter(isNum)
                                const bestVal = finite.length > 1 ? Math.min(...finite) : undefined
                                const allSame = finite.length > 1 && finite.every((v) => v === finite[0])
                                return (
                                    <tr key={row.label}>
                                        <th scope="row">{row.label}</th>
                                        {offers.map((o, i) => (
                                            <td key={o.offerId} className={cx(!allSame && bestVal !== undefined && vals[i] === bestVal && s.bestCell)}>{row.get(o)}</td>
                                        ))}
                                    </tr>
                                )
                            })}
                            <tr>
                                <th scope="row"><span className={s.srOnly}>Apply</span></th>
                                {offers.map((o) => (
                                    <td key={o.offerId}>
                                        <button type="button" className={cx(ed.btn, ed.btnSolid, ed.btnSm)} disabled={applyingId === o.offerId} onClick={() => onApply(o)}>
                                            {applyingId === o.offerId && <Loader2 className={s.spinSm} aria-hidden="true" />} Apply
                                        </button>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className={s.modalNote}>Highlighted cells are the best value in each row.</p>
            </motion.div>
        </motion.div>
    )
}

// ─────────────────────────── EMI calculator (static section) ───────────────────────────
function EmiCalculator() {
    const [amount, setAmount] = useState(300000)
    const [rate, setRate] = useState(13)
    const [months, setMonths] = useState(36)
    const emi = emiOf(amount, rate, months)
    const total = emi * months
    const interest = total - amount
    const interestShare = total > 0 ? (interest / total) * 100 : 0
    return (
        <div className={s.calc}>
            <div className={s.calcInputs}>
                <div className={s.calcRow}>
                    <div className={s.calcLabel}><span>Loan amount</span><b>{inr(amount)}</b></div>
                    <input type="range" min={0} max={1000} value={toSlider(amount)} onChange={(e) => setAmount(fromSlider(Number(e.target.value)))} className={s.range}
                        style={{ '--p': `${toSlider(amount) / 10}%` } as React.CSSProperties} aria-label="Loan amount" />
                    <div className={s.rangeEnds}><span>₹5K</span><span>₹50L</span></div>
                </div>
                <div className={s.calcRow}>
                    <div className={s.calcLabel}><span>Interest rate (p.a.)</span><b>{rate}%</b></div>
                    <input type="range" min={9} max={36} step={0.25} value={rate} onChange={(e) => setRate(Number(e.target.value))} className={s.range}
                        style={{ '--p': `${((rate - 9) / 27) * 100}%` } as React.CSSProperties} aria-label="Interest rate" />
                    <div className={s.rangeEnds}><span>9%</span><span>36%</span></div>
                </div>
                <div className={s.calcRow}>
                    <div className={s.calcLabel}><span>Tenure</span><b>{months} months</b></div>
                    <input type="range" min={6} max={84} step={6} value={months} onChange={(e) => setMonths(Number(e.target.value))} className={s.range}
                        style={{ '--p': `${((months - 6) / 78) * 100}%` } as React.CSSProperties} aria-label="Tenure in months" />
                    <div className={s.rangeEnds}><span>6 mo</span><span>84 mo</span></div>
                </div>
            </div>
            <div className={s.calcOut}>
                <span className={s.calcOutLabel}>Monthly EMI</span>
                <span className={s.calcEmi}>{inr(emi)}</span>
                <div className={s.split} aria-hidden="true">
                    <span style={{ width: `${100 - interestShare}%` }} />
                    <span style={{ width: `${interestShare}%` }} />
                </div>
                <dl className={s.calcTotals}>
                    <div><dt><i className={s.keyPrincipal} />Principal</dt><dd>{inr(amount)}</dd></div>
                    <div><dt><i className={s.keyInterest} />Total interest</dt><dd>{inr(interest)}</dd></div>
                    <div><dt>Total payable</dt><dd>{inr(total)}</dd></div>
                </dl>
                <a href="#check-offers" className={cx(ed.btn, ed.btnLight, s.calcCta)}>See real offers for this amount <ArrowRight className={s.icon16} /></a>
            </div>
        </div>
    )
}

// ─────────────────────────── page ───────────────────────────
type SortKey = 'roi' | 'emi' | 'amount' | 'approval'
const SORTS: { key: SortKey; label: string }[] = [
    { key: 'roi', label: 'Lowest interest' },
    { key: 'emi', label: 'Lowest EMI' },
    { key: 'amount', label: 'Highest amount' },
    { key: 'approval', label: 'Best approval' },
]
const HELPS = [
    { Icon: SearchCheck, title: 'Check eligibility', text: 'One short form checks your profile with banks and NBFCs at once — no documents, no upload.', Scene: EligibilityScene },
    { Icon: Scale, title: 'Compare the full cost', text: 'Interest, EMI, processing fee and the money that actually reaches your bank, side by side.', Scene: CompareScene },
    { Icon: ShieldCheck, title: 'Apply with confidence', text: 'Pick the lender most likely to approve you and finish KYC on its secure site.', Scene: ApplyScene },
]

const STEPS = [
    { n: 1, title: 'Loan', Icon: Wallet },
    { n: 2, title: 'Work', Icon: Briefcase },
    { n: 3, title: 'You', Icon: User },
] as const

const STEP_FIELDS: (keyof FormState)[][] = [
    ['loanAmount', 'tenureMonths'],
    ['employmentStatus', 'monthlyIncome', 'salaryMode', 'companyName'],
    ['name', 'phone', 'dob', 'pincode', 'officePincode', 'email', 'consentDataShare', 'consentBureau'],
]

export default function PersonalLoanClient() {
    const [form, setForm] = useState<FormState>(INITIAL)
    const [step, setStep] = useState(0)
    const [errors, setErrors] = useState<Errors>({})
    const [loading, setLoading] = useState(false)
    const [apiError, setApiError] = useState<string | null>(null)
    const [result, setResult] = useState<Result | null>(null)
    const [searched, setSearched] = useState<{ amount: number; tenure: number } | null>(null)
    const [applyingId, setApplyingId] = useState<number | null>(null)
    const [showRejected, setShowRejected] = useState(false)
    const [sort, setSort] = useState<SortKey>('roi')
    const [category, setCategory] = useState<string>('all')
    const [compareIds, setCompareIds] = useState<number[]>([])
    const [compareOpen, setCompareOpen] = useState(false)
    const [prefilled, setPrefilled] = useState(false)
    const [upgradeConsent, setUpgradeConsent] = useState(false)
    const [upgrading, setUpgrading] = useState(false)
    const [updating, setUpdating] = useState(false)
    const [adj, setAdj] = useState<{ amount: number; tenure: number }>({ amount: INITIAL.loanAmount, tenure: INITIAL.tenureMonths })
    const [openFaq, setOpenFaq] = useState<number | null>(0)
    const [flashId, setFlashId] = useState<number | null>(null)
    const [showConsent, setShowConsent] = useState(false)
    const topRef = useRef<HTMLDivElement>(null)
    const rejectedRef = useRef<HTMLDivElement>(null)
    const [texts, setTexts] = useState({ dataShare: LOAN_DATA_SHARE_CONSENT, bureau: LOAN_BUREAU_CONSENT, disclosure: '' })
    const [tenures, setTenures] = useState<number[]>(DEFAULT_TENURES)

    // Consent wording + form options from the backend (same text the app shows and the backend stores)
    useEffect(() => {
        fetch('/api/v1/loans/consent-texts')
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
                if (j?.success && j.data?.dataShare && j.data?.bureau) {
                    setTexts({ dataShare: j.data.dataShare, bureau: j.data.bureau, disclosure: j.data.disclosure || '' })
                }
                const t = j?.data?.options?.tenureMonths
                if (Array.isArray(t) && t.length && t.every((m: unknown) => Number.isInteger(m) && (m as number) >= 3 && (m as number) <= 84)) {
                    setTenures(t)
                }
            })
            .catch(() => { /* keep built-in text */ })
    }, [])

    // Signed-in users: prefill from their own profile (never from the credit report)
    useEffect(() => {
        const token = Cookies.get('accessToken') || Cookies.get('token')
        if (!token) return
        fetch('/api/v1/loans/prefill', { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
                const d = j?.success ? j.data : null
                if (!d) return
                setForm((f) => ({
                    ...f,
                    name: f.name || d.name || '',
                    phone: f.phone || (/^[6-9]\d{9}$/.test(d.phone || '') ? d.phone : ''),
                    email: f.email || d.email || '',
                    dob: f.dob || isoToDob(d.dob),
                    pincode: f.pincode || d.pincode || '',
                    monthlyIncome: f.monthlyIncome || (d.monthlyIncome ? String(d.monthlyIncome) : ''),
                }))
                if (d.name || d.phone) setPrefilled(true)
            })
            .catch(() => { /* not signed in / offline */ })
    }, [])

    const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
        setForm((f) => ({ ...f, [k]: v }))
        setErrors((e) => ({ ...e, [k]: undefined }))
    }

    const maxDob = useMemo(() => {
        const d = new Date(); d.setFullYear(d.getFullYear() - 18)
        return d.toISOString().slice(0, 10)
    }, [])
    const minDob = useMemo(() => {
        const d = new Date(); d.setFullYear(d.getFullYear() - 75)
        return d.toISOString().slice(0, 10)
    }, [])

    const allErrors = (): Errors => {
        const e: Errors = {}
        if (!(form.loanAmount >= AMOUNT_MIN && form.loanAmount <= AMOUNT_MAX)) e.loanAmount = 'Enter an amount between ₹5,000 and ₹50,00,000'
        if (!form.employmentStatus) e.employmentStatus = 'Select your employment type'
        const inc = Number(form.monthlyIncome)
        if (!(inc >= 1000)) e.monthlyIncome = 'Enter your monthly in-hand income'
        if (!form.salaryMode) e.salaryMode = 'Select how you receive income'
        if (form.companyName.trim().length < 2) e.companyName = form.employmentStatus === 'student' ? 'Enter your college / institute' : form.employmentStatus === 'self_employed' ? 'Enter your business name' : 'Enter your company name'
        if (form.name.trim().length < 2) e.name = 'Enter your full name'
        if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number'
        // email is never typed here (prefill only), so a bad one is dropped instead of blocking
        const dobIso = dobToIso(form.dob)
        if (!form.dob) e.dob = 'Enter your date of birth'
        else if (!dobIso) e.dob = 'Enter a real date as DD/MM/YYYY'
        else if (dobIso > maxDob) e.dob = 'You must be at least 18 years old'
        else if (dobIso < minDob) e.dob = 'Lenders accept applicants up to 75 years'
        if (!/^[1-9]\d{5}$/.test(form.pincode)) e.pincode = 'Enter a valid 6-digit pincode'
        if (!form.sameOffice && !/^[1-9]\d{5}$/.test(form.officePincode)) e.officePincode = 'Enter a valid 6-digit pincode'
        if (!form.consentDataShare) e.consentDataShare = 'Required to check offers'
        // consentBureau is optional: without it the backend runs BRE Basic (eligible lenders, no pricing)
        return e
    }

    const validateStep = (n: number) => {
        const all = allErrors()
        const e: Errors = {}
        for (const k of STEP_FIELDS[n]) if (all[k]) e[k] = all[k]
        setErrors(e)
        return Object.keys(e).length === 0
    }

    const next = () => { if (validateStep(step)) setStep((n) => Math.min(n + 1, 2)) }

    const submit = async (ev: React.FormEvent) => {
        ev.preventDefault()
        setApiError(null)
        if (step < 2) return next()
        const all = allErrors()
        if (Object.keys(all).length) {
            setErrors(all)
            const firstBad = STEP_FIELDS.findIndex((fields) => fields.some((k) => all[k]))
            if (firstBad >= 0) setStep(firstBad)
            return
        }
        await runCheck(form, setLoading)
    }

    /** POST the form; the backend picks BRE Advanced or Basic from consentBureau. */
    const runCheck = async (f: FormState, setBusy: (b: boolean) => void) => {
        setApiError(null)
        setBusy(true)
        try {
            const { sameOffice, ...rest } = f
            const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) ? f.email.trim() : ''
            const res = await fetch('/api/v1/loans/offers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...rest,
                    email,
                    dob: dobToIso(f.dob),
                    officePincode: sameOffice ? f.pincode : f.officePincode,
                    monthlyIncome: Number(f.monthlyIncome),
                }),
            })
            const json = await res.json().catch(() => null)
            if (!res.ok || !json?.success) {
                if (json?.field && json.field in f) {
                    setResult(null)
                    // the backend rejected the office pincode we copied from home → let the user type it
                    if (json.field === 'officePincode') setForm((x) => ({ ...x, sameOffice: false }))
                    setErrors((e) => ({ ...e, [json.field]: json.error }))
                    const idx = STEP_FIELDS.findIndex((fields) => fields.includes(json.field))
                    if (idx >= 0) {
                        setStep(idx)
                        return // shown under the field itself, no second banner
                    }
                }
                throw new Error(json?.error || 'Something went wrong. Please try again.')
            }
            const data: Result = {
                ...json.data,
                stage: json.data.stage === 'basic' ? 'basic' : 'advanced',
                offers: json.data.offers || [],
                rejected: json.data.rejected || [],
            }
            setResult(data)
            setSearched({ amount: f.loanAmount, tenure: f.tenureMonths })
            setAdj({ amount: f.loanAmount, tenure: f.tenureMonths })
            setShowRejected(!data.isEligible)
            setSort(data.stage === 'basic' ? 'approval' : 'roi')
            setCategory('all')
            setCompareIds([])
            setUpgradeConsent(false)
            requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        } catch (err) {
            setApiError((err as Error).message)
        } finally {
            setBusy(false)
        }
    }

    // Basic results → user ticks the credit-check consent → re-run as BRE Advanced for priced offers
    const upgradeToPriced = () => {
        if (!upgradeConsent) return
        const f = { ...form, consentBureau: true }
        setForm(f)
        runCheck(f, setUpgrading)
    }

    // Results → change amount / tenure and re-run the same check (EMI and totals depend on loan_tenure)
    const adjValid = adj.amount >= AMOUNT_MIN && adj.amount <= AMOUNT_MAX
    const adjChanged = !!searched && (adj.amount !== searched.amount || adj.tenure !== searched.tenure)
    const updateOffers = () => {
        if (!adjValid || !adjChanged || updating) return
        const f = { ...form, loanAmount: adj.amount, tenureMonths: adj.tenure }
        setForm(f)
        runCheck(f, setUpdating)
    }

    const apply = async (offer: Offer) => {
        if (!result) return
        // Open the tab synchronously (avoids popup blockers), navigate it once we have the link
        const tab = window.open('', '_blank')
        setApplyingId(offer.offerId)
        try {
            const res = await fetch('/api/v1/loans/apply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId: result.requestId, offerId: offer.offerId }),
            })
            const json = await res.json().catch(() => null)
            if (!res.ok || !json?.success) throw new Error(json?.error || 'Could not open the lender page')
            if (tab) {
                tab.opener = null
                tab.location.href = json.data.redirectUrl
            } else {
                window.location.href = json.data.redirectUrl
            }
        } catch (err) {
            tab?.close()
            setApiError((err as Error).message)
        } finally {
            setApplyingId(null)
        }
    }

    const editDetails = () => {
        setResult(null); setApiError(null); setStep(0); setCompareOpen(false)
        requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }

    // New step: if the top of the form scrolled out of view (user pressed Continue at the bottom), bring it back
    const firstStepRender = useRef(true)
    useEffect(() => {
        if (firstStepRender.current) { firstStepRender.current = false; return }
        const el = document.getElementById('check-offers')
        if (el && el.getBoundingClientRect().top < 72) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, [step])

    // Lender map → jump to that lender's offer card and highlight it for a moment
    const pickLender = (offerId: number) => {
        setCategory('all')
        setFlashId(offerId)
        requestAnimationFrame(() => document.getElementById(`offer-${offerId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    }
    useEffect(() => {
        if (flashId === null) return
        const t = setTimeout(() => setFlashId(null), 1800)
        return () => clearTimeout(t)
    }, [flashId])
    const showRejectedList = () => {
        setShowRejected(true)
        requestAnimationFrame(() => rejectedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }

    // ── derived results ──
    const offers = useMemo(() => result?.offers ?? [], [result])
    const basic = result?.stage === 'basic'
    const sorts = basic
        ? [{ key: 'approval' as SortKey, label: 'Best approval' }, { key: 'roi' as SortKey, label: 'Lowest rate' }, { key: 'amount' as SortKey, label: 'Highest limit' }]
        : SORTS
    const categories = useMemo(() => Array.from(new Set(offers.map((o) => o.lenderCategory).filter(Boolean))) as string[], [offers])
    // Lenders that can give the full amount asked for come first; a smaller loan's EMI/approval isn't comparable
    const covers = useMemo(() => {
        const amount = searched?.amount
        return (o: Offer) => {
            const cap = result?.stage === 'basic' ? o.maxLoanAllowed : o.loanOfferedUpto
            return !isNum(amount) || !isNum(cap) || cap >= amount
        }
    }, [searched, result?.stage])
    const comparable = useMemo(() => (offers.some(covers) ? offers.filter(covers) : offers), [offers, covers])
    const visible = useMemo(() => {
        const list = category === 'all' ? [...offers] : offers.filter((o) => o.lenderCategory === category)
        const key = (o: Offer): number => (sort === 'amount' || covers(o) ? 0 : 1e9) + (() => {
            switch (sort) {
                case 'emi': return o.emi ?? 1e6
                case 'amount': return -(o.loanOfferedUpto ?? o.maxLoanAllowed ?? 0)
                case 'approval': return approvalRank(o.approvalText) * 100 + (o.minInterestRate ?? 99)
                default: return o.minInterestRate ?? o.indicativeRoi?.min ?? 1e6
            }
        })()
        return list.sort((a, b) => key(a) - key(b))
    }, [offers, sort, category, covers])

    const badges = useMemo(() => {
        const m = new Map<number, string>()
        if (offers.length < 2) return m
        const by = (f: (o: Offer) => number | undefined) =>
            comparable.reduce<Offer | null>((best, o) => (isNum(f(o)) && (!best || f(o)! < f(best)!) ? o : best), null)?.offerId
        if (result?.stage === 'basic') {
            const appr = by((o) => (o.approvalText ? approvalRank(o.approvalText) : undefined))
            const range = offers.reduce<Offer | null>((b, o) => (isNum(o.maxLoanAllowed) && (!b || o.maxLoanAllowed > b.maxLoanAllowed!) ? o : b), null)?.offerId
            if (appr !== undefined) m.set(appr, 'Best approval chance')
            if (range !== undefined && !m.has(range)) m.set(range, 'Highest loan limit')
            return m
        }
        const roi = by((o) => o.minInterestRate)
        const emi = by((o) => o.emi)
        const amt = offers.reduce<Offer | null>((b, o) => (isNum(o.loanOfferedUpto) && (!b || o.loanOfferedUpto > b.loanOfferedUpto!) ? o : b), null)?.offerId
        if (roi !== undefined) m.set(roi, 'Lowest interest')
        if (emi !== undefined && !m.has(emi)) m.set(emi, 'Lowest EMI')
        if (amt !== undefined && !m.has(amt)) m.set(amt, 'Highest amount')
        return m
    }, [offers, comparable, result?.stage])

    const bestRoi = comparable.reduce<number | undefined>((m, o) => (isNum(o.minInterestRate) && (m === undefined || o.minInterestRate < m) ? o.minInterestRate : m), undefined)
    const bestEmi = comparable.reduce<number | undefined>((m, o) => (isNum(o.emi) && (m === undefined || o.emi < m) ? o.emi : m), undefined)
    const maxUpto = offers.reduce<number | undefined>((m, o) => (isNum(o.loanOfferedUpto) && (m === undefined || o.loanOfferedUpto > m) ? o.loanOfferedUpto : m), undefined)
    const maxLimit = offers.reduce<number | undefined>((m, o) => (isNum(o.maxLoanAllowed) && (m === undefined || o.maxLoanAllowed > m) ? o.maxLoanAllowed : m), undefined)
    const maxTenure = offers.reduce<number | undefined>((m, o) => (hasTenure(o) && (m === undefined || o.maxTenure! > m) ? o.maxTenure : m), undefined)
    const minIndicative = offers.reduce<number | undefined>((m, o) => (isNum(o.indicativeRoi?.min) && (m === undefined || o.indicativeRoi!.min < m) ? o.indicativeRoi!.min : m), undefined)
    const goodApproval = offers.filter((o) => approvalRank(o.approvalText) <= 1).length
    const rejectedCodes = useMemo(() => Array.from(new Set((result?.rejected ?? []).map((r) => r.reasonCode || (/credit score/i.test(r.reason) ? 'credit_score' : 'other')))), [result])
    const compared = offers.filter((o) => compareIds.includes(o.offerId))
    // Every lender in the backend response that wants to lend, with one figure each, for the lender map
    const mapLenders: MapLender[] = useMemo(() => offers.map((o) => ({
        offerId: o.offerId,
        lenderName: o.lenderName,
        lenderImage: o.lenderImage,
        lenderCategory: o.lenderCategory,
        approvalText: o.approvalText,
        // a lender that can't give the full amount shows its limit, not an EMI for a smaller loan
        figure: basic
            ? (o.indicativeRoi
                ? `From ${pct(o.indicativeRoi.min)} p.a.${!covers(o) && isNum(o.maxLoanAllowed) ? ` · up to ${inrShort(o.maxLoanAllowed)}` : ''}`
                : isNum(o.maxLoanAllowed) ? `Up to ${inrShort(o.maxLoanAllowed)}` : o.approvalText)
            : (isNum(o.minInterestRate)
                ? (covers(o) ? `${pct(o.minInterestRate)} · ${inr(o.emi)}/mo` : `${pct(o.minInterestRate)} · up to ${inrShort(o.loanOfferedUpto!)}`)
                : isNum(o.loanOfferedUpto) ? `Up to ${inr(o.loanOfferedUpto)}` : o.approvalText),
    })), [offers, basic, covers])
    const toggleCompare = (id: number) => setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 3 ? ids : [...ids, id]))

    const estEmi = emiOf(form.loanAmount, 13, form.tenureMonths)
    const companyLabel = form.employmentStatus === 'self_employed' ? 'Business name' : form.employmentStatus === 'student' ? 'College / institute' : 'Company name'
    const officeLabel = form.employmentStatus === 'student' ? 'College pincode' : form.employmentStatus === 'self_employed' ? 'Business pincode' : 'Office pincode'

    // ─────────────────────────── render ───────────────────────────
    const STEP_META = [
        { title: 'How much do you need?', sub: 'Pick an amount and how long you want to repay.', Icon: Wallet },
        { title: 'Tell us about your work', sub: 'Lenders look at your income and where you work.', Icon: Briefcase },
        { title: 'Last step — your details', sub: 'Shared only with your consent, to check offers.', Icon: User },
    ]
    const meta = STEP_META[step]
    const dobOk = !!dobToIso(form.dob)

    const formCard = (
        <form id="check-offers" onSubmit={submit} noValidate className={f.card} aria-busy={loading}>
            {loading ? <CheckingPanel priced={form.consentBureau} /> : (
                <>
                    <div className={f.head}>
                        <div className={f.headTop}>
                            <span className={f.stepPill}><i aria-hidden="true" />Step {step + 1} of 3</span>
                            <span className={f.time}><Clock3 aria-hidden="true" />Takes about 1 minute</span>
                        </div>
                        <div className={f.titleRow}>
                            <span className={f.titleIcon}><meta.Icon aria-hidden="true" /></span>
                            <div>
                                <h2 className={f.title}>{meta.title}</h2>
                                <p className={f.subtitle}>{meta.sub}</p>
                            </div>
                        </div>
                        <ol className={f.progress} aria-label="Form progress">
                            {STEPS.map(({ n, title }, i) => (
                                <li key={n} className={cx(i < step && f.done, i === step && f.now)} aria-current={i === step ? 'step' : undefined}>
                                    <span className={f.bar}><span /></span>
                                    <button type="button" onClick={() => i < step && setStep(i)} disabled={i >= step} aria-label={`Step ${n}: ${title}`}>
                                        {i < step ? <Check aria-hidden="true" /> : null}{title}
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className={f.body}>
                            {step === 0 && (
                                <>
                                    <div className={f.amountPanel}>
                                        <FField label="Loan amount" aside="₹5K – ₹50L" htmlFor="pl-amount" error={errors.loanAmount}>
                                            <div className={f.amountRow}>
                                                <span className={f.amountRupee}>₹</span>
                                                <input id="pl-amount" inputMode="numeric" className={f.amountInput}
                                                    value={form.loanAmount ? form.loanAmount.toLocaleString('en-IN') : ''}
                                                    onChange={(e) => set('loanAmount', Number(e.target.value.replace(/\D/g, '').slice(0, 7)) || 0)} />
                                            </div>
                                            <input type="range" min={0} max={1000} value={toSlider(form.loanAmount)} className={f.range}
                                                style={{ '--p': `${toSlider(form.loanAmount) / 10}%` } as React.CSSProperties}
                                                onChange={(e) => set('loanAmount', fromSlider(Number(e.target.value)))} aria-label="Loan amount slider" />
                                            <Pills label="Quick amounts" className={f.quick} value={form.loanAmount} onChange={(v) => set('loanAmount', v)}
                                                options={QUICK_AMOUNTS.map((a) => ({ value: a, label: inrShort(a) }))} />
                                        </FField>
                                    </div>
                                    <FField label="Repay in" aside="months">
                                        <Pills label="Tenure in months" className={f.tenures} style={{ '--n': tenures.length } as React.CSSProperties}
                                            value={form.tenureMonths} onChange={(v) => set('tenureMonths', v)}
                                            options={tenures.map((m) => ({ value: m, label: m }))} />
                                    </FField>
                                    <div className={f.estimate}>
                                        <span className={f.estimateIcon}><Calculator aria-hidden="true" /></span>
                                        <div>
                                            <div className={f.estimateTop}>
                                                <span>Estimated EMI</span>
                                                <b>{inr(estEmi)}<small> /month</small></b>
                                            </div>
                                            <p>At 13% p.a. for illustration — lenders show your real rate.</p>
                                        </div>
                                    </div>
                                </>
                            )}

                            {step === 1 && (
                                <>
                                    <FField label="You are" error={errors.employmentStatus}>
                                        <Tiles label="Employment type" value={form.employmentStatus} invalid={!!errors.employmentStatus} onChange={(v) => set('employmentStatus', v)} options={[
                                            { value: 'salaried', title: 'Salaried', sub: 'Monthly salary', icon: Briefcase },
                                            { value: 'self_employed', title: 'Self-employed', sub: 'Own business', icon: Store },
                                            { value: 'student', title: 'Student', sub: 'In college', icon: GraduationCap },
                                        ]} />
                                    </FField>
                                    <div className={f.grid2}>
                                        <FField label="Monthly in-hand income" htmlFor="pl-income" error={errors.monthlyIncome}
                                            hint={Number(form.monthlyIncome) >= 1000 ? `${inr(Number(form.monthlyIncome))} per month` : 'After tax and deductions'}>
                                            <IconInput id="pl-income" prefix="₹" inputMode="numeric" invalid={!!errors.monthlyIncome} valid={Number(form.monthlyIncome) >= 1000}
                                                value={form.monthlyIncome} placeholder="50,000"
                                                onChange={(e) => set('monthlyIncome', e.target.value.replace(/\D/g, '').slice(0, 8))} />
                                        </FField>
                                        <FField label={companyLabel} htmlFor="pl-company" error={errors.companyName}>
                                            <IconInput id="pl-company" icon={form.employmentStatus === 'student' ? GraduationCap : Building2} invalid={!!errors.companyName}
                                                valid={form.companyName.trim().length >= 2} value={form.companyName} maxLength={120} autoComplete="organization"
                                                placeholder={form.employmentStatus === 'student' ? 'Delhi University' : form.employmentStatus === 'self_employed' ? 'Sharma Traders' : 'ABC Pvt Ltd'}
                                                onChange={(e) => set('companyName', e.target.value)} />
                                        </FField>
                                    </div>
                                    <FField label="Income comes to you via" error={errors.salaryMode}>
                                        <Pills label="Income received via" value={form.salaryMode} invalid={!!errors.salaryMode} onChange={(v) => set('salaryMode', v)} options={[
                                            { value: 'bank', label: 'Bank transfer', icon: Landmark },
                                            { value: 'upi', label: 'UPI', icon: Smartphone },
                                            { value: 'cheque', label: 'Cheque', icon: FileText },
                                            { value: 'cash', label: 'Cash', icon: Banknote },
                                        ]} />
                                    </FField>
                                </>
                            )}

                            {step === 2 && (
                                <>
                                    {prefilled && (
                                        <p className={f.prefill}><CheckCircle2 aria-hidden="true" /> Filled from your CreditKlick profile — please check.</p>
                                    )}
                                    <div className={f.grid2}>
                                        <FField label="Full name (as on PAN)" htmlFor="pl-name" error={errors.name}>
                                            <IconInput id="pl-name" icon={User} invalid={!!errors.name} valid={form.name.trim().length >= 2} value={form.name} maxLength={80}
                                                autoComplete="name" placeholder="Rahul Sharma" onChange={(e) => set('name', e.target.value)} />
                                        </FField>
                                        <FField label="Mobile number" htmlFor="pl-phone" error={errors.phone}>
                                            <IconInput id="pl-phone" prefix="+91" inputMode="numeric" invalid={!!errors.phone} valid={/^[6-9]\d{9}$/.test(form.phone)}
                                                value={form.phone} autoComplete="tel-national" placeholder="98XXX XXXXX"
                                                onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} />
                                        </FField>
                                        <FField label="Date of birth" htmlFor="pl-dob" error={errors.dob}>
                                            <IconInput id="pl-dob" icon={CalendarDays} inputMode="numeric" autoComplete="bday" invalid={!!errors.dob} valid={dobOk}
                                                value={form.dob} placeholder="DD/MM/YYYY" maxLength={10} onChange={(e) => set('dob', maskDob(e.target.value))} />
                                        </FField>
                                        <FField label="Home pincode" htmlFor="pl-pin" error={errors.pincode}>
                                            <IconInput id="pl-pin" icon={MapPin} inputMode="numeric" autoComplete="postal-code" invalid={!!errors.pincode}
                                                valid={/^[1-9]\d{5}$/.test(form.pincode)} value={form.pincode} placeholder="110001"
                                                onChange={(e) => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))} />
                                        </FField>
                                    </div>

                                    <div>
                                        <SwitchRow checked={form.sameOffice} onChange={(v) => { set('sameOffice', v); setErrors((x) => ({ ...x, officePincode: undefined })) }}>
                                            My {officeLabel.toLowerCase()} is the same
                                        </SwitchRow>
                                        <AnimatePresence initial={false}>
                                            {!form.sameOffice && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className={f.collapse}>
                                                    <div className={f.collapseInner}>
                                                        <FField label={officeLabel} htmlFor="pl-office" error={errors.officePincode}>
                                                            <IconInput id="pl-office" icon={Building2} inputMode="numeric" invalid={!!errors.officePincode}
                                                                valid={/^[1-9]\d{5}$/.test(form.officePincode)} value={form.officePincode} placeholder="400001"
                                                                onChange={(e) => set('officePincode', e.target.value.replace(/\D/g, '').slice(0, 6))} />
                                                        </FField>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <div>
                                        <ConsentBox checked={form.consentDataShare} onChange={(v) => set('consentDataShare', v)} invalid={!!errors.consentDataShare}>
                                            <span className={cx(!showConsent && f.clamp)}>{texts.dataShare}</span>
                                            <button type="button" className={f.more} aria-expanded={showConsent}
                                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowConsent((v) => !v) }}>
                                                {showConsent ? 'Show less' : 'Read full text'}
                                            </button>
                                        </ConsentBox>
                                        {errors.consentDataShare && (
                                            <span className={f.error} role="alert"><XCircle aria-hidden="true" />Please accept this to check your offers.</span>
                                        )}
                                    </div>

                                    <label className={cx(f.boost, form.consentBureau && f.boostOn)}>
                                        <span className={f.boostHead}>
                                            <span className={f.boostIcon}><Sparkles aria-hidden="true" /></span>
                                            <span className={f.boostTitle}>
                                                <b>See your exact rate &amp; EMI <span className={f.optional}>Optional</span></b>
                                                <small>{form.consentBureau ? 'Lenders will price the loan for you.' : 'Off: you’ll see eligible lenders without rate or EMI.'}</small>
                                            </span>
                                            <input type="checkbox" role="switch" className={f.switchInput} checked={form.consentBureau} onChange={(e) => set('consentBureau', e.target.checked)} />
                                            <span className={f.switch} aria-hidden="true" />
                                        </span>
                                        <span className={f.consentText}>{texts.bureau}</span>
                                    </label>
                                </>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {apiError && (
                        <div className={f.alert} role="alert"><XCircle aria-hidden="true" /> {apiError}</div>
                    )}

                    <div className={f.actions}>
                        {step > 0 && (
                            <button type="button" className={cx(ed.btn, ed.btnOutline, f.back)} onClick={() => { setErrors({}); setStep(step - 1) }} aria-label="Back">
                                <ArrowLeft aria-hidden="true" />
                            </button>
                        )}
                        <button type="submit" className={cx(ed.btn, ed.btnSolid, f.next)}>
                            {step < 2 ? 'Continue' : 'See my loan offers'} <ArrowRight aria-hidden="true" />
                        </button>
                    </div>
                    <ul className={f.trust}>
                        <li><Lock aria-hidden="true" />Encrypted</li>
                        <li><BadgeCheck aria-hidden="true" />Free to check</li>
                        <li><FileCheck2 aria-hidden="true" />No documents</li>
                    </ul>
                </>
            )}
        </form>
    )

    return (
        <div className={s.page}>
            {/* ── Hero: pitch + form, or results ── */}
            <section className={s.hero}>
                <div ref={topRef} className={cx(ed.container, s.anchor)}>
                    {!result ? (
                        <>
                            <nav className={s.crumbs} aria-label="Breadcrumb">
                                <Link href="/">Home</Link><span>/</span><span>Loans</span><span>/</span><span aria-current="page">Personal loan</span>
                            </nav>
                            <div className={s.heroGrid}>
                                {/* phones/tablets: heading → form → the rest; desktop: copy left, form right (grid areas) */}
                                <div className={s.heroHead}>
                                    <span className={s.kicker}>Personal loans · with CashKaro</span>
                                    <h1 className={s.heroTitle}>
                                        One form. <em>Real offers from multiple lenders.</em>
                                    </h1>
                                </div>
                                <div className={s.heroForm}>{formCard}</div>
                                <div className={s.heroRest}>
                                    <p className={s.heroSub}>
                                        Through our partnership with CashKaro’s Great.Cards (BankKaro), you can compare personal loan offers
                                        side by side and apply only where you are likely to be approved.
                                    </p>
                                    <HeroFlowArt amount={form.loanAmount} tenure={form.tenureMonths}
                                        employment={step > 0 ? form.employmentStatus : undefined} income={Number(form.monthlyIncome) || undefined} />
                                    <ul className={s.heroPoints}>
                                        <li><CheckCircle2 aria-hidden="true" /> Loans from ₹5,000 to ₹50 lakh</li>
                                        <li><CheckCircle2 aria-hidden="true" /> No documents needed to see offers</li>
                                        <li><CheckCircle2 aria-hidden="true" /> Approval chance shown for every lender</li>
                                        <li><CheckCircle2 aria-hidden="true" /> Lenders that say no tell you why</li>
                                    </ul>
                                    <p className={s.partnerLine}>Lending partner platform: <b>Great.Cards</b> (BankKaro · CashKaro)</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={s.results}>
                            {/* summary */}
                            <div className={s.summary}>
                                <div className={s.summaryMain}>
                                    {result.isEligible
                                        ? <CheckCircle2 className={s.summaryIconGood} aria-hidden="true" />
                                        : <Info className={s.summaryIconWarn} aria-hidden="true" />}
                                    <div>
                                        <h1 className={s.summaryTitle}>
                                            {result.isEligible
                                                ? <>{offers.length} lender{offers.length > 1 ? 's' : ''} can offer you a loan</>
                                                : 'No offers for this profile right now'}
                                        </h1>
                                        <div className={s.chips}>
                                            <span>{inr(searched?.amount)}</span>
                                            <span>{searched?.tenure} months</span>
                                            <span>{form.employmentStatus === 'self_employed' ? 'Self-employed' : form.employmentStatus === 'student' ? 'Student' : 'Salaried'}</span>
                                            <span>{inr(Number(form.monthlyIncome))}/mo</span>
                                        </div>
                                    </div>
                                </div>
                                <button type="button" onClick={editDetails} className={cx(ed.btn, ed.btnOutline, ed.btnSm)}>
                                    <SlidersHorizontal className={s.icon16} aria-hidden="true" /> Edit details
                                </button>
                            </div>

                            {result.isEligible && (basic ? (
                                <dl className={s.highlights}>
                                    <div><dt>Eligible lenders</dt><dd>{offers.length}</dd></div>
                                    <div><dt>High / excellent approval</dt><dd>{goodApproval}</dd></div>
                                    <div><dt>Highest loan limit</dt><dd>{inr(maxLimit)}</dd></div>
                                    {isNum(minIndicative)
                                        ? <div><dt>Indicative rates from</dt><dd>{pct(minIndicative)}<small> p.a.</small></dd></div>
                                        : <div><dt>Longest tenure</dt><dd>{isNum(maxTenure) ? maxTenure : '—'}<small> months</small></dd></div>}
                                </dl>
                            ) : (
                                <dl className={s.highlights}>
                                    <div><dt>Lowest interest</dt><dd>{pct(bestRoi)}<small> p.a.</small></dd></div>
                                    <div><dt>Lowest EMI</dt><dd>{inr(bestEmi)}<small>/mo</small></dd></div>
                                    <div><dt>Highest amount offered</dt><dd>{inr(maxUpto)}</dd></div>
                                    <div><dt>Lenders checked</dt><dd>{offers.length + result.rejected.length}</dd></div>
                                </dl>
                            ))}

                            {/* every lender that wants to lend, straight from the backend response */}
                            <LenderMatchMap lenders={mapLenders} rejectedCount={result.rejected.length} basic={basic}
                                amount={searched?.amount} tenure={searched?.tenure} onPick={pickLender} onShowRejected={showRejectedList} />

                            {/* change amount / tenure without refilling the form */}
                            <div className={s.adjust}>
                                <div className={s.adjustField}>
                                    <label htmlFor="pl-adj-amount">Loan amount</label>
                                    <div className={s.prefixBox}>
                                        <span>₹</span>
                                        <input id="pl-adj-amount" inputMode="numeric" className={cx(s.input, !adjValid && s.inputBad)}
                                            value={adj.amount ? adj.amount.toLocaleString('en-IN') : ''}
                                            onChange={(e) => setAdj((a) => ({ ...a, amount: Number(e.target.value.replace(/\D/g, '').slice(0, 7)) || 0 }))}
                                            onKeyDown={(e) => e.key === 'Enter' && updateOffers()} />
                                    </div>
                                </div>
                                <div className={s.adjustField}>
                                    <label htmlFor="pl-adj-tenure">Repay in</label>
                                    <select id="pl-adj-tenure" className={cx(s.input, s.select)} value={adj.tenure} onChange={(e) => setAdj((a) => ({ ...a, tenure: Number(e.target.value) }))}>
                                        {tenures.map((m) => <option key={m} value={m}>{m} months</option>)}
                                    </select>
                                </div>
                                <button type="button" onClick={updateOffers} disabled={!adjValid || !adjChanged || updating} className={cx(ed.btn, ed.btnSolid, s.adjustBtn)}>
                                    {updating ? <Loader2 className={s.spinSm} aria-hidden="true" /> : <RefreshCw className={s.icon16} aria-hidden="true" />}
                                    {updating ? 'Updating…' : 'Update offers'}
                                </button>
                                {!adjValid && <span className={s.error} role="alert">Enter an amount between ₹5,000 and ₹50,00,000</span>}
                            </div>

                            {/* Basic → priced offers: explicit credit-check consent, then BRE Advanced */}
                            {basic && result.isEligible && (
                                <div className={s.upgrade}>
                                    <div className={s.upgradeHead}>
                                        <UpgradeArt />
                                        <div>
                                            <h2>See your exact interest rate and EMI</h2>
                                            <p>These lenders accept your profile. Allow a credit check and each one prices the loan for you: interest, EMI, processing fee and the amount that reaches your bank.</p>
                                        </div>
                                    </div>
                                    <label className={s.check}>
                                        <input type="checkbox" checked={upgradeConsent} onChange={(e) => setUpgradeConsent(e.target.checked)} />
                                        <span className={s.consentText}>{texts.bureau}</span>
                                    </label>
                                    <button type="button" disabled={!upgradeConsent || upgrading} onClick={upgradeToPriced} className={cx(ed.btn, ed.btnSolid, s.upgradeBtn)}>
                                        {upgrading ? <><Loader2 className={s.spinSm} aria-hidden="true" /> Pricing your offers…</> : <>Show my priced offers <ArrowRight className={s.icon16} aria-hidden="true" /></>}
                                    </button>
                                </div>
                            )}

                            {apiError && <div className={s.alert} role="alert"><XCircle aria-hidden="true" /> {apiError}</div>}

                            {offers.length > 0 && (
                                <div className={s.toolbar}>
                                    <div className={s.sortTabs} role="tablist" aria-label="Sort offers">
                                        {sorts.map((o) => (
                                            <button key={o.key} type="button" role="tab" aria-selected={sort === o.key}
                                                className={cx(s.sortTab, sort === o.key && s.sortOn)} onClick={() => setSort(o.key)}>{o.label}</button>
                                        ))}
                                    </div>
                                    {categories.length > 1 && (
                                        <div className={s.filters} aria-label="Filter by lender type">
                                            {['all', ...categories].map((c) => (
                                                <button key={c} type="button" className={cx(s.filterBtn, category === c && s.filterOn)} aria-pressed={category === c} onClick={() => setCategory(c)}>
                                                    {c === 'all' ? 'All lenders' : c}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className={cx(s.offerList, updating && s.listBusy)} aria-busy={updating}>
                                <AnimatePresence initial={false}>
                                    {visible.map((o) => (
                                        <OfferCard key={o.offerId} offer={o} badge={badges.get(o.offerId)}
                                            applying={applyingId === o.offerId} onApply={() => apply(o)}
                                            compared={compareIds.includes(o.offerId)} onCompare={() => toggleCompare(o.offerId)}
                                            compareDisabled={compareIds.length >= 3} basic={basic} requested={searched} flash={flashId === o.offerId} />
                                    ))}
                                </AnimatePresence>
                            </div>

                            {offers.length > 0 && (
                                <p className={s.redirectNote}>
                                    <ShieldCheck aria-hidden="true" /> “Apply” opens the lender’s secure site in a new tab. You complete KYC there; the lender decides approval.
                                </p>
                            )}

                            {!result.isEligible && (
                                <div className={s.improve}>
                                    <ImproveArt />
                                    <div>
                                        <h3>Improve your chances</h3>
                                        <p>Lenders mostly decide on credit score, income and the EMI you can afford. Try a smaller amount or a longer tenure, and check your free credit report to see what is holding you back.</p>
                                        <div className={ed.actions}>
                                            <Link href="/credit-score" className={cx(ed.btn, ed.btnSolid, ed.btnSm)}>Check my credit score free</Link>
                                            <button type="button" onClick={editDetails} className={cx(ed.btn, ed.btnOutline, ed.btnSm)}>Try a different amount</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {result.rejected.length > 0 && (
                                <div className={s.rejected} ref={rejectedRef}>
                                    <button type="button" onClick={() => setShowRejected(!showRejected)} className={s.rejectedHead} aria-expanded={showRejected}>
                                        <span>{result.rejected.length} lender{result.rejected.length > 1 ? 's' : ''} couldn’t make an offer — see why</span>
                                        <ChevronDown className={cx(s.chev, showRejected && s.chevOpen)} aria-hidden="true" />
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {showRejected && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className={s.costWrap}>
                                                <ul className={s.rejectedList}>
                                                    {result.rejected.map((r, i) => (
                                                        <li key={`${r.lenderName}-${i}`}>
                                                            <LenderLogo src={r.lenderImage} name={r.lenderName} small />
                                                            <span className={s.rejName}>{r.lenderName}{r.lenderCategory && <small>{r.lenderCategory}</small>}</span>
                                                            <span className={s.rejReason}><XCircle aria-hidden="true" />{r.reason}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                {rejectedCodes.some((c) => REASON_TIPS[c]) && (
                                                    <ul className={s.tips}>
                                                        {rejectedCodes.filter((c) => REASON_TIPS[c]).map((c) => (
                                                            <li key={c}><Info aria-hidden="true" />{REASON_TIPS[c]}
                                                                {c === 'credit_score' && <> <Link href="/refine">See how to improve it</Link></>}
                                                                {c === 'amount' && <> <button type="button" className={s.inlineLink} onClick={() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Change amount or tenure</button></>}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}
                        </motion.div>
                    )}

                    <div className={cx(ed.factStrip, ed.factStrip4, s.facts)}>
                        {[
                            { Icon: Clock3, t: 'Offers in seconds', d: 'One check, many lenders' },
                            { Icon: Scale, t: 'Full cost upfront', d: 'ROI, EMI, fee & in-hand amount' },
                            { Icon: BadgePercent, t: 'Free to check', d: 'No charge, no obligation' },
                            { Icon: ShieldCheck, t: 'Consent-based', d: 'Shared only when you agree' },
                        ].map(({ Icon, t, d }) => (
                            <div key={t} className={ed.fact}>
                                <span className={ed.factIcon}><Icon aria-hidden="true" /></span>
                                <div><p className={ed.factTitle}>{t}</p><p className={ed.factSub}>{d}</p></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* compare tray */}
            <AnimatePresence>
                {result && compareIds.length > 0 && !compareOpen && (
                    <motion.div className={s.tray} initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}>
                        <div className={s.trayInner}>
                            <div className={s.trayLogos}>
                                {compared.map((o) => (
                                    <button key={o.offerId} type="button" onClick={() => toggleCompare(o.offerId)} className={s.trayItem} aria-label={`Remove ${o.lenderName}`}>
                                        <LenderLogo src={o.lenderImage} name={o.lenderName} small /><X aria-hidden="true" />
                                    </button>
                                ))}
                                <span className={s.trayText}>{compareIds.length < 2 ? 'Pick one more to compare' : `${compareIds.length} of 3 selected`}</span>
                            </div>
                            <button type="button" disabled={compareIds.length < 2} onClick={() => setCompareOpen(true)} className={cx(ed.btn, ed.btnLight, ed.btnSm)}>
                                Compare <ArrowRight className={s.icon16} aria-hidden="true" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {compareOpen && compared.length >= 2 && (
                    <CompareModal offers={compared} onClose={() => setCompareOpen(false)} onApply={apply} applyingId={applyingId} basic={basic} />
                )}
            </AnimatePresence>

            {/* ── How it works: same ruled panel + product scenes as /credit-score ── */}
            <section className={ed.section} id="how-it-works">
                <div className={ed.container}>
                    <SectionHeader eyebrow="How it works" title="One free check," accent="three ways it helps." />
                    <ol className={hs.panel}>
                        {HELPS.map(({ Icon, title, text, Scene }, i) => (
                            <li key={title} className={hs.cell}>
                                <span className={hs.index}>
                                    <span className={hs.iconBox}><Icon aria-hidden="true" /></span>
                                    0{i + 1}
                                </span>
                                <h3 className={hs.title}>{title}</h3>
                                <p className={hs.text}>{text}</p>
                                <div className={hs.scene} role="img" aria-label={`Example: ${title.toLowerCase()}`}>
                                    <Scene />
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── EMI calculator ── */}
            <section className={cx(ed.section, ed.beige)}>
                <div className={ed.container}>
                    <SectionHeader eyebrow="EMI calculator" title="Plan an EMI that" accent="fits your month"
                        subtitle="Move the sliders to see how amount, rate and tenure change your EMI and the total interest you pay." />
                    <EmiCalculator />
                </div>
            </section>

            {/* ── Eligibility & documents ── */}
            <section className={ed.section}>
                <div className={ed.container}>
                    <SectionHeader eyebrow="Before you apply" title="Eligibility and" accent="documents"
                        subtitle="Typical requirements — each lender sets its own and shows them on its site." />
                    <div className={cx(ed.grid, s.eligGrid)}>
                        <div className={ed.cell}>
                            <h3 className={ed.cellTitle}>Usually eligible if you are</h3>
                            <ul className={s.list}>
                                <li>An Indian resident aged 21–60 (some lenders accept 18–75)</li>
                                <li>Salaried, self-employed or a student with a steady income</li>
                                <li>Earning a regular monthly income, ideally credited to a bank account</li>
                                <li>Holding a credit score of 700+ for the best rates (lower scores may still get offers)</li>
                            </ul>
                        </div>
                        <div className={ed.cell}>
                            <h3 className={ed.cellTitle}>Keep these ready when you apply</h3>
                            <ul className={s.list}>
                                <li>PAN card and Aadhaar for e-KYC</li>
                                <li>Last 3 months’ salary slips, or 6 months’ bank statement</li>
                                <li>Self-employed: latest ITR and business proof</li>
                                <li>Current address proof if it differs from Aadhaar</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── FAQ ── */}
            <section className={cx(ed.section, ed.beige)}>
                <div className={ed.container}>
                    <SectionHeader eyebrow="FAQ" title="Questions people ask" accent="before borrowing" />
                    <div className={s.faq}>
                        {PL_FAQS.map((f, i) => (
                            <div key={f.question} className={cx(s.faqItem, openFaq === i && s.faqOpen)}>
                                <button type="button" className={s.faqQ} aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                                    <span>{f.question}</span>
                                    <ChevronDown className={cx(s.chev, openFaq === i && s.chevOpen)} aria-hidden="true" />
                                </button>
                                <AnimatePresence initial={false}>
                                    {openFaq === i && (
                                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className={s.costWrap}>
                                            <p className={s.faqA}>{f.answer}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>

                    <div className={s.disclosure}>
                        <p className={s.disclosureTitle}><Info aria-hidden="true" /> Important</p>
                        <p>{texts.disclosure || PL_DISCLOSURE_FALLBACK}</p>
                    </div>
                </div>
            </section>
        </div>
    )
}
