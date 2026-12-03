"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { slatWordmark } from "@/components/savarra/slatWordmark";
import Topography from "@/components/savarra/Topography";
import "./savarra.css";

const EASE_OUT: [number, number, number, number] = [0.25, 1, 0.5, 1];

const wordPop: Variants = {
  hidden: { opacity: 0, scale: 0, y: 30 },
  show: (i: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 1.2, delay: 0.25 + i * 0.05, ease: EASE_OUT },
  }),
};

/* "One Last Chapter" content, carried by the SAVARRA editorial UI. */
const LABEL_WORDS = ["A", "COLLECTION", "OF", "OUR", "MEMORIES"];

const INFO = [
  { title: "REFLECTION", sub: "LOOK BACK A LITTLE" },
  { title: "IMPRESSION", sub: "WHAT MADE IT SPECIAL" },
  { title: "A MESSAGE", sub: "FOR US TO REMEMBER" },
];

export function SavarraHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [soundOff, setSoundOff] = useState(false);

  // Slat wordmark: render once fonts are ready.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cleanup = () => {};
    let cancelled = false;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const cols = window.innerWidth >= 992 ? 240 : 150;

    const run = () => {
      if (cancelled) return;
      cleanup = slatWordmark(canvas, {
        text: "CHAPTER",
        cols,
        rows: 60,
        fill: "#f0e2d4",
        reducedMotion: reduced,
      });
    };

    const fonts = document.fonts;
    if (fonts?.load) {
      Promise.all([fonts.load('700 100px "Syncopate"'), fonts.ready])
        .then(run)
        .catch(run);
    } else {
      run();
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  // Reload when crossing the 992px breakpoint (layout unit changes).
  useEffect(() => {
    let desktop = window.innerWidth >= 992;
    const onResize = () => {
      const now = window.innerWidth >= 992;
      if (now !== desktop) {
        desktop = now;
        window.location.reload();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <section id="top" className="sv-root">
      <div className="sv-bg" aria-hidden />

      {/* Animated contour-map background (React Bits Topography), warm-tinted. */}
      <div className="sv-topo" aria-hidden>
        <Topography
          color="#e7b887"
          lineCount={20}
          lineWidth={1.1}
          elevation={1}
          foreground={0.28}
          tilt={38}
          speed={0.14}
          direction="forward"
          morph={0.18}
          glow={0.5}
          depthOfField={0.35}
          fog={0.5}
          opacity={0.55}
          mouseInteraction
          hoverEffect="light"
          clickEffect="none"
          markers="none"
        />
      </div>

      <div className="sv-scrim" aria-hidden />

      <div className="sv-overlay">
        {/* Nav */}
        <motion.nav
          className="sv-nav"
          initial={{ opacity: 0, y: "60%" }}
          animate={{ opacity: 1, y: "0%" }}
          transition={{ duration: 1.2, delay: 0.3, ease: EASE_OUT }}
        >
          <div className="sv-navSide sv-navLeft">
            <Link href="/reflect" className="sv-burger" aria-label="Menu">
              <span className="sv-burgerLines" aria-hidden />
              <span className="sv-navLink sv-hideSmall">MENU</span>
            </Link>
            <Link href="/" className="sv-navLink sv-hideSmall">
              ABOUT
            </Link>
          </div>

          <Link href="/" className="sv-logo sv-hideSmall">
            ONE LAST CHAPTER
          </Link>

          <div className="sv-navSide sv-navRight">
            <span className="sv-navLink sv-hideSmall">EN</span>
            <Link href="/reflect" className="sv-pill">
              <span className="sv-deskOnly">START REMEMBERING</span>
              <span className="sv-mobOnly">START</span>
            </Link>
          </div>
        </motion.nav>

        {/* Label */}
        <h1 className="sv-investLabel" aria-label="A collection of our memories">
          {LABEL_WORDS.map((word, i) => (
            <motion.span
              key={word + i}
              custom={i}
              variants={wordPop}
              initial="hidden"
              animate="show"
              style={{ display: "inline-block" }}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        {/* Giant slat wordmark: CHAPTER */}
        <div className="sv-wordmarkW" aria-label="One Last Chapter">
          <canvas ref={canvasRef} className="sv-wordmarkCanvas" />
        </div>

        {/* Badge */}
        <motion.a
          href="/reflect"
          className="sv-badge"
          initial={{ opacity: 0, scale: 0, rotate: -25 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.5, ease: EASE_OUT }}
        >
          START
          <br />
          HERE
        </motion.a>

        {/* Info row */}
        <motion.div
          className="sv-infoRow"
          initial={{ opacity: 0, y: "60%" }}
          animate={{ opacity: 1, y: "0%" }}
          transition={{ duration: 1.2, delay: 0.3, ease: EASE_OUT }}
        >
          {INFO.map((col) => (
            <div key={col.title} className="sv-infoCol">
              <div className="sv-infoTitle">{col.title}</div>
              <div className="sv-infoSub">{col.sub}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Sound equaliser */}
      <button
        type="button"
        onClick={() => setSoundOff((v) => !v)}
        className={`sv-sound ${soundOff ? "sv-soundOff" : ""}`}
        aria-label={soundOff ? "Turn sound on" : "Turn sound off"}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="sv-soundBar" aria-hidden />
        ))}
      </button>
    </section>
  );
}
