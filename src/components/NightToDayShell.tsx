"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Sparkles } from "lucide-react";
import { ThreeGlassHero } from "@/components/ThreeGlassHero";
import { MicroButton } from "@/components/MicroButton";

interface NightToDayShellProps {
  onStartWorkspace: () => void;
  onLoadSampleAndJump: () => void;
  children: React.ReactNode;
}

export function NightToDayShell({
  onStartWorkspace,
  onLoadSampleAndJump,
  children,
}: NightToDayShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skyLayerRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const [sampleSuccess, setSampleSuccess] = useState(false);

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

      // Cinematic Night (Deep Violet) -> Dusk Sky -> Crisp Day transition
      tl.to(
        skyLayerRef.current,
        {
          background:
            "linear-gradient(180deg, #2B3E78 0%, #5B78B8 52%, #DCE8FA 100%)",
          ease: "none",
          duration: 0.5,
        },
        0
      ).to(
        skyLayerRef.current,
        {
          background:
            "linear-gradient(180deg, #6A8DD6 0%, #B8CFF5 48%, #EEF4FF 100%)",
          ease: "none",
          duration: 0.5,
        },
        0.5
      );

      // Stars fade out as night gives way to day
      tl.to(
        starsRef.current,
        {
          opacity: 0,
          y: -48,
          ease: "none",
          duration: 0.6,
        },
        0
      );

      // Celestial orb arcs from moonlit violet-orange to warm daylight sun
      tl.fromTo(
        orbRef.current,
        {
          x: -40,
          y: 80,
          scale: 0.85,
          backgroundColor: "#2B3E78",
          boxShadow: "0 0 80px 24px rgba(43, 62, 120, 0.55)",
        },
        {
          x: 160,
          y: -120,
          scale: 1.25,
          backgroundColor: "#FF6B2C",
          boxShadow: "0 0 120px 40px rgba(255, 107, 44, 0.45)",
          ease: "none",
          duration: 1,
        },
        0
      );

      // Subtle hero parallax lift
      tl.to(
        heroTextRef.current,
        {
          y: -48,
          opacity: 0.72,
          ease: "none",
          duration: 0.7,
        },
        0
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleSampleClick = () => {
    onLoadSampleAndJump();
    setSampleSuccess(true);
    setTimeout(() => setSampleSuccess(false), 1800);
  };

  return (
    <div ref={rootRef} className="relative min-h-screen w-full">
      {/* Scroll-driven Night-to-Day Sky Backdrop */}
      <div
        ref={skyLayerRef}
        aria-hidden="true"
        className="no-print fixed inset-0 -z-10 transition-none"
        style={{
          background:
            "linear-gradient(180deg, #1A0E33 0%, #2B3E78 68%, #2B3E78 100%)",
        }}
      >
        {/* Starfield for Night phase */}
        <div
          ref={starsRef}
          className="absolute inset-0 opacity-85"
          style={{
            backgroundImage:
              "radial-gradient(1.5px 1.5px at 14% 22%, rgba(255,255,255,0.85) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 38% 12%, rgba(255,255,255,0.7) 50%, transparent 100%), radial-gradient(2px 2px at 66% 18%, rgba(255,107,44,0.85) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 82% 34%, rgba(255,255,255,0.8) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 24% 46%, rgba(255,255,255,0.6) 50%, transparent 100%), radial-gradient(2px 2px at 52% 38%, rgba(255,255,255,0.75) 50%, transparent 100%)",
          }}
        />

        {/* Celestial Orb (Night Moon -> Day Sun) */}
        <div
          ref={orbRef}
          className="absolute right-[14%] top-[18%] h-32 w-32 rounded-full opacity-75 blur-[1px]"
        />
      </div>

      {/* Hero Section: 8px grid (p-6 sm:p-8 lg:p-12), 60-30-10 rule, 3D Glass Card */}
      <section className="no-print relative flex min-h-[88vh] w-full items-center overflow-hidden px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <ThreeGlassHero />

        <div
          ref={heroTextRef}
          className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start gap-6 lg:gap-8"
        >
          {/* Label (26px scale) */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1A0E33]/70 px-4 py-2 backdrop-blur-md">
            <Sparkles className="h-5 w-5 text-[#FF6B2C]" />
            <span className="type-label text-white/95">
              ATS Resume Intelligence
            </span>
          </div>

          {/* Headline (124px scale) */}
          <h1 className="type-headline max-w-4xl text-white drop-shadow-[0_8px_32px_rgba(26,14,51,0.5)]">
            ONpoint.
          </h1>

          {/* Body (30px scale) */}
          <p className="type-body max-w-2xl text-white/90">
            Tailor your resume to any job description in minutes, track real ATS
            keyword gains, and export a recruiter-ready file.
          </p>

          {/* 10% Orange Primary CTA + Secondary Action */}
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
              variant="ghost"
              success={sampleSuccess}
              successLabel="Sample Loaded"
              onClick={handleSampleClick}
              className="type-label rounded-2xl bg-[#1A0E33]/60 px-6 py-4 text-white backdrop-blur-md"
            >
              <span>Load Sample &amp; Try</span>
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
