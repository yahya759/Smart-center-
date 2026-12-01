import React, { useState } from 'react';
import { Search, GraduationCap, Eye, Trash2 } from 'lucide-react';
import {
  Student,
  Program,
  formatFullName,
  maskNationalId,
  getInitials,
} from '../data/mockData';

interface GraduatesPageProps {
  students: Student[];
  programs: Program[];
  onViewStudent: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
}

export const GraduatesPage: React.FC<GraduatesPageProps> = ({
  students,
  programs,
  onViewStudent,
  onDeleteStudent,
}) => {
  const [search, setSearch] = useState('');

  const graduates = students
    .filter((s) => !s.deleted_at && s.status === 'graduated')
    .filter((s) => {
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        formatFullName(s).toLowerCase().includes(q) || s.phone.includes(q)
      );
    })
    .sort((a, b) => (b.graduated_at ?? '').localeCompare(a.graduated_at ?? ''));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">أرشيف الخريجين</h2>
          <p className="text-sm text-muted mt-1">
            سجل الطلاب الذين أتموا المستوى الثاني عشر بنجاح في مركز سمارت الدولي
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-gold/20 text-brand-navy text-sm font-extrabold tabular-nums self-start sm:self-auto">
          <GraduationCap className="w-4 h-4" />
          <span>إجمالي الخريجين: {graduates.length}</span>
        </div>
      </div>

      {/* Search */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-4">
        <div className="relative max-w-md">
          <Search
            className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في أرشيف الخريجين بالاسم أو الجوال..."
            className="w-full h-10 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      {graduates.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-12 text-center">
          <p className="text-base font-bold text-ink">
            لا توجد سجلات خريجين مطابقة
          </p>
          <p className="text-sm text-muted mt-1">
            عند إنهاء الطالب للمستوى 12 يتم نقله تلقائياً إلى أرشيف الخريجين.
          </p>
        </div>
      ) : (
        <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                  <th className="py-3.5 px-4 w-14">#</th>
                  <th className="py-3.5 px-4 min-w-[200px]">الاسم الثلاثي</th>
                  <th className="py-3.5 px-4">الجوال</th>
                  <th className="py-3.5 px-4">الهوية</th>
                  <th className="py-3.5 px-4 min-w-[180px]">البرنامج</th>
                  <th className="py-3.5 px-4">تاريخ التخرج</th>
                  <th className="py-3.5 px-4 text-center">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {graduates.map((grad, idx) => {
                  const fullName = formatFullName(grad);
                  const prog = programs.find((p) => p.id === grad.program_id);

                  return (
                    <tr
                      key={grad.id}
                      className="hover:bg-canvas/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-sm font-bold text-muted tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand-gold/25 text-brand-navy font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(fullName)}
                          </div>
                          <span className="text-sm font-bold text-ink">
                            {fullName}
                          </span>
                        </div>
                      </td>
                      <td
                        dir="ltr"
                        className="py-3.5 px-4 text-sm font-medium text-ink text-right tabular-nums"
                      >
                        {grad.phone}
                      </td>
                      <td
                        dir="ltr"
                        className="py-3.5 px-4 text-sm font-mono text-muted text-right tabular-nums"
                      >
                        {maskNationalId(grad.national_id)}
                      </td>
                      <td className="py-3.5 px-4 text-sm text-ink">
                        {prog?.name ?? '—'}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-bold text-brand-navy tabular-nums">
                        {grad.graduated_at ?? '—'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => onViewStudent(grad.id)}
                          className="h-8 px-3 rounded-lg border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>عرض الملف</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('حذف هذا الخريج من القوائم؟')) onDeleteStudent(grad.id);
                          }}
                          className="mr-1.5 h-8 w-8 rounded-lg border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-muted inline-flex items-center justify-center transition-colors align-middle"
                          aria-label="حذف الخريج"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
