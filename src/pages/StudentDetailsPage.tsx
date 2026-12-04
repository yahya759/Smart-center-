import React from 'react';
import {
  ArrowRight,
  Pencil,
  Trash2,
  Award,
  CheckCircle2,
  Phone,
  CreditCard,
  BookOpen,
  Layers,
  Calendar,
  FileText,
} from 'lucide-react';
import {
  Student,
  Program,
  TrainingClass,
  EnrollmentRecord,
  AttendanceRecord,
  formatFullName,
  getInitials,
} from '../data/mockData';

interface StudentDetailsPageProps {
  student: Student;
  programs: Program[];
  classes: TrainingClass[];
  enrollments: EnrollmentRecord[];
  attendanceRecords: AttendanceRecord[];
  payments?: { id: string; amount: number; paid_at: string; note: string; method: string }[];
  onBack: () => void;
  onEditStudent: (student: Student) => void;
  onCompleteLevel: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
}

const ATT_LABEL: Record<
  AttendanceRecord['status'],
  { label: string; badgeClass: string }
> = {
  present: { label: 'حاضر', badgeClass: 'bg-att-present-bg text-att-present' },
  absent: { label: 'غائب', badgeClass: 'bg-att-absent-bg text-att-absent' },
  late: { label: 'متأخر', badgeClass: 'bg-att-late-bg text-att-late' },
  excused: { label: 'بعذر', badgeClass: 'bg-att-excused-bg text-att-excused' },
};

export const StudentDetailsPage: React.FC<StudentDetailsPageProps> = ({
  student,
  programs,
  classes,
  enrollments,
  attendanceRecords,
  payments = [],
  onBack,
  onEditStudent,
  onCompleteLevel,
  onDeleteStudent,
}) => {
  const fullName = formatFullName(student);
  const program = programs.find((p) => p.id === student.program_id);
  const studentClass = classes.find((c) => c.id === student.class_id);
  const isGraduated = student.status === 'graduated';

  const studentEnrollments = enrollments.filter(
    (e) => !e.deleted_at && e.student_id === student.id
  );
  const studentAttendance = attendanceRecords
    .filter((a) => !a.deleted_at && a.student_id === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const levelPct = isGraduated
    ? 100
    : Math.round((student.level_id / 12) * 100);

  return (
    <div className="space-y-6">
      {/* Top Back + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-surface border border-border-soft flex items-center justify-center text-ink hover:border-brand-primary/40 hover:text-brand-primary transition-colors"
            aria-label="العودة لقائمة الطلاب"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-extrabold text-ink">{fullName}</h2>
            <p className="text-xs text-muted mt-0.5">
              ملف الطالب الأكاديمي وسجل المستويات والحضور
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onEditStudent(student)}
            className="h-10 px-4 rounded-xl bg-surface border border-border-soft hover:border-brand-primary/40 text-sm font-bold text-ink inline-flex items-center gap-2 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            <span>تعديل البيانات</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('حذف هذا الطالب من القوائم؟')) {
                onDeleteStudent(student.id);
                onBack();
              }
            }}
            className="h-10 px-4 rounded-xl bg-surface border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-sm font-bold text-ink inline-flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>حذف</span>
          </button>

          {student.status === 'active' && (
            <button
              type="button"
              onClick={() => onCompleteLevel(student.id)}
              className="h-10 px-5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {student.level_id === 12
                  ? 'إنهاء المستوى 12 (تخريج)'
                  : 'إنهاء المستوى'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Profile Summary Card */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border-soft">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-navy text-white text-xl font-extrabold flex items-center justify-center shrink-0">
              {getInitials(fullName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-lg font-extrabold text-ink">{fullName}</h3>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                    isGraduated
                      ? 'bg-brand-gold/25 text-brand-navy'
                      : student.status === 'withdrawn'
                      ? 'bg-att-absent-bg text-att-absent'
                      : student.status === 'suspended'
                      ? 'bg-att-late-bg text-att-late'
                      : 'bg-att-present-bg text-att-present'
                  }`}
                >
                  {{ active: 'نشط', graduated: 'خريج', withdrawn: 'منسحب', suspended: 'متوقف', postponed: 'مؤجل', finished: 'أنهى المجموعة' }[student.status]}
                </span>
              </div>
              <p className="text-sm text-muted mt-1">
                {program?.name ?? '—'} ·{' '}
                {isGraduated
                  ? `تاريخ التخرج: ${student.graduated_at}`
                  : `المستوى الحالي: المستوى ${student.level_id}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="bg-canvas/80 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
                <Phone className="w-3.5 h-3.5" />
                <span>الجوال</span>
              </div>
              <p dir="ltr" className="font-bold text-ink text-right tabular-nums">
                {student.phone}
              </p>
            </div>

            <div className="bg-canvas/80 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
                <CreditCard className="w-3.5 h-3.5" />
                <span>رقم الهوية الكامل</span>
              </div>
              <p
                dir="ltr"
                className="font-bold font-mono text-brand-navy text-right tabular-nums"
              >
                {student.national_id}
              </p>
            </div>

            <div className="bg-canvas/80 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
                <Layers className="w-3.5 h-3.5" />
                <span>الشعبة</span>
              </div>
              <p className="font-bold text-ink truncate">
                {studentClass?.name ?? 'غير مسكن بشعبة'}
              </p>
            </div>

            <div className="bg-canvas/80 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>تاريخ التسجيل</span>
              </div>
              <p className="font-bold text-ink tabular-nums">
                {student.registered_at}
              </p>
            </div>
          </div>
        </div>

        {/* Age / fees / result / attendance */}
        {(() => {
          const rem = Math.max(0, (student.fee_total ?? 0) - (student.fee_paid ?? 0));
          const mine = attendanceRecords.filter((r) => !r.deleted_at && r.student_id === student.id);
          const cnt = (st: string) => mine.filter((r) => r.status === st).length;
          return (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm pt-6">
              <div className="bg-canvas/80 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">العمر</p>
                <p className="font-bold text-ink tabular-nums">{student.age ?? '—'}</p>
              </div>
              <div className="bg-canvas/80 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">الرسوم (مدفوع / إجمالي)</p>
                <p className="font-bold text-ink tabular-nums">{student.fee_paid ?? 0} / {student.fee_total ?? 0} ₪</p>
                <p className={`text-xs font-bold mt-0.5 ${rem > 0 ? 'text-att-late' : 'text-att-present'}`}>{rem > 0 ? `متبقي ${rem} ₪` : 'مسدّد بالكامل'}</p>
              </div>
              <div className="bg-canvas/80 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">النتيجة الأكاديمية</p>
                <p className="font-bold text-ink tabular-nums">{student.academic_result != null ? `${student.academic_result}%` : 'لم تُسجّل بعد'}</p>
              </div>
              <div className="bg-canvas/80 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">الحضور والغياب</p>
                <p className="font-bold text-ink tabular-nums">حاضر {cnt('present')} • غائب {cnt('absent')} • متأخر {cnt('late')} • بعذر {cnt('excused')}</p>
              </div>
            </div>
          );
        })()}

        {payments.length > 0 && (
          <div className="mt-5 rounded-2xl border border-border-soft overflow-hidden">
            <p className="px-4 py-2.5 text-sm font-extrabold text-ink bg-canvas/70">سجل الدفعات ({payments.length})</p>
            <ul className="divide-y divide-border-soft max-h-48 overflow-y-auto">
              {[...payments].sort((a, b) => b.paid_at.localeCompare(a.paid_at)).map((p) => (
                <li key={p.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm">
                  <span className="tabular-nums text-muted">{p.paid_at}</span>
                  <span className="text-xs text-muted flex-1 truncate">{p.note || ({ cash: 'نقداً', transfer: 'تحويل', cheque: 'شيك' } as Record<string, string>)[p.method]}</span>
                  <span className={`font-extrabold tabular-nums ${p.amount < 0 ? 'text-att-absent' : 'text-att-present'}`} dir="ltr">{p.amount > 0 ? '+' : ''}{p.amount} ₪</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 12-Level Progress Bar */}
        <div className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-gold" />
              <h4 className="text-sm font-extrabold text-ink">
                شريط التقدم في المستويات (1 إلى 12)
              </h4>
            </div>
            <span className="text-sm font-extrabold text-brand-primary tabular-nums">
              {levelPct}%
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
            {Array.from({ length: 12 }, (_, idx) => {
              const lvl = idx + 1;
              const isCompleted = isGraduated || lvl < student.level_id;
              const isCurrent = !isGraduated && lvl === student.level_id;

              return (
                <div
                  key={lvl}
                  className={`rounded-xl py-2 px-1 text-center border transition-colors ${
                    isCompleted
                      ? 'bg-brand-primary text-white border-brand-primary'
                      : isCurrent
                      ? 'bg-brand-gold/25 text-brand-navy border-brand-gold font-extrabold'
                      : 'bg-canvas text-muted border-border-soft'
                  }`}
                >
                  <span className="block text-xs font-bold tabular-nums">
                    {lvl}
                  </span>
                  <span className="block text-[10px] mt-0.5">
                    {isCompleted ? 'مكتمل' : isCurrent ? 'الحالي' : 'قادم'}
                  </span>
                </div>
              );
            })}
          </div>

          {student.notes && (
            <div className="mt-5 p-3.5 rounded-xl bg-canvas flex items-start gap-2.5 text-sm">
              <FileText className="w-4 h-4 text-muted mt-0.5 shrink-0" />
              <div>
                <span className="font-bold text-ink">ملاحظات: </span>
                <span className="text-muted">{student.notes}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Tables: Enrollment History & Attendance History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrollment History */}
        <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
          <div className="px-5 py-4 border-b border-border-soft flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-primary" />
            <h4 className="text-base font-bold text-ink">سجل التسجيل والمستويات</h4>
          </div>

          {studentEnrollments.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">
              تم تسجيل الطالب في المستوى {student.level_id} بتاريخ{' '}
              <span className="tabular-nums">{student.registered_at}</span>.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                    <th className="py-3 px-4">المستوى</th>
                    <th className="py-3 px-4">تاريخ البدء</th>
                    <th className="py-3 px-4">تاريخ الإنهاء</th>
                    <th className="py-3 px-4">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft text-sm">
                  {studentEnrollments.map((enr) => (
                    <tr key={enr.id}>
                      <td className="py-3 px-4 font-bold text-ink tabular-nums">
                        المستوى {enr.level_number}
                      </td>
                      <td className="py-3 px-4 text-muted tabular-nums">
                        {enr.enrolled_at}
                      </td>
                      <td className="py-3 px-4 text-muted tabular-nums">
                        {enr.completed_at ?? '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            enr.status === 'completed'
                              ? 'bg-att-present-bg text-att-present'
                              : 'bg-brand-primary/10 text-brand-primary'
                          }`}
                        >
                          {enr.status === 'completed' ? 'مكتمل' : 'قيد الدراسة'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Attendance History */}
        <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
          <div className="px-5 py-4 border-b border-border-soft flex items-center justify-between">
            <h4 className="text-base font-bold text-ink">سجل الحضور والغياب</h4>
            <span className="text-xs text-muted tabular-nums">
              {studentAttendance.length} سجل
            </span>
          </div>

          {studentAttendance.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">
              لا توجد سجلات حضور مسجلة لهذا الطالب حتى الآن.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                    <th className="py-3 px-4">التاريخ</th>
                    <th className="py-3 px-4">الحالة</th>
                    <th className="py-3 px-4">ملاحظة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft text-sm">
                  {studentAttendance.map((att) => {
                    const meta = ATT_LABEL[att.status];
                    return (
                      <tr key={att.id}>
                        <td className="py-3 px-4 font-semibold text-ink tabular-nums">
                          {att.date}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted">
                          {att.note || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
