import React, { useEffect, useState } from 'react';
import { CountUp } from './CountUp';

interface AttendanceGaugeProps {
  presentPct: number;
  latePct: number;
  absentPct: number;
}

export const AttendanceGauge: React.FC<AttendanceGaugeProps> = ({
  presentPct,
  latePct,
  absentPct,
}) => {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const uid = React.useId().replace(/:/g, '');
  const hatchId = `gauge-hatch-${uid}`;

  // Semicircle path radius = 78, center = (100, 100)
  // Arc length = pi * r ≈ 245.04
  const r = 78;
  const halfCircumference = Math.PI * r;

  const presentLen = drawn ? (presentPct / 100) * halfCircumference : 0;
  const lateLen = drawn ? (latePct / 100) * halfCircumference : 0;

  return (
    <div className="bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-ink">نسبة الحضور</h3>
          <p className="text-xs text-muted mt-0.5">إجمالي التزام الطلاب هذا الشهر</p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center my-2">
        <div className="relative w-full max-w-[230px]">
          <svg
            viewBox="0 0 200 118"
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label={`نسبة الحضور ${presentPct}%`}
          >
            <defs>
              <pattern
                id={hatchId}
                width="8"
                height="8"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="8" height="8" fill="var(--color-border-soft)" />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="var(--color-muted)"
                  strokeWidth="2.5"
                />
              </pattern>
            </defs>

            {/* Full hatched track (absent / remaining) */}
            <path
              d="M 22,100 A 78,78 0 0,1 178,100"
              fill="none"
              stroke={`url(#${hatchId})`}
              strokeWidth="20"
              strokeLinecap="round"
            />

            {/* Late segment (gold) positioned after present */}
            <path
              d="M 22,100 A 78,78 0 0,1 178,100"
              fill="none"
              stroke="#E9B824"
              strokeWidth="20"
              strokeLinecap="round"
              className="gauge-arc"
              style={{ strokeDasharray: `${presentLen + lateLen} ${halfCircumference}` }}
            />

            {/* Present segment (royal blue) */}
            <path
              d="M 22,100 A 78,78 0 0,1 178,100"
              fill="none"
              stroke="var(--color-brand-primary)"
              strokeWidth="20"
              strokeLinecap="round"
              className="gauge-arc"
              style={{ strokeDasharray: `${presentLen} ${halfCircumference}` }}
            />
          </svg>

          <div className="absolute inset-x-0 bottom-2 flex flex-col items-center">
            <span className="text-3xl font-extrabold text-ink tabular-nums leading-none">
              <CountUp value={presentPct} suffix="%" />
            </span>
            <span className="text-xs font-medium text-muted mt-1">
              نسبة الانتظام العام
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-5 pt-2 border-t border-border-soft text-xs font-semibold">
        <div className="flex items-center gap-1.5 text-ink">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
          <span>حاضر ({presentPct}%)</span>
        </div>
        <div className="flex items-center gap-1.5 text-ink">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-gold" />
          <span>متأخر ({latePct}%)</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300 border border-slate-400" />
          <span>غائب ({absentPct}%)</span>
        </div>
      </div>
    </div>
  );
};
