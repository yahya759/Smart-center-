import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, HandCoins } from 'lucide-react';
import { Student, Teacher, TrainingClass, Program, AttendanceRecord, formatFullName } from '../data/mockData';
import {
  PlacementTest,
  ConversationEval,
  Expense,
  ExpenseType,
  StaffAttendance,
  staffMonthSummary,
  Payment,
  PayMethod,
  PAY_METHOD_LABEL,
  EXPENSE_LABEL,
  attendancePct,
  feeRemaining,
  fmtMoney,
  monthKey,
  todayISO,
} from '../data/extended';
import { StudentPicker } from '../components/StudentPicker';
import { Badge, Bar, Card, Field, Kpi, Modal, PageHeader, Table, Tabs, Td, btnGhost, btnPrimary, inputCls, monthLabel } from '../components/ui';

interface Props {
  students: Student[];
  teachers: Teacher[];
  classes: TrainingClass[];
  programs: Program[];
  attendanceRecords: AttendanceRecord[];
  placementTests: PlacementTest[];
  convEvals: ConversationEval[];
  expenses: Expense[];
  staffAttendance: StaffAttendance[];
  workDays: number;
  onAddPlacement: (p: Omit<PlacementTest, 'id'>) => void;
  onAddConvEval: (c: Omit<ConversationEval, 'id'>) => void;
  onAddExpense: (e: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (id: string, e: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  payments: Payment[];
  onSavePayment: (
    v: { student_id: string; amount: number; paid_at: string; note: string; method: PayMethod; fee_total?: number },
    id?: string
  ) => Promise<boolean>;
  onDeletePayment: (id: string) => void;
  canSeeMoney?: boolean;
}

export const AcademicPage: React.FC<Props> = ({
  students,
  teachers,
  classes,
  programs,
  attendanceRecords,
  placementTests,
  convEvals,
  expenses,
  staffAttendance,
  workDays,
  onAddPlacement,
  onAddConvEval,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  payments,
  onSavePayment,
  onDeletePayment,
  canSeeMoney = true,
}) => {
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [typeFilter, setTypeFilter] = useState<ExpenseType | null>(null);
  const [tab, setTab] = useState('academic');
  const [modal, setModal] = useState<null | 'placement' | 'conv' | 'expense' | 'collect'>(null);
  const [month, setMonth] = useState(monthKey(todayISO()));

  const liveStudents = students.filter((s) => !s.deleted_at);
  const liveClasses = classes.filter((c) => !c.deleted_at);
  const activeStudents = liveStudents.filter((s) => s.status === 'active');

  const att = attendancePct(attendanceRecords, () => true);
  const withResult = liveStudents.filter((s) => s.academic_result != null);
  const passRate = withResult.length
    ? Math.round((withResult.filter((s) => (s.academic_result ?? 0) >= 60).length / withResult.length) * 100)
    : null;
  const totalHours = liveClasses.reduce((a, c) => a + (c.total_hours ?? 0), 0);
  const doneHours = liveClasses.reduce((a, c) => a + (c.completed_hours ?? 0), 0);
  const completion = totalHours ? Math.round((doneHours / totalHours) * 100) : 0;

  // تطور مستوى الطالب = آخر تقييم محادثة - أول تقييم
  const progress = useMemo(() => {
    const byStudent = new Map<string, ConversationEval[]>();
    convEvals.forEach((c) => byStudent.set(c.student_id, [...(byStudent.get(c.student_id) ?? []), c]));
    return [...byStudent.entries()].map(([sid, list]) => {
      const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
      return { sid, first: sorted[0].score, last: sorted[sorted.length - 1].score, n: sorted.length };
    });
  }, [convEvals]);
  const avgGrowth = progress.length
    ? Math.round(progress.reduce((a, p) => a + (p.last - p.first), 0) / progress.length)
    : null;

  // مالي
  const revenue = liveStudents.reduce((a, s) => a + (s.fee_paid ?? 0), 0);
  const receivable = liveStudents.reduce((a, s) => a + feeRemaining(s), 0);
  const salaries = teachers
    .filter((t) => !t.deleted_at && t.status === 'active')
    .reduce((a, t) => a + staffMonthSummary(t, staffAttendance, month, workDays).due, 0);
  const monthExpenses = expenses.filter((e) => e.month === month);
  const shownExpenses = typeFilter ? monthExpenses.filter((e) => e.type === typeFilter) : monthExpenses;
  const sumType = (t: ExpenseType) => monthExpenses.filter((e) => e.type === t).reduce((a, e) => a + e.amount, 0);
  const otherCosts = monthExpenses.reduce((a, e) => a + e.amount, 0);
  const monthPayments = payments.filter((p) => monthKey(p.paid_at) === month).sort((a, b) => b.paid_at.localeCompare(a.paid_at));
  const monthCollected = monthPayments.reduce((a, p) => a + p.amount, 0);
  const net = monthCollected - salaries - otherCosts;

  const studentName = (id: string) => {
    const s = students.find((x) => x.id === id);
    return s ? formatFullName(s) : '—';
  };

  return (
    <div className="space-y-6">
      <PageHeader title="الإدارة الأكاديمية والمالية" desc="مؤشرات الأداء، تقييمات المحادثة، تحديد المستوى، والأوضاع المالية" />
      <Tabs
        tabs={[
          { id: 'academic', label: 'الإدارة الأكاديمية' },
          { id: 'finance', label: canSeeMoney ? 'الإدارة المالية' : 'التحصيل' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'academic' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-3">
            <Kpi label="المجموعات الحالية (Active Groups)" value={liveClasses.length} tone="primary" />
            <Kpi label="نسبة الحضور" value={att != null ? `${att}%` : '—'} tone="good" />
            <Kpi label="نسبة الغياب" value={att != null ? `${100 - att}%` : '—'} tone="bad" />
            <Kpi label="نسبة النجاح" value={passRate != null ? `${passRate}%` : '—'} hint="نتيجة ≥ 60" />
            <Kpi label="تطور مستوى الطالب" value={avgGrowth != null ? `${avgGrowth > 0 ? '+' : ''}${avgGrowth}` : '—'} hint="متوسط تحسّن درجة المحادثة" />
            <Kpi label="نسبة إكمال الدورات" value={`${completion}%`} />
            <Kpi label="الساعات المنجزة" value={doneHours} />
            <Kpi label="الساعات المتبقية" value={totalHours - doneHours} />
          </div>

          <Card title="المستويات من 1 إلى 12">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((lvl) => {
                const n = activeStudents.filter((s) => s.level_id === lvl).length;
                const g = liveClasses.filter((c) => c.level_number === lvl).length;
                const a = attendancePct(attendanceRecords, (r) => classes.find((c) => c.id === r.class_id)?.level_number === lvl);
                return (
                  <div key={lvl} className="rounded-2xl border border-border-soft p-3.5 bg-canvas/40">
                    <p className="text-sm font-extrabold text-brand-navy">المستوى {lvl}</p>
                    <p className="text-xs text-muted mt-1">{n} طالب • {g} مجموعة</p>
                    <div className="mt-2"><Bar pct={a ?? 0} tone="good" /></div>
                    <p className="text-[11px] text-muted mt-1">حضور {a != null ? `${a}%` : '—'}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="الساعات المنجزة والمتبقية لكل مجموعة">
            <div className="space-y-3">
              {liveClasses.map((c) => {
                const total = c.total_hours ?? 0;
                const done = c.completed_hours ?? 0;
                return (
                  <div key={c.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <span className="sm:w-64 text-sm font-bold text-ink">{c.name}</span>
                    <div className="flex-1"><Bar pct={total ? (done / total) * 100 : 0} /></div>
                    <span className="sm:w-44 text-xs text-muted tabular-nums">منجز {done} / متبقي {Math.max(0, total - done)} ساعة</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-ink">نتائج تقييم المحادثة</h3>
            <button type="button" className={btnPrimary} onClick={() => setModal('conv')}><Plus className="w-4 h-4" />إضافة تقييم</button>
          </div>
          <Table head={['الطالب', 'التاريخ', 'الدرجة', 'المقيّم']}>
            {[...convEvals].sort((a, b) => b.date.localeCompare(a.date)).map((c) => (
              <tr key={c.id}>
                <Td className="font-bold">{studentName(c.student_id)}</Td>
                <Td className="tabular-nums">{c.date}</Td>
                <Td><Badge tone={c.score >= 70 ? 'good' : c.score >= 50 ? 'warn' : 'bad'}>{c.score}/100</Badge></Td>
                <Td>{c.evaluator}</Td>
              </tr>
            ))}
          </Table>

          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-ink">نتائج اختبار تحديد المستوى</h3>
            <button type="button" className={btnPrimary} onClick={() => setModal('placement')}><Plus className="w-4 h-4" />إضافة نتيجة</button>
          </div>
          <Table head={['الاسم', 'الجوال', 'التاريخ', 'الدرجة', 'المستوى الموصى به']}>
            {[...placementTests].sort((a, b) => b.date.localeCompare(a.date)).map((p) => (
              <tr key={p.id}>
                <Td className="font-bold">{p.person_name}</Td>
                <Td className="tabular-nums" >{p.phone}</Td>
                <Td className="tabular-nums">{p.date}</Td>
                <Td>{p.score}/100</Td>
                <Td><Badge tone="info">المستوى {p.recommended_level}</Badge></Td>
              </tr>
            ))}
          </Table>
        </>
      )}

      {tab === 'finance' && !canSeeMoney && (
        <Card title="تحصيل الرسوم">
          <p className="text-sm text-muted mb-4">ابحث عن الطالب بالاسم أو الجوال، وسجّل المبلغ اللي دفعه.</p>
          <button
            type="button"
            className="h-12 px-6 rounded-full bg-brand-gold hover:bg-brand-gold-hover text-brand-navy text-base font-extrabold inline-flex items-center gap-2 transition-colors"
            onClick={() => { setEditingPayment(null); setModal('collect'); }}
          >
            <HandCoins className="w-5 h-5" />تحصيل
          </button>
        </Card>
      )}

      {tab === 'finance' && canSeeMoney && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Field label="الشهر">
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={inputCls} />
            </Field>
            <button
              type="button"
              className="mt-5 h-10 px-5 rounded-full bg-brand-gold hover:bg-brand-gold-hover text-brand-navy text-sm font-extrabold inline-flex items-center gap-2 transition-colors"
              onClick={() => { setEditingPayment(null); setModal('collect'); }}
            >
              <HandCoins className="w-4 h-4" />تحصيل
            </button>
            <button type="button" className={`${btnPrimary} mt-5`} onClick={() => { setEditingExpense(null); setModal('expense'); }}><Plus className="w-4 h-4" />إضافة مصروف</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            <Kpi label="المحصّل هذا الشهر" value={fmtMoney(monthCollected)} tone="primary" hint={`${monthPayments.length} دفعة • ${monthLabel(month)}`} />
            <Kpi label="إجمالي المحصّل (تراكمي)" value={fmtMoney(revenue)} />
            <Kpi label="رسوم متبقية على الطلاب" value={fmtMoney(receivable)} tone="warn" />
            <Kpi label="رواتب المدربين" value={fmtMoney(salaries)} hint="المستحق بعد خصم الغياب" />
            <button type="button" onClick={() => setTypeFilter((f) => (f === 'rent' ? null : 'rent'))} className={`text-right rounded-[18px] transition-shadow ${typeFilter === 'rent' ? 'ring-2 ring-brand-primary' : ''}`} aria-pressed={typeFilter === 'rent'}>
              <Kpi label="الإيجار" value={fmtMoney(sumType('rent'))} hint={typeFilter === 'rent' ? 'اضغط لإلغاء التصفية' : 'اضغط لعرض وتعديل مصاريفها'} />
            </button>
            <button type="button" onClick={() => setTypeFilter((f) => (f === 'supplies' ? null : 'supplies'))} className={`text-right rounded-[18px] transition-shadow ${typeFilter === 'supplies' ? 'ring-2 ring-brand-primary' : ''}`} aria-pressed={typeFilter === 'supplies'}>
              <Kpi label="التسوق والمستلزمات" value={fmtMoney(sumType('supplies'))} hint={typeFilter === 'supplies' ? 'اضغط لإلغاء التصفية' : 'اضغط لعرض وتعديل مصاريفها'} />
            </button>
            <button type="button" onClick={() => setTypeFilter((f) => (f === 'operations' ? null : 'operations'))} className={`text-right rounded-[18px] transition-shadow ${typeFilter === 'operations' ? 'ring-2 ring-brand-primary' : ''}`} aria-pressed={typeFilter === 'operations'}>
              <Kpi label="المصاريف التشغيلية" value={fmtMoney(sumType('operations'))} hint={typeFilter === 'operations' ? 'اضغط لإلغاء التصفية' : 'اضغط لعرض وتعديل مصاريفها'} />
            </button>
            <button type="button" onClick={() => setTypeFilter((f) => (f === 'other' ? null : 'other'))} className={`text-right rounded-[18px] transition-shadow ${typeFilter === 'other' ? 'ring-2 ring-brand-primary' : ''}`} aria-pressed={typeFilter === 'other'}>
              <Kpi label="مصاريف أخرى" value={fmtMoney(sumType('other'))} hint={typeFilter === 'other' ? 'اضغط لإلغاء التصفية' : 'اضغط لعرض وتعديل مصاريفها'} />
            </button>
            <Kpi label="صافي الربح" value={fmtMoney(net)} tone={net >= 0 ? 'good' : 'bad'} hint="المحصّل − الرواتب − المصاريف" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-ink">
              مصاريف {monthLabel(month)}{typeFilter ? ` — ${EXPENSE_LABEL[typeFilter]}` : ''} ({shownExpenses.length})
            </h3>
            {typeFilter && (
              <button type="button" className={btnGhost} onClick={() => setTypeFilter(null)}>عرض كل الأنواع</button>
            )}
          </div>
          <Table head={['النوع', 'الشهر', 'المبلغ', 'ملاحظة', 'إجراءات']}>
            {shownExpenses.length === 0 ? (
              <tr><Td className="text-muted">لا توجد مصاريف مسجلة لهذا الشهر</Td><Td /><Td /><Td /><Td /></tr>
            ) : (
              shownExpenses.map((e) => (
                <tr key={e.id}>
                  <Td className="font-bold">{EXPENSE_LABEL[e.type]}</Td>
                  <Td>{monthLabel(e.month)}</Td>
                  <Td className="tabular-nums">{fmtMoney(e.amount)}</Td>
                  <Td>{e.note || '—'}</Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <button type="button" className={btnGhost} onClick={() => { setEditingExpense(e); setModal('expense'); }}>
                        <Pencil className="w-3.5 h-3.5" />تعديل
                      </button>
                      <button
                        type="button"
                        aria-label="حذف المصروف"
                        className="h-8 w-8 rounded-lg border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-muted inline-flex items-center justify-center"
                        onClick={() => { if (window.confirm('حذف هذا المصروف؟')) onDeleteExpense(e.id); }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </Table>

          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-ink">سجل التحصيل — {monthLabel(month)} ({monthPayments.length})</h3>
            <span className="text-sm font-extrabold text-att-present tabular-nums">{fmtMoney(monthCollected)}</span>
          </div>
          <Table head={['التاريخ', 'الطالب', 'المبلغ', 'الطريقة', 'ملاحظة', 'إجراءات']}>
            {monthPayments.length === 0 ? (
              <tr><Td className="text-muted">لا يوجد تحصيل مسجّل لهذا الشهر. اضغط "تحصيل" لتسجيل أول دفعة.</Td><Td /><Td /><Td /><Td /><Td /></tr>
            ) : (
              monthPayments.map((p) => (
                <tr key={p.id}>
                  <Td className="tabular-nums">{p.paid_at}</Td>
                  <Td className="font-bold">{studentName(p.student_id)}</Td>
                  <Td className={`tabular-nums font-extrabold ${p.amount < 0 ? 'text-att-absent' : 'text-att-present'}`}>{fmtMoney(p.amount)}</Td>
                  <Td>{PAY_METHOD_LABEL[p.method]}</Td>
                  <Td>{p.note || '—'}</Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <button type="button" className={btnGhost} onClick={() => { setEditingPayment(p); setModal('collect'); }}>
                        <Pencil className="w-3.5 h-3.5" />تعديل
                      </button>
                      <button
                        type="button"
                        aria-label="حذف الدفعة"
                        className="h-8 w-8 rounded-lg border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-muted inline-flex items-center justify-center"
                        onClick={() => { if (window.confirm('حذف هذه الدفعة؟ سيُنقص المبلغ من المدفوع لدى الطالب.')) onDeletePayment(p.id); }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </Table>
        </>
      )}

      <CollectModal
        open={modal === 'collect'}
        onClose={() => { setModal(null); setEditingPayment(null); }}
        students={liveStudents}
        editing={editingPayment}
        onSave={onSavePayment}
        canSeeMoney={canSeeMoney}
      />
      <ConvModal open={modal === 'conv'} onClose={() => setModal(null)} students={liveStudents} teachers={teachers} onSave={onAddConvEval} />
      <PlacementModal open={modal === 'placement'} onClose={() => setModal(null)} students={liveStudents} onSave={onAddPlacement} />
      <ExpenseModal
        open={modal === 'expense'}
        onClose={() => { setModal(null); setEditingExpense(null); }}
        month={month}
        editing={editingExpense}
        defaultType={typeFilter ?? 'rent'}
        onSave={(e) => (editingExpense ? onUpdateExpense(editingExpense.id, e) : onAddExpense(e))}
      />
    </div>
  );
};

const ConvModal: React.FC<{ open: boolean; onClose: () => void; students: Student[]; teachers: Teacher[]; onSave: (c: Omit<ConversationEval, 'id'>) => void }> = ({ open, onClose, students, teachers, onSave }) => {
  const [sid, setSid] = useState('');
  const [score, setScore] = useState('');
  const [date, setDate] = useState(todayISO());
  const [ev, setEv] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="تقييم محادثة جديد">
      <div className="space-y-3">
        <Field label="الطالب (ابحث بالاسم أو الجوال)">
          <StudentPicker students={students} value={sid} onChange={setSid} />
        </Field>
        <Field label="الدرجة (من 100)"><input className={inputCls} type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} /></Field>
        <Field label="التاريخ"><input className={inputCls} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="المقيّم">
          <select className={inputCls} value={ev} onChange={(e) => setEv(e.target.value)}>
            <option value="">اختر</option>
            {teachers.filter((t) => !t.deleted_at).map((t) => <option key={t.id} value={t.full_name}>{t.full_name}</option>)}
          </select>
        </Field>
        <button
          type="button"
          className={btnPrimary}
          disabled={!sid || score === ''}
          onClick={() => { onSave({ student_id: sid, score: Math.min(100, Math.max(0, Number(score))), date, evaluator: ev || '—' }); setSid(''); setScore(''); onClose(); }}
        >
          حفظ
        </button>
      </div>
    </Modal>
  );
};

const PlacementModal: React.FC<{ open: boolean; onClose: () => void; students: Student[]; onSave: (p: Omit<PlacementTest, 'id'>) => void }> = ({ open, onClose, students, onSave }) => {
  const [sid, setSid] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [score, setScore] = useState('');
  const [level, setLevel] = useState('1');
  const [date, setDate] = useState(todayISO());
  return (
    <Modal open={open} onClose={onClose} title="نتيجة اختبار تحديد المستوى">
      <div className="space-y-3">
        <Field label="طالب مسجّل (اختياري، ابحث بالاسم أو الجوال)">
          <StudentPicker
            students={students}
            value={sid}
            placeholder="اتركه فارغاً لطالب جديد غير مسجّل"
            onChange={(id) => {
              setSid(id);
              const st = students.find((x) => x.id === id);
              if (st) { setName(formatFullName(st)); setPhone(st.phone); }
            }}
          />
        </Field>
        <Field label="الاسم"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="رقم التواصل"><input className={inputCls} dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="الدرجة (من 100)"><input className={inputCls} type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} /></Field>
          <Field label="المستوى الموصى به">
            <select className={inputCls} value={level} onChange={(e) => setLevel(e.target.value)}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((l) => <option key={l} value={l}>المستوى {l}</option>)}
            </select>
          </Field>
        </div>
        <Field label="التاريخ"><input className={inputCls} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <button
          type="button"
          className={btnPrimary}
          disabled={!name.trim() || score === ''}
          onClick={() => { onSave({ student_id: sid || null, person_name: name.trim(), phone, score: Number(score), recommended_level: Number(level), date }); setName(''); setPhone(''); setScore(''); setSid(''); onClose(); }}
        >
          حفظ
        </button>
      </div>
    </Modal>
  );
};

const ExpenseModal: React.FC<{ open: boolean; onClose: () => void; month: string; editing: Expense | null; defaultType: ExpenseType; onSave: (e: Omit<Expense, 'id'>) => void }> = ({ open, onClose, month, editing, defaultType, onSave }) => {
  const [type, setType] = useState<ExpenseType>('rent');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [m, setM] = useState(month);
  React.useEffect(() => {
    if (!open) return;
    if (editing) { setType(editing.type); setAmount(String(editing.amount)); setNote(editing.note); setM(editing.month); }
    else { setType(defaultType); setAmount(''); setNote(''); setM(month); }
  }, [open, editing, month, defaultType]);
  return (
    <Modal open={open} onClose={onClose} title={editing ? 'تعديل المصروف' : `إضافة مصروف — ${monthLabel(month)}`}>
      <div className="space-y-3">
        <Field label="النوع">
          <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as ExpenseType)}>
            {(Object.keys(EXPENSE_LABEL) as ExpenseType[]).map((k) => <option key={k} value={k}>{EXPENSE_LABEL[k]}</option>)}
          </select>
        </Field>
        <Field label="المبلغ (₪)"><input className={inputCls} type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="الشهر"><input className={inputCls} type="month" value={m} onChange={(e) => setM(e.target.value)} /></Field>
        <Field label="ملاحظة"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <button type="button" className={btnPrimary} disabled={amount === '' || !m} onClick={() => { onSave({ type, amount: Number(amount), month: m, note }); onClose(); }}>
          {editing ? 'حفظ التعديل' : 'حفظ'}
        </button>
      </div>
    </Modal>
  );
};

const CollectModal: React.FC<{
  open: boolean;
  onClose: () => void;
  students: Student[];
  editing: Payment | null;
  onSave: (
    v: { student_id: string; amount: number; paid_at: string; note: string; method: PayMethod; fee_total?: number },
    id?: string
  ) => Promise<boolean>;
  canSeeMoney: boolean;
}> = ({ open, onClose, students, editing, onSave, canSeeMoney }) => {
  const [sid, setSid] = useState('');
  const [feeTotal, setFeeTotal] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState<PayMethod>('cash');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setSaved(null);
    if (editing) {
      setSid(editing.student_id); setAmount(String(editing.amount)); setDate(editing.paid_at); setMethod(editing.method); setNote(editing.note);
      setFeeTotal(String(students.find((s) => s.id === editing.student_id)?.fee_total ?? 0));
    } else {
      setSid(''); setFeeTotal(''); setAmount(''); setDate(todayISO()); setMethod('cash'); setNote('');
    }
  }, [open, editing, students]);

  const student = students.find((s) => s.id === sid);
  const total = Number(feeTotal) || 0;
  const paid = student?.fee_paid ?? 0;
  // عند التعديل نستبعد مبلغ الدفعة نفسها من المدفوع لحساب المتبقي
  const paidBefore = editing ? Math.max(0, paid - editing.amount) : paid;
  const remaining = Math.max(0, total - paidBefore);
  const amt = Number(amount) || 0;
  const after = Math.max(0, total - (paidBefore + amt));

  const valid = editing ? amt !== 0 : amt > 0;
  const submit = async (another: boolean) => {
    if (!student || !valid) return;
    setBusy(true);
    const ok = await onSave(
      { student_id: student.id, amount: amt, paid_at: date, note, method, fee_total: total !== (student.fee_total ?? 0) ? total : undefined },
      editing?.id
    );
    setBusy(false);
    if (!ok) return;
    if (another) {
      setSaved(`${formatFullName(student)} — ${fmtMoney(amt)}`);
      setSid(''); setFeeTotal(''); setAmount(''); setNote('');
    } else {
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'تعديل دفعة' : 'تحصيل دفعة من طالب'}>
      <div className="space-y-3">
        {saved && (
          <p className="text-sm font-bold text-att-present bg-att-present-bg rounded-xl px-3 py-2">تم تسجيل: {saved}. تقدر تكمل بطالب ثاني.</p>
        )}
        <Field label="الطالب (ابحث بالاسم أو الجوال)">
          {editing ? (
            <div className="h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/60 flex items-center text-sm font-bold text-ink">
              {student ? formatFullName(student) : '—'}
            </div>
          ) : (
            <StudentPicker
              students={students}
              value={sid}
              onChange={(id) => {
                setSid(id);
                const st = students.find((x) => x.id === id);
                setFeeTotal(st ? String(st.fee_total ?? 0) : '');
                setAmount('');
              }}
            />
          )}
        </Field>

        {student && (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-canvas/70 p-2.5">
                <p className="text-[11px] text-muted font-semibold">إجمالي الرسوم</p>
                <p className="text-base font-extrabold text-ink tabular-nums">{fmtMoney(total)}</p>
              </div>
              <div className="rounded-xl bg-canvas/70 p-2.5">
                <p className="text-[11px] text-muted font-semibold">المدفوع سابقاً</p>
                <p className="text-base font-extrabold text-att-present tabular-nums">{fmtMoney(paidBefore)}</p>
              </div>
              <div className="rounded-xl bg-att-late-bg p-2.5">
                <p className="text-[11px] text-att-late font-semibold">المتبقي</p>
                <p className="text-base font-extrabold text-att-late tabular-nums">{fmtMoney(remaining)}</p>
              </div>
            </div>

            <Field label={total === 0 ? 'إجمالي رسوم الدورة (₪) — لم تُحدد بعد، اكتبها' : 'إجمالي رسوم الدورة (₪)'}>
              <input className={inputCls} type="number" min={0} value={feeTotal} readOnly={!canSeeMoney && (student?.fee_total ?? 0) > 0} onChange={(e) => setFeeTotal(e.target.value)} />
            </Field>

            <Field label="المبلغ المدفوع الآن (₪)">
              <div className="flex gap-2">
                <input className={inputCls} type="number" min={editing ? undefined : 0} autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
                {remaining > 0 && (
                  <button type="button" className="h-10 px-3 rounded-xl border border-border-soft text-xs font-bold whitespace-nowrap hover:bg-canvas" onClick={() => setAmount(String(remaining))}>
                    المتبقي كامل
                  </button>
                )}
              </div>
            </Field>
            {amt > 0 && (
              <p className={`text-xs font-bold ${amt > remaining && total > 0 ? 'text-att-late' : 'text-muted'}`}>
                {amt > remaining && total > 0 ? 'تنبيه: المبلغ أكبر من المتبقي. ' : ''}بعد هالدفعة بيصير المتبقي {fmtMoney(after)}.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="تاريخ الدفع"><input className={inputCls} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <Field label="طريقة الدفع">
                <select className={inputCls} value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>
                  {(Object.keys(PAY_METHOD_LABEL) as PayMethod[]).map((k) => <option key={k} value={k}>{PAY_METHOD_LABEL[k]}</option>)}
                </select>
              </Field>
            </div>
            <Field label="ملاحظة (اختياري)"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} /></Field>

            <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
              {!editing && (
                <button type="button" disabled={busy || !valid} onClick={() => submit(true)} className="h-11 px-5 rounded-xl border border-border-soft text-sm font-bold hover:bg-canvas disabled:opacity-50">
                  تسجيل وإضافة آخر
                </button>
              )}
              <button type="button" disabled={busy || !valid} onClick={() => submit(false)} className={`${btnPrimary} h-11 justify-center flex-1`}>
                {busy ? 'جارٍ الحفظ...' : editing ? 'حفظ التعديل' : 'تسجيل الدفعة'}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
