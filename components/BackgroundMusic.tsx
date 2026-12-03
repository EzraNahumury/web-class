"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/** Routes that should have the ambient backing track. */
const ENABLED_PATHS = new Set(["/", "/reflect"]);

/**
 * Ambient background music for the landing page and the reflection form.
 *
 * Mounted once in the root layout so a single <audio> element persists across
 * client-side navigation (no restart when moving between `/` and `/reflect`).
 * Browsers block audio until a user gesture, so playback starts on the first
 * pointer/key interaction. A floating button lets the keeper mute/resume.
 */
export function BackgroundMusic() {
  const pathname = usePathname();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [wanted, setWanted] = useState(true);

  const enabled = ENABLED_PATHS.has(pathname);

  // Mirror the element's real state into React via its own events, so we never
  // call setState synchronously inside an effect body.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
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
  // blocked, so fall back to the first user interaction.
  useEffect(() => {
    const audio = audioRef.current;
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
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      setWanted(false);
      audio.pause();
    } else {
      setWanted(true);
      void audio.play().catch(() => {});
    }
  }

  return (
    <>
      <audio ref={audioRef} src="/backsound.mp3" loop preload="auto" />

      {enabled && (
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
      )}
    </>
  );
}
