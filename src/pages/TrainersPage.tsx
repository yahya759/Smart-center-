import React, { useState } from 'react';
import { Plus, Search, Pencil, Phone, Layers, Link2, Eye as EyeIcon, Star, ChevronDown, MessageSquareText } from 'lucide-react';
import { Teacher, TrainingClass, AttendanceRecord, Student, getInitials } from '../data/mockData';
import {
  ClassObservation,
  TrainerEvaluation,
  StaffAttendance,
  staffMonthSummary,
  monthKey,
  fmtMoney,
  todayISO,
} from '../data/extended';
import { Modal, Field, Tabs, inputCls, btnPrimary, Bar } from '../components/ui';

interface TrainersPageProps {
  teachers: Teacher[];
  classes: TrainingClass[];
  students: Student[];
  onAddTrainer: () => void;
  onEditTrainer: (trainer: Teacher) => void;
  trainerEvals: TrainerEvaluation[];
  observations: ClassObservation[];
  staffAttendance: StaffAttendance[];
  workDays: number;
  attendanceRecords: AttendanceRecord[];
  onAddObservation: (o: Omit<ClassObservation, 'id'>) => void;
  onCopyLink: (text: string, msg: string) => void;
  canSeeMoney?: boolean;
}

const Stars: React.FC<{ value: number; size?: string }> = ({ value, size = 'w-4 h-4' }) => (
  <span className="inline-flex gap-0.5" dir="ltr" aria-label={`${value} من 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-brand-gold text-brand-gold' : 'text-border-soft'}`} />
    ))}
  </span>
);

export const TrainersPage: React.FC<TrainersPageProps> = ({
  teachers,
  classes,
  students,
  onAddTrainer,
  onEditTrainer,
  trainerEvals,
  observations,
  staffAttendance,
  workDays,
  attendanceRecords,
  onAddObservation,
  onCopyLink,
  canSeeMoney = true,
}) => {
  const [obsFor, setObsFor] = useState<Teacher | null>(null);
  const [obsClass, setObsClass] = useState('');
  const [obsScore, setObsScore] = useState('');
  const [obsNotes, setObsNotes] = useState('');
  const [reviewsFor, setReviewsFor] = useState<Teacher | null>(null);
  const [reviewTab, setReviewTab] = useState('students');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'on_leave'>('all');

  const filtered = teachers
    .filter((t) => !t.deleted_at)
    .filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return t.full_name.toLowerCase().includes(q) || t.specialization.toLowerCase().includes(q) || t.phone.includes(q);
      }
      return true;
    });

  const className = (id: string) => classes.find((c) => c.id === id)?.name ?? '—';

  // مودال التقييمات
  const rEvals = reviewsFor ? trainerEvals.filter((e) => e.teacher_id === reviewsFor.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const rAvg = rEvals.length ? rEvals.reduce((a, e) => a + e.score, 0) / rEvals.length : 0;
  const rObs = reviewsFor ? observations.filter((o) => o.teacher_id === reviewsFor.id).sort((a, b) => b.date.localeCompare(a.date)) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">إدارة المدربين</h2>
          <p className="text-sm text-muted mt-1">طاقم التدريب والتقييمات والشعب المسندة لكل مدرب</p>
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

      <div className="bg-surface rounded-[20px] border border-border-soft p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المدرب أو التخصص..."
            className="w-full h-10 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-canvas rounded-xl border border-border-soft">
          {([{ id: 'all', label: 'الكل' }, { id: 'active', label: 'نشط' }, { id: 'on_leave', label: 'في إجازة' }] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === tab.id ? 'bg-surface text-brand-primary shadow-xs' : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-12 text-center">
          <p className="text-base font-bold text-ink">لا يوجد مدربين مطابقين للبحث</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4">
          {filtered.map((teacher) => {
            const tClasses = classes.filter((c) => !c.deleted_at && c.teacher_id === teacher.id);
            const ids = new Set(tClasses.map((c) => c.id));
            const studentCount = students.filter((s) => !s.deleted_at && s.status === 'active' && s.class_id && ids.has(s.class_id)).length;
            const evs = trainerEvals.filter((e) => e.teacher_id === teacher.id);
            const rating = evs.length ? evs.reduce((a, e) => a + e.score, 0) / evs.length : null;
            const obs = observations.filter((o) => o.teacher_id === teacher.id);
            const obsAvg = obs.length ? Math.round(obs.reduce((a, o) => a + o.score, 0) / obs.length) : null;
            const hours = tClasses.reduce((a, c) => a + (c.completed_hours ?? 0), 0);
            const recs = attendanceRecords.filter((r) => !r.deleted_at && ids.has(r.class_id));
            const studentsAtt = recs.length ? Math.round((recs.filter((r) => r.status === 'present' || r.status === 'late').length / recs.length) * 100) : null;
            const sm = staffMonthSummary(teacher, staffAttendance, monthKey(todayISO()), workDays);
            const commit = sm.commitment;
            const isActive = teacher.status === 'active';

            return (
              <div key={teacher.id} className="bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col gap-4 hover:border-brand-primary/30 transition-colors">
                {/* الرأس */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-brand-navy text-white font-extrabold text-lg flex items-center justify-center shrink-0">
                      {getInitials(teacher.full_name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-extrabold text-ink truncate">{teacher.full_name}</h3>
                      <p className="text-xs text-brand-primary font-semibold truncate">{teacher.specialization || 'بدون تخصص'}</p>
                      {teacher.phone && (
                        <p className="text-xs text-muted mt-0.5 inline-flex items-center gap-1 tabular-nums" dir="ltr">
                          <Phone className="w-3 h-3" /> {teacher.phone}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold ${isActive ? 'bg-att-present-bg text-att-present' : 'bg-att-late-bg text-att-late'}`}>
                    {isActive ? 'نشط' : 'في إجازة'}
                  </span>
                </div>

                {/* ملخص سريع */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-canvas/70 p-3 text-center">
                    <p className="text-2xl font-extrabold text-ink tabular-nums">{tClasses.length}</p>
                    <p className="text-[11px] text-muted font-semibold">شعبة</p>
                  </div>
                  <div className="rounded-xl bg-canvas/70 p-3 text-center">
                    <p className="text-2xl font-extrabold text-ink tabular-nums">{studentCount}</p>
                    <p className="text-[11px] text-muted font-semibold">طالب</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setReviewsFor(teacher); setReviewTab('students'); }}
                    className="rounded-xl bg-brand-gold/20 hover:bg-brand-gold/35 p-3 text-center transition-colors"
                    aria-label="عرض التقييمات"
                  >
                    <p className="text-2xl font-extrabold text-brand-navy tabular-nums">{rating != null ? rating.toFixed(1) : '—'}</p>
                    <p className="text-[11px] text-brand-navy/70 font-semibold">{evs.length ? `${evs.length} تقييم` : 'لا تقييمات'}</p>
                  </button>
                </div>

                {/* المؤشرات */}
                <div className="space-y-2.5 text-sm">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-muted">الالتزام بالدوام (هذا الشهر)</span>
                      <span className="font-bold tabular-nums">{commit != null ? `${commit}%` : 'لا سجلات'}</span>
                    </div>
                    <Bar pct={commit ?? 0} tone="good" />
                  </div>
                  <div className="flex justify-between"><span className="text-muted">حضور طلابه</span><span className="font-bold tabular-nums">{studentsAtt != null ? `${studentsAtt}%` : '—'}</span></div>
                  <div className="flex justify-between"><span className="text-muted">الساعات التدريبية</span><span className="font-bold tabular-nums">{hours ? `${hours} ساعة` : '—'}</span></div>
                  <div className="flex justify-between"><span className="text-muted">تقييم الحصص</span><span className="font-bold tabular-nums">{obs.length ? `${obs.length} • متوسط ${obsAvg}` : 'لا تقييمات حصص'}</span></div>
                  {canSeeMoney && <div className="flex justify-between"><span className="text-muted">المستحقات هذا الشهر</span><span className="font-bold tabular-nums">{teacher.monthly_salary ? fmtMoney(sm.due) : 'الراتب لم يُحدد'}</span></div>}
                </div>

                {/* الشعب (قابلة للطي) */}
                <details className="group rounded-xl border border-border-soft">
                  <summary className="flex items-center justify-between gap-2 px-3.5 py-2.5 cursor-pointer list-none text-sm font-bold text-ink">
                    <span className="inline-flex items-center gap-2"><Layers className="w-4 h-4 text-muted" /> الشعب المسندة ({tClasses.length})</span>
                    <ChevronDown className="w-4 h-4 text-muted transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="divide-y divide-border-soft border-t border-border-soft max-h-64 overflow-y-auto">
                    {tClasses.length === 0 && <li className="px-3.5 py-3 text-xs text-muted">لا توجد شعب مسندة</li>}
                    {tClasses.map((c) => {
                      const n = students.filter((s) => !s.deleted_at && s.status === 'active' && s.class_id === c.id).length;
                      return (
                        <li key={c.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-ink break-words">{c.name}</p>
                            {c.group_no && <p className="text-[11px] text-muted">{c.group_no}</p>}
                          </div>
                          <span className="shrink-0 text-xs font-bold text-brand-navy bg-brand-gold/25 px-2.5 py-1 rounded-full tabular-nums">{n} طالب</span>
                        </li>
                      );
                    })}
                  </ul>
                </details>

                {/* الأزرار */}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => { setReviewsFor(teacher); setReviewTab('students'); }} className={actBtn}>
                    <MessageSquareText className="w-4 h-4" /> التقييمات
                  </button>
                  <button type="button" onClick={() => { setObsFor(teacher); setObsClass(tClasses[0]?.id ?? ''); }} className={actBtn}>
                    <EyeIcon className="w-4 h-4" /> تقييم حصة
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyLink(`${window.location.origin}${window.location.pathname}#/rate/${teacher.id}`, 'تم نسخ رابط تقييم المدرب')}
                    className={actBtn}
                  >
                    <Link2 className="w-4 h-4" /> رابط التقييم
                  </button>
                  <button type="button" onClick={() => onEditTrainer(teacher)} className={actBtn}>
                    <Pencil className="w-4 h-4" /> تعديل
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* مودال التقييمات التفصيلية */}
      <Modal open={!!reviewsFor} onClose={() => setReviewsFor(null)} title={`تقييمات ${reviewsFor?.full_name ?? ''}`}>
        <div className="space-y-4">
          <Tabs
            tabs={[{ id: 'students', label: `تقييم الطلاب (${rEvals.length})` }, { id: 'visits', label: `تقييم الحصص (${rObs.length})` }]}
            active={reviewTab}
            onChange={setReviewTab}
          />

          {reviewTab === 'students' && (
            <>
              {rEvals.length === 0 ? (
                <p className="text-sm text-muted py-6 text-center">لا توجد تقييمات بعد. شارك رابط التقييم مع الطلاب.</p>
              ) : (
                <>
                  <div className="flex items-center gap-4 rounded-2xl bg-canvas/70 p-4">
                    <div className="text-center">
                      <p className="text-4xl font-extrabold text-brand-navy tabular-nums">{rAvg.toFixed(1)}</p>
                      <Stars value={rAvg} />
                      <p className="text-[11px] text-muted mt-1">{rEvals.length} تقييم</p>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {[5, 4, 3, 2, 1].map((n) => {
                        const c = rEvals.filter((e) => e.score === n).length;
                        return (
                          <div key={n} className="flex items-center gap-2 text-xs">
                            <span className="w-4 tabular-nums text-muted">{n}</span>
                            <div className="flex-1"><Bar pct={(c / rEvals.length) * 100} tone="warn" /></div>
                            <span className="w-5 tabular-nums text-left">{c}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <ul className="space-y-2.5 max-h-80 overflow-y-auto">
                    {rEvals.map((e) => (
                      <li key={e.id} className="rounded-xl border border-border-soft p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <Stars value={e.score} size="w-3.5 h-3.5" />
                          <span className="text-[11px] text-muted tabular-nums">{e.date}</span>
                        </div>
                        <p className={`text-sm mt-2 leading-relaxed ${e.comment ? 'text-ink' : 'text-muted italic'}`}>
                          {e.comment || 'بدون تعليق'}
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}

          {reviewTab === 'visits' && (
            <>
              {rObs.length === 0 ? (
                <p className="text-sm text-muted py-6 text-center">لا توجد تقييمات حصص مسجلة.</p>
              ) : (
                <ul className="space-y-2.5 max-h-96 overflow-y-auto">
                  {rObs.map((o) => (
                    <li key={o.id} className="rounded-xl border border-border-soft p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-brand-navy tabular-nums">{o.score}/100</span>
                        <span className="text-[11px] text-muted tabular-nums">{o.date}</span>
                      </div>
                      <p className="text-xs text-muted mt-1">{className(o.class_id)} • {o.observer || '—'}</p>
                      <p className={`text-sm mt-2 leading-relaxed ${o.notes ? 'text-ink' : 'text-muted italic'}`}>{o.notes || 'بدون ملاحظات'}</p>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* مودال تقييم الحصة */}
      <Modal open={!!obsFor} onClose={() => setObsFor(null)} title={`تقييم حصة — ${obsFor?.full_name ?? ''}`}>
        <div className="space-y-3">
          <p className="text-xs text-muted leading-relaxed">
            قيّم الحصة التي حضرتها كمراقب: طريقة الشرح، إدارة الصف، تفاعل الطلاب، والالتزام بالمنهج.
          </p>
          <Field label="الشعبة">
            <select className={inputCls} value={obsClass} onChange={(e) => setObsClass(e.target.value)}>
              {classes.filter((c) => !c.deleted_at && c.teacher_id === obsFor?.id).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="التقييم (من 100)">
            <input className={inputCls} type="number" min={0} max={100} value={obsScore} onChange={(e) => setObsScore(e.target.value)} />
          </Field>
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
            حفظ تقييم الحصة
          </button>
        </div>
      </Modal>
    </div>
  );
};

const actBtn =
  'h-10 px-3 rounded-xl border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center justify-center gap-1.5 transition-colors';
