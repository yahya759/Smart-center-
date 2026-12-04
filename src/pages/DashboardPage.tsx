import React from 'react';
import {
  Plus,
  Video,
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
  AttendanceRecord,
  getInitials,
} from '../data/mockData';
import { StatCard } from '../components/StatCard';
import { WeeklyAttendanceChart } from '../components/WeeklyAttendanceChart';
import { AttendanceGauge } from '../components/AttendanceGauge';
import { NavPage } from '../components/Sidebar';

interface DashboardPageProps {
  attendanceRecords: AttendanceRecord[];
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

export const DashboardPage: React.FC<DashboardPageProps> = ({
  attendanceRecords,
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

  // ===== الحضور الأسبوعي الحقيقي (السبت ← الجمعة للأسبوع الحالي) =====
  const DAY_NAMES = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const now = new Date();
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 1) % 7)); // السبت
  const todayStr = iso(now);
  const liveRecords = attendanceRecords.filter((r) => !r.deleted_at);
  const weeklyData = DAY_NAMES.map((day, i) => {
    const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
    const ds = iso(d);
    const rs = liveRecords.filter((r) => r.date === ds);
    const attended = rs.filter((r) => r.status === 'present' || r.status === 'late').length;
    return { day, rate: rs.length ? Math.round((attended / rs.length) * 100) : 0, count: attended, isToday: ds === todayStr };
  });

  // ===== نسبة الحضور (آخر 30 يوماً) =====
  const since = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30));
  const recent = liveRecords.filter((r) => r.date >= since);
  const pct = (n: number) => (recent.length ? Math.round((n / recent.length) * 100) : 0);
  const presentPct = pct(recent.filter((r) => r.status === 'present').length);
  const latePct = pct(recent.filter((r) => r.status === 'late').length);
  const absentPct = recent.length ? Math.max(0, 100 - presentPct - latePct) : 0;

  const nextClass = classes.find((c) => !c.deleted_at) ?? classes[0];
  const nextClassTeacher = teachers.find((t) => t.id === nextClass?.teacher_id);

  const displayedTeachers = teachers.filter((t) => !t.deleted_at).slice(0, 4);
  const displayedPrograms = programs.filter((p) => !p.deleted_at).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-ink">
            أهلاً بك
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
        <div className="smc-rise" style={{ ['--d' as string]: '0ms' }}>
        <StatCard
          title="الطلاب"
          value={activeStudentsCount}
          subtitle="طالب نشط حالياً"
          variant="primary"
          onClick={() => onNavigate('students')}
        />
        </div>
        <div className="smc-rise" style={{ ['--d' as string]: '70ms' }}>
        <StatCard
          title="المدربين"
          value={activeTeachersCount}
          subtitle="مدرب فعّال"
          onClick={() => onNavigate('trainers')}
        />
        </div>
        <div className="smc-rise" style={{ ['--d' as string]: '140ms' }}>
        <StatCard
          title="الخريجين"
          value={graduatesCount}
          subtitle="طالب خريج"
          onClick={() => onNavigate('graduates')}
        />
        </div>
        <div className="smc-rise" style={{ ['--d' as string]: '210ms' }}>
        <StatCard
          title="البرامج"
          value={programsCount}
          subtitle="برنامج تدريبي"
          onClick={() => onNavigate('programs')}
        />
        </div>
      </div>

      {/* Middle Row: Weekly Attendance + Alerts + Programs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div style={{ ['--d' as string]: '300ms' }} className="smc-rise lg:col-span-5">
          <WeeklyAttendanceChart data={weeklyData} />
        </div>

        {/* التنبيهات card */}
        <div style={{ ['--d' as string]: '380ms' }} className="smc-rise lg:col-span-3 bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between">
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
        <div style={{ ['--d' as string]: '460ms' }} className="smc-rise lg:col-span-4 bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between">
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
        <div style={{ ['--d' as string]: '540ms' }} className="smc-rise lg:col-span-5 bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between">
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
        <div style={{ ['--d' as string]: '620ms' }} className="smc-rise lg:col-span-4">
          <AttendanceGauge presentPct={presentPct} latePct={latePct} absentPct={absentPct} />
        </div>
      </div>
    </div>
  );
};
