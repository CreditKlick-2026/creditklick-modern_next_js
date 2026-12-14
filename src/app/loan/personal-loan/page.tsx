import { Metadata } from 'next'
import PersonalLoanClient from './PersonalLoanClient'
import { PL_FAQS } from './content'
import { getBreadcrumbSchema, getFAQSchema, getFinancialProductSchema } from '@/lib/seo'

export const metadata: Metadata = {
    title: 'Personal Loan Offers - Compare Banks & NBFCs | CreditKlick',
    description:
        'Check personal loan eligibility across leading banks and NBFCs in one go. Compare interest rates, EMI, processing fees and the amount you get — then apply directly with the lender.',
    keywords: ['personal loan', 'personal loan eligibility', 'compare personal loan', 'instant personal loan', 'personal loan interest rate', 'CreditKlick personal loan'],
    openGraph: {
        title: 'Compare Personal Loan Offers | CreditKlick',
        description: 'One form, offers from multiple lenders — interest rate, EMI and fees side by side.',
    },
    alternates: {
        canonical: '/loan/personal-loan',
    },
}

const jsonLd = [
    getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Personal Loan', url: '/loan/personal-loan' },
    ]),
    getFAQSchema(PL_FAQS),
    getFinancialProductSchema({
        name: 'Personal Loan Offers',
        description: 'Compare personal loan offers from banks and NBFCs — interest rate, EMI, processing fee and in-hand amount.',
        provider: 'CreditKlick',
        category: 'Loan',
    }),
]

export default function PersonalLoanPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <PersonalLoanClient />
        </>
    )
}
