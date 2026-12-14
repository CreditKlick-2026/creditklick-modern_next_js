"use client"
// CreditKlick - Credit Score page (editorial design, same form logic and API as before)

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    Star,
    StarHalf,
    Loader2,
    CheckCircle2,
    Gauge,
    GraduationCap,
    CreditCard,
    BadgePercent,
    TrendingUp,
    CalendarCheck,
    Lock,
    ShieldCheck,
    MessageCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { verificationAPI } from '@/services/api'
import Cookies from 'js-cookie'
import { Section, SectionHeader, ed, cx } from '@/components/editorial'
import AppDownload from '@/components/home/app-download'
import s from './CreditScore.module.css'
import hs from './HelpsSection.module.css'
import { MonitorScene, EducateScene, OffersScene } from './HelpsScenes'

// ─────────────────────────── page content ───────────────────────────

const BENEFITS = [
    { Icon: BadgePercent, title: 'Best offers on loans & cards', text: 'See offers matched to your score, so you apply where you are likely to be approved.' },
    { Icon: TrendingUp, title: 'Insights for a better score', text: 'The factors pulling your score down, and what to fix first.' },
    { Icon: CalendarCheck, title: 'Free monthly credit report', text: 'Refresh your CRIF report every month and watch the change.' },
]

const FEATURES = [
    { Icon: Gauge, title: 'Credit Monitoring', text: 'Monitor your credit score and full credit report for free.', Scene: MonitorScene },
    { Icon: GraduationCap, title: 'Credit Education', text: 'Insights and alerts tailored to you, so you stay on top of your score.', Scene: EducateScene },
    { Icon: CreditCard, title: 'Credit Offers', text: 'Discover and compare the credit cards and loans that fit your profile.', Scene: OffersScene },
]

const REVIEWS = [
    {
        name: 'Neha Sharma',
        stars: 5,
        text: 'My scores have improved significantly in a period of 1 year. My heartfelt thanks for your support and I am pleased with your professional approach.',
    },
    {
        name: 'Pawan Kohli',
        stars: 4.5,
        text: 'I am very happy to tell you that my Axis Bank credit card problem has been solved and there is no outstanding amount to be paid from my side. Thanks for your help.',
    },
]

const WHY = [
    'Your credit score affects your ability to get credit, loans and even a place to rent or a job.',
    'It is a numerical picture of your creditworthiness, built from your credit history, payment behaviour and outstanding debts.',
    'CreditKlick gives you a simple way to read your score and full credit report from CRIF High Mark.',
    'Check regularly and you will catch any change or error in your credit history early.',
    'Learn how scores are calculated, why they matter and exactly how to improve yours.',
    'Do not let a low score hold you back. Check it today and take control of your financial future.',
]

// Same questions as the FAQ schema in page.tsx (structured data must match visible content)
const FAQS = [
    {
        q: 'How can I check my credit score for free on CreditKlick?',
        a: 'Enter your mobile number and a few basic personal details. It takes less than 2 minutes and has zero impact on your credit score.',
    },
    {
        q: 'Does checking my credit score on CreditKlick lower my score?',
        a: 'No. Checking your own credit score on CreditKlick is a soft inquiry, which does not affect or lower your credit score.',
    },
]

const GENDERS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'others', label: 'Others' },
]

const STATUSES = [
    { value: 'Salaried', label: 'Salaried' },
    { value: 'Self Employed', label: 'Self-employed' },
]

// ─────────────────────────── small UI pieces ───────────────────────────

function Field({ label, error, htmlFor, wide, children }: { label: string; error?: string; htmlFor?: string; wide?: boolean; children: React.ReactNode }) {
    return (
        <div className={cx(s.field, wide && s.fieldWide)}>
            <label className={s.label} htmlFor={htmlFor}>{label}</label>
            {children}
            {error && <span className={s.error}>{error}</span>}
        </div>
    )
}

function Choice({ name, value, options, onChange }: { name: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
    return (
        <div className={s.choice} role="radiogroup" aria-label={name}>
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    className={cx(s.choiceBtn, value === o.value && s.choiceOn)}
                    onClick={() => onChange(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    )
}

function Stars({ count }: { count: number }) {
    const full = Math.floor(count)
    return (
        <span className={s.stars} aria-label={`${count} out of 5 stars`}>
            {Array.from({ length: full }).map((_, i) => <Star key={i} aria-hidden="true" />)}
            {count % 1 !== 0 && <StarHalf aria-hidden="true" />}
        </span>
    )
}

/* Sample report card for the left panel: a 300–900 gauge in CRIF-style bands with a needle, plus factors */
const BANDS = [
    { from: 300, to: 550, cls: 'bandPoor' },
    { from: 550, to: 650, cls: 'bandFair' },
    { from: 650, to: 750, cls: 'bandGood' },
    { from: 750, to: 900, cls: 'bandExcellent' },
] as const
const SAMPLE_SCORE = 742

function arcPath(from: number, to: number) {
    // Half circle centred at (80, 80), radius 64; 300 → 180°, 900 → 0°
    const ang = (v: number) => Math.PI * (1 - (v - 300) / 600)
    const p = (v: number) => [80 + 64 * Math.cos(ang(v)), 80 - 64 * Math.sin(ang(v))]
    const [x1, y1] = p(from + 4)
    const [x2, y2] = p(to - 4)
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A 64 64 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

function ScorePreview() {
    const needle = -90 + ((SAMPLE_SCORE - 300) / 600) * 180
    return (
        <div className={s.preview} aria-hidden="true">
            <div className={s.previewHead}>
                <span>CRIF report preview</span>
                <span className={s.sample}>Sample</span>
            </div>
            <div className={s.previewBody}>
                <div className={s.gauge}>
                    <svg viewBox="0 0 160 92" className={s.gaugeSvg}>
                        {BANDS.map((b) => <path key={b.cls} d={arcPath(b.from, b.to)} className={cx(s.band, s[b.cls])} />)}
                        <g className={s.needle} style={{ '--needle': `${needle}deg` } as React.CSSProperties}>
                            <line x1="80" y1="80" x2="80" y2="28" />
                            <circle cx="80" cy="80" r="5" />
                        </g>
                    </svg>
                    <span className={s.gaugeScore}>{SAMPLE_SCORE}</span>
                    <span className={s.gaugeBand}>Good · 300–900</span>
                </div>
                <ul className={s.factors}>
                    <li><span>Payment history</span><b className={s.fGood}>Excellent</b></li>
                    <li><span>Credit utilisation</span><b className={s.fFair}>Fair</b></li>
                    <li><span>Credit age</span><b className={s.fGood}>Good</b></li>
                    <li><span>Enquiries</span><b className={s.fGood}>Low</b></li>
                </ul>
            </div>
        </div>
    )
}

const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

// ─────────────────────────── page ───────────────────────────

/**
 * heroOnly:    just the top section (pitch + CRIF form), used by /login
 * withoutHero: everything except that top section, used by /credit-score (owner's request 2026-12-14)
 */
export default function CreditScoreClient({ heroOnly = false, withoutHero = false }: { heroOnly?: boolean; withoutHero?: boolean } = {}) {
    const router = useRouter()

    const [isLoading, setIsLoading] = useState(false)
    const [agreed, setAgreed] = useState(false)
    const [formData, setFormData] = useState({ name: '', email: '', dob: '', pin: '', pan: '', mobile: '' })
    const [gender, setGender] = useState('')
    const [status, setStatus] = useState('')
    const [formErrors, setFormErrors] = useState<Record<string, string>>({})
    const [isSubmitted, setIsSubmitted] = useState(false)

    useEffect(() => {
        const cibil = Cookies.get('cibil')
        if (cibil) {
            try {
                const cibilData = JSON.parse(cibil)
                if (cibilData && cibilData.data && cibilData.data !== 'undefined') {
                    router.push('/report-analysis')
                }
            } catch {
                Cookies.remove('cibil')
            }
        }
    }, [router])

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))

    const handlePan = (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormData((prev) => ({ ...prev, pan: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) }))

    const handleMobile = (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormData((prev) => ({ ...prev, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))

    const handlePin = (e: React.ChangeEvent<HTMLInputElement>) =>
        setFormData((prev) => ({ ...prev, pin: e.target.value.replace(/\D/g, '').slice(0, 6) }))

    const handleDob = (e: React.ChangeEvent<HTMLInputElement>) => {
        let d = e.target.value.replace(/\D/g, '')
        if (d.length > 2) d = d.slice(0, 2) + '-' + d.slice(2)
        if (d.length > 5) d = d.slice(0, 5) + '-' + d.slice(5)
        setFormData((prev) => ({ ...prev, dob: d.slice(0, 10) }))
    }

    const validateForm = () => {
        const errors: Record<string, string> = {}
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
        const pinRegex = /^[1-9][0-9]{5}$/
        const panRegex = /^[A-Z]{3}[CPHFATBLJG][A-Z][0-9]{4}[A-Z]$/
        const phoneRegex = /^[6-9][0-9]{9}$/
        const dobRegex = /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-(19|20)\d{2}$/

        if (!formData.name.trim()) errors.name = 'Please enter your name'
        if (!formData.email) errors.email = 'Please enter your email'
        else if (!emailRegex.test(formData.email.trim())) errors.email = 'Enter a valid email address'
        if (!formData.dob) errors.dob = 'Please enter your date of birth'
        else if (!dobRegex.test(formData.dob)) errors.dob = 'Use DD-MM-YYYY'
        if (!formData.pin) errors.pin = 'Please enter your pincode'
        else if (!pinRegex.test(formData.pin)) errors.pin = 'Enter a valid 6-digit pincode'
        if (!formData.pan) errors.pan = 'Please enter your PAN'
        else if (!panRegex.test(formData.pan)) errors.pan = 'Enter a valid PAN'
        if (!formData.mobile) errors.mobile = 'Please enter your mobile number'
        else if (!phoneRegex.test(formData.mobile)) errors.mobile = 'Enter a valid 10-digit number'
        if (!gender) errors.gender = 'Please select your gender'
        if (!status) errors.status = 'Please select your employment'
        if (!agreed) errors.agree = 'Please give your consent to continue'

        setFormErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!validateForm()) {
            toast.error('Please fill all required fields correctly')
            return
        }

        setIsLoading(true)
        try {
            const response = await verificationAPI.init({
                mobile: formData.mobile,
                fName: formData.name.trim(),
                email: formData.email.trim(),
                pCode: formData.pin,
                Pan: formData.pan,
                dob: formData.dob,
                profession: status,
                gender: gender,
                isLogin: false,
                consent: agreed === true,
                consentVersion: 'v1.0_2026'
            })
            const data = response.data

            if (!data.success) throw new Error(data.error || 'Verification failed')

            setIsSubmitted(true)
            toast.success('Form Submitted Successfully! Our team is processing your CRIF report.', {
                duration: 5000
            })
        } catch (error: unknown) {
            console.error('Submission Error:', error)
            const err = error as { response?: { data?: { error?: string } }; message?: string }
            toast.error(err.response?.data?.error || err.message || 'Submission failed')
        } finally {
            setIsLoading(false)
        }
    }

    const resetForm = () => {
        setIsSubmitted(false)
        setFormData({ name: '', email: '', dob: '', pin: '', pan: '', mobile: '' })
        setGender('')
        setStatus('')
        setAgreed(false)
        setFormErrors({})
    }

    return (
        <>
            {withoutHero && <h1 className={s.srOnly}>Check your credit score free</h1>}
            {!withoutHero && (
            /* ── Hero: pitch + form ── */
            <section className={cx(s.hero, heroOnly && s.heroFull)}>
                <div className={s.heroInner}>
                    <div className={s.intro}>
                        <span className={s.eyebrow}>
                            <ShieldCheck aria-hidden="true" /> Free · Powered by CRIF High Mark
                        </span>
                        {/* visible heading + intro removed on request (2026-12-14); the page keeps one h1 for SEO / screen readers */}
                        <h1 className={s.srOnly}>{heroOnly ? 'Log in to CreditKlick' : 'Check your credit score free'}</h1>

                        <div className={s.assure}>
                            <span><CheckCircle2 aria-hidden="true" /> No impact on your score</span>
                            <span><CheckCircle2 aria-hidden="true" /> No card details needed</span>
                        </div>

                        <ScorePreview />
                    </div>

                    <div className={s.card}>
                        {!isSubmitted ? (
                            <form onSubmit={handleSubmit} noValidate>
                                <div className={s.cardHead}>
                                    <span className={s.cardLabel}>Your details</span>
                                    <h2 className={s.cardTitle}>Get your free CRIF report</h2>
                                </div>

                                <div className={s.fields}>
                                    <Field label="Full name" htmlFor="cs-name" error={formErrors.name}>
                                        <input id="cs-name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="As on your PAN" className={cx(s.input, formErrors.name && s.inputErr)} />
                                    </Field>
                                    <Field label="Email" htmlFor="cs-email" error={formErrors.email}>
                                        <input id="cs-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@mail.com" className={cx(s.input, formErrors.email && s.inputErr)} />
                                    </Field>
                                    <Field label="Mobile number" htmlFor="cs-mobile" error={formErrors.mobile}>
                                        <span className={cx(s.prefixed, formErrors.mobile && s.inputErr)}>
                                            <span className={s.prefix}>+91</span>
                                            <input id="cs-mobile" type="tel" inputMode="numeric" name="mobile" autoComplete="tel-national" value={formData.mobile} onChange={handleMobile} placeholder="10 digits" />
                                        </span>
                                    </Field>
                                    <Field label="Date of birth" htmlFor="cs-dob" error={formErrors.dob}>
                                        <input id="cs-dob" type="text" inputMode="numeric" name="dob" autoComplete="bday" value={formData.dob} onChange={handleDob} placeholder="DD-MM-YYYY" className={cx(s.input, formErrors.dob && s.inputErr)} />
                                    </Field>
                                    <Field label="PAN" htmlFor="cs-pan" error={formErrors.pan}>
                                        <input id="cs-pan" type="text" name="pan" autoComplete="off" value={formData.pan} onChange={handlePan} placeholder="ABCDE1234F" className={cx(s.input, s.mono, formErrors.pan && s.inputErr)} />
                                    </Field>
                                    <Field label="Pincode" htmlFor="cs-pin" error={formErrors.pin}>
                                        <input id="cs-pin" type="text" inputMode="numeric" name="pin" autoComplete="postal-code" value={formData.pin} onChange={handlePin} placeholder="110001" className={cx(s.input, formErrors.pin && s.inputErr)} />
                                    </Field>
                                    <Field label="Gender" wide error={formErrors.gender}>
                                        <Choice name="Gender" value={gender} options={GENDERS} onChange={setGender} />
                                    </Field>
                                    <Field label="Employment" wide error={formErrors.status}>
                                        <Choice name="Employment" value={status} options={STATUSES} onChange={setStatus} />
                                    </Field>
                                </div>

                                <div className={s.consent}>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={agreed}
                                        aria-label="I give my consent"
                                        onClick={() => setAgreed(!agreed)}
                                        className={cx(s.switch, agreed && s.switchOn)}
                                    >
                                        <span className={s.knob} />
                                    </button>
                                    <span className={s.consentText}>
                                        By proceeding, I voluntarily agree to provide my personal details and I authorise &lsquo;Creditklick Services Private Limited&rsquo; to obtain my credit profile / score from CRIF High Mark Credit Information Services Pvt. Ltd. for checking my credit score and providing credit advisory services. My credit information will not be shared with anyone else and will be deleted within 6 months or as soon as I withdraw this consent. I also agree to the <Link href="/privacy-policy">Privacy Policy</Link> and <Link href="/terms-conditions">Terms &amp; Conditions</Link>.
                                    </span>
                                </div>
                                {formErrors.agree && <p className={cx(s.error, s.errorCenter)}>{formErrors.agree}</p>}

                                <button type="submit" disabled={isLoading} className={cx(ed.btn, ed.btnSolid, s.submit)}>
                                    {isLoading ? <><Loader2 className={s.spin} aria-hidden="true" /> Processing…</> : 'Check my credit score'}
                                </button>

                                <div className={s.formFoot}>
                                    <span><Lock aria-hidden="true" /> Encrypted · used only for your CRIF report</span>
                                    <span><MessageCircle aria-hidden="true" /> Updates on WhatsApp</span>
                                </div>
                            </form>
                        ) : (
                            <div className={s.done}>
                                <span className={s.doneIcon}><CheckCircle2 aria-hidden="true" /></span>
                                <h2 className={s.cardTitle}>Form submitted successfully</h2>
                                <p className={s.doneText}>
                                    Thank you{formData.name ? `, ${formData.name.trim()}` : ''}! Your CRIF report is being processed.
                                </p>
                                <dl className={s.doneList}>
                                    {formData.mobile && (<><dt>Mobile</dt><dd>+91 {formData.mobile}</dd></>)}
                                    {formData.email && (<><dt>Email</dt><dd>{formData.email.trim()}</dd></>)}
                                    <dt>Status</dt>
                                    <dd><span className={cx(ed.tag, ed.tagBrand)}>Under processing</span></dd>
                                </dl>
                                <button type="button" onClick={resetForm} className={cx(ed.btn, ed.btnSolid, s.submit)}>
                                    Check another credit score
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Benefits: bottom of the blue panel on desktop, after the form on phones */}
                    <div className={s.more}>
                        <ul className={s.benefits}>
                            {BENEFITS.map(({ Icon, title, text }) => (
                                <li key={title} className={s.benefit}>
                                    <span className={ed.iconBox}><Icon aria-hidden="true" /></span>
                                    <span>
                                        <span className={s.benefitTitle}>{title}</span>
                                        <span className={s.benefitText}>{text}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>
            )}

            {!heroOnly && (<>
            {/* ── What you get ── */}
            <Section id="what-you-get">
                <SectionHeader eyebrow="How it works" title="One free check," accent="three ways it helps." />
                <ol className={hs.panel}>
                    {FEATURES.map(({ Icon, title, text, Scene }, i) => (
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
            </Section>

            <AppDownload />

            {/* ── Reviews ── */}
            <Section tone="beige" id="reviews">
                <SectionHeader eyebrow="Testimonials" title="Trusted by 200K+ users" accent="like you." />
                <div className={s.reviews}>
                    {REVIEWS.map((r) => (
                        <figure key={r.name} className={s.review}>
                            <Stars count={r.stars} />
                            <blockquote className={s.reviewText}>{r.text}</blockquote>
                            <figcaption className={s.reviewBy}>
                                <span className={s.avatar} aria-hidden="true">{initials(r.name)}</span>
                                {r.name}
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </Section>

            {/* ── Why check ── */}
            <Section id="why-check">
                <SectionHeader eyebrow="Know your score" title="Why check your" accent="credit score?" />
                <ul className={s.why}>
                    {WHY.map((t, i) => (
                        <li key={t} className={s.whyItem}>
                            <span className={s.whyNum}>{String(i + 1).padStart(2, '0')}</span>
                            <span>{t}</span>
                        </li>
                    ))}
                </ul>
            </Section>

            {/* ── FAQ ── */}
            <Section tone="beige" id="faq">
                <SectionHeader eyebrow="FAQ" title="Before you" accent="check." />
                <div className={s.faq}>
                    {FAQS.map((f) => (
                        <details key={f.q} className={s.faqItem}>
                            <summary className={s.faqQ}>
                                {f.q}
                                <span className={s.faqIcon} aria-hidden="true" />
                            </summary>
                            <p className={s.faqA}>{f.a}</p>
                        </details>
                    ))}
                </div>
            </Section>
            </>)}
        </>
    )
}
