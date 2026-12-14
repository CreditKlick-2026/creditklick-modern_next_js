import React from "react";
import Image from "next/image";
import { Check, Sparkles } from "lucide-react";
import { ed, cx } from "@/components/editorial";
import { APP_FEATURES, TRUST_PILLS, APP_PLAYSTORE_URL } from "./app-download.data";
import s from "./AppDownload.module.css";

export const AppPitch: React.FC = () => {
  return (
    <div className={s.pitch}>
      {APP_FEATURES.map((feat) => (
        <div key={feat.title} className={s.feature}>
          <div className={s.featureHead}>
            <span className={ed.iconBox}>
              <Sparkles aria-hidden="true" />
            </span>
            <div>
              <h3 className={s.featureTitle}>{feat.title}</h3>
              {feat.badge && <span className={cx(ed.tag, ed.tagBrand)}>{feat.badge}</span>}
            </div>
          </div>

          <p className={s.featureDesc}>{feat.desc}</p>

          {feat.perks && feat.perks.length > 0 && (
            <ul className={s.perks}>
              {feat.perks.map((perk) => (
                <li key={perk} className={s.perk}>
                  <Check strokeWidth={3} aria-hidden="true" />
                  {perk}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      <a
        href={APP_PLAYSTORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={s.storeBadge}
        aria-label="Get it on Google Play"
      >
        <Image src="/images/play-store-icon.svg" alt="Get it on Google Play" width={140} height={42} />
      </a>

      <ul className={s.trust}>
        {TRUST_PILLS.map(({ label, icon: Icon }) => (
          <li key={label} className={s.trustItem}>
            <Icon aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AppPitch;
