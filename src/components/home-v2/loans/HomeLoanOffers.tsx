import React from "react";
import Link from "next/link";
import { ArrowRight, BadgePercent, Clock3, FileCheck2, Scale } from "lucide-react";
import { Section, SectionHeader, EdButton, ed, cx } from "@/components/editorial";
import s from "./HomeLoanOffers.module.css";

const POINTS = [
  { Icon: FileCheck2, title: "One short form", text: "Loan from ₹5,000 to ₹50 lakh. Income, employer and a few basics. About a minute, no documents." },
  { Icon: Clock3, title: "Offers in seconds", text: "Your profile is checked with partner banks, NBFCs and short-term lenders in one go." },
  { Icon: Scale, title: "Compare the full cost", text: "Interest rate, EMI, processing fee and the amount you actually get, sorted by lowest interest." },
  { Icon: BadgePercent, title: "Know your approval chance", text: "Each offer shows how likely you are to be approved, and lenders that said no tell you why." },
];

// Illustrative only: generic lender types (the partner's categories are Banks, NBFCs and STPL),
// approval labels as the partner returns them. Not real offers.
const LENDERS = [
  { code: "PB", name: "Private Sector Bank", type: "Bank", rate: "11.50%", status: "excellent", best: true },
  { code: "NB", name: "Leading NBFC", type: "NBFC", rate: "15.99%", status: "high" },
  { code: "ST", name: "Short-term Lender", type: "STPL · Needs 750+ score", rate: "—", status: "no" },
  { code: "DL", name: "Digital NBFC", type: "NBFC", rate: "23.00%", status: "medium" },
  { code: "FB", name: "Foreign Bank", type: "Bank", rate: "12.75%", status: "high" },
] as const;

const STATUS_LABEL = {
  excellent: "Excellent approval",
  high: "High approval",
  medium: "Medium approval",
  no: "Not eligible",
} as const;

function OfferMatcher() {
  return (
    <div className={s.panel} aria-hidden="true">
      <div className={s.panelBar}>
        <span className={s.dots}><i /><i /><i /></span>
        <span className={s.panelTitle}>creditklick.com/loan/personal-loan</span>
      </div>

      <div className={s.profile}>
        <span className={s.chip}><b>₹5,00,000</b> loan</span>
        <span className={s.chip}><b>60</b> months</span>
        <span className={s.chip}>Salaried</span>
        <span className={cx(s.chip, s.chipLive)}><span className={s.pulse} />Checking lenders</span>
      </div>

      <div className={s.rowsWrap}>
      <span className={s.scan} />
      <ul className={s.rows}>
        {LENDERS.map((l, i) => (
          <li
            key={l.code}
            className={cx(s.row, "best" in l && s.rowBest, l.status === "no" && s.rowNo)}
            style={{ "--i": i } as React.CSSProperties}
          >
            <span className={s.avatar}>{l.code}</span>
            <span className={s.lender}>
              <span className={s.lenderName}>
                {l.name}
                {"best" in l && <span className={s.lowest}>Lowest interest</span>}
              </span>
              <span className={s.lenderType}>{l.type}</span>
            </span>
            <span className={s.rate}>
              {l.rate}
              {l.status !== "no" && <small>p.a.</small>}
            </span>
            <span className={s.statusSlot}>
              <span className={s.pending}><i /><i /><i /></span>
              <span className={cx(s.status, s[`status_${l.status}`])}>{STATUS_LABEL[l.status]}</span>
            </span>
          </li>
        ))}
      </ul>
      </div>

      <div className={s.best}>
        <div className={s.bestCell}>
          <span className={s.bestLabel}>Monthly EMI</span>
          <span className={s.bestValue}>₹10,996<small>/mo</small></span>
        </div>
        <div className={s.bestCell}>
          <span className={s.bestLabel}>Processing fee (2%)</span>
          <span className={s.bestValue}>₹10,000</span>
        </div>
        <div className={cx(s.bestCell, s.bestCellHi)}>
          <span className={s.bestLabel}>You get</span>
          <span className={s.bestValue}>₹4,90,000</span>
        </div>
      </div>
      <p className={s.illustrative}>Illustrative example · actual offers depend on your profile</p>
    </div>
  );
}

export function HomeLoanOffers() {
  return (
    <Section id="loan-offers" className={s.section}>
      <div className={s.grid}>
        <div className={s.copy}>
          <SectionHeader
            align="left"
            eyebrow="Personal loans · with CashKaro"
            title="One form. Real offers from"
            accent="multiple lenders."
            subtitle="Through our partnership with CashKaro's Great.Cards (BankKaro), you can compare personal loan offers side by side and apply only where you are likely to be approved."
          />

          <ul className={s.points}>
            {POINTS.map(({ Icon, title, text }) => (
              <li key={title} className={s.point}>
                <span className={ed.iconBox}><Icon aria-hidden="true" /></span>
                <span>
                  <span className={s.pointTitle}>{title}</span>
                  <span className={s.pointText}>{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className={s.actions}>
            <EdButton href="/loan/personal-loan">
              Check my loan offers <ArrowRight size={16} aria-hidden="true" />
            </EdButton>
            <Link href="/credit-score" className={ed.textLink}>
              Check my credit score first <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className={s.partner}>
            <span className={s.partnerLabel}>In partnership with</span>
            <span className={s.partnerName}>CashKaro</span>
            <span className={s.partnerSep} aria-hidden="true">/</span>
            <span className={s.partnerName}>Great.Cards</span>
          </div>
        </div>

        <OfferMatcher />
      </div>

      <p className={s.disclosure}>
        CreditKlick is not a lender and does not make credit decisions. Offers are provided by banks and NBFCs
        through our partner platform Great.Cards (BankKaro). Rates, EMI and fees are indicative; final terms are
        decided by the lender after verification. CreditKlick may receive a fee from partners when a loan is disbursed.
        Please read the lender&apos;s Key Fact Statement before accepting any loan.
      </p>
    </Section>
  );
}
