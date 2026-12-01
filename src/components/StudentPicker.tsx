import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Student, formatFullName } from '../data/mockData';

const STATUS: Record<string, string> = {
  active: 'نشط', graduated: 'خريج', withdrawn: 'منسحب', suspended: 'متوقف', postponed: 'مؤجل', finished: 'أنهى المجموعة',
};

// اختيار طالب بالبحث بالاسم أو الجوال (مناسب لآلاف الطلاب)
export const StudentPicker: React.FC<{
  students: Student[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
}> = ({ students, value, onChange, placeholder = 'ابحث باسم الطالب أو رقم جواله...' }) => {
  const [q, setQ] = useState('');
  const selected = students.find((s) => s.id === value);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    return students
      .filter((s) => !s.deleted_at && (formatFullName(s).toLowerCase().includes(t) || (s.phone && s.phone.includes(t))))
      .slice(0, 8);
  }, [q, students]);

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-2 h-11 px-3.5 rounded-xl border border-brand-primary/40 bg-brand-primary/5">
        <span className="text-sm font-bold text-ink truncate">
          {formatFullName(selected)}
          <span className="text-xs text-muted font-medium"> • {STATUS[selected.status] ?? ''}{selected.level_id ? ` • المستوى ${selected.level_id}` : ''}</span>
        </span>
        <button type="button" onClick={() => { onChange(''); setQ(''); }} className="text-muted hover:text-att-absent shrink-0" aria-label="تغيير الطالب">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="relative">
        <Search className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="w-full h-11 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
        />
      </div>
      {q.trim().length >= 2 && (
        <ul className="mt-2 divide-y divide-border-soft border border-border-soft rounded-xl overflow-hidden bg-surface max-h-64 overflow-y-auto">
          {results.length === 0 && <li className="px-3.5 py-3 text-xs text-muted">لا يوجد طالب مطابق</li>}
          {results.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => { onChange(s.id); setQ(''); }} className="w-full text-right px-3.5 py-2.5 hover:bg-canvas">
                <span className="text-sm font-bold text-ink">{formatFullName(s)}</span>
                <span className="block text-[11px] text-muted">
                  {STATUS[s.status] ?? ''}{s.level_id ? ` • المستوى ${s.level_id}` : ''}{s.phone ? ` • ${s.phone}` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
