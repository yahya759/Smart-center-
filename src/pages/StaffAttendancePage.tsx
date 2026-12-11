import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { Teacher } from '../data/mockData';
import {
  StaffAttendance,
  StaffStatus,
  fmtMoney,
  monthKey,
  staffMonthSummary,
  todayISO,
} from '../data/extended';
import { Badge, Card, Field, Kpi, PageHeader, Table, Tabs, Td, btnPrimary, inputCls, monthLabel } from '../components/ui';

interface Props {
  teachers: Teacher[];
  records: StaffAttendance[];
  workDays: number;
  onChangeWorkDays: (n: number) => void;
  onSave: (date: string, entries: { teacherId: string; status: StaffStatus; note: string }[]) => void;
  canSeeMoney?: boolean;
}

const OPTIONS: { v: StaffStatus; label: string; on: string }[] = [
  { v: 'present', label: 'حاضر', on: 'bg-att-present text-white border-att-present' },
  { v: 'absent', label: 'غائب', on: 'bg-att-absent text-white border-att-absent' },
  { v: 'late', label: 'متأخر', on: 'bg-brand-gold text-brand-navy border-brand-gold' },
  { v: 'excused', label: 'بعذر', on: 'bg-att-excused text-white border-att-excused' },
];

export const StaffAttendancePage: React.FC<Props> = ({ teachers, records, workDays, onChangeWorkDays, onSave, canSeeMoney = true }) => {
  const [tab, setTab] = useState('mark');
  const [date, setDate] = useState(todayISO());
  const [month, setMonth] = useState(monthKey(todayISO()));
  const [marks, setMarks] = useState<Record<string, StaffStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const staff = teachers.filter((t) => !t.deleted_at && t.status === 'active');

  // الحالة المسجلة سابقاً لهذا اليوم
  const existing = (tid: string) => records.find((r) => r.teacher_id === tid && r.date === date)?.status;
  const current = (tid: string) => marks[tid] ?? existing(tid);

  const summaries = staff.map((t) => ({ t, s: staffMonthSummary(t, records, month, workDays) }));
  const totalDue = summaries.reduce((a, x) => a + x.s.due, 0);
  const totalDeduction = summaries.reduce((a, x) => a + x.s.deduction, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="حضور وغياب المدربين" desc="تسجيل دوام المدربين اليومي وحساب مستحقاتهم الشهرية" />
      <Tabs
        tabs={[
          { id: 'mark', label: 'تسجيل الدوام' },
          ...(canSeeMoney ? [{ id: 'report', label: 'المستحقات الشهرية' }] : []),
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'mark' && (
        <>
          <div className="max-w-xs">
            <Field label="التاريخ">
              <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setMarks({}); }} className={inputCls} />
            </Field>
          </div>
          <div className="space-y-2.5">
            {staff.map((t) => (
              <div key={t.id} className="bg-surface rounded-2xl border border-border-soft p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="lg:w-64">
                  <p className="text-sm font-extrabold text-ink">{t.full_name}</p>
                  <p className="text-xs text-muted">{t.specialization}</p>
                </div>
                <div className="grid grid-cols-4 gap-1.5 lg:w-80">
                  {OPTIONS.map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => setMarks((m) => ({ ...m, [t.id]: o.v }))}
                      className={`h-10 rounded-xl border text-xs font-bold transition-colors ${
                        current(t.id) === o.v ? o.on : 'bg-canvas/60 text-muted border-border-soft'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <input
                  className={`${inputCls} lg:flex-1`}
                  placeholder="ملاحظة (اختياري)"
                  value={notes[t.id] ?? ''}
                  onChange={(e) => setNotes((n) => ({ ...n, [t.id]: e.target.value }))}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="h-10 px-4 rounded-xl border border-border-soft text-sm font-bold hover:bg-canvas"
              onClick={() => setMarks(Object.fromEntries(staff.map((t) => [t.id, 'present'])))}
            >
              تحديد الكل حاضر
            </button>
            <button
              type="button"
              className={btnPrimary}
              disabled={Object.keys(marks).length === 0}
              onClick={() => {
                onSave(date, Object.entries(marks).map(([teacherId, status]) => ({ teacherId, status, note: notes[teacherId] ?? '' })));
                setMarks({});
              }}
            >
              <Save className="w-4 h-4" />
              حفظ دوام {date}
            </button>
          </div>
        </>
      )}

      {tab === 'report' && canSeeMoney && (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="الشهر"><input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={inputCls} /></Field>
            <Field label="أيام العمل في الشهر">
              <input type="number" min={1} max={31} value={workDays} onChange={(e) => onChangeWorkDays(Math.max(1, Number(e.target.value) || 1))} className={`${inputCls} w-32`} />
            </Field>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Kpi label="إجمالي المستحقات" value={fmtMoney(totalDue)} tone="primary" hint={monthLabel(month)} />
            <Kpi label="إجمالي الخصومات" value={fmtMoney(totalDeduction)} tone="bad" />
            <Kpi label="عدد المدربين" value={staff.length} />
          </div>
          <Card>
            <p className="text-xs text-muted mb-3">
              الأجر اليومي = الراتب ÷ {workDays} يوم. يُحتسب الحاضر والمتأخر والغياب بعذر، ويُخصم الغياب بدون عذر. إذا ما في سجلات للشهر بيُحتسب الراتب كاملاً.
            </p>
            <Table head={['المدرب', 'حضور', 'تأخر', 'بعذر', 'غياب', 'الالتزام', 'الراتب', 'الخصم', 'المستحق']}>
              {summaries.map(({ t, s }) => (
                <tr key={t.id}>
                  <Td className="font-bold min-w-[170px]">{t.full_name}</Td>
                  <Td className="tabular-nums">{s.present}</Td>
                  <Td className="tabular-nums">{s.late}</Td>
                  <Td className="tabular-nums">{s.excused}</Td>
                  <Td className="tabular-nums font-bold text-att-absent">{s.absent}</Td>
                  <Td>{s.commitment != null ? <Badge tone={s.commitment >= 90 ? 'good' : s.commitment >= 75 ? 'warn' : 'bad'}>{s.commitment}%</Badge> : <span className="text-muted">لا سجلات</span>}</Td>
                  <Td className="tabular-nums">{fmtMoney(s.salary)}</Td>
                  <Td className="tabular-nums text-att-absent">{s.deduction > 0 ? `− ${fmtMoney(s.deduction)}` : '—'}</Td>
                  <Td className="tabular-nums font-extrabold">{fmtMoney(s.due)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </>
      )}
    </div>
  );
};
