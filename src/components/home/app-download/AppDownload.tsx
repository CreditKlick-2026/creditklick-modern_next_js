import React from "react";
import { Section, SectionHeader } from "@/components/editorial";
import { AppPitch } from "./AppPitch";
import { PhoneMockup } from "./PhoneMockup";
import { QrDownloadCard } from "./QrDownloadCard";
import s from "./AppDownload.module.css";

/** Download The CreditKlick App: features | phone (3D tilt) | QR scan, in one bordered card. */
export const AppDownload: React.FC = () => {
  return (
    <Section id="mobile-app">
      <SectionHeader
        eyebrow="CreditKlick mobile app"
        title="Download the"
        accent="CreditKlick app."
        subtitle="Your all-in-one financial super app. Check your free credit score, track every loan and card, and get reminders before a due date hurts your score."
      />
      <div className={s.card}>
        <AppPitch />
        <PhoneMockup />
        <QrDownloadCard />
      </div>
    </Section>
  );
};

export default AppDownload;
