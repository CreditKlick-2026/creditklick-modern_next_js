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

  // As the next card slides over a stuck one, the stuck card sinks back a little (--cover: 0 → 1)
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = Array.from(stack.children) as HTMLElement[];
    let frame = 0;
    const update = () => {
      frame = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        const style = getComputedStyle(card);
        if (!next || style.position !== "sticky") {
          card.style.removeProperty("--cover");
          return;
        }
        const height = card.offsetHeight;
        const covered = (parseFloat(style.top) + height - next.getBoundingClientRect().top) / height;
        card.style.setProperty("--cover", Math.min(1, Math.max(0, covered)).toFixed(3));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
              <div className={h.rsBody}>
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
