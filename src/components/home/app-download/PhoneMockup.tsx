"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import s from "./AppDownload.module.css";

const REST = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";

/** App screenshot in a phone chassis that tilts toward the cursor. */
export const PhoneMockup: React.FC = () => {
  const phoneRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState(REST);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!phoneRef.current) return;
    const rect = phoneRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt(
      `perspective(1000px) rotateX(${(y - 0.5) * 8}deg) rotateY(${(x - 0.5) * -8}deg) scale3d(1.02,1.02,1.02)`
    );
  };

  return (
    <div className={s.phoneStage}>
      <div className={s.phoneGlow} aria-hidden="true" />
      <div
        ref={phoneRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt(REST)}
        className={s.phoneTilt}
        style={{ transform: tilt }}
      >
        <div className={s.phoneFrame}>
          <span className={s.phoneBtnVol} aria-hidden="true" />
          <span className={s.phoneBtnPwr} aria-hidden="true" />
          <div className={s.phoneScreen}>
            <Image
              src="/images/App.webp"
              alt="CreditKlick app home screen showing a credit score of 823"
              width={846}
              height={1859}
              sizes="260px"
              className={s.phoneImage}
            />
            <span className={s.phoneGlare} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneMockup;
