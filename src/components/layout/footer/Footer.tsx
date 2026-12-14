"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { DotMatrixBackground } from "@/components/editorial/DotMatrixBackground";
import {
  FOOTER_SECTIONS,
  SOCIAL_LINKS,
  COMPANY_ADDRESS,
  COMPANY_LEGAL_NAME,
  CONTACT,
} from "./footer.data";
import s from "./Footer.module.css";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.creditklick.creditklick";

const TRUST_POINTS = [
  { Icon: ShieldCheck, label: "CRIF High Mark reports" },
  { Icon: UserCheck, label: "Consent-first" },
  { Icon: Lock, label: "256-bit SSL" },
];

const isExternal = (href: string) => /^https?:\/\//.test(href);

/*
 * Layout after doubletick.io's footer: white page, brand + contact row, a bordered "mobile app" strip,
 * link columns with an address column, a mono copyright row, and a dotted wordmark band at the very bottom.
 */
export function Footer() {
  const openCookieSettings = () => window.dispatchEvent(new Event("open_cookie_consent"));

  return (
    <footer className={s.footer}>
      <div className={s.container}>
        <div className={s.main}>
          {/* 1 · Brand + contact | trust */}
          <div className={s.head}>
            <div className={s.headLeft}>
              <Link href="/" aria-label="CreditKlick home" className={s.logoLink}>
                <Image src="/images/creditklick-logo.avif" alt="CreditKlick" width={512} height={256} className={s.logo} />
              </Link>
              <div className={s.contactLine}>
                <a href={`mailto:${CONTACT.email}`} className={s.contactLink}>{CONTACT.email}</a>
                <span className={s.slash} aria-hidden="true">/</span>
                <a href={CONTACT.phoneHref} className={s.contactLink}>{CONTACT.phone}</a>
              </div>
            </div>
            <ul className={s.trust}>
              {TRUST_POINTS.map(({ Icon, label }) => (
                <li key={label} className={s.trustItem}>
                  <Icon aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* 2 · Mobile app strip */}
          <div className={s.app}>
            <div className={s.appText}>
              <span className={s.label}>Mobile app</span>
              <p className={s.appCopy}>
                Download the CreditKlick app to check your score, track loans and get due-date reminders on the go.
              </p>
            </div>
            <div className={s.appGet}>
              <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={s.storeBadge}>
                <Image src="/images/play-store-icon.svg" alt="Get it on Google Play" width={135} height={40} />
              </a>
              <span className={s.qr}>
                <Image src="/images/qrcode.jpg" alt="QR code to download the CreditKlick app" width={48} height={48} />
                <span>Scan to<br />download</span>
              </span>
            </div>
          </div>

          {/* 3 · Link columns + address */}
          <div className={s.cols}>
            {FOOTER_SECTIONS.map((section) => (
              <nav key={section.title} className={s.col} aria-label={section.title}>
                <span className={s.label}>{section.title}</span>
                <ul className={s.list}>
                  {section.links.map((link) => (
                    <li key={link.href + link.name}>
                      {isExternal(link.href) ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className={s.link}>
                          {link.name}
                        </a>
                      ) : (
                        <Link href={link.href} className={s.link}>
                          {link.name}
                          {link.isHighlight && <span className={s.badge}>Popular</span>}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <address className={s.address}>
              <span className={s.label}>Head office address</span>
              <span className={s.company}>{COMPANY_LEGAL_NAME}</span>
              <span className={s.addressText}>{COMPANY_ADDRESS}</span>
            </address>
          </div>
        </div>

        {/* 4 · Copyright + socials */}
        <div className={s.bottom}>
          <div className={s.mono}>
            <span>© 2022–{new Date().getFullYear()} CreditKlick. All rights reserved.</span>
            <span>Proudly made in 🇮🇳 India</span>
          </div>
          <div className={s.bottomRight}>
            <button type="button" onClick={openCookieSettings} className={s.cookieBtn}>
              Cookie settings
            </button>
            <div className={s.socials}>
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`CreditKlick on ${item.name}`}
                  className={s.social}
                >
                  <svg viewBox={item.viewBox || "0 0 24 24"} fill="currentColor" aria-hidden="true">
                    <path d={item.svgPath} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        <p className={s.disclaimer}>
          CreditKlick is a credit information and financial services portal, not a lender. Credit reports are
          fetched from CRIF High Mark with your consent; checking your own score does not affect it.
        </p>
      </div>

      {/* 5 · Dotted wordmark band, fading in from the white footer */}
      <div className={s.band} aria-hidden="true">
        <DotMatrixBackground plain color="#9ca3af" maxOpacity={0.35} square={3} gap={5} flicker={0.3} />
        <div className={s.bandFade} />
        <span className={s.wordmark}>CreditKlick</span>
      </div>
    </footer>
  );
}

export default Footer;
