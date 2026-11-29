import React from 'react';
import { Student, Program, formatFullName } from '../data/mockData';
import { FluentProfile } from '../data/extended';
import { Badge, PageHeader, Table, Td, inputCls } from '../components/ui';

interface Props {
  students: Student[];
  programs: Program[];
  profiles: FluentProfile[];
  onUpdate: (studentId: string, patch: Partial<FluentProfile>) => void;
  completedCourses: (studentId: string) => number;
  totalHours: (studentId: string) => number;
}

export const FluentPage: React.FC<Props> = ({ students, profiles, onUpdate, completedCourses, totalHours }) => {
  const rows = profiles
    .map((p) => ({ p, s: students.find((s) => s.id === p.student_id && !s.deleted_at) }))
    .filter((x): x is { p: FluentProfile; s: Student } => !!x.s);

  return (
    <div className="space-y-6">
      <PageHeader title="قاعدة بيانات الطلاب المتحدثين بطلاقة" desc="Fluent Speaker Database — ملفات الطلاب المتميزين وقصص النجاح" />
      <Table head={['الطالب', 'العمر', 'رقم التواصل', 'المستوى عند الالتحاق', 'المستوى الحالي', 'الدورات المنجزة', 'الساعات', 'الاسم التجاري', 'Speaker Score', 'Fluent Score', 'آخر تقييم', 'قصة النجاح (قبل/بعد)', 'موافقة التصوير والنشر']}>
        {rows.map(({ p, s }) => (
          <tr key={s.id}>
            <Td className="font-bold min-w-[150px]">{formatFullName(s)}</Td>
            <Td className="tabular-nums">{s.age ?? '—'}</Td>
            <Td className="tabular-nums" >{s.phone}</Td>
            <Td>المستوى {p.entry_level}</Td>
            <Td>المستوى {s.level_id}</Td>
            <Td className="tabular-nums">{completedCourses(s.id)}</Td>
            <Td className="tabular-nums">{totalHours(s.id)}</Td>
            <Td>
              <input className={`${inputCls} min-w-[130px]`} value={p.trade_name} onChange={(e) => onUpdate(s.id, { trade_name: e.target.value })} placeholder="Trading name" />
            </Td>
            <Td><Badge tone="info">{p.speaker_score}</Badge></Td>
            <Td><Badge tone="good">{p.fluent_score}</Badge></Td>
            <Td className="tabular-nums">{p.last_assessment}</Td>
            <Td>
              <div className="space-y-1.5 min-w-[170px]">
                <input className={inputCls} dir="ltr" value={p.before_video} onChange={(e) => onUpdate(s.id, { before_video: e.target.value })} placeholder="رابط فيديو قبل" />
                <input className={inputCls} dir="ltr" value={p.after_video} onChange={(e) => onUpdate(s.id, { after_video: e.target.value })} placeholder="رابط فيديو بعد" />
              </div>
            </Td>
            <Td>
              <button type="button" onClick={() => onUpdate(s.id, { media_consent: !p.media_consent })}>
                <Badge tone={p.media_consent ? 'good' : 'bad'}>{p.media_consent ? 'موافق' : 'غير موافق'}</Badge>
              </button>
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
};
