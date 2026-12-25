"use client";

import { useEffect, useState } from "react";

/**
 * Counts up to `value` on mount (hero statistics). The server-rendered
 * number is the true value (inside <noscript> for no-JS), so content is
 * never wrong; with JS it animates 0 → value over ~1.1s ease-out, and
 * jumps straight to the value under prefers-reduced-motion.
 */
export function AnimatedCounter({ value }: { value: number }) {
  const [n, setN] = useState(0);

  useEffect(() => {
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
      {n}
      <noscript>{value}</noscript>
    </span>
  );
}
