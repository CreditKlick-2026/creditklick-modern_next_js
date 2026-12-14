"use client"

import type { CSSProperties } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ed, cx, Section, SectionHeader } from '@/components/editorial'
import { SectionGap } from '@/components/editorial/SectionGap'
import './credit-cards.css'

const fadeInUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45 } }
}

interface CreditCard {
    name: string
    bank: string
    bg: string
    href: string
}

interface CreditTableItem {
    card: string
    category: string
}

interface FeesChargesItem {
    rate: string
    charge: string
}

interface CreditCardsClientProps {
    creditCards: CreditCard[]
    creditTable: CreditTableItem[]
    feesCharges: FeesChargesItem[]
}

export default function CreditCardsClient({ creditCards, creditTable, feesCharges }: CreditCardsClientProps) {
    return (
        <div className="cc">
            {/* Hero */}
            <section className="cc-hero">
                <div className={ed.container}>
                    <div className="cc-hero-grid">
                        <motion.div variants={fadeInUp} initial="hidden" animate="visible">
                            <span className={ed.eyebrow}>Credit cards</span>
                            <h1 className="cc-hero-title">
                                Compare &amp; apply for <span>credit cards online.</span>
                            </h1>
                            <div className="cc-hero-copy">
                                <p>
                                    At CreditKlick, you can search applications online for credit cards and choose the perfect one.
                                    By your eligibility, you can review pre-approved offers from top companies like YES Bank,
                                    IDFC FIRST Bank, AU Bank as well as others. You can also get immediate approval.
                                </p>
                                <p>
                                    Credit cards provide benefits in many categories, including fuel, shopping, and travel,
                                    with the help of rewards points, cashback and discounts. Compare different benefits by card below.
                                </p>
                            </div>
                            <Link href="/credit-score" className={cx(ed.btn, ed.btnSolid)}>
                                Apply Now
                                <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                        </motion.div>

                        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="cc-stack" aria-hidden="true">
                            <div className="cc-stack-cards">
                                <div className="cc-stack-card cc-stack-back">
                                    <p className="cc-face-bank">AU Bank</p>
                                    <div className="cc-face-chip" />
                                    <p className="cc-face-number">•••• •••• 1048</p>
                                    <div className="cc-face-net"><span /><span /></div>
                                </div>
                                <div className="cc-stack-card cc-stack-mid">
                                    <p className="cc-face-bank">IDFC FIRST</p>
                                    <div className="cc-face-chip" />
                                    <p className="cc-face-number">•••• •••• 7892</p>
                                    <div className="cc-face-net"><span /><span /></div>
                                </div>
                                <div className="cc-stack-card cc-stack-front">
                                    <p className="cc-face-bank">CreditKlick Picks</p>
                                    <div className="cc-face-chip" />
                                    <p className="cc-face-number">•••• •••• 4321</p>
                                    <div className="cc-face-net"><span /><span /></div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Credit Card Options */}
            <Section tone="beige">
                <SectionHeader
                    eyebrow="Card partners"
                    title="Explore cards by"
                    accent="leading banks."
                />
                <div className="cc-grid">
                    {creditCards.map((card) => (
                        <Link key={card.name} href={card.href} className="cc-tile">
                            <div className="cc-face" style={{ '--cc-bg': card.bg } as CSSProperties} aria-hidden="true">
                                <p className="cc-face-bank">{card.bank}</p>
                                <div className="cc-face-chip" />
                                <p className="cc-face-number">•••• •••• 4321</p>
                                <div className="cc-face-net"><span /><span /></div>
                            </div>
                            <h3 className="cc-tile-name">{card.name}</h3>
                            <span className={cx(ed.btn, ed.btnSolid)} style={{ width: '100%', marginTop: 'auto' }}>
                                Check Now
                            </span>
                        </Link>
                    ))}
                </div>
            </Section>

            <SectionGap />

            {/* Credit Card Table */}
            <Section>
                <SectionHeader
                    eyebrow="Compare"
                    title="Available"
                    accent="credit cards."
                />
                <div className="cc-table-wrap">
                    <table className="cc-table">
                        <thead>
                            <tr>
                                <th>Credit Card</th>
                                <th>Category</th>
                            </tr>
                        </thead>
                        <tbody>
                            {creditTable.map((item, index) => (
                                <tr key={index}>
                                    <td>{item.card}</td>
                                    <td>{item.category}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className={cx(ed.actions, ed.actionsCenter)} style={{ marginTop: 32 }}>
                    <Link href="/credit-score" className={cx(ed.btn, ed.btnSolid)}>
                        Apply for Credit Card
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>
            </Section>

            <SectionGap />

            {/* Fees & Charges */}
            <Section tone="beige">
                <SectionHeader
                    eyebrow="Fees & charges"
                    title="Interest rates"
                    accent="& charges."
                />
                <div className="cc-fees">
                    {feesCharges.map((item, index) => (
                        <div key={index} className="cc-fee-card">
                            <h3>{item.rate}</h3>
                            <p>{item.charge}</p>
                        </div>
                    ))}
                </div>
            </Section>
        </div>
    )
}
