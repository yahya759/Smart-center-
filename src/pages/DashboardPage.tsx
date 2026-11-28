import React, { useState, useEffect } from 'react';
import {
  Plus,
  Video,
  Clock,
  Pause,
  Play,
  ClipboardCheck,
  Languages,
  Award,
  Briefcase,
  Code2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import {
  Student,
  Teacher,
  Program,
  TrainingClass,
  WEEKLY_ATTENDANCE_MOCK,
  getInitials,
} from '../data/mockData';
import { StatCard } from '../components/StatCard';
import { WeeklyAttendanceChart } from '../components/WeeklyAttendanceChart';
import { AttendanceGauge } from '../components/AttendanceGauge';
import { NavPage } from '../components/Sidebar';

interface DashboardPageProps {
  students: Student[];
  teachers: Teacher[];
  programs: Program[];
  classes: TrainingClass[];
  onNavigate: (page: NavPage) => void;
  onOpenAddStudent: () => void;
  onOpenAddTrainer: () => void;
  onOpenAddProgram: () => void;
  onSelectProgram: (programId: string) => void;
  onStartClassAttendance: (classId: string) => void;
}

const PROGRAM_ICONS: Record<
  Program['icon'],
  React.ComponentType<{ className?: string }>
> = {
  Languages,
  Award,
  Briefcase,
  Code2,
  Sparkles,
  BookOpen,
};

function formatSecondsHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  students,
  teachers,
  programs,
  classes,
  onNavigate,
  onOpenAddStudent,
  onOpenAddTrainer,
  onOpenAddProgram,
  onSelectProgram,
  onStartClassAttendance,
}) => {
  const activeStudentsCount = students.filter(
    (s) => !s.deleted_at && s.status === 'active'
  ).length;
  const activeTeachersCount = teachers.filter((t) => !t.deleted_at).length;
  const graduatesCount = students.filter(
    (s) => !s.deleted_at && s.status === 'graduated'
  ).length;
  const programsCount = programs.filter((p) => !p.deleted_at).length;

  const nextClass = classes.find((c) => !c.deleted_at) ?? classes[0];
  const nextClassTeacher = teachers.find((t) => t.id === nextClass?.teacher_id);

  // Live running session timer (starts at 01:24:08)
  const [elapsedSeconds, setElapsedSeconds] = useState(1 * 3600 + 24 * 60 + 8);
  const [timerRunning, setTimerRunning] = useState(true);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const displayedTeachers = teachers.filter((t) => !t.deleted_at).slice(0, 4);
  const displayedPrograms = programs.filter((p) => !p.deleted_at).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-ink">
            أهلاً ولاء
          </h2>
          <p className="text-sm text-muted mt-1">
            متابعة يومية شاملة للطلاب والمدربين والبرامج ونسب الحضور في المركز
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة طالب</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddTrainer}
            className="h-11 px-5 rounded-full bg-surface border border-border-soft hover:border-brand-primary/40 text-ink text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مدرب</span>
          </button>
        </div>
      </div>

      {/* Four Stat Cards in one row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="الطلاب"
          value={activeStudentsCount}
          subtitle="زيادة عن الشهر الماضي"
          variant="primary"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          title="المدربين"
          value={activeTeachersCount}
          subtitle="زيادة عن الشهر الماضي"
          onClick={() => onNavigate('trainers')}
        />
        <StatCard
          title="الخريجين"
          value={graduatesCount}
          subtitle="زيادة عن الشهر الماضي"
          onClick={() => onNavigate('graduates')}
        />
        <StatCard
          title="البرامج"
          value={programsCount}
          subtitle="زيادة عن الشهر الماضي"
          onClick={() => onNavigate('programs')}
        />
      </div>

      {/* Middle Row: Weekly Attendance + Alerts + Programs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5">
          <WeeklyAttendanceChart data={WEEKLY_ATTENDANCE_MOCK} />
        </div>

        {/* التنبيهات card */}
        <div className="lg:col-span-3 bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-bold text-ink">التنبيهات</h3>
              <span className="text-xs font-bold text-brand-primary">
                الحصة القادمة
              </span>
            </div>

            {nextClass ? (
              <div className="space-y-3">
                <div>
                  <p className="text-lg font-extrabold text-brand-navy leading-snug">
                    {nextClass.name}
                  </p>
                  <p className="text-xs font-semibold text-muted mt-1">
                    المدرب: {nextClassTeacher?.full_name ?? 'غير محدد'}
                  </p>
                </div>

                <div className="rounded-xl bg-canvas p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-ink font-semibold">
                    <span className="text-muted">الوقت:</span>
                    <span className="tabular-nums">10:00 ص - 12:00 م</span>
                  </div>
                  <div className="flex items-center justify-between text-ink font-semibold">
                    <span className="text-muted">القاعة:</span>
                    <span>{nextClass.room}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">لا توجد حصص مجدولة حالياً.</p>
            )}
          </div>

          {nextClass && (
            <button
              type="button"
              onClick={() => onStartClassAttendance(nextClass.id)}
              className="mt-5 w-full h-11 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              <Video className="w-4 h-4" />
              <span>ابدأ تسجيل الحضور</span>
            </button>
          )}
        </div>

        {/* البرامج card */}
        <div className="lg:col-span-4 bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-ink">البرامج</h3>
            <button
              type="button"
              onClick={onOpenAddProgram}
              className="h-8 px-3 rounded-full border border-border-soft hover:border-brand-primary/50 text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>جديد</span>
            </button>
          </div>

          <div className="space-y-2.5 flex-1">
            {displayedPrograms.map((prog) => {
              const Icon = PROGRAM_ICONS[prog.icon] ?? BookOpen;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => onSelectProgram(prog.id)}
                  className="w-full flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-canvas transition-colors text-right"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">
                        {prog.name}
                      </p>
                      <p className="text-[11px] text-muted tabular-nums">
                        {prog.levels_count} مستوى تدريبي
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Trainers + Attendance Gauge + Today's Session Navy Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* المدربين card */}
        <div className="lg:col-span-5 bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold text-ink">المدربين</h3>
            <button
              type="button"
              onClick={onOpenAddTrainer}
              className="h-8 px-3 rounded-full border border-border-soft hover:border-brand-primary/50 text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة مدرب</span>
            </button>
          </div>

          <div className="space-y-3">
            {displayedTeachers.map((teacher) => {
              const isActive = teacher.status === 'active';
              return (
                <div
                  key={teacher.id}
                  className="flex items-center justify-between gap-3 py-1.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-brand-navy text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(teacher.full_name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">
                        {teacher.full_name}
                      </p>
                      <p className="text-xs text-muted truncate">
                        التخصص: {teacher.specialization}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-att-present-bg text-att-present'
                        : 'bg-att-late-bg text-att-late'
                    }`}
                  >
                    {isActive ? 'نشط' : 'في إجازة'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* نسبة الحضور gauge */}
        <div className="lg:col-span-4">
          <AttendanceGauge presentPct={87} latePct={7} absentPct={6} />
        </div>

        {/* Dark Navy Card: حصة اليوم */}
        <div className="lg:col-span-3 rounded-[20px] bg-brand-navy text-white p-5 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle decorative circular wave lines inspired by Donezo's Time Tracker */}
          <div
            className="absolute -left-10 -bottom-12 w-48 h-48 rounded-full border-[14px] border-brand-primary/30 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full border-[14px] border-brand-primary/20 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="text-sm font-bold text-white/90">حصة اليوم</span>
            <Clock className="w-4 h-4 text-brand-gold" />
          </div>

          <div className="relative z-10 my-4 text-center">
            <p className="text-xs text-white/75 mb-1.5 truncate">
              {nextClass?.name ?? 'شعبة المحادثة الصباحية (أ)'}
            </p>
            <div
              dir="ltr"
              className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums tracking-wider text-white"
            >
              {formatSecondsHMS(elapsedSeconds)}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setTimerRunning((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-white text-brand-navy flex items-center justify-center hover:bg-white/90 transition-colors shrink-0"
              aria-label={timerRunning ? 'إيقاف مؤقت' : 'استئناف المؤقت'}
              title={timerRunning ? 'إيقاف مؤقت' : 'استئناف'}
            >
              {timerRunning ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                nextClass && onStartClassAttendance(nextClass.id)
              }
              className="flex-1 h-10 px-4 rounded-full bg-brand-gold hover:bg-brand-gold-hover text-brand-navy text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>سجل الحضور</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
