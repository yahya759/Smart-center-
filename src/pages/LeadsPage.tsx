import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Lead, LeadStatus, LEAD_STATUS_LABEL, todayISO } from '../data/extended';
import { Badge, Bar, Card, Field, Modal, PageHeader, Table, Td, btnPrimary, inputCls } from '../components/ui';

interface Props {
  leads: Lead[];
  onAdd: (l: Omit<Lead, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<Lead>) => void;
}

const ORDER: LeadStatus[] = ['new', 'contacted', 'interested', 'booked', 'registered', 'lost'];
// مراحل القمع: كل مرحلة تشمل ما بعدها
const RANK: Record<LeadStatus, number> = { new: 0, contacted: 1, interested: 2, booked: 3, registered: 4, lost: -1 };

export const LeadsPage: React.FC<Props> = ({ leads, onAdd, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', course: '', secretary: '', inquiry_date: todayISO() });

  const total = leads.length;
  const reached = (min: number) => leads.filter((l) => RANK[l.status] >= min).length;
  const funnel = [
    { label: 'استفسارات جديدة', n: total },
    { label: 'تم التواصل معهم', n: leads.filter((l) => RANK[l.status] >= 1 || (l.status === 'lost' && !!l.lost_reason)).length },
    { label: 'مهتمون بالتسجيل', n: reached(2) },
    { label: 'حجزوا مقاعد', n: reached(3) },
    { label: 'سجّلوا فعلياً', n: reached(4) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="إدارة التسجيل والعملاء" desc="متابعة الاستفسارات من أول تواصل حتى التسجيل الفعلي">
        <button type="button" className={btnPrimary} onClick={() => setOpen(true)}><Plus className="w-4 h-4" />استفسار جديد</button>
      </PageHeader>

      <Card title="قمع التسجيل">
        <div className="space-y-3">
          {funnel.map((x) => (
            <div key={x.label} className="flex items-center gap-3">
              <span className="w-36 text-sm font-bold text-ink shrink-0">{x.label}</span>
              <div className="flex-1"><Bar pct={total ? (x.n / total) * 100 : 0} tone="primary" /></div>
              <span className="w-20 text-sm font-bold tabular-nums text-left">{x.n} <span className="text-muted font-medium text-xs">({total ? Math.round((x.n / total) * 100) : 0}%)</span></span>
            </div>
          ))}
        </div>
      </Card>

      <Table head={['الاسم', 'رقم التواصل', 'الدورة المهتم بها', 'تاريخ الاستفسار', 'السكرتير المسؤول', 'الحالة', 'سبب عدم التسجيل']}>
        {[...leads].sort((a, b) => b.inquiry_date.localeCompare(a.inquiry_date)).map((l) => (
          <tr key={l.id}>
            <Td className="font-bold">{l.name}</Td>
            <Td className="tabular-nums">{l.phone}</Td>
            <Td>{l.course}</Td>
            <Td className="tabular-nums">{l.inquiry_date}</Td>
            <Td>{l.secretary}</Td>
            <Td>
              <select
                className={`${inputCls} min-w-[140px]`}
                value={l.status}
                onChange={(e) => onUpdate(l.id, { status: e.target.value as LeadStatus })}
              >
                {ORDER.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>)}
              </select>
            </Td>
            <Td>
              {l.status === 'lost' ? (
                <input className={`${inputCls} min-w-[160px]`} value={l.lost_reason} onChange={(e) => onUpdate(l.id, { lost_reason: e.target.value })} placeholder="اكتب السبب" />
              ) : (
                <Badge>—</Badge>
              )}
            </Td>
          </tr>
        ))}
      </Table>

      <Modal open={open} onClose={() => setOpen(false)} title="تسجيل استفسار جديد">
        <div className="space-y-3">
          <Field label="الاسم"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="رقم التواصل"><input className={inputCls} dir="ltr" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label="الدورة المهتم بها"><input className={inputCls} value={f.course} onChange={(e) => setF({ ...f, course: e.target.value })} /></Field>
          <Field label="السكرتير المسؤول"><input className={inputCls} value={f.secretary} onChange={(e) => setF({ ...f, secretary: e.target.value })} /></Field>
          <Field label="تاريخ الاستفسار"><input className={inputCls} type="date" value={f.inquiry_date} onChange={(e) => setF({ ...f, inquiry_date: e.target.value })} /></Field>
          <button
            type="button"
            className={btnPrimary}
            disabled={!f.name.trim() || !f.phone.trim()}
            onClick={() => { onAdd({ ...f, name: f.name.trim(), status: 'new', lost_reason: '' }); setF({ name: '', phone: '', course: '', secretary: '', inquiry_date: todayISO() }); setOpen(false); }}
          >
            حفظ
          </button>
        </div>
      </Modal>
    </div>
  );
};
