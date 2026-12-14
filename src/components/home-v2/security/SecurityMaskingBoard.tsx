"use client";

import React from "react";
import { FileText, Lock } from "lucide-react";
import { ed } from "@/components/editorial";
import { TRUST_PILLARS } from "../data/security.data";
import { usePhysicsNotes } from "./usePhysicsNotes";
import s from "./SecurityMaskingBoard.module.css";

interface MaskedItem {
  id: string;
  /** "you" = what the customer shares, "ck" = what CreditKlick sends back */
  from: "you" | "ck";
  text: string;
  isFile?: boolean;
}

// Every value here is already masked: this is what anyone other than you ever sees
const MASKED_ITEMS: MaskedItem[] = [
  { id: "1", from: "you", text: "My PAN is ABCDE****F" },
  { id: "2", from: "ck", text: "OTP sent to +91 98***-***10" },
  { id: "3", from: "you", text: "Aadhaar **** **** 5678" },
  { id: "4", from: "ck", text: "CRIF report fetched with your consent" },
  { id: "5", from: "you", text: "Credit card ****4321" },
  { id: "6", from: "ck", text: "Loan A/C ****7823 is on track" },
  { id: "7", from: "you", text: "Date of birth **/**/1992" },
  { id: "8", from: "ck", text: "EMI of ₹**,*** due on 05 Dec" },
  { id: "9", from: "you", text: "CRIF_Report.pdf", isFile: true },
  { id: "10", from: "ck", text: "Report ID CK-*****-4892" },
  { id: "11", from: "you", text: "r*****@gmail.com" },
  { id: "12", from: "you", text: "Salary_Slip_Oct.pdf", isFile: true },
  { id: "13", from: "ck", text: "Dispute raised for A/C ****1190" },
  { id: "14", from: "you", text: "PAN_Card_Scan.jpg", isFile: true },
];

export function SecurityMaskingBoard() {
  const { containerRef, itemRefs } = usePhysicsNotes(MASKED_ITEMS.length);

  return (
    <div className={s.frame}>
      <div className={s.fade} aria-hidden="true" />
      <div className={s.legend} aria-hidden="true">
        <span className={s.legendItem}><span className={s.dotYou} />You share</span>
        <span className={s.legendItem}><span className={s.dotCk} />CreditKlick sees</span>
      </div>

      {/* Decorative: the readable promise is in the section subtitle and the pillars below */}
      <div ref={containerRef} className={s.canvas} aria-hidden="true">
        {MASKED_ITEMS.map((item, i) => (
          <div
            key={item.id}
            ref={(el) => { itemRefs.current[i] = el; }}
            className={`${s.pill} ${item.from === "you" ? s.pillYou : s.pillCk}`}
            style={{ opacity: 0, top: -200, left: 0 }}
          >
            {item.isFile ? (
              <span className={s.file}>
                <FileText size={15} className={s.fileIcon} />
                {item.text}
                <Lock size={13} className={s.fileIcon} />
              </span>
            ) : (
              item.text
            )}
          </div>
        ))}
      </div>

      <ul className={s.pillars}>
        {TRUST_PILLARS.map((p) => (
          <li key={p.title} className={s.pillar}>
            <span className={ed.iconBox} aria-hidden="true">{p.icon}</span>
            <span className={s.pillarText}>
              <span className={s.pillarTitle}>{p.title}</span>
              <span className={s.pillarSub}>{p.desc}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
