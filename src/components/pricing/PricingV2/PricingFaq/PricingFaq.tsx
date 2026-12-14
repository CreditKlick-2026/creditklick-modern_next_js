'use client';

import React, { useId } from "react";
import { Plus } from "lucide-react";
import shared from "../PricingShared.module.css";
import local from "./PricingFaq.module.css";
import { pricingFaqs } from "../../pricingPlansData";

const styles = { ...shared, ...local };

export function PricingFaq() {
    const titleId = useId();
    return (
        <section className={styles.faqSection} aria-labelledby={titleId}>
            <div className={styles.sectionHead}>
                <span className={styles.pill}>FAQ</span>
                <h2 id={titleId} className={`${styles.serif} ${styles.sectionTitle}`}>
                    Questions about credit repair <span className={styles.accent}>&amp; plans.</span>
                </h2>
            </div>
            <div className={styles.faqList}>
                {pricingFaqs.map((faq, i) => (
                    <details key={faq.q} className={styles.faqItem} open={i === 0}>
                        <summary className={styles.faqQ}>
                            <span>{faq.q}</span>
                            <Plus className={styles.faqIcon} size={20} aria-hidden="true" />
                        </summary>
                        <p className={styles.faqA}>{faq.a}</p>
                    </details>
                ))}
            </div>
        </section>
    );
}

export default PricingFaq;
