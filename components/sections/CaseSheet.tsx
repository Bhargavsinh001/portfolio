"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { IndexedCase } from "@/data/portfolio";
import { RiseText } from "@/components/animations/RiseText";

interface CaseSheetProps {
  entry: IndexedCase | null;
  index: number;
  total: number;
  nextLabel: string | null;
  onClose: () => void;
  onNext: () => void;
}

/**
 * Slide-in case study drawer. Uses CSS transitions for the sheet itself and
 * an IntersectionObserver to drive the staggered reveals inside the scroll.
 */
export function CaseSheet({ entry, index, total, nextLabel, onClose, onNext }: CaseSheetProps) {
  const [shown, setShown] = useState<IndexedCase | null>(entry);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const stableClose = useRef(onClose);

  // Keep stableClose pointing at the latest onClose callback.
  useEffect(() => {
    stableClose.current = onClose;
  }, [onClose]);

  const open = Boolean(entry);
  const cs = entry?.caseStudy ?? shown?.caseStudy;
  const link = entry?.link ?? shown?.link;
  const slug = cs?.slug ?? "";

  // Keep `shown` in sync with `entry` so the exit animation can play after
  // the entry leaves. setState runs inside a setTimeout callback rather than
  // synchronously in the effect body to satisfy react-hooks/set-state-in-effect.
  useEffect(() => {
    if (!entry) return;
    const sync = window.setTimeout(() => setShown(entry));
    return () => window.clearTimeout(sync);
  }, [entry]);

  // Keep the last entry mounted briefly so the slide-out can play.
  useEffect(() => {
    if (entry) return;
    const timer = window.setTimeout(() => setShown(null), 620);
    return () => window.clearTimeout(timer);
  }, [entry]);

  // Reset scroll and reveal a fresh case whenever the slug changes.
  useEffect(() => {
    if (!entry) return;
    const scroll = scrollRef.current;
    if (!scroll) return;
    scroll.scrollTop = 0;
    const items = Array.from(scroll.querySelectorAll<HTMLElement>("[data-reveal]"));
    items.forEach((el) => el.removeAttribute("data-in"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting) {
            item.target.setAttribute("data-in", "");
            observer.unobserve(item.target);
          }
        }
      },
      { root: scroll, threshold: 0.1, rootMargin: "0px 0px -4% 0px" },
    );
    items.forEach((el) => observer.observe(el));
    // Immediate pass for anything already above the fold on shorter sheets.
    window.requestAnimationFrame(() => {
      const top = scroll.getBoundingClientRect().top;
      items.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < top + scroll.clientHeight * 0.94) el.setAttribute("data-in", "");
      });
    });
    return () => observer.disconnect();
    // `shown` lags `entry` by one render (it is what keeps the exiting sheet
    // mounted), so the effect must re-run once the sheet content exists.
  }, [entry, shown, slug]);

  const rich = Boolean(cs && (cs.cover?.length || cs.parts?.length));

  // Focus management + keyboard trap while the drawer is open.
  useEffect(() => {
    if (!open) return;
    restoreFocus.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stableClose.current();
        return;
      }
      if (e.key !== "Tab") return;
      const root = sheetRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      const previous = restoreFocus.current;
      if (previous && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <div className="caseLayer">
      <div
        className="case"
        data-open={open ? "" : undefined}
        data-tone={cs?.tone ?? "paper"}
        data-rich={rich ? "" : undefined}
        inert={!open}
      >
        <button
          type="button"
          className="caseShade"
          aria-label="Close the case"
          tabIndex={open ? 0 : -1}
          onClick={onClose}
        />
        {cs && link ? (
          <div
            className="caseSheet"
            role="dialog"
            aria-modal="true"
            aria-label={`${link.label} case study`}
            ref={sheetRef}
            data-lenis-prevent
          >
            <div className="caseBar">
              <span>
                Case{index >= 0 ? ` ${index + 1} / ${total}` : ""} · {cs.year}
              </span>
              <button type="button" onClick={onClose} ref={closeRef}>
                Close <span aria-hidden="true">✕</span>
              </button>
            </div>
            <div className="caseScroll" data-case-scroll ref={scrollRef} key={cs.slug}>
              <h2 className="caseTitle">
                <RiseText text={link.label} baseDelay={0.2} step={0.026} />
              </h2>

              {cs.cover?.length ? (
                <div className="caseCover" data-reveal>
                  <div className="caseStage">
                    {cs.cover.slice(0, 3).map((image, i) => (
                      <Image
                        key={image.src}
                        src={image.src}
                        alt={image.alt}
                        width={828}
                        height={1738}
                        sizes="(max-width: 599px) 62vw, 420px"
                        data-at={i === 0 ? "0" : String(i)}
                      />
                    ))}
                  </div>
                </div>
              ) : cs.media ? (
                <div className="caseMedia" data-reveal>
                  <Image
                    src={cs.media.src}
                    alt={cs.media.alt}
                    width={1600}
                    height={900}
                    sizes="(max-width: 599px) 100vw, 860px"
                  />
                </div>
              ) : null}

              <dl className="caseFacts">
                <div>
                  <dt>Role</dt>
                  <dd>{cs.role}</dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd>{cs.year}</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>{cs.stack.join(" · ")}</dd>
                </div>
              </dl>

              <div className="caseStory">
                {cs.story.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              {cs.parts?.map((part) => (
                <section className="casePart" data-kind={part.kind} key={part.label}>
                  <header className="casePartHead" data-reveal>
                    <h3>{part.label}</h3>
                    {part.lead ? <p>{part.lead}</p> : null}
                  </header>
                  {part.screens.map((screen, i) => (
                    <figure
                      className="caseScene"
                      data-flip={i % 2 === 1 ? "true" : undefined}
                      data-reveal
                      key={screen.src + i}
                    >
                      <div className="caseStage">
                        <Image
                          src={screen.src}
                          alt={screen.alt}
                          width={part.kind === "phone" ? 828 : 1920}
                          height={part.kind === "phone" ? 1738 : 1202}
                          sizes={part.kind === "phone" ? "(max-width: 700px) 70vw, 340px" : "(max-width: 700px) 92vw, 800px"}
                        />
                      </div>
                      <figcaption>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        <h4>{screen.title}</h4>
                        <p>{screen.text}</p>
                      </figcaption>
                    </figure>
                  ))}
                </section>
              ))}

              <div className="caseFoot">
                {nextLabel ? (
                  <button type="button" onClick={onNext}>
                    Next case: {nextLabel} <span aria-hidden="true">→</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
