"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Routes that should have the ambient backing track. */
const ENABLED_PATHS = new Set(["/", "/reflect"]);
const SRC = "/backsound.mp3";

type BgmWindow = typeof window & {
  __bgmAudio?: HTMLAudioElement;
  __bgmWanted?: boolean;
};

/**
 * The single ambient-audio element, created lazily and parked on `window` so
 * it lives OUTSIDE the React tree. React re-renders, route changes, remounts
 * and Fast Refresh never touch it, so the track keeps playing from its current
 * position when moving between `/` and `/reflect` instead of restarting.
 * A detached Audio() plays fine without being inserted into the DOM.
 */
function getAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  const w = window as BgmWindow;
  if (!w.__bgmAudio) {
    const a = new Audio(SRC);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0.45;
    w.__bgmAudio = a;
  }
  return w.__bgmAudio;
}

/**
 * Ambient background music for the landing page and the reflection form.
 *
 * Mounted once in the root layout. The actual <audio> is a window singleton
 * (see getAudio), so navigation between enabled routes never restarts it.
 * Browsers block audio until a user gesture, so playback starts on the first
 * pointer/key interaction. A floating button lets the keeper mute/resume, and
 * that choice is remembered across navigation too.
 */
export function BackgroundMusic() {
  const pathname = usePathname();
  const enabled = ENABLED_PATHS.has(pathname);

  // Initialise from the real element so the button label is correct even when
  // the component remounts while the track is already playing. useState
  // initialisers run during render without the set-state-in-effect lint issue.
  const [playing, setPlaying] = useState<boolean>(() => {
    const a = getAudio();
    return a ? !a.paused : false;
  });
  const [wanted, setWanted] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return (window as BgmWindow).__bgmWanted ?? true;
  });

  // Mirror the element's real state into React via its own events.
  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  // Start/stop as the route or the user's preference changes. Autoplay may be
  // blocked, so fall back to the first user interaction. Crucially, this never
  // recreates the element, so currentTime is preserved across navigation.
  useEffect(() => {
    const audio = getAudio();
    if (!audio) return;

    if (!enabled || !wanted) {
      audio.pause();
      return;
    }

    const onGesture = () => {
      void audio.play().catch(() => {});
    };

    audio.play().catch(() => {
      window.addEventListener("pointerdown", onGesture, { once: true });
      window.addEventListener("keydown", onGesture, { once: true });
    });

    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
  }, [enabled, wanted]);

  function toggle() {
    const audio = getAudio();
    if (!audio) return;
    if (playing) {
      setWanted(false);
      (window as BgmWindow).__bgmWanted = false;
      audio.pause();
    } else {
      setWanted(true);
      (window as BgmWindow).__bgmWanted = true;
      void audio.play().catch(() => {});
    }
  }

  if (!enabled) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Matikan musik" : "Nyalakan musik"}
      aria-pressed={playing}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-cream/40 bg-[#1b120b]/70 px-4 py-2 font-sans text-xs uppercase tracking-[0.1em] text-cream backdrop-blur-sm transition-colors hover:bg-[#1b120b]/90"
    >
      <span aria-hidden className="flex items-end gap-[2px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-[2px] rounded-sm bg-cream"
            style={{
              height: playing ? ["9px", "14px", "7px"][i] : "5px",
              animation: playing
                ? `bm-eq 0.9s ease-in-out ${-0.3 * i}s infinite alternate`
                : "none",
              transformOrigin: "bottom",
            }}
          />
        ))}
      </span>
      {playing ? "Musik" : "Musik off"}
    </button>
  );
}
