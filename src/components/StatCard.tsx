import React from 'react';
import { ArrowUpLeft, TrendingUp } from 'lucide-react';
import { CountUp } from './CountUp';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle: string;
  variant?: 'primary' | 'default';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  variant = 'default',
  onClick,
}) => {
  const isPrimary = variant === 'primary';

  return (
    <div
      className={`rounded-[20px] p-5 transition-colors flex flex-col justify-between min-h-[156px] ${
        isPrimary
          ? 'bg-brand-primary text-white border border-brand-primary'
          : 'bg-surface text-ink border border-border-soft hover:border-brand-primary/30'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-sm font-semibold ${
            isPrimary ? 'text-white/90' : 'text-ink'
          }`}
        >
          {title}
        </span>
        <button
          type="button"
          onClick={onClick}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isPrimary
              ? 'bg-white text-brand-primary hover:bg-white/90 focus-visible:outline-white'
              : 'bg-canvas text-ink border border-border-soft hover:bg-brand-primary hover:text-white hover:border-brand-primary focus-visible:outline-brand-primary'
          }`}
          aria-label={`عرض ${title}`}
        >
          <ArrowUpLeft className="w-4 h-4" />
        </button>
      </div>

      <div className="my-2">
        <span
          className={`text-4xl font-extrabold tabular-nums tracking-tight ${
            isPrimary ? 'text-white' : 'text-ink'
          }`}
        >
          {typeof value === 'number' ? <CountUp value={value} /> : value}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-xs">
        <span
          className={`inline-flex items-center justify-center w-4 h-4 rounded ${
            isPrimary
              ? 'bg-white/15 text-brand-gold'
              : 'bg-brand-primary/10 text-brand-primary'
          }`}
        >
          <TrendingUp className="w-3 h-3" />
        </span>
        <span className={isPrimary ? 'text-white/85' : 'text-muted'}>
          {subtitle}
        </span>
      </div>
    </div>
  );
};
