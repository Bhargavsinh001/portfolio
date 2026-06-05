"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollAnimations() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Scroll progress bar (scrub: scroll-driven)
      gsap.to(".gsap-progress-bar", {
        width: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: "body",
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });

      // 2. Hero parallax (scrub: scroll-driven)
      const heroBg = document.querySelector(".hero-bg-parallax");
      if (heroBg) {
        gsap.to(heroBg, {
          y: 150,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: document.getElementById("hero"),
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Hero content fade (scrub: scroll-driven)
      const heroContent = document.querySelector(".hero-content");
      if (heroContent) {
        gsap.to(heroContent, {
          opacity: 0.3,
          y: -80,
          ease: "none",
          scrollTrigger: {
            trigger: document.getElementById("hero"),
            start: "top top",
            end: "center center",
            scrub: true,
          },
        });
      }

      // 3. About stats - play once, stay visible
      const aboutStats = document.querySelector(".about-stats");
      if (aboutStats) {
        gsap.from(aboutStats.querySelectorAll(".stat-card"), {
          scale: 0.6,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power4.out",
          scrollTrigger: {
            trigger: aboutStats,
            start: "top 80%",
            once: true,
          },
        });
      }

      // 4. Skills cards - play once, stay visible
      const skillCards = document.querySelectorAll(".skill-category-card");
      if (skillCards.length) {
        gsap.from(skillCards, {
          y: 60,
          opacity: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: skillCards[0].parentElement,
            start: "top 80%",
            once: true,
          },
        });
      }

      // 5. Project cards - play once, stay visible
      const projectCards = document.querySelectorAll(".project-card");
      projectCards.forEach((card) => {
        gsap.from(card, {
          y: 80,
          opacity: 0,
          scale: 0.95,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },
        });
      });

      // 6. Experience items - play once, stay visible
      const expItems = document.querySelectorAll(".exp-item");
      if (expItems.length) {
        gsap.from(expItems, {
          x: -60,
          opacity: 0,
          duration: 0.8,
          stagger: 0.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: expItems[0].parentElement,
            start: "top 80%",
            once: true,
          },
        });
      }

      // 7. Parallax background glows (scrub: scroll-driven)
      document.querySelectorAll(".bg-glow").forEach((glow) => {
        gsap.to(glow, {
          y: 200,
          scale: 1.2,
          ease: "none",
          scrollTrigger: {
            trigger: glow.closest("section"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // 8. Section heading text reveals - play once, stay visible
      document.querySelectorAll(".section-title .text-line").forEach((line) => {
        gsap.from(line, {
          y: "100%",
          duration: 0.8,
          ease: "power4.out",
          scrollTrigger: {
            trigger: line.closest(".section-title"),
            start: "top 85%",
            once: true,
          },
        });
      });

      // 9. Contact info items - play once, stay visible
      const contactItems = document.querySelectorAll(".contact-info-item");
      if (contactItems.length) {
        gsap.from(contactItems, {
          x: -40,
          opacity: 0,
          duration: 0.6,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: contactItems[0].parentElement,
            start: "top 80%",
            once: true,
          },
        });
      }
    });

    ScrollTrigger.refresh();

    return () => ctx.revert();
  }, []);

  return null;
}
