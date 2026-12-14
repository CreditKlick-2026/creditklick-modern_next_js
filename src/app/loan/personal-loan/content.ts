/** Static copy for /loan/personal-loan (shared by the page JSON-LD and the client UI). */

export const PL_FAQS: { question: string; answer: string }[] = [
    {
        question: 'Does checking loan offers on CreditKlick affect my credit score?',
        answer:
            'Checking offers here is an eligibility check run by our lending partner platform. Lenders may look at your credit report to price the offer, which you authorise with the consent tick-box. A formal hard enquiry is made only when you apply with a lender and complete their process.',
    },
    {
        question: 'Who gives the loan — CreditKlick or the lender?',
        answer:
            'CreditKlick is not a lender. Offers come from banks and NBFCs through our partner platform Great.Cards (BankKaro). The lender verifies your details and decides the final amount, interest rate and terms.',
    },
    {
        question: 'Which documents do I need?',
        answer:
            'None to see offers. When you apply, lenders usually ask for PAN, Aadhaar-based KYC, recent salary slips or bank statements, and for self-employed applicants, ITR or business proof. Each lender lists its own requirements on its site.',
    },
    {
        question: 'Why are the interest rate and EMI shown as indicative?',
        answer:
            'The EMI and totals are calculated at the lowest interest rate the lender quotes for your profile. After verification the lender may offer a different rate within its range, so always read the Key Fact Statement before you accept.',
    },
    {
        question: 'What does "You get" mean on an offer?',
        answer:
            'It is the loan amount minus the processing fee — the money that actually reaches your bank account. Comparing this, not just the interest rate, shows the real cost of each loan.',
    },
    {
        question: 'A lender could not make me an offer. What can I do?',
        answer:
            'Each lender that says no tells you why — credit score, income, age, pincode or amount. Try a smaller amount or longer tenure, and check your free credit report to see what is holding your score back.',
    },
    {
        question: 'Is my data safe?',
        answer:
            'Your details travel over an encrypted connection and are shared with the lending partner only after you tick the consent boxes. We never show or send your credit-bureau report to lenders from our side.',
    },
]

export const PL_DISCLOSURE_FALLBACK =
    'CreditKlick is not a lender and does not make credit decisions. Offers are provided by banks and NBFCs through our partner platform Great.Cards (BankKaro). Interest rate, EMI and fees shown are indicative; the final loan amount, rate and terms are decided by the lender after verification. CreditKlick may receive a fee from partners when a loan is disbursed. Please read the lender’s Key Fact Statement before accepting any loan.'
