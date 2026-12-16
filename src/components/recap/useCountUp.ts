import { useEffect, useState } from "react";

const formatter = new Intl.NumberFormat("ru-RU");

export const formatNumber = (n: number) => formatter.format(n);

export function useCountUp(target: number, durationMs = 1400, delayMs = 250) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    let start = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, Math.max(0, (t - start - delayMs) / durationMs));
      setValue(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, delayMs]);

  return value;
}
