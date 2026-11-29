import React, { useState } from 'react';
import { Plus, Search, Pencil, Phone, Layers, Link2, Eye as EyeIcon } from 'lucide-react';
import { Teacher, TrainingClass, AttendanceRecord, getInitials } from '../data/mockData';
import { ClassObservation, TrainerEvaluation, StaffAttendance, staffMonthSummary, monthKey, fmtMoney, todayISO } from '../data/extended';
import { Modal, Field, inputCls, btnPrimary, Bar } from '../components/ui';

interface TrainersPageProps {
  teachers: Teacher[];
  classes: TrainingClass[];
  onAddTrainer: () => void;
  onEditTrainer: (trainer: Teacher) => void;
  trainerEvals: TrainerEvaluation[];
  observations: ClassObservation[];
  staffAttendance: StaffAttendance[];
  workDays: number;
  attendanceRecords: AttendanceRecord[];
  onAddObservation: (o: Omit<ClassObservation, 'id'>) => void;
  onCopyLink: (text: string, msg: string) => void;
}

export const TrainersPage: React.FC<TrainersPageProps> = ({
  teachers,
  classes,
  onAddTrainer,
  onEditTrainer,
  trainerEvals,
  observations,
  staffAttendance,
  workDays,
  attendanceRecords,
  onAddObservation,
  onCopyLink,
}) => {
  const [obsFor, setObsFor] = useState<Teacher | null>(null);
  const [obsClass, setObsClass] = useState('');
  const [obsScore, setObsScore] = useState('');
  const [obsNotes, setObsNotes] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'on_leave'>('all');

  const filtered = teachers
    .filter((t) => !t.deleted_at)
    .filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          t.full_name.toLowerCase().includes(q) ||
          t.specialization.toLowerCase().includes(q) ||
          t.phone.includes(q)
        );
      }
      return true;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">إدارة المدربين</h2>
          <p className="text-sm text-muted mt-1">
            طاقم التدريب والتخصصات والشعب المسندة لكل مدرب
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTrainer}
          className="h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مدرب</span>
        </button>
      </div>

      {/* Search + Status filter */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المدرب، التخصص، أو رقم الجوال..."
            className="w-full h-10 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-canvas rounded-xl border border-border-soft">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'active', label: 'نشط' },
              { id: 'on_leave', label: 'في إجازة' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-surface text-brand-primary shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-12 text-center">
          <p className="text-base font-bold text-ink">
            لا يوجد مدربين مطابقين للبحث
          </p>
          <p className="text-sm text-muted mt-1">
            جرّب تعديل كلمات البحث أو إضافة مدرب جديد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((teacher) => {
            const teacherClasses = classes.filter(
              (c) => !c.deleted_at && c.teacher_id === teacher.id
            );
            const isActive = teacher.status === 'active';

            return (
              <div
                key={teacher.id}
                className="bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between gap-4 hover:border-brand-primary/30 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-brand-navy text-white font-bold text-sm flex items-center justify-center shrink-0">
                        {getInitials(teacher.full_name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-ink truncate">
                          {teacher.full_name}
                        </h3>
                        <p className="text-xs font-semibold text-brand-primary mt-0.5">
                          التخصص: {teacher.specialization}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-att-present-bg text-att-present'
                          : 'bg-att-late-bg text-att-late'
                      }`}
                    >
                      {isActive ? 'نشط' : 'في إجازة'}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border-soft space-y-2 text-xs">
                    <div className="flex items-center justify-between text-ink">
                      <span className="text-muted inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        رقم الجوال
                      </span>
                      <span dir="ltr" className="font-bold tabular-nums">
                        {teacher.phone}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2 text-ink">
                      <span className="text-muted inline-flex items-center gap-1.5 shrink-0">
                        <Layers className="w-3.5 h-3.5" />
                        الشعب ({teacherClasses.length})
                      </span>
                      <span className="font-semibold text-left">
                        {teacherClasses.length > 0
                          ? teacherClasses.map((c) => c.name).join('، ')
                          : 'لا توجد شعب مسندة'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border-soft space-y-2.5 text-xs">
                    {(() => {
                      const evs = trainerEvals.filter((e) => e.teacher_id === teacher.id);
                      const rating = evs.length ? evs.reduce((a, e) => a + e.score, 0) / evs.length : null;
                      const obs = observations.filter((o) => o.teacher_id === teacher.id);
                      const obsAvg = obs.length ? Math.round(obs.reduce((a, o) => a + o.score, 0) / obs.length) : null;
                      const sm = staffMonthSummary(teacher, staffAttendance, monthKey(todayISO()), workDays);
                      const commit = sm.commitment ?? teacher.commitment_pct ?? 0;
                      const hours = teacherClasses.reduce((a, c) => a + (c.completed_hours ?? 0), 0);
                      const ids = new Set(teacherClasses.map((c) => c.id));
                      const recs = attendanceRecords.filter((r) => !r.deleted_at && ids.has(r.class_id));
                      const perf = recs.length
                        ? Math.round((recs.filter((r) => r.status === 'present' || r.status === 'late').length / recs.length) * 100)
                        : null;
                      return (
                        <>
                          <div className="flex justify-between"><span className="text-muted">الساعات التدريبية</span><span className="font-bold tabular-nums">{hours} ساعة</span></div>
                          <div>
                            <div className="flex justify-between mb-1"><span className="text-muted">الالتزام بالدوام</span><span className="font-bold tabular-nums">{commit}%</span></div>
                            <Bar pct={commit} tone="good" />
                          </div>
                          <div className="flex justify-between"><span className="text-muted">تقييم الطلاب</span><span className="font-bold tabular-nums">{rating != null ? `${rating.toFixed(1)} / 5 (${evs.length})` : 'لا تقييمات'}</span></div>
                          <div className="flex justify-between"><span className="text-muted">الأداء الأكاديمي (حضور طلابه)</span><span className="font-bold tabular-nums">{perf != null ? `${perf}%` : '—'}</span></div>
                          <div className="flex justify-between"><span className="text-muted">الزيارات الصفية</span><span className="font-bold tabular-nums">{obs.length ? `${obs.length} • متوسط ${obsAvg}` : 'لا زيارات'}</span></div>
                          <div className="flex justify-between"><span className="text-muted">المستحقات هذا الشهر</span><span className="font-bold tabular-nums">{fmtMoney(sm.due)}</span></div>
                        </>
                      );
                    })()}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onCopyLink(`${window.location.origin}${window.location.pathname}#/rate/${teacher.id}`, 'تم نسخ رابط تقييم المدرب')}
                    className="h-9 px-3 rounded-xl border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>رابط تقييم الطلاب</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setObsFor(teacher); setObsClass(teacherClasses[0]?.id ?? ''); }}
                    className="h-9 px-3 rounded-xl border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors"
                  >
                    <EyeIcon className="w-3.5 h-3.5" />
                    <span>زيارة صفية</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditTrainer(teacher)}
                    className="h-9 px-3.5 rounded-xl border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>تعديل البيانات</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!obsFor} onClose={() => setObsFor(null)} title={`زيارة صفية — ${obsFor?.full_name ?? ''}`}>
        <div className="space-y-3">
          <Field label="الشعبة">
            <select className={inputCls} value={obsClass} onChange={(e) => setObsClass(e.target.value)}>
              {classes.filter((c) => !c.deleted_at && c.teacher_id === obsFor?.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="التقييم (من 100)"><input className={inputCls} type="number" min={0} max={100} value={obsScore} onChange={(e) => setObsScore(e.target.value)} /></Field>
          <Field label="ملاحظات"><input className={inputCls} value={obsNotes} onChange={(e) => setObsNotes(e.target.value)} /></Field>
          <button
            type="button"
            className={btnPrimary}
            disabled={!obsClass || obsScore === ''}
            onClick={() => {
              if (!obsFor) return;
              onAddObservation({ teacher_id: obsFor.id, class_id: obsClass, date: todayISO(), score: Math.min(100, Math.max(0, Number(obsScore))), observer: 'الإدارة الأكاديمية', notes: obsNotes });
              setObsScore(''); setObsNotes(''); setObsFor(null);
            }}
          >
            حفظ الزيارة
          </button>
        </div>
      </Modal>
    </div>
  );
};
