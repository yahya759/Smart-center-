import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  CheckCheck,
  Save,
  Download,
  AlertTriangle,
  Calendar,
  Link2,
} from 'lucide-react';
import {
  Student,
  Program,
  TrainingClass,
  AttendanceRecord,
  AttendanceStatus,
  formatFullName,
} from '../data/mockData';
import {
  AttendanceTable,
  AttendanceDraftRow,
} from '../components/AttendanceTable';

interface AttendancePageProps {
  students: Student[];
  programs: Program[];
  classes: TrainingClass[];
  attendanceRecords: AttendanceRecord[];
  initialClassId?: string | null;
  lockedClassId?: string | null; // وضع رابط المدرب: صفحة الحضور لشعبة واحدة فقط
  onCopyLink?: (text: string, msg: string) => void;
  onSaveAttendance: (
    classId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus; note: string }[]
  ) => void;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

function shiftDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export const AttendancePage: React.FC<AttendancePageProps> = ({
  students,
  programs,
  classes,
  attendanceRecords,
  initialClassId,
  lockedClassId,
  onCopyLink,
  onSaveAttendance,
  onShowToast,
}) => {
  const locked = !!lockedClassId;
  const activePrograms = programs.filter((p) => !p.deleted_at);
  const activeClasses = classes.filter((c) => !c.deleted_at);

  const defaultClass =
    activeClasses.find((c) => c.id === (lockedClassId ?? initialClassId)) ?? activeClasses[0];

  const [activeTab, setActiveTab] = useState<'mark' | 'report'>('mark');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    defaultClass?.program_id ?? activePrograms[0]?.id ?? ''
  );
  const [selectedLevel, setSelectedLevel] = useState<number>(
    defaultClass?.level_number ?? 4
  );
  const [selectedClassId, setSelectedClassId] = useState<string>(
    defaultClass?.id ?? ''
  );
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));

  // Sync if user clicked "ابدأ تسجيل الحضور" for a specific class from dashboard
  useEffect(() => {
    if (initialClassId) {
      const cls = activeClasses.find((c) => c.id === initialClassId);
      if (cls) {
        setSelectedProgramId(cls.program_id);
        setSelectedLevel(cls.level_number);
        setSelectedClassId(cls.id);
        setActiveTab('mark');
      }
    }
  }, [initialClassId]);

  const matchingClasses = useMemo(
    () =>
      activeClasses.filter(
        (c) =>
          (!selectedProgramId || c.program_id === selectedProgramId) &&
          (!selectedLevel || c.level_number === selectedLevel)
      ),
    [activeClasses, selectedProgramId, selectedLevel]
  );

  // Keep selectedClassId coherent when program/level filter changes
  useEffect(() => {
    if (
      matchingClasses.length > 0 &&
      !matchingClasses.some((c) => c.id === selectedClassId)
    ) {
      setSelectedClassId(matchingClasses[0].id);
    } else if (matchingClasses.length === 0) {
      setSelectedClassId('');
    }
  }, [matchingClasses, selectedClassId]);

  const classStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          !s.deleted_at &&
          s.status === 'active' &&
          (selectedClassId
            ? s.class_id === selectedClassId
            : s.program_id === selectedProgramId && s.level_id === selectedLevel)
      ),
    [students, selectedClassId, selectedProgramId, selectedLevel]
  );

  // Draft attendance state: nothing selected by default unless already saved for that date & class
  const [drafts, setDrafts] = useState<Record<string, AttendanceDraftRow>>({});

  useEffect(() => {
    const nextDrafts: Record<string, AttendanceDraftRow> = {};
    for (const stu of classStudents) {
      const existing = attendanceRecords.find(
        (a) =>
          !a.deleted_at &&
          a.student_id === stu.id &&
          a.class_id === selectedClassId &&
          a.date === selectedDate
      );
      if (existing) {
        nextDrafts[stu.id] = { status: existing.status, note: existing.note };
      } else {
        nextDrafts[stu.id] = { status: undefined, note: '' };
      }
    }
    setDrafts(nextDrafts);
  }, [classStudents, selectedClassId, selectedDate, attendanceRecords]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: {
        status,
        note: prev[studentId]?.note ?? '',
      },
    }));
  };

  const handleNoteChange = (studentId: string, note: string) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status,
        note,
      },
    }));
  };

  const handleMarkAllPresent = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      for (const stu of classStudents) {
        next[stu.id] = {
          status: 'present',
          note: prev[stu.id]?.note ?? '',
        };
      }
      return next;
    });
  };

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    for (const stu of classStudents) {
      const st = drafts[stu.id]?.status;
      if (st === 'present') present++;
      else if (st === 'absent') absent++;
      else if (st === 'late') late++;
      else if (st === 'excused') excused++;
    }
    return { present, absent, late, excused };
  }, [classStudents, drafts]);

  const handleSave = () => {
    if (!selectedClassId) {
      onShowToast('يرجى اختيار شعبة أولاً لحفظ الحضور', 'error');
      return;
    }

    const entries = classStudents
      .filter((stu) => drafts[stu.id]?.status !== undefined)
      .map((stu) => ({
        studentId: stu.id,
        status: drafts[stu.id].status as AttendanceStatus,
        note: drafts[stu.id]?.note ?? '',
      }));

    if (entries.length === 0) {
      onShowToast('يرجى تحديد حالة حضور لطالب واحد على الأقل', 'error');
      return;
    }

    onSaveAttendance(selectedClassId, selectedDate, entries);
  };

  // Monthly Report State & Computations
  const [reportMonth, setReportMonth] = useState<string>('2026-11');
  const [reportProgramId, setReportProgramId] = useState<string>('all');

  const monthlyReportRows = useMemo(() => {
    return students
      .filter((s) => !s.deleted_at && s.status === 'active')
      .filter((s) =>
        reportProgramId === 'all' ? true : s.program_id === reportProgramId
      )
      .map((stu) => {
        const records = attendanceRecords.filter(
          (a) =>
            !a.deleted_at &&
            a.student_id === stu.id &&
            a.date.startsWith(reportMonth)
        );
        const present = records.filter((r) => r.status === 'present').length;
        const absent = records.filter((r) => r.status === 'absent').length;
        const late = records.filter((r) => r.status === 'late').length;
        const excused = records.filter((r) => r.status === 'excused').length;
        const total = records.length;
        const rate =
          total > 0 ? Math.round(((present + late) / total) * 100) : 100;
        const prog = programs.find((p) => p.id === stu.program_id);
        const cls = classes.find((c) => c.id === stu.class_id);

        return {
          student: stu,
          fullName: formatFullName(stu),
          programName: prog?.name ?? '—',
          className: cls?.name ?? '—',
          present,
          absent,
          late,
          excused,
          total,
          rate,
        };
      })
      .sort((a, b) => b.absent - a.absent);
  }, [students, attendanceRecords, reportMonth, reportProgramId, programs, classes]);

  const handleExportCsv = () => {
    const headers = [
      'الاسم الثلاثي',
      'البرنامج',
      'الشعبة',
      'أيام الحضور',
      'الغياب',
      'التأخير',
      'بعذر',
      'نسبة الحضور %',
    ];
    const lines = monthlyReportRows.map((row) => [
      `"${row.fullName}"`,
      `"${row.programName}"`,
      `"${row.className}"`,
      row.present,
      row.absent,
      row.late,
      row.excused,
      `${row.rate}%`,
    ]);
    const csvContent =
      '\uFEFF' + [headers.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `تقرير-الحضور-${reportMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast('تم تصدير تقرير الحضور الشهري بنجاح');
  };

  return (
    <div className={`space-y-4 sm:space-y-6 ${locked ? 'pb-36 md:pb-0' : ''}`}>
      {/* Page Header + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-ink leading-snug">
            {locked ? `الحضور والغياب — ${defaultClass?.name ?? ''}` : 'الحضور والغياب'}
          </h2>
          <p className="text-sm text-muted mt-1">
            {locked
              ? 'سجّل حضور وغياب طلاب شعبتك لكل حصة ثم اضغط حفظ'
              : 'تسجيل الحضور اليومي للشعب واستعراض التقارير الشهرية للالتزام'}
          </p>
        </div>

        {!locked && onCopyLink && selectedClassId && (
          <button
            type="button"
            onClick={() =>
              onCopyLink(
                `${window.location.origin}${window.location.pathname}#/attend/${activeClasses.find((c) => c.id === selectedClassId)?.attendance_token ?? selectedClassId}`,
                'تم نسخ رابط الحضور، شاركه مع مدرب هذه الشعبة'
              )
            }
            className="h-10 px-4 rounded-full bg-brand-gold hover:bg-brand-gold-hover text-brand-navy text-sm font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <Link2 className="w-4 h-4" />
            <span>نسخ رابط المدرب لهذه الشعبة</span>
          </button>
        )}

        <div className={`items-center gap-1 p-1 bg-surface rounded-xl border border-border-soft self-start sm:self-auto ${locked ? 'hidden' : 'flex'}`}>
          <button
            type="button"
            onClick={() => setActiveTab('mark')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
              activeTab === 'mark'
                ? 'bg-brand-primary text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            تسجيل الحضور
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap ${
              activeTab === 'report'
                ? 'bg-brand-primary text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            تقرير الحضور
          </button>
        </div>
      </div>

      {activeTab === 'mark' || locked ? (
        <>
          {/* Filters */}
          <div className="bg-surface rounded-[20px] border border-border-soft p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <div className={locked ? 'hidden' : ''}>
              <label className="block text-[11px] font-bold text-muted mb-1">
                البرنامج
              </label>
              <select
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              >
                {activePrograms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={locked ? 'hidden' : ''}>
              <label className="block text-[11px] font-bold text-muted mb-1">
                المستوى
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    المستوى {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className={locked ? 'hidden' : ''}>
              <label className="block text-[11px] font-bold text-muted mb-1">
                الشعبة
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              >
                {matchingClasses.length === 0 ? (
                  <option value="">لا توجد شعب لهذا المستوى</option>
                ) : (
                  matchingClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-muted mb-1">
                التاريخ
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
                  className="w-10 h-10 rounded-xl bg-canvas/70 border border-border-soft flex items-center justify-center text-ink hover:border-brand-primary/40 hover:text-brand-primary transition-colors shrink-0"
                  aria-label="اليوم السابق"
                  title="اليوم السابق"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="flex-1 h-10 px-2.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
                  className="w-10 h-10 rounded-xl bg-canvas/70 border border-border-soft flex items-center justify-center text-ink hover:border-brand-primary/40 hover:text-brand-primary transition-colors shrink-0"
                  aria-label="اليوم التالي"
                  title="اليوم التالي"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Summary chips + Quick Actions */}
          <div className={`bg-surface rounded-[20px] border border-border-soft p-4 flex-col md:flex-row md:items-center justify-between gap-4 ${locked ? 'hidden md:flex' : 'flex'}`}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1.5 rounded-full bg-att-present-bg text-att-present text-xs font-extrabold tabular-nums">
                حاضر: {counts.present}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-att-absent-bg text-att-absent text-xs font-extrabold tabular-nums">
                غائب: {counts.absent}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-att-late-bg text-att-late text-xs font-extrabold tabular-nums">
                متأخر: {counts.late}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-att-excused-bg text-att-excused text-xs font-extrabold tabular-nums">
                بعذر: {counts.excused}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleMarkAllPresent}
                disabled={classStudents.length === 0}
                className="h-10 px-4 rounded-xl border border-att-present/35 bg-att-present-bg/40 hover:bg-att-present-bg text-att-present text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <CheckCheck className="w-4 h-4" />
                <span>تحديد الكل حاضر</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={classStudents.length === 0}
                className={`h-10 px-5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap ${locked ? 'hidden md:inline-flex' : 'inline-flex'}`}
              >
                <Save className="w-4 h-4" />
                <span>حفظ الحضور</span>
              </button>
            </div>
          </div>

          {/* Attendance Table */}
          <AttendanceTable
            students={classStudents}
            drafts={drafts}
            onChangeStatus={handleStatusChange}
            onChangeNote={handleNoteChange}
          />

          {/* شريط حفظ ثابت أسفل الشاشة (جوال، رابط المدرب) */}
          {locked && (
            <div
              className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-surface/95 backdrop-blur border-t border-border-soft px-3 pt-2.5"
              style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)' }}
            >
              <div className="flex items-center gap-2 text-[11px] font-extrabold tabular-nums mb-2 justify-center">
                <span className="text-att-present">حاضر {counts.present}</span>
                <span className="text-att-absent">غائب {counts.absent}</span>
                <span className="text-att-late">متأخر {counts.late}</span>
                <span className="text-att-excused">بعذر {counts.excused}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  disabled={classStudents.length === 0}
                  className="h-12 px-4 rounded-xl border border-att-present/35 bg-att-present-bg text-att-present text-sm font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>الكل حاضر</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={classStudents.length === 0}
                  className="flex-1 h-12 rounded-xl bg-brand-primary text-white text-base font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
                >
                  <Save className="w-5 h-5" />
                  <span>حفظ الحضور</span>
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Tab 2: تقرير الحضور الشهري */
        <div className="space-y-4">
          <div className="bg-surface rounded-[20px] border border-border-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted" />
                <input
                  type="month"
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none"
                />
              </div>

              <select
                value={reportProgramId}
                onChange={(e) => setReportProgramId(e.target.value)}
                className="h-10 px-3 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              >
                <option value="all">جميع البرامج</option>
                {activePrograms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-att-absent">
                <AlertTriangle className="w-4 h-4" />
                تمييز أحمر للطلاب بأكثر من 3 غيابات
              </span>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="h-10 px-5 rounded-xl bg-brand-navy hover:bg-brand-primary text-white text-sm font-bold inline-flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>تصدير</span>
            </button>
          </div>

          <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                    <th className="py-3.5 px-4 w-12">#</th>
                    <th className="py-3.5 px-4 min-w-[190px]">الطالب</th>
                    <th className="py-3.5 px-4 min-w-[160px]">البرنامج / الشعبة</th>
                    <th className="py-3.5 px-4">أيام الحضور</th>
                    <th className="py-3.5 px-4">أيام الغياب</th>
                    <th className="py-3.5 px-4">تأخير</th>
                    <th className="py-3.5 px-4">بعذر</th>
                    <th className="py-3.5 px-4">نسبة الحضور</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {monthlyReportRows.map((row, idx) => {
                    const highAbsence = row.absent > 3;

                    return (
                      <tr
                        key={row.student.id}
                        className={
                          highAbsence
                            ? 'bg-att-absent-bg/55 hover:bg-att-absent-bg/80 transition-colors'
                            : 'hover:bg-canvas/40 transition-colors'
                        }
                      >
                        <td className="py-3.5 px-4 text-sm font-bold text-muted tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-bold ${
                                highAbsence ? 'text-att-absent' : 'text-ink'
                              }`}
                            >
                              {row.fullName}
                            </span>
                            {highAbsence && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-att-absent text-white text-[10px] font-bold">
                                <AlertTriangle className="w-3 h-3" />
                                تنبيه غياب
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-muted">
                          <span className="block font-semibold text-ink">
                            {row.programName}
                          </span>
                          <span>{row.className}</span>
                        </td>
                        <td className="py-3.5 px-4 text-sm font-bold text-att-present tabular-nums">
                          {row.present}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-sm font-extrabold tabular-nums ${
                            highAbsence ? 'text-att-absent' : 'text-ink'
                          }`}
                        >
                          {row.absent}
                        </td>
                        <td className="py-3.5 px-4 text-sm font-semibold text-att-late tabular-nums">
                          {row.late}
                        </td>
                        <td className="py-3.5 px-4 text-sm font-semibold text-att-excused tabular-nums">
                          {row.excused}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 rounded-full bg-canvas overflow-hidden border border-border-soft">
                              <div
                                className={`h-full rounded-full ${
                                  highAbsence
                                    ? 'bg-att-absent'
                                    : 'bg-brand-primary'
                                }`}
                                style={{ width: `${row.rate}%` }}
                              />
                            </div>
                            <span
                              className={`text-xs font-extrabold tabular-nums ${
                                highAbsence ? 'text-att-absent' : 'text-ink'
                              }`}
                            >
                              {row.rate}%
                            </span>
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
      )}
    </div>
  );
};
