"use client"

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowRight, Calculator, CreditCard, Landmark, Search, Zap, BadgeIndianRupee,
    SlidersHorizontal, ShieldCheck, Gift, ShoppingBag, Percent, Wallet, ChevronDown, Sparkles,
} from 'lucide-react'
import { Section, SectionHeader } from '@/components/editorial'
import { SectionGap } from '@/components/editorial/SectionGap'
import { HomeEmiCalculator } from '@/components/home/calculator/HomeEmiCalculator'
import './calculators.css'

type Category = 'All' | 'Loans' | 'Credit Cards'

const calculators = [
    {
        title: 'EMI Calculator',
        link: '/emi',
        category: 'Loans' as const,
        description: 'Work out the monthly EMI, total interest and repayment schedule for any loan.',
        icon: Calculator,
        tag: 'Most used',
    },
    {
        title: 'AU Bank Card Value Calculator',
        link: '/calculator/au',
        category: 'Credit Cards' as const,
        description: 'See how much value your AU Bank credit card returns on your monthly spends.',
        icon: CreditCard,
    },
    {
        title: 'IDFC FIRST Card Value Calculator',
        link: '/calculator/idfc',
        category: 'Credit Cards' as const,
        description: 'Estimate the rewards and savings you earn with an IDFC FIRST credit card.',
        icon: Gift,
    },
    {
        title: 'SBI SimplySAVE Value Calculator',
        link: '/calculator/sbi-save',
        category: 'Credit Cards' as const,
        description: 'Calculate reward points on dining, groceries and movies with SBI SimplySAVE.',
        icon: Wallet,
    },
    {
        title: 'SBI SimplyCLICK Value Calculator',
        link: '/calculator/sbi-click',
        category: 'Credit Cards' as const,
        description: 'Find out what your online shopping earns you with SBI SimplyCLICK.',
        icon: ShoppingBag,
    },
    {
        title: 'YES Bank Card Value Calculator',
        link: '/calculator/yes',
        category: 'Credit Cards' as const,
        description: 'Measure the real value of your YES Bank credit card rewards.',
        icon: Percent,
    },
]

const categories: { name: Category; icon: typeof Calculator }[] = [
    { name: 'All', icon: Sparkles },
    { name: 'Loans', icon: Landmark },
    { name: 'Credit Cards', icon: CreditCard },
]

const benefits = [
    { icon: Zap, title: 'Instant Results', text: 'Answers update as you move the sliders. No forms, no waiting.' },
    { icon: BadgeIndianRupee, title: '100% Free', text: 'Every calculator is free to use, as often as you like.' },
    { icon: SlidersHorizontal, title: 'Easy to Use', text: 'Simple sliders and plain-language results.' },
    { icon: ShieldCheck, title: 'Private', text: 'No sign-up, and we never store what you type in.' },
]

const faqs = [
    {
        q: 'How is EMI calculated?',
        a: 'EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where P is the loan amount, r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n is the tenure in months.',
    },
    {
        q: 'Are the results from these calculators final?',
        a: 'They are close estimates for planning. Your lender’s final figures can differ slightly because of processing fees, rounding and the exact disbursal date.',
    },
    {
        q: 'What does a credit card value calculator show?',
        a: 'It turns your monthly spending into the reward points, cashback and savings your card would earn, so you can see whether the card is worth its annual fee.',
    },
    {
        q: 'Does using a calculator affect my credit score?',
        a: 'No. Calculators don’t run any credit check, so you can use them as often as you like.',
    },
]

export default function CalculatorsClient() {
    const [category, setCategory] = useState<Category>('All')
    const [query, setQuery] = useState('')
    const [openFaq, setOpenFaq] = useState<number | null>(0)

    const filtered = calculators.filter(
        (c) =>
            (category === 'All' || c.category === category) &&
            (c.title + ' ' + c.description).toLowerCase().includes(query.trim().toLowerCase())
    )

    return (
        <div className="cp">
            {/* Header & Filter Controls */}
            <header className="cp-hero">
                <div className="cp-wrap">
                    <div className="cp-hero-head">
                        <span className="cp-eyebrow">Finance tools</span>
                        <h1 className="cp-title">
                            Finance calculators <span>&amp; tools.</span>
                        </h1>
                        <p className="cp-lead">
                            Plan loan EMIs, calculate credit card reward savings, and make informed financial decisions.
                        </p>
                    </div>

                    <div className="cp-controls">
                        <div className="cp-search">
                            <Search aria-hidden="true" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search calculators (e.g. EMI, AU, SBI)..."
                                aria-label="Search calculators"
                            />
                        </div>

                        <div className="cp-tabs" role="tablist" aria-label="Calculator categories">
                            {categories.map(({ name, icon: Icon }) => {
                                const isActive = category === name
                                return (
                                    <button
                                        key={name}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setCategory(name)}
                                        className={`cp-tab${isActive ? ' is-active' : ''}`}
                                    >
                                        <Icon aria-hidden="true" />
                                        <span>{name}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </header>

            {/* Calculators */}
            <section id="all-calculators" className="cp-list">
                <div className="cp-wrap">
                    <motion.div layout className="cp-grid">
                        <AnimatePresence mode="popLayout">
                            {filtered.map((calc) => (
                                <motion.div
                                    key={calc.link}
                                    layout
                                    initial={{ opacity: 0, scale: 0.97 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.97 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <Link href={calc.link} className="cp-card">
                                        <div className="cp-card-top">
                                            <div className="cp-card-icon">
                                                <calc.icon aria-hidden="true" />
                                            </div>
                                            <div className="cp-card-badges">
                                                <span className="cp-cat-tag">{calc.category}</span>
                                                {calc.tag && <span className="cp-tag">{calc.tag}</span>}
                                            </div>
                                        </div>
                                        <h2>{calc.title}</h2>
                                        <p className="cp-card-desc">{calc.description}</p>
                                        <span className="cp-card-link">
                                            Calculate now <ArrowRight aria-hidden="true" />
                                        </span>
                                    </Link>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>

                    {filtered.length === 0 && (
                        <div className="cp-empty">
                            No calculator matches “{query}”.{' '}
                            <button type="button" onClick={() => { setQuery(''); setCategory('All') }}>
                                Show all
                            </button>
                        </div>
                    )}
                </div>
            </section>

            <SectionGap />

            {/* Interactive Loan EMI Calculator */}
            <Section tone="beige" id="interactive-loan-calculator">
                <SectionHeader
                    eyebrow="EMI calculator"
                    title="Multi-Loan"
                    accent="EMI calculator."
                    subtitle="Calculate and plan your Personal, Home, and Car loan EMIs instantly with interactive sliders and visual breakdown."
                />
                <HomeEmiCalculator />
            </Section>

            <SectionGap />

            {/* Why use */}
            <Section>
                <SectionHeader
                    eyebrow="Why CreditKlick"
                    title="Why use CreditKlick"
                    accent="calculators?"
                    subtitle="Know the numbers before you borrow or pick a card, so you can decide with confidence."
                />
                <div className="cp-benefits">
                    {benefits.map((b, i) => (
                        <motion.div
                            key={b.title}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.06 }}
                            className="cp-benefit"
                        >
                            <span className="cp-benefit-index" aria-hidden="true">0{i + 1}</span>
                            <div className="cp-benefit-icon">
                                <b.icon aria-hidden="true" />
                            </div>
                            <h3>{b.title}</h3>
                            <p>{b.text}</p>
                        </motion.div>
                    ))}
                </div>
            </Section>

            <SectionGap />

            {/* FAQ */}
            <Section tone="beige">
                <SectionHeader
                    eyebrow="FAQ"
                    title="Frequently asked"
                    accent="questions."
                />
                <div className="cp-faq">
                    {faqs.map((f, i) => {
                        const open = openFaq === i
                        return (
                            <div key={f.q} className="cp-faq-item">
                                <button
                                    type="button"
                                    aria-expanded={open}
                                    onClick={() => setOpenFaq(open ? null : i)}
                                    className="cp-faq-q"
                                >
                                    {f.q}
                                    <ChevronDown className={open ? 'is-open' : ''} aria-hidden="true" />
                                </button>
                                <AnimatePresence initial={false}>
                                    {open && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                        >
                                            <p className="cp-faq-a">{f.a}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}
                </div>
            </Section>
        </div>
    )
}
