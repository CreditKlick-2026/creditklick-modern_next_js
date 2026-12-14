/**
 * Credit-card value calculators: one config per card.
 *
 * Rules: every category earns ONLY on the spend entered for that category (the old pages applied
 * each rate to the full monthly spend, counting the same rupee several times). Reward points are
 * converted with `rpValue`; discounts / waivers ("saving") are already rupees and are NOT multiplied
 * by the point value. Rates and copy come from each card's existing page — update them here when
 * the issuer changes its terms.
 */
import {
    ShoppingBag, ShoppingCart, Globe, Store, Plane, UtensilsCrossed, Fuel, Film, Smartphone, type LucideIcon,
} from 'lucide-react'

export type Kind = 'points' | 'saving'

export interface Category {
    key: string
    Icon: LucideIcon
    title: string
    hint?: string
    rule: string
    kind: Kind
    max: number
    step: number
    /** Monthly reward points (kind=points) or monthly ₹ saving (kind=saving) for this monthly spend */
    calc: (monthlySpend: number) => number
}

export interface Ctx {
    spends: Record<string, number>
    monthlyTotal: number
    annualTotal: number
    /** Monthly spend across the given category keys */
    sum: (keys: string[]) => number
}

export interface Extra {
    key: string
    title: string
    rule: string
    /** Yearly result: ₹ value, reward points earned (if any), whether it is unlocked and a status line */
    calc: (ctx: Ctx) => { value: number; points?: number; met: boolean; status: string }
}

export interface CardConfig {
    slug: string
    bank: string
    card: string
    applyHref: string
    /** ₹ per reward point */
    rpValue: number
    categories: Category[]
    extras: Extra[]
    /** Non-monetary perks, listed but not added to the total */
    perks: string[]
    presets: { key: string; label: string; spends: Record<string, number> }[]
    tip: string
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

const feeReversal = (fee: number, minAnnual: number, label: string): Extra => ({
    key: 'fee',
    title: 'Annual fee reversal',
    rule: `₹${fee.toLocaleString('en-IN')} fee reversed on ${inr(minAnnual)} spend in a year`,
    calc: ({ annualTotal }) => {
        const met = annualTotal >= minAnnual
        return {
            value: met ? fee : 0,
            met,
            status: met
                ? `Annual fee of ₹${fee.toLocaleString('en-IN')} reversed — you spend over ${label} a year`
                : `Spend ${inr(minAnnual - annualTotal)} more a year to get the ₹${fee.toLocaleString('en-IN')} fee reversed`,
        }
    },
})

// ─────────────────────────── SBI SimplyCLICK ───────────────────────────
const sbiClick: CardConfig = {
    slug: 'sbi-click',
    bank: 'SBI Card',
    card: 'SimplyCLICK',
    applyHref: '/credit-card/sbi-bank',
    rpValue: 0.25,
    categories: [
        {
            key: 'partner', Icon: ShoppingBag, title: 'Exclusive online partners',
            hint: 'Apollo 24|7, BookMyShow, Cleartrip, EazyDiner, Netmeds',
            rule: '10 reward points per ₹100', kind: 'points', max: 100000, step: 500,
            calc: (x) => (x * 10) / 100,
        },
        {
            key: 'online', Icon: Globe, title: 'Other online spends',
            rule: '5 points per ₹100 up to 10,000 points a month, then 1 point per ₹100', kind: 'points', max: 300000, step: 1000,
            calc: (x) => Math.min((x * 5) / 100, 10000) + Math.max(0, x - 200000) / 100,
        },
        {
            key: 'offline', Icon: Store, title: 'Other spends (offline)',
            rule: '1 reward point per ₹100', kind: 'points', max: 300000, step: 1000,
            calc: (x) => x / 100,
        },
        {
            key: 'travel', Icon: Plane, title: 'Travel bookings',
            rule: 'Up to 12% off on bookings of ₹5,000+, max ₹2,000 a month', kind: 'saving', max: 100000, step: 500,
            calc: (x) => (x >= 5000 ? Math.min(x * 0.12, 2000) : 0),
        },
        {
            key: 'dining', Icon: UtensilsCrossed, title: 'Dining',
            rule: '15% off at selected restaurants', kind: 'saving', max: 50000, step: 500,
            calc: (x) => x * 0.15,
        },
        {
            key: 'fuel', Icon: Fuel, title: 'Fuel',
            rule: '1% surcharge waiver on ₹500 – ₹3,000', kind: 'saving', max: 20000, step: 250,
            calc: (x) => (x >= 500 ? Math.min(x, 3000) * 0.01 : 0),
        },
    ],
    extras: [feeReversal(499, 100000, '₹1 lakh')],
    perks: [],
    presets: [
        { key: 'light', label: 'Light', spends: { partner: 2000, online: 5000, offline: 8000, travel: 0, dining: 1000, fuel: 1500 } },
        { key: 'regular', label: 'Regular', spends: { partner: 5000, online: 10000, offline: 15000, travel: 5000, dining: 3000, fuel: 3000 } },
        { key: 'heavy', label: 'Heavy', spends: { partner: 15000, online: 25000, offline: 30000, travel: 15000, dining: 6000, fuel: 3000 } },
    ],
    tip: 'Put online shopping on partner sites first (10 points per ₹100), use the card for other online spends up to the monthly cap, and cross ₹1 lakh a year to make the card free.',
}

// ─────────────────────────── SBI SimplySAVE ───────────────────────────
const sbiSave: CardConfig = {
    slug: 'sbi-save',
    bank: 'SBI Card',
    card: 'SimplySAVE',
    applyHref: '/credit-card/sbi-bank',
    rpValue: 0.25,
    categories: [
        {
            key: 'grocery', Icon: ShoppingCart, title: 'Departmental & grocery stores',
            rule: '10 reward points per ₹150', kind: 'points', max: 100000, step: 500,
            calc: (x) => (x * 10) / 150,
        },
        {
            key: 'movie', Icon: Film, title: 'Movies',
            rule: '10 reward points per ₹150', kind: 'points', max: 20000, step: 250,
            calc: (x) => (x * 10) / 150,
        },
        {
            key: 'dining', Icon: UtensilsCrossed, title: 'Dining',
            rule: '10 reward points per ₹150', kind: 'points', max: 50000, step: 500,
            calc: (x) => (x * 10) / 150,
        },
        {
            key: 'other', Icon: Store, title: 'Other spends',
            rule: '1 reward point per ₹150', kind: 'points', max: 300000, step: 1000,
            calc: (x) => x / 150,
        },
        {
            key: 'fuel', Icon: Fuel, title: 'Fuel',
            rule: '1% surcharge waiver on ₹500 – ₹3,000', kind: 'saving', max: 20000, step: 250,
            calc: (x) => (x >= 500 ? Math.min(x, 3000) * 0.01 : 0),
        },
    ],
    extras: [feeReversal(499, 100000, '₹1 lakh')],
    perks: ['Domestic airport and railway lounge access'],
    presets: [
        { key: 'light', label: 'Light', spends: { grocery: 5000, movie: 500, dining: 1000, other: 8000, fuel: 1500 } },
        { key: 'regular', label: 'Regular', spends: { grocery: 10000, movie: 1000, dining: 3000, other: 15000, fuel: 3000 } },
        { key: 'heavy', label: 'Heavy', spends: { grocery: 20000, movie: 2500, dining: 6000, other: 30000, fuel: 3000 } },
    ],
    tip: 'Groceries, movies and dining earn 10× the base rate — put those on SimplySAVE, and cross ₹1 lakh a year to get the annual fee back.',
}

// ─────────────────────────── AU Bank ───────────────────────────
const AU_RETAIL = ['retail']
const au: CardConfig = {
    slug: 'au',
    bank: 'AU Small Finance Bank',
    card: 'Vetta',
    applyHref: '/credit-card/au-bank',
    rpValue: 0.2,
    categories: [
        {
            key: 'retail', Icon: ShoppingCart, title: 'Retail spends',
            hint: 'Shopping, bills and everyday card spends',
            rule: '4 reward points per ₹100', kind: 'points', max: 300000, step: 1000,
            calc: (x) => (x * 4) / 100,
        },
        {
            key: 'fuel', Icon: Fuel, title: 'Fuel',
            rule: '1% surcharge waiver on ₹400 – ₹5,000 transactions, max ₹250 a statement', kind: 'saving', max: 50000, step: 500,
            calc: (x) => (x >= 400 ? Math.min(x * 0.01, 250) : 0),
        },
    ],
    extras: [
        {
            key: 'quarterly',
            title: 'Quarterly milestone',
            rule: '500 bonus points on ₹50,000 retail spends a quarter, +1,000 more on ₹1 lakh',
            calc: ({ sum }) => {
                const q = sum(AU_RETAIL) * 3
                const perQuarter = (q >= 50000 ? 500 : 0) + (q >= 100000 ? 1000 : 0)
                const points = perQuarter * 4
                const status = q >= 100000
                    ? 'Both quarterly milestones unlocked (1,500 bonus points a quarter)'
                    : q >= 50000
                        ? `Spend ${inr((100000 - q) / 3)} more a month for 1,000 extra bonus points a quarter`
                        : `Spend ${inr((50000 - q) / 3)} more a month to unlock 500 bonus points a quarter`
                return { value: points * 0.2, points, met: q >= 50000, status }
            },
        },
        {
            key: 'annual',
            title: 'Annual milestone vouchers',
            rule: '₹1,000 brand vouchers on ₹2.5 lakh retail spends in a card year',
            calc: ({ sum }) => {
                const yr = sum(AU_RETAIL) * 12
                const met = yr >= 250000
                return {
                    value: met ? 1000 : 0,
                    met,
                    status: met ? '₹1,000 annual vouchers unlocked' : `Spend ${inr((250000 - yr) / 12)} more a month to unlock ₹1,000 vouchers`,
                }
            },
        },
    ],
    perks: ['Complimentary railway lounge access — 2 per quarter'],
    presets: [
        { key: 'light', label: 'Light', spends: { retail: 15000, fuel: 2000 } },
        { key: 'regular', label: 'Regular', spends: { retail: 35000, fuel: 4000 } },
        { key: 'heavy', label: 'Heavy', spends: { retail: 75000, fuel: 8000 } },
    ],
    tip: 'Most of the value comes from milestones: ₹50,000 and ₹1 lakh of retail spends in a quarter unlock bonus points, and ₹2.5 lakh in a year adds ₹1,000 in vouchers.',
}

// ─────────────────────────── YES Bank ───────────────────────────
const yes: CardConfig = {
    slug: 'yes',
    bank: 'YES Bank',
    card: 'Premia',
    applyHref: '/credit-card/yes-bank',
    rpValue: 0.25,
    categories: [
        {
            key: 'grocery', Icon: ShoppingCart, title: 'Grocery',
            rule: '6 reward points per ₹200', kind: 'points', max: 100000, step: 500,
            calc: (x) => (x * 6) / 200,
        },
        {
            key: 'online', Icon: Smartphone, title: 'Online spends',
            rule: '6 reward points per ₹200', kind: 'points', max: 200000, step: 1000,
            calc: (x) => (x * 6) / 200,
        },
        {
            key: 'dining', Icon: UtensilsCrossed, title: 'Dining',
            rule: '6 reward points per ₹200', kind: 'points', max: 50000, step: 500,
            calc: (x) => (x * 6) / 200,
        },
        {
            key: 'retail', Icon: Store, title: 'Other retail spends',
            rule: '3 reward points per ₹200', kind: 'points', max: 300000, step: 1000,
            calc: (x) => (x * 3) / 200,
        },
        {
            key: 'movie', Icon: Film, title: 'Movies on BookMyShow',
            rule: '25% off on movie tickets', kind: 'saving', max: 10000, step: 100,
            calc: (x) => x * 0.25,
        },
        {
            key: 'fuel', Icon: Fuel, title: 'Fuel',
            rule: '1% surcharge waiver on ₹400 – ₹5,000', kind: 'saving', max: 20000, step: 250,
            calc: (x) => (x >= 400 ? Math.min(x, 5000) * 0.01 : 0),
        },
    ],
    extras: [feeReversal(999, 150000, '₹1.5 lakh')],
    perks: [],
    presets: [
        { key: 'light', label: 'Light', spends: { grocery: 5000, online: 5000, dining: 1000, retail: 8000, movie: 500, fuel: 2000 } },
        { key: 'regular', label: 'Regular', spends: { grocery: 10000, online: 10000, dining: 3000, retail: 15000, movie: 1000, fuel: 4000 } },
        { key: 'heavy', label: 'Heavy', spends: { grocery: 20000, online: 25000, dining: 6000, retail: 30000, movie: 2000, fuel: 5000 } },
    ],
    tip: 'Grocery, online and dining earn double the base rate. Cross ₹1.5 lakh a year to get the ₹999 annual fee back.',
}

// ─────────────────────────── IDFC FIRST Millennia ───────────────────────────
const idfc: CardConfig = {
    slug: 'idfc',
    bank: 'IDFC FIRST Bank',
    card: 'Millennia',
    applyHref: '/credit-card/idfc-bank',
    rpValue: 0.25,
    categories: [
        {
            key: 'online', Icon: Smartphone, title: 'Online spends',
            rule: '6 reward points per ₹100 on up to ₹20,000 a month, 3 per ₹100 after that', kind: 'points', max: 200000, step: 1000,
            calc: (x) => (Math.min(x, 20000) * 6) / 100 + (Math.max(0, x - 20000) * 3) / 100,
        },
        {
            key: 'offline', Icon: Store, title: 'Merchant outlets (offline)',
            rule: '3 reward points per ₹100', kind: 'points', max: 300000, step: 1000,
            calc: (x) => (x * 3) / 100,
        },
        {
            key: 'movie', Icon: Film, title: 'Movies',
            rule: '25% off tickets, up to ₹100 a month', kind: 'saving', max: 5000, step: 100,
            calc: (x) => Math.min(x * 0.25, 100),
        },
        {
            key: 'dining', Icon: UtensilsCrossed, title: 'Dining',
            rule: 'Up to 20% off at 1,500+ partner restaurants', kind: 'saving', max: 50000, step: 500,
            calc: (x) => x * 0.2,
        },
        {
            key: 'fuel', Icon: Fuel, title: 'Fuel',
            rule: '1% surcharge waiver, up to ₹300 a month', kind: 'saving', max: 50000, step: 500,
            calc: (x) => (x >= 200 ? Math.min(x * 0.01, 300) : 0),
        },
    ],
    extras: [],
    perks: ['Domestic airport and railway lounge access — 4 per quarter'],
    presets: [
        { key: 'light', label: 'Light', spends: { online: 8000, offline: 8000, movie: 400, dining: 1000, fuel: 2000 } },
        { key: 'regular', label: 'Regular', spends: { online: 15000, offline: 15000, movie: 800, dining: 3000, fuel: 4000 } },
        { key: 'heavy', label: 'Heavy', spends: { online: 30000, offline: 30000, movie: 1500, dining: 6000, fuel: 8000 } },
    ],
    tip: 'Online spends earn double up to ₹20,000 a month — put online shopping on Millennia first. Dining value assumes the full 20% discount, so treat it as the upper end.',
}

export const CARDS: Record<string, CardConfig> = {
    'sbi-click': sbiClick,
    'sbi-save': sbiSave,
    au,
    yes,
    idfc,
}

export const CARD_ORDER = ['sbi-click', 'sbi-save', 'au', 'yes', 'idfc'] as const
