"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { cx, Section, SectionHeader, EdButton } from "@/components/editorial";
import { SLIDES } from "./data/showcase.data";
import { FAQ_CATEGORIES, type FaqAnswerBlock } from "./data/faq.data";
import h from "./Home.module.css";

/* ── Report showcase: six folder cards that stack while scrolling ───────── */

export function HomeReportShowcase() {
  const stackRef = useRef<HTMLDivElement>(null);

  // As the next card slides over a stuck one, the stuck card sinks back a little.
  // Smooth scrolling: layout is read once per frame (all reads, then all writes), and only
  // GPU-cheap properties change (shade opacity; scale on phones). Nothing runs while the
  // section is off screen.
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = Array.from(stack.children) as HTMLElement[];
    const bodies = cards.map((c) => c.querySelector<HTMLElement>("[data-rs-body]"));
    const shades = cards.map((c) => c.querySelector<HTMLElement>("[data-rs-shade]"));
    const phone = window.matchMedia("(max-width: 900px)");
    let sticky = false;
    let stickTop = 0;
    let heights: number[] = [];
    let last: number[] = cards.map(() => -1);
    let frame = 0;
    let active = false;

    // Values that only change with the viewport size
    const measure = () => {
      const style = getComputedStyle(cards[0]);
      sticky = style.position === "sticky";
      stickTop = parseFloat(style.top) || 0;
      heights = cards.map((c) => c.offsetHeight);
      last = cards.map(() => -1);
      bodies.forEach((b) => b && (b.style.transform = ""));
    };

    const update = () => {
      frame = 0;
      if (!sticky) {
        shades.forEach((s) => s && (s.style.opacity = "0"));
        return;
      }
      // reads
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      // writes
      cards.forEach((_, i) => {
        const cover = i < cards.length - 1 && heights[i]
          ? Math.min(1, Math.max(0, (stickTop + heights[i] - tops[i + 1]) / heights[i]))
          : 0;
        const value = Math.round(cover * 1000) / 1000;
        if (value === last[i]) return;
        last[i] = value;
        const shade = shades[i];
        if (shade) shade.style.opacity = String(value * 0.1);
        const body = bodies[i];
        if (body) body.style.transform = phone.matches && value > 0 ? `scale(${1 - value * 0.03})` : "";
      });
    };

    const onScroll = () => {
      if (active && !frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) onScroll();
    }, { rootMargin: "200px 0px" });
    io.observe(stack);

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, []);

  // A tab scrolls to its card: sticky cards keep their place in the flow, card N sits N steps below the first
  const goTo = (index: number) => {
    const stack = stackRef.current;
    const cards = stack?.children;
    if (!stack || !cards?.length) return;
    const first = cards[0] as HTMLElement;
    const style = getComputedStyle(first);
    const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (style.position !== "sticky") {
      (cards[index] as HTMLElement).scrollIntoView({ behavior: smooth, block: "start" });
      return;
    }
    const step = first.offsetHeight + parseFloat(style.marginBottom);
    const top = stack.getBoundingClientRect().top + window.scrollY + index * step - parseFloat(style.top);
    window.scrollTo({ top, behavior: smooth });
  };

  return (
    <Section id="report" className={h.rsSection}>
      <SectionHeader
        eyebrow="Inside your report"
        title="Your credit report, finally in"
        accent="plain language."
        subtitle="Six views that turn a dense bureau report into decisions you can act on."
      />
      <div ref={stackRef} className={h.rsStack}>
        {SLIDES.map((slide, i) => {
          const Icon = slide.highlightIcon;
          return (
            <article
              key={slide.id}
              className={h.rsCard}
              style={{ "--i": i } as React.CSSProperties}
              data-tone={i % 3}
              aria-labelledby={`report-${slide.id}`}
            >
              <button type="button" className={h.rsTab} onClick={() => goTo(i)} aria-label={`Show ${slide.category}`}>
                <Icon aria-hidden="true" /> {slide.category}
              </button>
              <div className={h.rsBody} data-rs-body>
                <span className={h.rsShade} data-rs-shade aria-hidden="true" />
                <div className={h.rsText}>
                  <div className={h.rsMeta}>
                    <span className={h.rsNum}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={h.rsCat}>{slide.category}</span>
                  </div>
                  <h3 id={`report-${slide.id}`} className={h.rsTitle}>{slide.headline}</h3>
                  <p className={h.rsHighlight}>
                    <Icon aria-hidden="true" />
                    {slide.highlight}
                  </p>
                  <ul className={h.rsPoints}>
                    {slide.points.map((p) => (
                      <li key={p} className={h.rsPoint}>
                        <Check strokeWidth={3} aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div className={h.rsCta}>
                    <EdButton href="/credit-score" small>
                      Check free credit score <ArrowRight size={15} aria-hidden="true" />
                    </EdButton>
                  </div>
                </div>
                <div className={h.rsVisual}>
                  <Image
                    src={slide.imageSrc}
                    alt={`${slide.category} screen in the CreditKlick app`}
                    fill
                    sizes="(min-width: 900px) 520px, 100vw"
                    priority={i === 0}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/* ── FAQ: categories + native <details> accordion ───────────────────────── */

function Answer({ block }: { block: FaqAnswerBlock }) {
  if (typeof block === "string") return <p>{block}</p>;
  const List = block.ordered ? "ol" : "ul";
  return (
    <>
      {block.title && <p className={h.faqListTitle}>{block.title}</p>}
      <List>
        {block.items.map((item, i) => (
          <li key={i}>
            {typeof item === "string" ? item : (
              <>
                <strong>{item.term}:</strong> {item.text}
              </>
            )}
          </li>
        ))}
      </List>
    </>
  );
}

export function HomeFaq() {
  const [cat, setCat] = useState(0);
  const category = FAQ_CATEGORIES[cat];

  return (
    <Section tone="beige" id="faq">
      <SectionHeader
        eyebrow="FAQ"
        title="Questions people ask"
        accent="before they check."
      />
      <div className={h.faqGrid}>
        <div className={h.faqCats} role="tablist" aria-label="FAQ topics">
          {FAQ_CATEGORIES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={i === cat}
              className={cx(h.faqCat, i === cat && h.faqCatActive)}
              onClick={() => setCat(i)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className={h.faqList} role="tabpanel" aria-label={category.label}>
          {category.faqs.map((f) => (
            <details key={f.id} className={h.faqItem}>
              <summary className={h.faqQ}>
                {f.question}
                <span className={h.faqIcon} aria-hidden="true" />
              </summary>
              <div className={h.faqA}>
                {f.answer.map((b, j) => (
                  <Answer key={j} block={b} />
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
