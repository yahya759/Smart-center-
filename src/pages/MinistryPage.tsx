import React from 'react';
import { TrainingClass, Program } from '../data/mockData';
import { MinistryRecord } from '../data/extended';
import { Badge, Card, Kpi, PageHeader, Table, Td } from '../components/ui';

interface Props {
  classes: TrainingClass[];
  programs: Program[];
  records: MinistryRecord[];
  onToggle: (classId: string, key: keyof Omit<MinistryRecord, 'class_id'>) => void;
}

const COLS: { key: keyof Omit<MinistryRecord, 'class_id'>; label: string }[] = [
  { key: 'sent', label: 'أُرسلت للوزارة' },
  { key: 'records_complete', label: 'السجلات مكتملة' },
  { key: 'exam_booking', label: 'طلب حجز اختبار' },
  { key: 'enrollment_registry', label: 'طلب سجل الملتحقين' },
  { key: 'results_sent', label: 'النتائج مرسلة' },
];

export const MinistryPage: React.FC<Props> = ({ classes, programs, records, onToggle }) => {
  const live = classes.filter((c) => !c.deleted_at);
  const rec = (id: string): MinistryRecord =>
    records.find((r) => r.class_id === id) ?? { class_id: id, sent: false, records_complete: false, exam_booking: false, enrollment_registry: false, results_sent: false };
  const rows = live.map((c) => ({ c, r: rec(c.id) }));
  const count = (f: (r: MinistryRecord) => boolean) => rows.filter((x) => f(x.r)).length;

  return (
    <div className="space-y-6">
      <PageHeader title="لوحة متابعة المعاملات الوزارية" desc="حالة كل مجموعة أمام الوزارة، اضغط على الحالة لتبديلها" />
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        <Kpi label="إجمالي المجموعات" value={live.length} tone="primary" />
        <Kpi label="المجموعات المرسلة للوزارة" value={count((r) => r.sent)} tone="good" />
        <Kpi label="سجلات مكتملة" value={count((r) => r.records_complete)} tone="good" />
        <Kpi label="سجلات غير مكتملة" value={count((r) => !r.records_complete)} tone="bad" />
        <Kpi label="طلبات حجز الاختبار" value={count((r) => r.exam_booking)} />
        <Kpi label="طلبات سجل الملتحقين" value={count((r) => r.enrollment_registry)} />
        <Kpi label="النتائج المرسلة" value={count((r) => r.results_sent)} />
      </div>
      <Card title="تفاصيل المجموعات">
        <Table head={['المجموعة', 'البرنامج', ...COLS.map((c) => c.label)]}>
          {rows.map(({ c, r }) => (
            <tr key={c.id}>
              <Td className="font-bold">{c.name}<span className="block text-[11px] text-muted">{c.group_no}</span></Td>
              <Td>{programs.find((p) => p.id === c.program_id)?.name ?? '—'}</Td>
              {COLS.map((col) => (
                <Td key={col.key}>
                  <button type="button" onClick={() => onToggle(c.id, col.key)} aria-label={col.label}>
                    <Badge tone={r[col.key] ? 'good' : 'muted'}>{r[col.key] ? 'نعم' : 'لا'}</Badge>
                  </button>
                </Td>
              ))}
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
};
