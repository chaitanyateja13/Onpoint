"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Sparkles } from "lucide-react";
import { ThreeGlassHero } from "@/components/ThreeGlassHero";
import { MicroButton } from "@/components/MicroButton";

interface NightToDayShellProps {
  onStartWorkspace: () => void;
  onOpenSampleBuilder: () => void;
  children: React.ReactNode;
}

export function NightToDayShell({
  onStartWorkspace,
  onOpenSampleBuilder,
  children,
}: NightToDayShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skyLayerRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "+=900",
          scrub: 1,
        },
      });

      // Cinematic Night (#432f2e) -> Dusk (#c4dae8) -> Warm Daylight (#c4dae8 + #feefb8)
      tl.to(
        skyLayerRef.current,
        {
          background:
            "linear-gradient(180deg, #432f2e 0%, #7d96a8 46%, #c4dae8 100%)",
          ease: "none",
          duration: 0.45,
        },
        0
      ).to(
        skyLayerRef.current,
        {
          background:
            "linear-gradient(180deg, #c4dae8 0%, #dceaf3 56%, #feefb8 100%)",
          ease: "none",
          duration: 0.55,
        },
        0.45
      );

      // Stars fade out as night gives way to day
      tl.to(
        starsRef.current,
        {
          opacity: 0,
          y: -48,
          ease: "none",
          duration: 0.55,
        },
        0
      );

      // 3D Moon PNG sets smoothly as night ends
      tl.fromTo(
        moonRef.current,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 0.95,
        },
        {
          x: -96,
          y: 120,
          scale: 0.72,
          opacity: 0,
          ease: "none",
          duration: 0.65,
        },
        0
      );

      // 3D Sun PNG rises smoothly into the sky
      tl.fromTo(
        sunRef.current,
        {
          x: 80,
          y: 140,
          scale: 0.72,
          opacity: 0,
        },
        {
          x: -24,
          y: -32,
          scale: 1.08,
          opacity: 0.95,
          ease: "none",
          duration: 0.75,
        },
        0.25
      );

      // Subtle hero parallax lift
      tl.to(
        heroTextRef.current,
        {
          y: -48,
          opacity: 0.78,
          ease: "none",
          duration: 0.7,
        },
        0
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative min-h-screen w-full">
      {/* Scroll-driven Night-to-Day Sky Backdrop */}
      <div
        ref={skyLayerRef}
        aria-hidden="true"
        className="no-print fixed inset-0 -z-10 transition-none"
        style={{
          background:
            "linear-gradient(180deg, #432f2e 0%, #5b4b4d 42%, #c4dae8 100%)",
        }}
      >
        {/* Starfield for Night phase */}
        <div
          ref={starsRef}
          className="absolute inset-0 opacity-85"
          style={{
            backgroundImage:
              "radial-gradient(1.5px 1.5px at 14% 22%, rgba(254,239,184,0.9) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 38% 12%, rgba(196,218,232,0.8) 50%, transparent 100%), radial-gradient(2px 2px at 66% 18%, rgba(254,239,184,0.9) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 82% 34%, rgba(255,255,255,0.85) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 24% 46%, rgba(196,218,232,0.7) 50%, transparent 100%), radial-gradient(2px 2px at 52% 38%, rgba(254,239,184,0.8) 50%, transparent 100%)",
          }}
        />

        {/* 3D Moon PNG (Night) */}
        <div
          ref={moonRef}
          className="pointer-events-none absolute right-[10%] top-[10%] h-40 w-40 sm:h-52 sm:w-52"
        >
          <img
            src="/images/moon-3d.png"
            alt=""
            className="h-full w-full rounded-full object-contain mix-blend-screen"
            style={{
              maskImage:
                "radial-gradient(circle, black 54%, transparent 74%)",
              WebkitMaskImage:
                "radial-gradient(circle, black 54%, transparent 74%)",
            }}
          />
        </div>

        {/* 3D Sun PNG (Day) */}
        <div
          ref={sunRef}
          className="pointer-events-none absolute right-[10%] top-[10%] h-44 w-44 opacity-0 sm:h-56 sm:w-56"
        >
          <img
            src="/images/sun-3d.png"
            alt=""
            className="h-full w-full rounded-full object-contain mix-blend-screen"
            style={{
              maskImage:
                "radial-gradient(circle, black 54%, transparent 74%)",
              WebkitMaskImage:
                "radial-gradient(circle, black 54%, transparent 74%)",
            }}
          />
        </div>
      </div>

      {/* Hero Section: 8px grid, #c4dae8 / #feefb8 / #432f2e 60-30-10 rule, 3D Glass Card */}
      <section className="no-print relative flex min-h-[88vh] w-full items-center overflow-hidden px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <ThreeGlassHero />

        <div
          ref={heroTextRef}
          className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start gap-6 lg:gap-8"
        >
          {/* Label (26px scale) */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#feefb8]/35 bg-[#432f2e]/80 px-4 py-2 backdrop-blur-md">
            <Sparkles className="h-5 w-5 text-[#feefb8]" />
            <span className="type-label text-[#feefb8]">
              ATS Resume Intelligence
            </span>
          </div>

          {/* Headline (124px scale) */}
          <h1 className="type-headline max-w-4xl text-[#feefb8] drop-shadow-[0_8px_32px_rgba(67,47,46,0.55)]">
            ONpoint.
          </h1>

          {/* Body (30px scale) */}
          <p className="type-body max-w-2xl text-[#feefb8]/95 drop-shadow-[0_2px_12px_rgba(67,47,46,0.45)]">
            Tailor your resume to any job description in minutes, track real ATS
            keyword gains, and export a recruiter-ready file.
          </p>

          {/* 10% Espresso (#432f2e) Primary CTA + Custom Sample Builder */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MicroButton
              variant="cta"
              onClick={onStartWorkspace}
              className="type-label rounded-2xl px-8 py-4"
            >
              <span>Open Workspace</span>
              <ArrowDown className="h-6 w-6" />
            </MicroButton>

            <MicroButton
              variant="secondary"
              onClick={onOpenSampleBuilder}
              className="type-label rounded-2xl px-6 py-4"
            >
              <Sparkles className="h-5 w-5 text-[#432f2e]" />
              <span>Build Sample Resume</span>
            </MicroButton>
          </div>
        </div>
      </section>

      {/* Main ATS Workspace (Daylight phase on scroll) */}
      <div id="ats-workspace" className="relative z-10 pb-12">
        {children}
      </div>
    </div>
  );
}
