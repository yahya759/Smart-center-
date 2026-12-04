import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface State {
  show: boolean;
  canLeft: boolean;
  canRight: boolean;
  left: number;
  right: number;
  y: number;
}
const OFF: State = { show: false, canLeft: false, canRight: false, left: 0, right: 0, y: 0 };

// أزرار عائمة يمين/يسار: تظهر تلقائياً لأي جدول عريض ظاهر على الشاشة
// فتتحرك داخل الجدول من أي مكان بدون النزول لأسفل الصفحة.
export const FloatingHScroll: React.FC = () => {
  const [st, setSt] = useState<State>(OFF);
  const target = useRef<HTMLElement | null>(null);
  const raf = useRef(0);

  const compute = useCallback(() => {
    raf.current = 0;
    const vh = window.innerHeight;
    let best: HTMLElement | null = null;
    let bestVisible = 0;
    document.querySelectorAll<HTMLElement>('.overflow-x-auto').forEach((el) => {
      if (el.scrollWidth <= el.clientWidth + 8) return;
      const r = el.getBoundingClientRect();
      if (r.height < 120 || r.width < 200) return;
      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (visible > 90 && visible > bestVisible) { best = el; bestVisible = visible; }
    });
    target.current = best;
    if (!best) { setSt((p) => (p.show ? OFF : p)); return; }
    const el = best as HTMLElement;
    const r = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const max = el.scrollWidth - el.clientWidth;
    const sl = el.scrollLeft;
    const atLeft = rtl ? sl <= -(max - 2) : sl <= 2;
    const atRight = rtl ? sl >= -2 : sl >= max - 2;
    const top = Math.max(r.top, 0);
    const bottom = Math.min(r.bottom, vh);
    const y = Math.round(Math.min(Math.max(vh / 2, top + 28), bottom - 28));
    const next: State = { show: true, canLeft: !atLeft, canRight: !atRight, left: Math.round(r.left), right: Math.round(r.right), y };
    setSt((p) => (p.show === next.show && p.canLeft === next.canLeft && p.canRight === next.canRight && p.left === next.left && p.right === next.right && Math.abs(p.y - next.y) < 2 ? p : next));
  }, []);

  const schedule = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(compute);
  }, [compute]);

  useEffect(() => {
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    const id = window.setInterval(schedule, 700); // يلتقط تغيّر المحتوى والتنقل بين الصفحات
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      window.clearInterval(id);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [schedule]);

  const go = (dir: 1 | -1) => {
    const el = target.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.6), behavior: 'smooth' });
  };

  if (!st.show) return null;
  const btn =
    'no-print fixed z-40 w-11 h-11 rounded-full bg-brand-navy text-white shadow-lg shadow-brand-navy/30 flex items-center justify-center transition-opacity hover:bg-brand-primary active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-gold';

  return createPortal(
    <>
      <button type="button" aria-label="تمرير لليسار" onClick={() => go(-1)} className={btn}
        style={{ top: st.y - 22, left: st.left + 10, opacity: st.canLeft ? 0.92 : 0, pointerEvents: st.canLeft ? 'auto' : 'none' }}>
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button type="button" aria-label="تمرير لليمين" onClick={() => go(1)} className={btn}
        style={{ top: st.y - 22, left: st.right - 54, opacity: st.canRight ? 0.92 : 0, pointerEvents: st.canRight ? 'auto' : 'none' }}>
        <ChevronRight className="w-5 h-5" />
      </button>
    </>,
    document.body
  );
};
