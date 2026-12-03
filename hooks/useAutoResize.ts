import { useCallback, useEffect, useRef } from "react";

/**
 * Keeps a <textarea> sized to its content (no inner scrollbar), which feels
 * far nicer than a fixed box when typing longer reflections on mobile.
 */
export function useAutoResize(value: string) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  return { ref, resize };
}
