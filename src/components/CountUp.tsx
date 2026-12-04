import React, { useEffect, useRef, useState } from 'react';

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// عدّاد يرتفع بسلاسة من القيمة السابقة إلى الجديدة (من 0 عند أول ظهور)
export const CountUp: React.FC<{ value: number; duration?: number; delay?: number; suffix?: string }> = ({
  value, duration = 900, delay = 150, suffix = '',
}) => {
  const [shown, setShown] = useState(reduced() ? value : 0);
  const from = useRef(reduced() ? value : 0);
  useEffect(() => {
    if (reduced()) { setShown(value); return; }
    let raf = 0;
    const start = performance.now() + delay;
    const a = from.current;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const e = 1 - Math.pow(1 - t, 3);
      const v = Math.round(a + (value - a) * e);
      setShown(v);
      from.current = v;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, delay]);
  return <>{shown.toLocaleString('en-US')}{suffix}</>;
};
