import React, { useState } from 'react';
import { Plus, Search, Pencil, ClipboardCheck, MapPin, Clock, Link2 } from 'lucide-react';
import {
  TrainingClass,
  Program,
  Teacher,
  Student,
} from '../data/mockData';

interface ClassesPageProps {
  classes: TrainingClass[];
  programs: Program[];
  teachers: Teacher[];
  students: Student[];
  onAddClass: () => void;
  onEditClass: (cls: TrainingClass) => void;
  onOpenAttendance: (classId: string) => void;
  onCopyLink: (text: string, msg: string) => void;
}

export const ClassesPage: React.FC<ClassesPageProps> = ({
  classes,
  programs,
  teachers,
  students,
  onAddClass,
  onEditClass,
  onOpenAttendance,
  onCopyLink,
}) => {
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('all');

  const activePrograms = programs.filter((p) => !p.deleted_at);
  const filtered = classes
    .filter((c) => !c.deleted_at)
    .filter((c) => {
      if (programFilter !== 'all' && c.program_id !== programFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const progName =
          programs.find((p) => p.id === c.program_id)?.name.toLowerCase() ?? '';
        const teacherName =
          teachers.find((t) => t.id === c.teacher_id)?.full_name.toLowerCase() ?? '';
        return (
          c.name.toLowerCase().includes(q) ||
          progName.includes(q) ||
          teacherName.includes(q)
        );
      }
      return true;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">الشعب التدريبية</h2>
          <p className="text-sm text-muted mt-1">
            جدول الشعب، المستويات، المدربين المسؤولين، وسعة القاعات
          </p>
        </div>

        <button
          type="button"
          onClick={onAddClass}
          className="h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة شعبة</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الشعبة، البرنامج، أو المدرب..."
            className="w-full h-10 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>

        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
        >
          <option value="all">جميع البرامج</option>
          {activePrograms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                <th className="py-3.5 px-4 min-w-[200px]">المجموعة</th>
                <th className="py-3.5 px-4 min-w-[170px]">البرنامج</th>
                <th className="py-3.5 px-4">المستوى</th>
                <th className="py-3.5 px-4 min-w-[160px]">المدرب</th>
                <th className="py-3.5 px-4 min-w-[230px]">الجدول والقاعة</th>
                <th className="py-3.5 px-4">الطلاب</th>
                <th className="py-3.5 px-4 min-w-[170px]">المدة والساعات</th>
                <th className="py-3.5 px-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {filtered.map((cls) => {
                const prog = programs.find((p) => p.id === cls.program_id);
                const teacher = teachers.find((t) => t.id === cls.teacher_id);
                const enrolledCount = students.filter(
                  (s) => !s.deleted_at && s.status === 'active' && s.class_id === cls.id
                ).length;

                return (
                  <tr
                    key={cls.id}
                    className="hover:bg-canvas/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-sm font-extrabold text-ink">
                      {cls.name}
                      {cls.group_no && <span className="block text-[11px] font-semibold text-muted mt-0.5">رقم المجموعة: {cls.group_no}</span>}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-ink">
                      {prog?.name ?? '—'}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-bold text-brand-primary tabular-nums whitespace-nowrap">
                      المستوى {cls.level_number}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-ink">
                      {teacher?.full_name ?? '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted space-y-1">
                      <div className="flex items-center gap-1.5 text-ink font-medium">
                        <Clock className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        <span>{cls.schedule}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{cls.room}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm font-bold text-ink tabular-nums">
                      {enrolledCount} / {cls.max_capacity}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted space-y-1">
                      <div className="tabular-nums text-ink font-medium">{cls.start_date ?? '—'} ← {cls.end_date ?? '—'}</div>
                      <div className="tabular-nums">منجز {cls.completed_hours ?? 0} / {cls.total_hours ?? 0} ساعة • متبقي {Math.max(0, (cls.total_hours ?? 0) - (cls.completed_hours ?? 0))}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenAttendance(cls.id)}
                          className="h-8 px-2.5 rounded-lg bg-brand-primary/10 hover:bg-brand-primary hover:text-white text-brand-primary text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>الحضور</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onCopyLink(`${window.location.origin}${window.location.pathname}#/attend/${cls.attendance_token ?? cls.id}`, 'تم نسخ رابط الحضور، أرسله للمدرب')}
                          className="h-8 px-2.5 rounded-lg border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>رابط المدرب</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditClass(cls)}
                          className="h-8 px-2.5 rounded-lg border border-border-soft hover:border-brand-primary/40 text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors"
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
    </div>
  );
};
