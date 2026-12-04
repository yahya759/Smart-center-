import React, { useState } from 'react';
import { Check, Minus, Plus, Pencil, Trash2, FilePlus2 } from 'lucide-react';
import { TrainingClass, Program, Teacher } from '../data/mockData';
import {
  MinistryRecord, MinistryRequest, MinistryReqType, MinistryReqStatus, MIN_TYPE_LABEL, MIN_STATUS_LABEL, todayISO,
} from '../data/extended';
import { Badge, Field, Kpi, Modal, PageHeader, Table, Tabs, Td, btnGhost, btnPrimary, inputCls } from '../components/ui';

type FlagKey = keyof Omit<MinistryRecord, 'class_id' | 'note'>;

interface Props {
  classes: TrainingClass[];
  programs: Program[];
  teachers: Teacher[];
  records: MinistryRecord[];
  requests: MinistryRequest[];
  onToggle: (classId: string, key: FlagKey) => void;
  onNote: (classId: string, note: string) => void;
  onSaveRequest: (r: Omit<MinistryRequest, 'id'>, id?: string) => Promise<boolean>;
  onDeleteRequest: (id: string) => void;
}

const COLS: { key: FlagKey; label: string }[] = [
  { key: 'sent', label: 'أُرسلت للوزارة' },
  { key: 'records_complete', label: 'السجلات مكتملة' },
  { key: 'exam_booking', label: 'حجز الاختبار' },
  { key: 'enrollment_registry', label: 'سجل الملتحقين' },
  { key: 'results_sent', label: 'النتائج مرسلة' },
];

const STATUS_TONE: Record<MinistryReqStatus, 'info' | 'warn' | 'good' | 'bad'> = {
  new: 'info', in_progress: 'warn', done: 'good', rejected: 'bad',
};

const BlurText: React.FC<{ value: string; placeholder?: string; onCommit: (v: string) => void }> = ({ value, placeholder, onCommit }) => {
  const [v, setV] = useState(value);
  React.useEffect(() => setV(value), [value]);
  return (
    <input
      className={`${inputCls} min-w-[190px]`}
      value={v}
      placeholder={placeholder}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => { if (v !== value) onCommit(v); }}
      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
    />
  );
};

const emptyReq = (group_id: string | null = null): Omit<MinistryRequest, 'id'> => ({
  type: 'send_group', group_id, ref_no: '', status: 'new', submitted_on: todayISO(), due_on: '', note: '',
});

export const MinistryPage: React.FC<Props> = ({ classes, programs, teachers, records, requests, onToggle, onNote, onSaveRequest, onDeleteRequest }) => {
  const [tab, setTab] = useState('groups');
  const [q, setQ] = useState('');
  const [teacherF, setTeacherF] = useState('all');
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [statusF, setStatusF] = useState<'all' | MinistryReqStatus>('all');
  const [typeF, setTypeF] = useState<'all' | MinistryReqType>('all');
  const [modal, setModal] = useState<{ id?: string; data: Omit<MinistryRequest, 'id'> } | null>(null);
  const [saving, setSaving] = useState(false);

  const live = classes.filter((c) => !c.deleted_at);
  const rec = (id: string): MinistryRecord =>
    records.find((r) => r.class_id === id) ?? { class_id: id, sent: false, records_complete: false, exam_booking: false, enrollment_registry: false, results_sent: false };
  const rows = live.map((c) => ({ c, r: rec(c.id) }));
  const count = (f: (r: MinistryRecord) => boolean) => rows.filter((x) => f(x.r)).length;
  const done = (r: MinistryRecord) => COLS.filter((col) => r[col.key]).length;

  const shownRows = rows.filter(({ c, r }) => {
    if (teacherF !== 'all' && c.teacher_id !== teacherF) return false;
    if (onlyIncomplete && done(r) === COLS.length) return false;
    if (q.trim() && !`${c.name} ${c.group_no ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });

  const today = todayISO();
  const isOverdue = (r: MinistryRequest) => !!r.due_on && r.due_on < today && r.status !== 'done';
  const openReqs = requests.filter((r) => r.status === 'new' || r.status === 'in_progress').length;
  const overdue = requests.filter(isOverdue).length;
  const groupName = (id: string | null) => (id ? live.find((c) => c.id === id)?.name ?? '—' : 'عامة (غير مرتبطة بمجموعة)');
  const teacherName = (id: string) => teachers.find((t) => t.id === id)?.full_name ?? '—';

  const shownReqs = requests
    .filter((r) => (statusF === 'all' || r.status === statusF) && (typeF === 'all' || r.type === typeF))
    .sort((a, b) => (b.submitted_on || '').localeCompare(a.submitted_on || ''));

  return (
    <div className="space-y-6">
      <PageHeader title="لوحة متابعة المعاملات الوزارية" desc="تتبّع كل مجموعة أمام الوزارة، وسجّل المعاملات والطلبات وتواريخها وملاحظاتها">
        <button type="button" className={btnPrimary} onClick={() => setModal({ data: emptyReq() })}>
          <Plus className="w-4 h-4" /> معاملة جديدة
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
        <Kpi label="إجمالي المجموعات" value={live.length} tone="primary" />
        <Kpi label="مرسلة للوزارة" value={count((r) => r.sent)} tone="good" />
        <Kpi label="سجلات مكتملة" value={count((r) => r.records_complete)} tone="good" />
        <Kpi label="سجلات غير مكتملة" value={count((r) => !r.records_complete)} tone="bad" />
        <Kpi label="طلبات حجز الاختبار" value={count((r) => r.exam_booking)} />
        <Kpi label="طلبات سجل الملتحقين" value={count((r) => r.enrollment_registry)} />
        <Kpi label="النتائج المرسلة" value={count((r) => r.results_sent)} />
        <Kpi label="معاملات متأخرة" value={overdue} tone={overdue ? 'bad' : 'default'} hint={`${openReqs} قيد المتابعة`} />
      </div>

      <Tabs
        tabs={[{ id: 'groups', label: `حالة المجموعات (${live.length})` }, { id: 'requests', label: `المعاملات والطلبات (${requests.length})` }]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'groups' && (
        <>
          <div className="bg-surface rounded-[20px] border border-border-soft p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <Field label="بحث باسم المجموعة"><input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="اكتب جزءاً من الاسم..." /></Field>
            <Field label="المدرب">
              <select className={inputCls} value={teacherF} onChange={(e) => setTeacherF(e.target.value)}>
                <option value="all">كل المدربين</option>
                {teachers.filter((t) => !t.deleted_at).map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
              </select>
            </Field>
            <label className="flex items-center gap-2 h-10 text-sm font-bold text-ink">
              <input type="checkbox" checked={onlyIncomplete} onChange={(e) => setOnlyIncomplete(e.target.checked)} className="w-4 h-4" />
              إظهار غير المكتملة فقط
            </label>
          </div>
          <p className="text-xs text-muted">اضغط على الخانة لتبديل الحالة (✓ تمّت / — لم تتم). التغيير بيحفظ فوراً.</p>
          <Table head={['المجموعة', 'المدرب', 'البرنامج', ...COLS.map((c) => c.label), 'الإنجاز', 'ملاحظة', '']}>
            {shownRows.length === 0 && (
              <tr><Td className="text-muted">لا توجد مجموعات مطابقة</Td>{Array.from({ length: COLS.length + 5 }).map((_, i) => <Td key={i} />)}</tr>
            )}
            {shownRows.map(({ c, r }) => {
              const n = done(r);
              return (
                <tr key={c.id}>
                  <Td className="font-bold min-w-[210px]">{c.name}{c.group_no && <span className="block text-[11px] text-muted font-medium">{c.group_no}</span>}</Td>
                  <Td>{teacherName(c.teacher_id)}</Td>
                  <Td className="min-w-[130px]">{programs.find((p) => p.id === c.program_id)?.name ?? '—'}</Td>
                  {COLS.map((col) => (
                    <Td key={col.key}>
                      <button
                        type="button"
                        onClick={() => onToggle(c.id, col.key)}
                        aria-label={`${col.label}: ${r[col.key] ? 'تمّت' : 'لم تتم'}`}
                        aria-pressed={r[col.key]}
                        className={`w-9 h-9 rounded-xl inline-flex items-center justify-center border transition-colors ${
                          r[col.key] ? 'bg-att-present-bg text-att-present border-att-present/30' : 'bg-canvas text-muted border-border-soft hover:border-brand-primary/40'
                        }`}
                      >
                        {r[col.key] ? <Check className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                      </button>
                    </Td>
                  ))}
                  <Td><Badge tone={n === COLS.length ? 'good' : n === 0 ? 'muted' : 'warn'}>{n} / {COLS.length}</Badge></Td>
                  <Td><BlurText value={r.note ?? ''} placeholder="ملاحظة..." onCommit={(v) => onNote(c.id, v)} /></Td>
                  <Td>
                    <button type="button" className={btnGhost} onClick={() => setModal({ data: emptyReq(c.id) })}>
                      <FilePlus2 className="w-3.5 h-3.5" /> معاملة
                    </button>
                  </Td>
                </tr>
              );
            })}
          </Table>
        </>
      )}

      {tab === 'requests' && (
        <>
          <div className="bg-surface rounded-[20px] border border-border-soft p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="الحالة">
              <select className={inputCls} value={statusF} onChange={(e) => setStatusF(e.target.value as 'all' | MinistryReqStatus)}>
                <option value="all">كل الحالات</option>
                {(Object.keys(MIN_STATUS_LABEL) as MinistryReqStatus[]).map((k) => <option key={k} value={k}>{MIN_STATUS_LABEL[k]}</option>)}
              </select>
            </Field>
            <Field label="النوع">
              <select className={inputCls} value={typeF} onChange={(e) => setTypeF(e.target.value as 'all' | MinistryReqType)}>
                <option value="all">كل الأنواع</option>
                {(Object.keys(MIN_TYPE_LABEL) as MinistryReqType[]).map((k) => <option key={k} value={k}>{MIN_TYPE_LABEL[k]}</option>)}
              </select>
            </Field>
          </div>
          {shownReqs.length === 0 ? (
            <div className="bg-surface rounded-[20px] border border-border-soft p-10 text-center">
              <p className="text-base font-extrabold text-ink">لا توجد معاملات مسجلة</p>
              <p className="text-sm text-muted mt-1">اضغط "معاملة جديدة" لتسجيل أول معاملة وزارية.</p>
            </div>
          ) : (
            <Table head={['المعاملة', 'المجموعة', 'رقم المعاملة', 'الحالة', 'تاريخ التقديم', 'الموعد النهائي', 'ملاحظة', 'إجراءات']}>
              {shownReqs.map((r) => (
                <tr key={r.id}>
                  <Td className="font-bold min-w-[150px]">{MIN_TYPE_LABEL[r.type]}</Td>
                  <Td className="min-w-[180px]">{groupName(r.group_id)}</Td>
                  <Td className="tabular-nums">{r.ref_no || '—'}</Td>
                  <Td><Badge tone={STATUS_TONE[r.status]}>{MIN_STATUS_LABEL[r.status]}</Badge></Td>
                  <Td className="tabular-nums">{r.submitted_on || '—'}</Td>
                  <Td className="tabular-nums">
                    {r.due_on ? <span className={isOverdue(r) ? 'text-att-absent font-extrabold' : ''}>{r.due_on}{isOverdue(r) ? ' • متأخرة' : ''}</span> : '—'}
                  </Td>
                  <Td className="min-w-[160px] max-w-[240px] break-words">{r.note || '—'}</Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <button type="button" className={btnGhost} onClick={() => setModal({ id: r.id, data: { type: r.type, group_id: r.group_id, ref_no: r.ref_no, status: r.status, submitted_on: r.submitted_on, due_on: r.due_on, note: r.note } })}>
                        <Pencil className="w-3.5 h-3.5" /> تعديل
                      </button>
                      <button
                        type="button"
                        aria-label="حذف المعاملة"
                        className="h-8 w-8 rounded-lg border border-border-soft hover:border-att-absent/50 hover:text-att-absent text-muted inline-flex items-center justify-center"
                        onClick={() => { if (window.confirm('حذف هذه المعاملة؟')) onDeleteRequest(r.id); }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))}
            </Table>
          )}
        </>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'تعديل المعاملة' : 'معاملة وزارية جديدة'}>
        {modal && (
          <div className="space-y-3">
            <Field label="نوع المعاملة">
              <select className={inputCls} value={modal.data.type} onChange={(e) => setModal({ ...modal, data: { ...modal.data, type: e.target.value as MinistryReqType } })}>
                {(Object.keys(MIN_TYPE_LABEL) as MinistryReqType[]).map((k) => <option key={k} value={k}>{MIN_TYPE_LABEL[k]}</option>)}
              </select>
            </Field>
            <Field label="المجموعة">
              <select className={inputCls} value={modal.data.group_id ?? ''} onChange={(e) => setModal({ ...modal, data: { ...modal.data, group_id: e.target.value || null } })}>
                <option value="">عامة (غير مرتبطة بمجموعة)</option>
                {live.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="رقم المعاملة / المرجع"><input className={inputCls} dir="ltr" value={modal.data.ref_no} onChange={(e) => setModal({ ...modal, data: { ...modal.data, ref_no: e.target.value } })} /></Field>
              <Field label="الحالة">
                <select className={inputCls} value={modal.data.status} onChange={(e) => setModal({ ...modal, data: { ...modal.data, status: e.target.value as MinistryReqStatus } })}>
                  {(Object.keys(MIN_STATUS_LABEL) as MinistryReqStatus[]).map((k) => <option key={k} value={k}>{MIN_STATUS_LABEL[k]}</option>)}
                </select>
              </Field>
              <Field label="تاريخ التقديم"><input className={inputCls} type="date" value={modal.data.submitted_on} onChange={(e) => setModal({ ...modal, data: { ...modal.data, submitted_on: e.target.value } })} /></Field>
              <Field label="الموعد النهائي (اختياري)"><input className={inputCls} type="date" value={modal.data.due_on} onChange={(e) => setModal({ ...modal, data: { ...modal.data, due_on: e.target.value } })} /></Field>
            </div>
            <Field label="ملاحظات"><input className={inputCls} value={modal.data.note} onChange={(e) => setModal({ ...modal, data: { ...modal.data, note: e.target.value } })} /></Field>
            {modal.data.status === 'done' && modal.data.group_id && modal.data.type !== 'other' && (
              <p className="text-xs text-att-present font-semibold">عند الحفظ بحالة "منجزة" بتتعلّم الخطوة المقابلة تلقائياً في حالة المجموعة.</p>
            )}
            <button
              type="button"
              className={btnPrimary}
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                const ok = await onSaveRequest(modal.data, modal.id);
                setSaving(false);
                if (ok) setModal(null);
              }}
            >
              {saving ? 'جارٍ الحفظ...' : modal.id ? 'حفظ التعديل' : 'إضافة المعاملة'}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
