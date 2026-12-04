import React, { useState } from 'react';

export interface WeeklyBarItem {
  day: string;
  rate: number;
  count: number;
  isToday: boolean;
}

interface WeeklyAttendanceChartProps {
  data: WeeklyBarItem[];
}

export const WeeklyAttendanceChart: React.FC<WeeklyAttendanceChartProps> = ({
  data,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-ink">الحضور الأسبوعي</h3>
          <p className="text-xs text-muted mt-0.5">
            معدل حضور الطلاب من السبت إلى الجمعة
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-gold" />
            اليوم
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
            مكتمل
          </span>
        </div>
      </div>

      {/* Bars reading right-to-left naturally in RTL flex container */}
      <div className="relative pt-7 pb-1">
        <div className="grid grid-cols-7 gap-2.5 sm:gap-4 items-end h-48">
          {data.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            const isStriped = !item.isToday && idx % 2 === 1;
            const barHeight = Math.max(22, item.rate);

            return (
              <div
                key={item.day}
                className="flex flex-col items-center justify-end h-full group relative"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Floating value badge on hover or for Today */}
                {(item.isToday || isHovered) && (
                  <div
                    className={`mb-2 px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums whitespace-nowrap transition-opacity ${
                      item.isToday
                        ? 'bg-brand-gold text-brand-navy'
                        : 'bg-brand-navy text-white'
                    }`}
                  >
                    {item.rate}%
                  </div>
                )}

                {/* Bar container */}
                <button
                  type="button"
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`${item.day}: نسبة الحضور ${item.rate}% (${item.count} طالب)`}
                  className={`smc-grow-y w-full max-w-[44px] rounded-full transition-transform duration-200 relative overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                    isHovered ? '-translate-y-0.5' : ''
                  }`}
                  style={{
                    ['--d' as string]: `${300 + idx * 70}ms`,
                    height: `${barHeight}%`,
                    backgroundColor: item.isToday
                      ? 'var(--color-brand-gold)'
                      : isStriped
                      ? 'transparent'
                      : idx === 2
                      ? 'var(--color-brand-navy)'
                      : 'var(--color-brand-primary)',
                    backgroundImage: isStriped
                      ? 'repeating-linear-gradient(-45deg, rgba(30, 64, 175, 0.22), rgba(30, 64, 175, 0.22) 5px, rgba(30, 64, 175, 0.06) 5px, rgba(30, 64, 175, 0.06) 10px)'
                      : undefined,
                    border: isStriped
                      ? '1px solid rgba(30, 64, 175, 0.25)'
                      : undefined,
                  }}
                />

                {/* Day label */}
                <span
                  className={`mt-2.5 text-xs font-semibold whitespace-nowrap ${
                    item.isToday ? 'text-brand-navy font-bold' : 'text-muted'
                  }`}
                >
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
