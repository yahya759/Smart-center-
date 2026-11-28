import React, { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Users,
  RotateCcw,
} from 'lucide-react';
import {
  Student,
  Program,
  formatFullName,
  maskNationalId,
  getInitials,
} from '../data/mockData';
import { TableSkeleton } from '../components/Skeleton';

interface StudentsPageProps {
  students: Student[];
  programs: Program[];
  loading?: boolean;
  onAddStudent: () => void;
  onEditStudent: (student: Student) => void;
  onViewStudent: (studentId: string) => void;
}

export const StudentsPage: React.FC<StudentsPageProps> = ({
  students,
  programs,
  loading = false,
  onAddStudent,
  onEditStudent,
  onViewStudent,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'graduated'>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [programFilter, setProgramFilter] = useState<string>('all');

  const activePrograms = programs.filter((p) => !p.deleted_at);

  const filteredStudents = students
    .filter((s) => !s.deleted_at)
    .filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (levelFilter !== 'all' && s.level_id !== Number(levelFilter)) return false;
      if (programFilter !== 'all' && s.program_id !== programFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const nameMatch = formatFullName(s).toLowerCase().includes(q);
        const phoneMatch = s.phone.includes(q);
        if (!nameMatch && !phoneMatch) return false;
      }
      return true;
    });

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setLevelFilter('all');
    setProgramFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">إدارة الطلاب</h2>
          <p className="text-sm text-muted mt-1">
            عرض بيانات الطلاب المسجلين، البحث، وتحديث المستويات والشعب
          </p>
        </div>

        <button
          type="button"
          onClick={onAddStudent}
          className="h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة طالب</span>
        </button>
      </div>

      {/* Filters bar */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search
            className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم الثلاثي أو رقم الجوال..."
            className="w-full h-10 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'active' | 'graduated')
          }
          aria-label="تصفية حسب الحالة"
          className="h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
        >
          <option value="all">جميع الحالات</option>
          <option value="active">فعّال</option>
          <option value="graduated">خريج</option>
        </select>

        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          aria-label="تصفية حسب البرنامج"
          className="h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
        >
          <option value="all">جميع البرامج</option>
          {activePrograms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          aria-label="تصفية حسب المستوى"
          className="h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
        >
          <option value="all">جميع المستويات</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((lvl) => (
            <option key={lvl} value={lvl}>
              المستوى {lvl}
            </option>
          ))}
        </select>
      </div>

      {/* Table or Loading/Empty state */}
      {loading ? (
        <TableSkeleton rows={6} cols={8} />
      ) : filteredStudents.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-ink">
            لا توجد سجلات طلاب مطابقة
          </h3>
          <p className="text-sm text-muted mt-1 max-w-md mx-auto">
            لم يتم العثور على طلاب يطابقون معايير البحث الحالية. يمكنك إعادة
            تعيين التصفية أو إضافة طالب جديد.
          </p>
          <div className="flex items-center justify-center gap-3 mt-5">
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 px-4 rounded-xl border border-border-soft text-sm font-bold text-ink hover:bg-canvas inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تعيين البحث</span>
            </button>
            <button
              type="button"
              onClick={onAddStudent}
              className="h-10 px-5 rounded-xl bg-brand-primary text-white text-sm font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة طالب</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                  <th className="py-3.5 px-4 w-14">رقم</th>
                  <th className="py-3.5 px-4 min-w-[200px]">الاسم الثلاثي</th>
                  <th className="py-3.5 px-4">الجوال</th>
                  <th className="py-3.5 px-4">الهوية</th>
                  <th className="py-3.5 px-4">المستوى</th>
                  <th className="py-3.5 px-4 min-w-[170px]">البرنامج</th>
                  <th className="py-3.5 px-4">الحالة</th>
                  <th className="py-3.5 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {filteredStudents.map((stu, idx) => {
                  const fullName = formatFullName(stu);
                  const prog = programs.find((p) => p.id === stu.program_id);
                  const isGrad = stu.status === 'graduated';

                  return (
                    <tr
                      key={stu.id}
                      className="hover:bg-canvas/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 text-sm font-bold text-muted tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(fullName)}
                          </div>
                          <button
                            type="button"
                            onClick={() => onViewStudent(stu.id)}
                            className="text-sm font-bold text-ink hover:text-brand-primary transition-colors text-right"
                          >
                            {fullName}
                          </button>
                        </div>
                      </td>
                      <td
                        dir="ltr"
                        className="py-3.5 px-4 text-sm font-medium text-ink text-right tabular-nums"
                      >
                        {stu.phone}
                      </td>
                      <td
                        dir="ltr"
                        className="py-3.5 px-4 text-sm font-mono text-muted text-right tabular-nums"
                        title="الرقم مخفي للخصوصية"
                      >
                        {maskNationalId(stu.national_id)}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-bold text-brand-navy tabular-nums whitespace-nowrap">
                        المستوى {stu.level_id}
                      </td>
                      <td className="py-3.5 px-4 text-sm text-ink">
                        {prog?.name ?? '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                            isGrad
                              ? 'bg-brand-gold/25 text-brand-navy'
                              : 'bg-att-present-bg text-att-present'
                          }`}
                        >
                          {isGrad ? 'خريج' : 'فعّال'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewStudent(stu.id)}
                            className="h-8 px-2.5 rounded-lg border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>عرض</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditStudent(stu)}
                            className="h-8 px-2.5 rounded-lg border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>
                        </div>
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
