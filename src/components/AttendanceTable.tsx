import React from 'react';
import { Check, X, Clock, FileCheck2 } from 'lucide-react';
import {
  Student,
  AttendanceStatus,
  formatFullName,
  getInitials,
} from '../data/mockData';

export interface AttendanceDraftRow {
  status?: AttendanceStatus;
  note: string;
}

interface AttendanceTableProps {
  students: Student[];
  drafts: Record<string, AttendanceDraftRow>;
  onChangeStatus: (studentId: string, status: AttendanceStatus) => void;
  onChangeNote: (studentId: string, note: string) => void;
}

const STATUS_BUTTONS: {
  value: AttendanceStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    value: 'present',
    label: 'حاضر',
    icon: Check,
    activeClass:
      'bg-att-present text-white border-att-present shadow-xs',
    idleClass:
      'bg-att-present-bg/45 text-att-present border-att-present/25 hover:bg-att-present-bg',
  },
  {
    value: 'absent',
    label: 'غائب',
    icon: X,
    activeClass:
      'bg-att-absent text-white border-att-absent shadow-xs',
    idleClass:
      'bg-att-absent-bg/45 text-att-absent border-att-absent/25 hover:bg-att-absent-bg',
  },
  {
    value: 'late',
    label: 'متأخر',
    icon: Clock,
    activeClass:
      'bg-att-late text-white border-att-late shadow-xs',
    idleClass:
      'bg-att-late-bg/45 text-att-late border-att-late/25 hover:bg-att-late-bg',
  },
  {
    value: 'excused',
    label: 'بعذر',
    icon: FileCheck2,
    activeClass:
      'bg-att-excused text-white border-att-excused shadow-xs',
    idleClass:
      'bg-att-excused-bg/45 text-att-excused border-att-excused/25 hover:bg-att-excused-bg',
  },
];

export const AttendanceTable: React.FC<AttendanceTableProps> = ({
  students,
  drafts,
  onChangeStatus,
  onChangeNote,
}) => {
  if (students.length === 0) {
    return (
      <div className="bg-surface rounded-[20px] border border-border-soft p-10 text-center">
        <p className="text-base font-bold text-ink">
          لا يوجد طلاب في هذه الشعبة
        </p>
        <p className="text-sm text-muted mt-1">
          اختر برنامجاً ومستوىً وشعبة أخرى لعرض قائمة الطلاب وتسجيل حضورهم.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* الجوال: بطاقات كبيرة سهلة اللمس */}
      <div className="md:hidden space-y-3">
        {students.map((student, idx) => {
          const rowDraft = drafts[student.id] ?? { note: '' };
          const fullName = formatFullName(student);
          return (
            <div key={student.id} className="bg-surface rounded-2xl border border-border-soft p-3.5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-canvas text-muted text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <div className="w-10 h-10 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(fullName)}
                </div>
                <p className="text-[15px] font-extrabold text-ink leading-snug min-w-0 break-words">{fullName}</p>
              </div>
              <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={`حالة حضور ${fullName}`}>
                {STATUS_BUTTONS.map((btn) => {
                  const Icon = btn.icon;
                  const isSelected = rowDraft.status === btn.value;
                  return (
                    <button
                      key={btn.value}
                      type="button"
                      onClick={() => onChangeStatus(student.id, btn.value)}
                      aria-pressed={isSelected}
                      className={`min-h-[52px] rounded-xl border text-[12px] font-bold flex flex-col items-center justify-center gap-0.5 active:scale-[0.97] transition-all ${
                        isSelected ? btn.activeClass : btn.idleClass
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{btn.label}</span>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={rowDraft.note}
                onChange={(e) => onChangeNote(student.id, e.target.value)}
                placeholder="ملاحظة (اختياري)"
                className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
              />
            </div>
          );
        })}
      </div>

      {/* الشاشات الكبيرة: جدول */}
    <div className="hidden md:block bg-surface rounded-[20px] border border-border-soft overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
              <th className="py-3.5 px-4 w-14">#</th>
              <th className="py-3.5 px-4 min-w-[210px]">الطالب</th>
              <th className="py-3.5 px-4 min-w-[330px]">حالة الحضور</th>
              <th className="py-3.5 px-4 min-w-[220px]">ملاحظات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft">
            {students.map((student, idx) => {
              const rowDraft = drafts[student.id] ?? { note: '' };
              const fullName = formatFullName(student);

              return (
                <tr
                  key={student.id}
                  className="hover:bg-canvas/40 transition-colors"
                >
                  <td className="py-3.5 px-4 text-sm font-bold text-muted tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(fullName)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">
                          {fullName}
                        </p>
                        <p className="text-[11px] text-muted tabular-nums">
                          {student.phone}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div
                      className="flex flex-wrap items-center gap-2"
                      role="group"
                      aria-label={`حالة حضور ${fullName}`}
                    >
                      {STATUS_BUTTONS.map((btn) => {
                        const Icon = btn.icon;
                        const isSelected = rowDraft.status === btn.value;

                        return (
                          <button
                            key={btn.value}
                            type="button"
                            onClick={() => onChangeStatus(student.id, btn.value)}
                            aria-pressed={isSelected}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                              isSelected ? btn.activeClass : btn.idleClass
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{btn.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <input
                      type="text"
                      value={rowDraft.note}
                      onChange={(e) => onChangeNote(student.id, e.target.value)}
                      placeholder="أضف ملاحظة..."
                      className="w-full h-9 px-3 rounded-xl border border-border-soft bg-canvas/50 text-xs text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none transition-colors"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
};
