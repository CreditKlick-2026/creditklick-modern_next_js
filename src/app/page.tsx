import { Metadata } from 'next'
import {
  HomeServices,
  HomeHowItWorks,
  HomeReportShowcase,
  HomeTestimonials,
  HomeSecurity,
  HomeLoanOffers,
  HomeFaq,
} from '@/components/home-v2'
import { getAIOKnowledgeGraphSchema, getAEOFAQSchema } from '@/lib/seo'
import { SectionGap } from '@/components/editorial/SectionGap'
import HeroBanner from '@/components/home/HeroBanner'
import AppDownload from '@/components/home/app-download'

// Static generation with hourly revalidation for instant TTFB
export const dynamic = 'force-static'
export const revalidate = 3600 // Revalidate every hour

export const metadata: Metadata = {
  title: 'CreditKlick - Check Free Credit Score, Compare Loans & Credit Cards',
  description: "India's leading financial marketplace. Check your free credit score, apply for personal loans, business loans, home loans, and compare the best credit cards online.",
  keywords: ['credit score', 'free credit report', 'personal loan', 'home loan', 'business loan', 'credit card', 'credit klick', 'credit repair', 'finance india'],
  openGraph: {
    title: 'CreditKlick - Your Financial Partner for Loans & Credit Score',
    description: 'Get your free credit score, compare top loan offers, and apply for the best credit cards in India. Fast, secure, and purely digital.',
    images: ['/images/CK.png'],
  },
  alternates: {
    canonical: '/',
  }
}

export default function HomePage() {
  const knowledgeGraphSchema = getAIOKnowledgeGraphSchema()
  const faqSchema = getAEOFAQSchema()

  return (
    <>
      {/* GEO & AIO: Generative Engine & Knowledge Graph Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(knowledgeGraphSchema),
        }}
      />
      {/* AEO: Answer Engine Optimization FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />
      {/* Animated Lottie hero banner (desktop + mobile versions) */}
      <div id="hero">
        <HeroBanner />
      </div>
      <SectionGap />
      {/* The product first (like a feature tour), then what it solves */}
      <HomeReportShowcase />
      <SectionGap />
      <HomeServices />
      <SectionGap />
      <HomeHowItWorks />
      <SectionGap />
      {/* Personal loan offers via CashKaro / Great.Cards */}
      <HomeLoanOffers />
      <SectionGap />
      {/* Download The CreditKlick App: pitch + 3D phone + QR card */}
      <AppDownload />
      <SectionGap />
      <HomeTestimonials />
      <SectionGap />
      <HomeSecurity />
      <SectionGap />
      <HomeFaq />
    </>
  )
}

