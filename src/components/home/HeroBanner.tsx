"use client";

import React, { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { getLottie, LOTTIE_SRC } from "@/lib/lottie-global";

interface LottieAnim {
  addEventListener: (event: string, cb: () => void) => void;
  destroy: () => void;
}

const DESKTOP_RATIO = 500 / 1250;
const MOBILE_SIZE = 420;
const BANNER_VERSION = "7";
const DESKTOP_JSON = `/animations/SDDesktopBanner_v3.json?v=${BANNER_VERSION}`;
const MOBILE_JSON = `/animations/SDMobileBanner_v3.json?v=${BANNER_VERSION}`;
// First frame of each banner as a tiny image, shown at once until the animation is ready
const DESKTOP_POSTER = "/images/hero/hero-banner-desktop.webp";
const MOBILE_POSTER = "/images/hero/hero-banner-mobile.webp";
const DESKTOP_MQ = "(min-width: 768px)";
const MOBILE_MQ = "(max-width: 767.98px)";

/** Same first-frame image in both slots; the browser downloads only the one that matches the screen. */
function Poster() {
  return (
    <picture>
      <source media={DESKTOP_MQ} srcSet={DESKTOP_POSTER} />
      <img
        src={MOBILE_POSTER}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 w-full h-full object-contain"
      />
    </picture>
  );
}

export default function HeroBanner() {
  // Start downloading the player and the right banner JSON together with the page,
  // not after hydration
  preload(LOTTIE_SRC, { as: "script" });
  preload(DESKTOP_JSON, { as: "fetch", crossOrigin: "anonymous", media: DESKTOP_MQ });
  preload(MOBILE_JSON, { as: "fetch", crossOrigin: "anonymous", media: MOBILE_MQ });

  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const mobileContainerRef = useRef<HTMLDivElement>(null);
  const [isDesktopLoaded, setIsDesktopLoaded] = useState(false);
  const [isMobileLoaded, setIsMobileLoaded] = useState(false);

  useEffect(() => {
    let desktopAnim: LottieAnim | null = null;
    let mobileAnim: LottieAnim | null = null;
    let loadingDesktop = false;
    let loadingMobile = false;
    let cancelled = false;

    const lottiePromise = getLottie();

    const loadVariant = async (variant: "desktop" | "mobile") => {
      const isDesktop = variant === "desktop";
      if (isDesktop && (desktopAnim || loadingDesktop || !desktopContainerRef.current)) return;
      if (!isDesktop && (mobileAnim || loadingMobile || !mobileContainerRef.current)) return;

      if (isDesktop) loadingDesktop = true;
      else loadingMobile = true;

      const url = isDesktop ? DESKTOP_JSON : MOBILE_JSON;

      try {
        // Fetch animation JSON in parallel with lottie runtime load
        const [lottie, animData] = await Promise.all([
          lottiePromise,
          fetch(url, { mode: "cors", credentials: "same-origin" }).then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
          }),
        ]);

        const container = isDesktop ? desktopContainerRef.current : mobileContainerRef.current;
        if (cancelled || !lottie || !container) return;

        container.innerHTML = "";
        const anim: LottieAnim = lottie.loadAnimation({
          container,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData: animData,
        });

        if (isDesktop) desktopAnim = anim;
        else mobileAnim = anim;

        const onLoaded = () => (isDesktop ? setIsDesktopLoaded(true) : setIsMobileLoaded(true));
        anim.addEventListener("DOMLoaded", onLoaded);
        anim.addEventListener("data_ready", onLoaded);
        setTimeout(onLoaded, 1200);
      } catch (e) {
        console.error(`Failed to load ${variant} banner:`, e);
      }
    };

    const loadActive = () => {
      loadVariant(window.innerWidth >= 768 ? "desktop" : "mobile");
    };

    loadActive();
    window.addEventListener("resize", loadActive, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", loadActive);
      desktopAnim?.destroy();
      mobileAnim?.destroy();
    };
  }, []);

  return (
    <section
      className="relative w-full bg-white overflow-hidden py-3 sm:py-6"
      style={{ minHeight: `calc(min(100vw, 1300px) * ${DESKTOP_RATIO} + 48px)` }}
    >
      <div className="container mx-auto px-2 sm:px-4 max-w-[1300px]">
        <div
          className="hidden md:block relative w-full max-w-[1250px] mx-auto"
          style={{ paddingBottom: `${DESKTOP_RATIO * 100}%` }}
        >
          {!isDesktopLoaded && <Poster />}
          <div
            ref={desktopContainerRef}
            className="absolute inset-0"
            style={{ opacity: isDesktopLoaded ? 1 : 0 }}
          />
        </div>

        <div
          className="block md:hidden relative w-full mx-auto"
          style={{ maxWidth: MOBILE_SIZE, height: MOBILE_SIZE }}
        >
          {!isMobileLoaded && <Poster />}
          <div
            ref={mobileContainerRef}
            className="absolute inset-0"
            style={{ opacity: isMobileLoaded ? 1 : 0 }}
          />
        </div>
      </div>
    </section>
  );
}
