'use client';

import React, { useId } from "react";
import { ShieldCheck, BadgePercent, Headset, FileCheck2 } from "lucide-react";
import shared from "../PricingShared.module.css";
import local from "./PricingHero.module.css";
import { BillingToggle, AiAgentsSwitch } from "../BillingToggle";
import type { BillingCycle } from "../../pricingModel";

const styles = { ...shared, ...local };

interface PricingHeroProps {
    cycle: BillingCycle;
    onCycleChange: (cycle: BillingCycle) => void;
    includeAi: boolean;
    onIncludeAiChange: (val: boolean) => void;
    savePct: number;
}

const FACTS = [
    { Icon: FileCheck2, text: "Free credit report to start" },
    { Icon: BadgePercent, text: "No setup or hidden fees" },
    { Icon: Headset, text: "Dedicated credit expert" },
    { Icon: ShieldCheck, text: "Consent-based & encrypted" },
];

export function PricingHero({ cycle, onCycleChange, includeAi, onIncludeAiChange, savePct }: PricingHeroProps) {
    const titleId = useId();
    return (
        <section className={styles.hero} aria-labelledby={titleId}>
            <div className={styles.heroInner}>
                <span className={styles.eyebrow}>CreditKlick plans</span>
                <h1 id={titleId} className={styles.heroTitle}>
                    Transparent, fair pricing <em>for your credit health.</em>
                </h1>
                <p className={styles.heroSub}>
                    Choose the right plan to monitor, repair and boost your credit score — with expert guidance every step of the way.
                </p>
                <div className={styles.heroControls}>
                    <BillingToggle value={cycle} onChange={onCycleChange} savePct={savePct} />
                    <AiAgentsSwitch checked={includeAi} onChange={onIncludeAiChange} />
                </div>
                <ul className={styles.heroFacts}>
                    {FACTS.map(({ Icon, text }) => (
                        <li key={text}><Icon aria-hidden="true" />{text}</li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export default PricingHero;
