import React from "react";
import Image from "next/image";
import { Download, QrCode, CheckCircle2 } from "lucide-react";
import { ed, cx } from "@/components/editorial";
import { APP_PLAYSTORE_URL } from "./app-download.data";
import s from "./AppDownload.module.css";

/** Scan-to-download panel: QR inside viewfinder brackets with a scanning line. */
export const QrDownloadCard: React.FC = () => {
  return (
    <div className={s.qr}>
      <span className={s.qrPill}>
        <span className={s.qrDot} aria-hidden="true" />
        Instant camera scan
      </span>

      <div className={s.qrHead}>
        <h3 className={s.qrTitle}>
          <QrCode aria-hidden="true" />
          Scan to download
        </h3>
        <p className={s.qrSub}>Point your phone camera to install instantly</p>
      </div>

      <div className={s.viewfinder}>
        <span className={cx(s.corner, s.cornerTl)} aria-hidden="true" />
        <span className={cx(s.corner, s.cornerTr)} aria-hidden="true" />
        <span className={cx(s.corner, s.cornerBl)} aria-hidden="true" />
        <span className={cx(s.corner, s.cornerBr)} aria-hidden="true" />
        <span className={s.laser} aria-hidden="true" />
        <div className={s.qrFrame}>
          <Image src="/images/qrcode.jpg" alt="QR code to download the CreditKlick app" width={132} height={132} />
        </div>
      </div>

      <a
        href={APP_PLAYSTORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cx(ed.btn, ed.btnSolid, s.qrCta)}
      >
        <Download size={15} aria-hidden="true" />
        Get on Google Play
      </a>

      <p className={s.qrNote}>
        <CheckCircle2 aria-hidden="true" />
        Official listing on Google Play
      </p>
    </div>
  );
};

export default QrDownloadCard;
