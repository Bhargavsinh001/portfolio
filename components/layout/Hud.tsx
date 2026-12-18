"use client";

import { useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import Link from "next/link";
import type { PortfolioData, ProjectLink } from "@/data/portfolio";
import { RiseText } from "@/components/animations/RiseText";
import { clamp } from "@/lib/utils";
import { LinkedInIcon, MailIcon } from "@/components/ui/BrandIcons";

export interface PreviewRequest {
  src: string;
  alt: string;
  x: number;
  y: number;
}

interface HudProps {
  data: PortfolioData;
  contactIndex: number;
  activeIndex: number;
  ready: boolean;
  inert?: boolean;
  railRef: RefObject<HTMLElement | null>;
  onHome: () => void;
  onStart: () => void;
  onNext: () => void;
  onGoStop: (index: number) => void;
  onScrub: (progressRatio: number, final: boolean) => void;
  onOpenCase: (link: ProjectLink) => void;
  onPreview: (preview: PreviewRequest | null) => void;
}

export function Hud({
  data,
  contactIndex,
  activeIndex,
  ready,
  inert,
  railRef,
  onHome,
  onStart,
  onNext,
  onGoStop,
  onScrub,
  onOpenCase,
  onPreview,
}: HudProps) {
  const stopCount = data.rail.length;
  const isIntro = activeIndex === 0;
  const isContact = activeIndex === contactIndex;
  const chapter = isIntro || isContact ? null : data.chapters[activeIndex - 1];
  const railTrackRef = useRef<HTMLDivElement>(null);

  const nextLabel = (() => {
    if (isContact) return null;
    const nextIdx = activeIndex + 1;
    if (nextIdx >= stopCount) return null;
    if (nextIdx === contactIndex) return "get in touch";
    return data.chapters[nextIdx - 1]?.place ?? data.rail[nextIdx]?.name ?? "";
  })();

  const preview = (link: ProjectLink, e: ReactPointerEvent<HTMLElement>) => {
    if (!link.previewImage) {
      onPreview(null);
      return;
    }
    onPreview({ src: link.previewImage, alt: link.label, x: e.clientX, y: e.clientY });
  };

  const previewOnFocus = (link: ProjectLink, el: HTMLElement) => {
    if (!link.previewImage) {
      onPreview(null);
      return;
    }
    const r = el.getBoundingClientRect();
    onPreview({ src: link.previewImage, alt: link.label, x: r.right - 24, y: r.top + 130 });
  };

  const ratioFromClientX = (clientX: number) => {
    const el = railTrackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return clamp((clientX - rect.left) / rect.width, 0, 1);
  };

  const scrubDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType !== "touch") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.drag = "true";
    onScrub(ratioFromClientX(e.clientX), false);
  };
  const scrubMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.dataset.drag !== "true") return;
    onScrub(ratioFromClientX(e.clientX), false);
  };
  const scrubUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.dataset.drag !== "true") return;
    delete e.currentTarget.dataset.drag;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    onScrub(ratioFromClientX(e.clientX), true);
  };

  const onTrackKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onGoStop(clamp(activeIndex - 1, 0, stopCount - 1));
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onGoStop(clamp(activeIndex + 1, 0, stopCount - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      onGoStop(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onGoStop(stopCount - 1);
    }
  };

  return (
    <div className="hud" data-ready={ready ? "true" : "false"} inert={inert || undefined}>
      <header className="top">
        <button type="button" className="home" onClick={onHome}>
          {data.name}
        </button>
        <nav className="contacts" aria-label="Contact and social links" data-more="true">
          {data.socials.map((social) =>
            social.key === "photos" ? (
              <Link key={social.key} href={social.href} data-key={social.key}>
                {social.label}
              </Link>
            ) : (
              <a
                key={social.key}
                href={social.href}
                data-key={social.key}
                target={social.href.startsWith("http") ? "_blank" : undefined}
                rel={social.href.startsWith("http") ? "noreferrer" : undefined}
              >
                {social.label}
              </a>
            ),
          )}
        </nav>
      </header>

      <section className="panel" aria-live="polite" key={activeIndex}>
        {isIntro ? (
          <div className="left">
            <h1 className="sr">
              {data.name}, {data.role.toLowerCase()}
            </h1>
            <p className="lead">
              {data.roleLead} <span className="keep">{data.roleEmphasis}</span>
            </p>
            <p className="note">{data.introNote}</p>
            <div className="begin">
              <button type="button" className="start" onClick={onStart} disabled={!ready}>
                {data.startLabel} <span aria-hidden="true">↓</span>
              </button>
              <span className="beginHint" aria-hidden="true">
                <span className="cueMouse">or scroll down</span>
                <span className="cueTouch">or swipe up</span>
              </span>
            </div>
          </div>
        ) : isContact ? (
          <>
            <p className="sr">
              {data.contactThesis}{" "}
              <a href={`mailto:${data.email}`}>{data.emailDisplay}</a>
            </p>
            <div className="left contactLeft">
              <p className="thesis">{data.contactThesis}</p>
              <div className="contactLinks">
                <a className="contactLink mail" href={`mailto:${data.email}`} aria-label="Email">
                  <MailIcon width={18} height={18} />
                </a>
                <a className="contactLink linkedin" href={data.socials.find((s) => s.key === "linkedin")?.href} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <LinkedInIcon width={18} height={18} />
                </a>
              </div>
            </div>
          </>
        ) : chapter ? (
          <>
            <div className="left">
              <h2 className="sr">{chapter.place}</h2>
              <p className="years">
                <RiseText text={chapter.years} />
              </p>
              <p className="role">{chapter.role}</p>
              <p className="about">{chapter.about}</p>
              <p className="work">
                {chapter.work}
                {chapter.extra ? <span className="extra"> {chapter.extra}</span> : null}
              </p>
              {chapter.team ? <p className="team">{chapter.team}</p> : null}
            </div>
            <div className="right">
              <p className="label didLabel">What I did</p>
              <ul className="did">
                {chapter.did.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="sr">Stack: {chapter.stack.join(", ")}</p>
              {chapter.links?.length ? (
                <>
                  <p className="label projectsLabel">Projects</p>
                  <ul className="projects">
                    {chapter.links.map((link) => (
                      <li key={link.label}>
                        {link.case ? (
                          <button
                            type="button"
                            className="projectOpen"
                            aria-haspopup="dialog"
                            onClick={() => {
                              onPreview(null);
                              onOpenCase(link);
                            }}
                            onPointerEnter={(e) => preview(link, e)}
                            onPointerMove={(e) => preview(link, e)}
                            onPointerLeave={() => onPreview(null)}
                            onFocus={(e) => previewOnFocus(link, e.currentTarget)}
                            onBlur={() => onPreview(null)}
                          >
                            {link.label}
                            <span className="projectTag">case</span>
                          </button>
                        ) : link.href ? (
                          <a
                            className="projectLink"
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            onPointerEnter={(e) => preview(link, e)}
                            onPointerMove={(e) => preview(link, e)}
                            onPointerLeave={() => onPreview(null)}
                            onFocus={(e) => previewOnFocus(link, e.currentTarget)}
                            onBlur={() => onPreview(null)}
                          >
                            {link.label} <span aria-hidden="true">↗</span>
                          </a>
                        ) : (
                          <span className="projectPlain">{link.label}</span>
                        )}
                        {link.note ? <span className="projectNote"> — {link.note}</span> : null}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </>
        ) : null}
      </section>

      {isIntro ? (
        <div className="cue" aria-hidden="true">
          <span className="mouse" />
          <span className="cueMouse">Scroll down</span>
          <span className="cueTouch">Swipe up</span>
        </div>
      ) : null}

      {!isIntro ? (
        <div className="next">
          <button type="button" className="nextButton" onClick={onNext}>
            {isContact ? (
              <>
                Back to start <span aria-hidden="true">↑</span>
              </>
            ) : (
              <>
                Next: {nextLabel} <span aria-hidden="true">↓</span>
              </>
            )}
          </button>
        </div>
      ) : null}

      <nav className="rail" aria-label="Career stops" ref={railRef}>
        <div
          className="railTrack"
          role="slider"
          aria-label="Timeline"
          aria-valuemin={0}
          aria-valuemax={stopCount - 1}
          aria-valuenow={activeIndex}
          aria-valuetext={`${data.rail[activeIndex]?.year} ${data.rail[activeIndex]?.name}`}
          tabIndex={0}
          ref={railTrackRef}
          onPointerDown={scrubDown}
          onPointerMove={scrubMove}
          onPointerUp={scrubUp}
          onPointerCancel={scrubUp}
          onKeyDown={onTrackKeyDown}
        >
          <span className="knob" />
        </div>
        <ol>
          {data.rail.map((stop, i) => (
            <li key={stop.name}>
              <button
                type="button"
                className="stop"
                data-on={i === activeIndex ? "true" : undefined}
                aria-current={i === activeIndex ? "step" : undefined}
                onClick={() => onGoStop(i)}
              >
                <span className="stopLabel">
                  <span className="stopYear">{stop.year}</span>
                  <span className="stopName">{stop.name}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
