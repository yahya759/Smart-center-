import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Student, Program, formatFullName } from '../data/mockData';
import { FluentProfile, todayISO } from '../data/extended';
import { StudentPicker } from '../components/StudentPicker';
import { Badge, Field, Modal, PageHeader, Table, Td, btnPrimary, inputCls } from '../components/ui';

interface Props {
  students: Student[];
  programs: Program[];
  profiles: FluentProfile[];
  onUpdate: (studentId: string, patch: Partial<FluentProfile>) => void;
  onAdd: (profile: FluentProfile) => void;
  onRemove: (studentId: string) => void;
  completedCourses: (studentId: string) => number;
  totalHours: (studentId: string) => number;
}

// حقل رقمي/نصي يُحفظ عند مغادرته فقط (بدل الحفظ مع كل حرف)
const BlurInput: React.FC<{
  value: string | number;
  type?: string;
  className?: string;
  placeholder?: string;
  dir?: 'ltr' | 'rtl';
  onCommit: (v: string) => void;
}> = ({ value, type = 'text', className, placeholder, dir, onCommit }) => {
  const [v, setV] = useState(String(value ?? ''));
  React.useEffect(() => setV(String(value ?? '')), [value]);
  return (
    <input
      type={type}
      dir={dir}
      placeholder={placeholder}
      className={className}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => { if (v !== String(value ?? '')) onCommit(v); }}
      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
    />
  );
};

export const FluentPage: React.FC<Props> = ({ students, profiles, onUpdate, onAdd, onRemove, completedCourses, totalHours }) => {
  const [open, setOpen] = useState(false);
  const [sid, setSid] = useState('');
  const [entry, setEntry] = useState('1');
  const [speaker, setSpeaker] = useState('');
  const [fluentScore, setFluentScore] = useState('');
  const [assessed, setAssessed] = useState(todayISO());
  const [consent, setConsent] = useState(false);

  const have = new Set(profiles.map((p) => p.student_id));
  const rows = profiles
    .map((p) => ({ p, s: students.find((s) => s.id === p.student_id && !s.deleted_at) }))
    .filter((x): x is { p: FluentProfile; s: Student } => !!x.s);

  const reset = () => { setSid(''); setEntry('1'); setSpeaker(''); setFluentScore(''); setAssessed(todayISO()); setConsent(false); };
  const clamp = (v: string) => Math.min(100, Math.max(0, Number(v) || 0));
  const cell = `${inputCls} min-w-[84px] text-center`;

  return (
    <div className="space-y-6">
      <PageHeader title="قاعدة بيانات الطلاب المتحدثين بطلاقة" desc="Fluent Speaker Database — ملفات الطلاب المتميزين وقصص النجاح">
        <button type="button" className={btnPrimary} onClick={() => { reset(); setOpen(true); }}>
          <Plus className="w-4 h-4" /> إضافة طالب
        </button>
      </PageHeader>

      {rows.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-10 text-center">
          <p className="text-base font-extrabold text-ink">لا يوجد طلاب في هذه القاعدة بعد</p>
          <p className="text-sm text-muted mt-1">اضغط "إضافة طالب" وابحث عنه بالاسم أو رقم الجوال.</p>
        </div>
      ) : (
        <Table head={['الطالب', 'العمر', 'رقم التواصل', 'المستوى عند الالتحاق', 'المستوى الحالي', 'الدورات المنجزة', 'الساعات', 'الاسم التجاري', 'Speaker Score', 'Fluent Score', 'آخر تقييم', 'قصة النجاح (قبل/بعد)', 'موافقة التصوير والنشر', '']}>
          {rows.map(({ p, s }) => (
            <tr key={s.id}>
              <Td className="font-bold min-w-[150px]">{formatFullName(s)}</Td>
              <Td className="tabular-nums">{s.age ?? '—'}</Td>
              <Td className="tabular-nums">{s.phone || '—'}</Td>
              <Td>
                <select className={`${inputCls} min-w-[110px]`} value={p.entry_level} onChange={(e) => onUpdate(s.id, { entry_level: Number(e.target.value) })}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((l) => <option key={l} value={l}>المستوى {l}</option>)}
                </select>
              </Td>
              <Td>{s.level_id ? `المستوى ${s.level_id}` : '—'}</Td>
              <Td className="tabular-nums">{completedCourses(s.id)}</Td>
              <Td className="tabular-nums">{totalHours(s.id)}</Td>
              <Td>
                <BlurInput className={`${inputCls} min-w-[130px]`} value={p.trade_name} placeholder="Trading name" onCommit={(v) => onUpdate(s.id, { trade_name: v })} />
              </Td>
              <Td><BlurInput type="number" className={cell} value={p.speaker_score} onCommit={(v) => onUpdate(s.id, { speaker_score: clamp(v) })} /></Td>
              <Td><BlurInput type="number" className={cell} value={p.fluent_score} onCommit={(v) => onUpdate(s.id, { fluent_score: clamp(v) })} /></Td>
              <Td><BlurInput type="date" className={`${inputCls} min-w-[140px]`} value={p.last_assessment} onCommit={(v) => onUpdate(s.id, { last_assessment: v })} /></Td>
              <Td>
                <div className="space-y-1.5 min-w-[170px]">
                  <BlurInput dir="ltr" className={inputCls} value={p.before_video} placeholder="رابط فيديو قبل" onCommit={(v) => onUpdate(s.id, { before_video: v })} />
                  <BlurInput dir="ltr" className={inputCls} value={p.after_video} placeholder="رابط فيديو بعد" onCommit={(v) => onUpdate(s.id, { after_video: v })} />
                </div>
              </Td>
              <Td>
                <button type="button" onClick={() => onUpdate(s.id, { media_consent: !p.media_consent })}>
                  <Badge tone={p.media_consent ? 'good' : 'bad'}>{p.media_consent ? 'موافق' : 'غير موافق'}</Badge>
                </button>
              </Td>
              <Td>
                <button
                  type="button"
                  aria-label="إزالة من القاعدة"
                  title="إزالة من القاعدة"
                  className="h-8 w-8 rounded-lg border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-muted inline-flex items-center justify-center"
                  onClick={() => { if (window.confirm(`إزالة ${formatFullName(s)} من قاعدة المتحدثين بطلاقة؟`)) onRemove(s.id); }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="إضافة طالب لقاعدة المتحدثين بطلاقة">
        <div className="space-y-3">
          <Field label="الطالب (ابحث بالاسم أو الجوال)">
            <StudentPicker
              students={students.filter((s) => !have.has(s.id))}
              value={sid}
              onChange={(id) => {
                setSid(id);
                const st = students.find((x) => x.id === id);
                if (st?.level_id) setEntry(String(st.level_id));
              }}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="المستوى عند الالتحاق">
              <select className={inputCls} value={entry} onChange={(e) => setEntry(e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((l) => <option key={l} value={l}>المستوى {l}</option>)}
              </select>
            </Field>
            <Field label="تاريخ آخر تقييم"><input className={inputCls} type="date" value={assessed} onChange={(e) => setAssessed(e.target.value)} /></Field>
            <Field label="Speaker Score (من 100)"><input className={inputCls} type="number" min={0} max={100} value={speaker} onChange={(e) => setSpeaker(e.target.value)} /></Field>
            <Field label="Fluent Score (من 100)"><input className={inputCls} type="number" min={0} max={100} value={fluentScore} onChange={(e) => setFluentScore(e.target.value)} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="w-4 h-4" />
            الطالب موافق على التصوير والنشر
          </label>
          <button
            type="button"
            className={btnPrimary}
            disabled={!sid}
            onClick={() => {
              onAdd({
                student_id: sid, entry_level: Number(entry), trade_name: '', speaker_score: clamp(speaker), fluent_score: clamp(fluentScore),
                last_assessment: assessed, before_video: '', after_video: '', media_consent: consent,
              });
              setOpen(false);
            }}
          >
            إضافة للقاعدة
          </button>
        </div>
      </Modal>
    </div>
  );
};
