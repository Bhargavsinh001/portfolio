"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ALL_CASES,
  CONTACT_INDEX,
  getStopSculpture,
  getStopTitle,
  getStopTone,
  portfolio,
  type ProjectLink,
} from "@/data/portfolio";
import { PortfolioScene, type StageStop } from "@/components/scene/PortfolioScene";
import { Hud, type PreviewRequest } from "@/components/layout/Hud";
import { ChipField } from "@/components/ui/ChipField";
import { ProjectPreview, type PreviewState } from "@/components/ui/ProjectPreview";
import { CaseSheet } from "@/components/sections/CaseSheet";
import { Preloader } from "@/components/animations/Preloader";
import { clamp } from "@/lib/utils";

const N = portfolio.rail.length;
const STOP_GAP_VH = 120;

const STAGE_STOPS: StageStop[] = portfolio.rail.map((_, index) => ({
  title: getStopTitle(index),
  tone: getStopTone(index),
  sculpture: getStopSculpture(index),
}));

export function Experience() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [entered, setEntered] = useState(false);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [caseIndex, setCaseIndex] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<PortfolioScene | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const reducedRef = useRef(false);
  const activeRef = useRef(0);

  /* ------------------------------------------------------------- mount scene */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = isReduced;

    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;
    if (!isReduced) {
      lenis = new Lenis({
        lerp: 0.1,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.35,
        smoothWheel: true,
        autoRaf: false,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    // Scene -----------------------------------------------------------------
    let scene: PortfolioScene | null = null;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        scene = new PortfolioScene(canvas, {
          stops: STAGE_STOPS,
          reducedMotion: isReduced,
          onReady: () => setAssetsReady(true),
        });
        sceneRef.current = scene;
      } catch {
        // No WebGL available: keep the HUD usable on a flat ink backdrop.
        sceneRef.current = null;
        window.setTimeout(() => {
          setAssetsReady(true);
          setRevealing(true);
          setEntered(true);
        });
      }
    }

    // Scroll progress → 3D scene + HUD rail --------------------------------
    const handleProgress = (progress: number) => {
      const p = clamp(progress, 0, 1) * (N - 1);
      sceneRef.current?.setProgress(p);
      const rail = railRef.current;
      if (rail) rail.style.setProperty("--rail-pct", `${(clamp(progress, 0, 1) * 100).toFixed(2)}%`);
      const next = Math.min(N - 1, Math.floor(p + 0.66 + 0.0001));
      setActiveIndex((prev) => (prev === next ? prev : next));
    };

    let trigger: ScrollTrigger | null = null;
    const trackEl = scrollTrackRef.current;
    if (trackEl) {
      trigger = ScrollTrigger.create({
        trigger: trackEl,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => handleProgress(self.progress),
        onRefresh: (self) => handleProgress(self.progress),
      });
      handleProgress(trigger.progress);
    }

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined);

    return () => {
      window.removeEventListener("load", refresh);
      trigger?.kill();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      lenisRef.current = null;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  /* --------------------------------------------------------------- pointer */
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      sceneRef.current?.setPointer(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  /* ------------------------------------------------------ preloader → intro */
  useEffect(() => {
    if (!assetsReady) return;
    const revealTimer = window.setTimeout(() => {
      setRevealing(true);
      sceneRef.current?.playEntrance();
    }, 260);
    const doneTimer = window.setTimeout(() => setEntered(true), 1120);
    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
    };
  }, [assetsReady]);

  /* ------------------------------------------------------------- navigation */
  const maxScroll = useCallback(() => {
    const track = scrollTrackRef.current;
    if (!track) return 0;
    return Math.max(0, track.offsetHeight - window.innerHeight);
  }, []);

  const goToStop = useCallback(
    (index: number) => {
      setPreview(null);
      const targetIndex = clamp(index, 0, N - 1);
      const y = maxScroll() * (targetIndex / (N - 1));
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(y, {
          duration: 1.45,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
          force: true,
        });
      } else {
        window.scrollTo({ top: y, behavior: reducedRef.current ? "auto" : "smooth" });
      }
    },
    [maxScroll],
  );

  const onScrub = useCallback(
    (ratio: number) => {
      setPreview(null);
      const y = maxScroll() * clamp(ratio, 0, 1);
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(y, { immediate: true, force: true });
      } else {
        window.scrollTo(0, y);
      }
    },
    [maxScroll],
  );

  const handleChipClick = useCallback(
    (label: string) => {
      const chip = portfolio.contactChips.find((c) => c.label === label);
      if (!chip) return;
      if (label === "mail") {
        window.location.href = `mailto:${portfolio.email}`;
        return;
      }
      const social = portfolio.socials.find((s) => s.key === label);
      if (social?.href) {
        window.open(social.href, "_blank", "noopener,noreferrer");
      }
    },
    [portfolio],
  );

  const goHome = useCallback(() => goToStop(0), [goToStop]);
  const goStart = useCallback(() => goToStop(1), [goToStop]);
  const goNext = useCallback(() => {
    if (activeRef.current >= N - 1) goToStop(0);
    else goToStop(activeRef.current + 1);
  }, [goToStop]);

  // Keyboard navigation between stops
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const cur = activeRef.current;
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight") {
        e.preventDefault();
        if (cur < N - 1) goToStop(cur + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        if (cur > 0) goToStop(cur - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToStop(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToStop(N - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goToStop]);

  /* ------------------------------------------------------------- case sheet */
  const openCase = useCallback((link: ProjectLink) => {
    const slug = link.case?.slug;
    const idx = ALL_CASES.findIndex((c) => c.link === link || (slug && c.caseStudy.slug === slug));
    if (idx < 0) return;
    setPreview(null);
    setCaseIndex(idx);
  }, []);

  const closeCase = useCallback(() => setCaseIndex(null), []);
  const nextCase = useCallback(() => {
    setCaseIndex((idx) => (idx === null ? idx : (idx + 1) % ALL_CASES.length));
  }, []);

  // Lock page scrolling while the drawer is open.
  useEffect(() => {
    if (caseIndex === null) {
      lenisRef.current?.start();
      return;
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(window.scrollY, { immediate: true, force: true });
      lenisRef.current.stop();
    } else {
      document.documentElement.style.overflow = "hidden";
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [caseIndex]);

  const activeTone = getStopTone(activeIndex);
  const activeChapter = activeIndex > 0 && activeIndex < CONTACT_INDEX ? portfolio.chapters[activeIndex - 1] : null;
  const chips = useMemo(() => {
    if (activeIndex === 0) return [];
    if (activeIndex === CONTACT_INDEX) return portfolio.contactChips;
    return portfolio.chapters[activeIndex - 1]?.chips ?? [];
  }, [activeIndex]);

  const currentCase = caseIndex !== null ? ALL_CASES[caseIndex] : null;
  const nextCaseLabel =
    caseIndex !== null && ALL_CASES.length > 1
      ? ALL_CASES[(caseIndex + 1) % ALL_CASES.length].link.label
      : null;
  const hudReady = revealing;

  return (
    <div className="experience" data-tone={activeTone} data-case-open={caseIndex !== null ? "true" : undefined}>
      <div className="stage" aria-hidden="true">
        <canvas ref={canvasRef} className="stageCanvas" />
        <div className="stageGrain" />
      </div>

      {chips.length > 0 ? (
        <div className="chipsLayer" data-tone={activeTone} aria-hidden="true">
          <ChipField
            key={`${activeIndex}-${activeChapter?.id ?? "contact"}`}
            chips={chips}
            variant={activeIndex === CONTACT_INDEX ? "contact" : "tech"}
            onChipClick={handleChipClick}
          />
        </div>
      ) : null}

      <div
        className="scrollTrack"
        ref={scrollTrackRef}
        aria-hidden="true"
        style={{ height: `calc(100svh + ${(N - 1) * STOP_GAP_VH}svh)` }}
      />

      <Hud
        data={portfolio}
        contactIndex={CONTACT_INDEX}
        activeIndex={activeIndex}
        ready={hudReady}
        inert={caseIndex !== null}
        railRef={railRef}
        onHome={goHome}
        onStart={goStart}
        onNext={goNext}
        onGoStop={goToStop}
        onScrub={onScrub}
        onOpenCase={openCase}
        onPreview={(p: PreviewRequest | null) => setPreview(p)}
      />

      <ProjectPreview preview={preview} />

      <CaseSheet
        entry={currentCase}
        index={caseIndex ?? -1}
        total={ALL_CASES.length}
        nextLabel={nextCaseLabel}
        onClose={closeCase}
        onNext={nextCase}
      />

      <Preloader revealing={revealing} done={entered} />
    </div>
  );
}
