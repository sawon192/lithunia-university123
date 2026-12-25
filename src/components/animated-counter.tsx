"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts up to `value` on mount (hero statistics). The server-rendered
 * number is the true value (inside <noscript> for no-JS), so content is
 * never wrong; with JS it animates 0 → value over ~1.1s ease-out, and
 * jumps straight to the value under prefers-reduced-motion.
 */
export function AnimatedCounter({ value }: { value: number }) {
  const [n, setN] = useState(0);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Reveal the counting number only once JS is running; without JS the
    // <noscript> value below is what shows — never a stray "0".
    if (numRef.current) numRef.current.hidden = false;
    let raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(() => setN(value));
      return () => cancelAnimationFrame(raf);
    }
    const start = performance.now();
    const duration = 1100;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span>
      <span ref={numRef} hidden>
        {n}
      </span>
      <noscript>{value}</noscript>
    </span>
  );
}
