import React, { useMemo, useState } from 'react';
import { Plus, Search, Eye, Pencil, Users, RotateCcw, UserMinus, UserCheck, MessageCircle, Trash2 } from 'lucide-react';
import {
  Student,
  Program,
  TrainingClass,
  AttendanceRecord,
  formatFullName,
  getInitials,
} from '../data/mockData';
import { attendancePct, feeRemaining, fmtMoney, monthKey, todayISO } from '../data/extended';
import { TableSkeleton } from '../components/Skeleton';
import { Badge, Bar, Card, Kpi, PageHeader, inputCls, monthLabel } from '../components/ui';

interface StudentsPageProps {
  students: Student[];
  programs: Program[];
  classes: TrainingClass[];
  attendanceRecords: AttendanceRecord[];
  loading?: boolean;
  onAddStudent: () => void;
  onEditStudent: (student: Student) => void;
  onViewStudent: (studentId: string) => void;
  onWithdrawStudent: (studentId: string) => void;
  onReactivateStudent: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
}

const STATUS_META: Record<Student['status'], { label: string; tone: 'good' | 'gold' | 'bad' | 'warn' | 'info' | 'muted' }> = {
  active: { label: 'نشط', tone: 'good' },
  graduated: { label: 'خريج', tone: 'gold' },
  withdrawn: { label: 'منسحب', tone: 'bad' },
  suspended: { label: 'متوقف', tone: 'warn' },
  postponed: { label: 'مؤجل', tone: 'info' },
  finished: { label: 'أنهى المجموعة', tone: 'muted' },
};

export const StudentsPage: React.FC<StudentsPageProps> = ({
  students,
  programs,
  classes,
  attendanceRecords,
  loading = false,
  onAddStudent,
  onEditStudent,
  onViewStudent,
  onWithdrawStudent,
  onReactivateStudent,
  onDeleteStudent,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Student['status']>('active');
  const [levelFilter, setLevelFilter] = useState('all');
  const [programFilter, setProgramFilter] = useState('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 50;

  const live = students.filter((s) => !s.deleted_at);
  const activePrograms = programs.filter((p) => !p.deleted_at);
  const thisMonth = monthKey(todayISO());

  const counts = useMemo(() => {
    const by = (st: Student['status']) => live.filter((s) => s.status === st).length;
    return {
      total: live.length,
      active: by('active'),
      graduated: by('graduated'),
      withdrawn: by('withdrawn'),
      suspended: by('suspended'),
      postponed: by('postponed'),
      finished: by('finished'),
      newThisMonth: live.filter((s) => monthKey(s.registered_at) === thisMonth).length,
    };
  }, [live, thisMonth]);

  // الطلاب الجدد شهرياً (آخر 6 أشهر)
  const monthly = useMemo(() => {
    const out: { key: string; n: number }[] = [];
    const d = new Date();
    d.setDate(1);
    for (let i = 5; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const key = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
      out.push({ key, n: live.filter((s) => monthKey(s.registered_at) === key).length });
    }
    return out;
  }, [live]);
  const maxMonthly = Math.max(1, ...monthly.map((m) => m.n));

  // توزيع الطلاب حسب البرنامج والمستويات 1..12
  const distribution = activePrograms.map((p) => ({
    program: p,
    levels: Array.from({ length: 12 }, (_, i) =>
      live.filter((s) => s.status === 'active' && s.program_id === p.id && s.level_id === i + 1).length
    ),
  }));

  const filtered = live.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (levelFilter !== 'all' && s.level_id !== Number(levelFilter)) return false;
    if (programFilter !== 'all' && s.program_id !== programFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!formatFullName(s).toLowerCase().includes(q) && !s.phone.includes(q)) return false;
    }
    return true;
  });

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setLevelFilter('all');
    setProgramFilter('all');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="إدارة الطلاب" desc="الإحصائيات، توزيع المستويات، الرسوم، الحضور وحالة كل طالب">
        <button type="button" onClick={onAddStudent} className={btnAdd}>
          <Plus className="w-4 h-4" />
          <span>إضافة طالب</span>
        </button>
      </PageHeader>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Kpi label="إجمالي الطلاب" value={counts.total} tone="primary" />
        <Kpi label="الطلاب النشطون" value={counts.active} tone="good" />
        <Kpi label="جدد هذا الشهر" value={counts.newThisMonth} hint={monthLabel(thisMonth)} />
        <Kpi label="المنسحبون" value={counts.withdrawn} tone="bad" />
        <Kpi label="المتوقفون" value={counts.suspended} tone="warn" />
        <Kpi label="الخريجون" value={counts.graduated} />
        <Kpi label="المؤجلون" value={counts.postponed} />
        <Kpi label="أنهوا المجموعة" value={counts.finished} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card title="الطلاب الجدد شهرياً" className="xl:col-span-1">
          <div className="space-y-2.5">
            {monthly.map((m) => (
              <div key={m.key} className="flex items-center gap-3">
                <span className="w-28 text-xs text-muted shrink-0">{monthLabel(m.key)}</span>
                <div className="flex-1"><Bar pct={(m.n / maxMonthly) * 100} /></div>
                <span className="w-6 text-sm font-bold tabular-nums text-ink text-left">{m.n}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="توزيع الطلاب النشطين حسب البرنامج والمستوى (1–12)" className="xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs border-collapse">
              <thead>
                <tr className="text-muted font-bold">
                  <th className="text-right py-2 pl-3 min-w-[160px]">البرنامج</th>
                  {Array.from({ length: 12 }, (_, i) => (
                    <th key={i} className="py-2 px-1 w-8">{i + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {distribution.map(({ program, levels }) => (
                  <tr key={program.id} className="border-t border-border-soft">
                    <td className="text-right py-2 pl-3 font-bold text-ink">{program.name}</td>
                    {levels.map((n, i) => (
                      <td key={i} className="py-1.5 px-1">
                        <span
                          className={`inline-flex w-7 h-7 items-center justify-center rounded-lg font-bold tabular-nums ${
                            n > 0 ? 'bg-brand-primary text-white' : 'bg-canvas text-muted'
                          }`}
                        >
                          {n}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* الفلاتر */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="ابحث بالاسم أو رقم التواصل..."
            className={`${inputCls} pr-10`}
          />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | Student['status']); setPage(1); }} className={inputCls} aria-label="الحالة">
          <option value="all">جميع الحالات</option>
          <option value="active">نشط</option>
          <option value="suspended">متوقف</option>
          <option value="withdrawn">منسحب</option>
          <option value="graduated">خريج</option>
          <option value="postponed">مؤجل</option>
          <option value="finished">أنهى المجموعة</option>
        </select>
        <select value={programFilter} onChange={(e) => { setProgramFilter(e.target.value); setPage(1); }} className={inputCls} aria-label="البرنامج">
          <option value="all">جميع البرامج</option>
          {activePrograms.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select value={levelFilter} onChange={(e) => { setLevelFilter(e.target.value); setPage(1); }} className={inputCls} aria-label="المستوى">
          <option value="all">جميع المستويات</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((l) => (
            <option key={l} value={l}>المستوى {l}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={8} />
      ) : filtered.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-ink">لا توجد سجلات طلاب مطابقة</h3>
          <button type="button" onClick={resetFilters} className="mt-4 h-10 px-4 rounded-xl border border-border-soft text-sm font-bold text-ink hover:bg-canvas inline-flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" />
            <span>إعادة تعيين</span>
          </button>
        </div>
      ) : (
        <div className="bg-surface rounded-[20px] border border-border-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-border-soft bg-canvas/70 text-xs font-bold text-muted">
                  {['الطالب', 'العمر', 'رقم التواصل', 'البرنامج', 'المستوى', 'المجموعة', 'تاريخ التسجيل', 'الرسوم', 'الحضور / الغياب', 'النتيجة', 'الحالة', 'الإجراءات'].map((h) => (
                    <th key={h} className="py-3.5 px-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((s) => {
                  const name = formatFullName(s);
                  const prog = programs.find((p) => p.id === s.program_id);
                  const cls = classes.find((c) => c.id === s.class_id);
                  const recs = attendanceRecords.filter((r) => !r.deleted_at && r.student_id === s.id);
                  const absent = recs.filter((r) => r.status === 'absent').length;
                  const present = recs.filter((r) => r.status === 'present' || r.status === 'late').length;
                  const pct = attendancePct(attendanceRecords, (r) => r.student_id === s.id);
                  const rem = feeRemaining(s);
                  const meta = STATUS_META[s.status];
                  const wa = `https://wa.me/970${s.phone.replace(/^0/, '')}`;
                  return (
                    <tr key={s.id} className="hover:bg-canvas/50 transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(name)}
                          </div>
                          <button type="button" onClick={() => onViewStudent(s.id)} className="text-sm font-bold text-ink hover:text-brand-primary text-right min-w-[130px]">
                            {name}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-sm tabular-nums">{s.age ?? '—'}</td>
                      <td className="py-3 px-3 text-sm tabular-nums whitespace-nowrap" dir="ltr">
                        <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-ink hover:text-att-present">
                          <MessageCircle className="w-3.5 h-3.5 text-att-present" />
                          {s.phone}
                        </a>
                      </td>
                      <td className="py-3 px-3 text-sm min-w-[140px]">{prog?.name ?? '—'}</td>
                      <td className="py-3 px-3 text-sm font-bold text-brand-navy whitespace-nowrap">{s.level_id ? `المستوى ${s.level_id}` : '—'}</td>
                      <td className="py-3 px-3 text-sm min-w-[140px]">{cls?.name ?? '—'}</td>
                      <td className="py-3 px-3 text-sm tabular-nums whitespace-nowrap">{s.registered_at}</td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        {(s.fee_total ?? 0) === 0 ? (
                          <span className="text-muted">لم تُحدد</span>
                        ) : rem > 0 ? (
                          <div>
                            <Badge tone="warn">متبقي {fmtMoney(rem)}</Badge>
                            <p className="text-muted mt-1 tabular-nums">مدفوع {fmtMoney(s.fee_paid ?? 0)} من {fmtMoney(s.fee_total ?? 0)}</p>
                          </div>
                        ) : (
                          <Badge tone="good">مسدّد</Badge>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        {recs.length === 0 ? (
                          <span className="text-muted">—</span>
                        ) : (
                          <div className="tabular-nums">
                            <span className="font-bold text-att-present">{present} حضور</span>
                            <span className="text-muted"> / </span>
                            <span className="font-bold text-att-absent">{absent} غياب</span>
                            <p className="text-muted">{pct}%</p>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-sm font-bold tabular-nums">{s.academic_result != null ? `${s.academic_result}%` : '—'}</td>
                      <td className="py-3 px-3"><Badge tone={meta.tone}>{meta.label}</Badge></td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => onViewStudent(s.id)} className={btnSm}><Eye className="w-3.5 h-3.5" /><span>عرض</span></button>
                          <button type="button" onClick={() => onEditStudent(s)} className={btnSm}><Pencil className="w-3.5 h-3.5" /><span>تعديل</span></button>
                          {s.status === 'active' || s.status === 'suspended' ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`تأكيد انسحاب الطالب ${name}؟`)) onWithdrawStudent(s.id);
                              }}
                              className="h-8 px-2.5 rounded-lg bg-att-absent-bg text-att-absent text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <UserMinus className="w-3.5 h-3.5" /><span>انسحاب</span>
                            </button>
                          ) : s.status === 'withdrawn' ? (
                            <button type="button" onClick={() => onReactivateStudent(s.id)} className="h-8 px-2.5 rounded-lg bg-att-present-bg text-att-present text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap">
                              <UserCheck className="w-3.5 h-3.5" /><span>إعادة تفعيل</span>
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`حذف الطالب ${name} نهائياً من القوائم؟ لا يمكن التراجع من الواجهة.`)) onDeleteStudent(s.id);
                            }}
                            className="h-8 w-8 rounded-lg border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-muted inline-flex items-center justify-center transition-colors"
                            aria-label={`حذف ${name}`}
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3 p-3 border-t border-border-soft text-sm">
              <span className="text-muted tabular-nums">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} من {filtered.length}
              </span>
              <div className="flex gap-2">
                <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="h-9 px-4 rounded-xl border border-border-soft font-bold disabled:opacity-40">السابق</button>
                <button type="button" disabled={page * PAGE_SIZE >= filtered.length} onClick={() => setPage((p) => p + 1)} className="h-9 px-4 rounded-xl border border-border-soft font-bold disabled:opacity-40">التالي</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const btnAdd =
  'h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap';
const btnSm =
  'h-8 px-2.5 rounded-lg border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1 transition-colors whitespace-nowrap';
