import React from 'react';

export const inputCls =
  'w-full h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none';
export const btnPrimary =
  'h-10 px-4 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap';
export const btnGhost =
  'h-8 px-2.5 rounded-lg border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors whitespace-nowrap';

export const PageHeader: React.FC<{
  title: string;
  desc?: string;
  children?: React.ReactNode;
}> = ({ title, desc, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 className="text-2xl font-extrabold text-ink">{title}</h2>
      {desc && <p className="text-sm text-muted mt-1">{desc}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export const Card: React.FC<{
  title?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, right, children, className = '' }) => (
  <div className={`bg-surface rounded-[20px] border border-border-soft p-5 ${className}`}>
    {(title || right) && (
      <div className="flex items-center justify-between gap-2 mb-4">
        {title && <h3 className="text-base font-extrabold text-ink">{title}</h3>}
        {right}
      </div>
    )}
    {children}
  </div>
);

export const Kpi: React.FC<{
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: 'default' | 'primary' | 'good' | 'bad' | 'warn';
}> = ({ label, value, hint, tone = 'default' }) => {
  const tones: Record<string, string> = {
    default: 'bg-surface border-border-soft text-ink',
    primary: 'bg-brand-primary border-brand-primary text-white',
    good: 'bg-att-present-bg border-transparent text-att-present',
    bad: 'bg-att-absent-bg border-transparent text-att-absent',
    warn: 'bg-att-late-bg border-transparent text-att-late',
  };
  return (
    <div className={`rounded-[18px] border p-4 ${tones[tone]}`}>
      <p className={`text-xs font-bold ${tone === 'primary' ? 'text-white/85' : 'opacity-80'}`}>{label}</p>
      <p className="text-3xl font-extrabold tabular-nums mt-1.5">{value}</p>
      {hint && <p className="text-[11px] mt-1 opacity-75">{hint}</p>}
    </div>
  );
};

export const Bar: React.FC<{ pct: number; tone?: 'primary' | 'good' | 'warn' | 'bad' }> = ({
  pct,
  tone = 'primary',
}) => {
  const c = { primary: 'bg-brand-primary', good: 'bg-att-present', warn: 'bg-brand-gold', bad: 'bg-att-absent' }[tone];
  return (
    <div className="h-2 rounded-full bg-canvas overflow-hidden">
      <div className={`h-full rounded-full ${c}`} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'good' | 'bad' | 'warn' | 'info' | 'gold' | 'muted';
}> = ({ children, tone = 'muted' }) => {
  const t = {
    good: 'bg-att-present-bg text-att-present',
    bad: 'bg-att-absent-bg text-att-absent',
    warn: 'bg-att-late-bg text-att-late',
    info: 'bg-att-excused-bg text-att-excused',
    gold: 'bg-brand-gold/25 text-brand-navy',
    muted: 'bg-canvas text-muted',
  }[tone];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${t}`}>
      {children}
    </span>
  );
};

export const Tabs: React.FC<{
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}> = ({ tabs, active, onChange }) => (
  <div className="flex flex-wrap gap-1.5 bg-surface border border-border-soft rounded-2xl p-1.5 w-fit max-w-full">
    {tabs.map((t) => (
      <button
        key={t.id}
        type="button"
        onClick={() => onChange(t.id)}
        className={`h-9 px-4 rounded-xl text-sm font-bold transition-colors ${
          active === t.id ? 'bg-brand-primary text-white' : 'text-muted hover:bg-canvas hover:text-ink'
        }`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

export const Table: React.FC<{ head: string[]; children: React.ReactNode }> = ({ head, children }) => (
  <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
            {head.map((h) => (
              <th key={h} className="py-3.5 px-4 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-soft">{children}</tbody>
      </table>
    </div>
  </div>
);

export const Td: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <td className={`py-3.5 px-4 text-sm text-ink ${className}`}>{children}</td>
);

export const Modal: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ open, title, onClose, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-ink/45" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-surface rounded-[22px] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-ink">{title}</h3>
          <button type="button" onClick={onClose} className="text-muted hover:text-ink text-xl leading-none" aria-label="إغلاق">×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="block text-xs font-bold text-ink mb-1.5">{label}</span>
    {children}
  </label>
);

export const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
export const monthLabel = (key: string) => {
  const [y, m] = key.split('-');
  return `${MONTHS_AR[Number(m) - 1]} ${y}`;
};
