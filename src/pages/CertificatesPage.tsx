import React, { useState } from 'react';
import { Plus, QrCode, Link2, Printer } from 'lucide-react';
import { Student, Program, TrainingClass, Teacher, AttendanceRecord, formatFullName } from '../data/mockData';
import { Certificate, attendancePct, gradeFromScore, makeSerial, todayISO } from '../data/extended';
import { CertificateCard } from './PublicPages';
import { Badge, Field, Modal, PageHeader, Table, Td, btnGhost, btnPrimary, inputCls } from '../components/ui';

interface Props {
  certificates: Certificate[];
  students: Student[];
  programs: Program[];
  classes: TrainingClass[];
  teachers: Teacher[];
  attendanceRecords: AttendanceRecord[];
  onIssue: (c: Certificate) => void;
  onCopyLink: (text: string, msg: string) => void;
}

export const CertificatesPage: React.FC<Props> = ({
  certificates,
  students,
  programs,
  classes,
  teachers,
  attendanceRecords,
  onIssue,
  onCopyLink,
}) => {
  const [issueOpen, setIssueOpen] = useState(false);
  const [sid, setSid] = useState('');
  const [score, setScore] = useState('');
  const [course, setCourse] = useState('');
  const [view, setView] = useState<Certificate | null>(null);

  const eligible = students.filter((s) => !s.deleted_at && (s.status === 'graduated' || s.status === 'active'));
  const nameOf = (id: string) => {
    const s = students.find((x) => x.id === id);
    return s ? formatFullName(s) : '—';
  };

  const issue = () => {
    const s = students.find((x) => x.id === sid);
    if (!s) return;
    const cls = classes.find((c) => c.id === s.class_id);
    const prog = programs.find((p) => p.id === s.program_id);
    const teacher = teachers.find((t) => t.id === cls?.teacher_id);
    const fs = Math.min(100, Math.max(0, Number(score)));
    onIssue({
      id: `cert-${Date.now()}`,
      serial: makeSerial(certificates.length + 1),
      student_id: s.id,
      program_name: prog?.name ?? '—',
      course_name: course.trim() || `${prog?.name ?? ''} — المستوى ${s.level_id}`,
      group_no: cls?.group_no ?? '—',
      trainer_name: teacher?.full_name ?? '—',
      start_date: cls?.start_date ?? s.registered_at,
      end_date: cls?.end_date ?? todayISO(),
      hours: cls?.total_hours ?? 0,
      attendance_pct: attendancePct(attendanceRecords, (r) => r.student_id === s.id) ?? 0,
      final_score: fs,
      grade: gradeFromScore(fs),
      issue_date: todayISO(),
    });
    setSid(''); setScore(''); setCourse(''); setIssueOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="قاعدة بيانات الشهادات" desc="إصدار الشهادات ورمز QR للتحقق من صحتها">
        <button type="button" className={btnPrimary} onClick={() => setIssueOpen(true)}>
          <Plus className="w-4 h-4" /> إصدار شهادة
        </button>
      </PageHeader>

      <Table head={['الرقم التسلسلي', 'الطالب', 'الدورة', 'المجموعة', 'العلامة', 'التقدير', 'تاريخ الإصدار', 'إجراءات']}>
        {certificates.length === 0 ? (
          <tr><Td className="text-muted" >لا توجد شهادات صادرة بعد</Td><Td /><Td /><Td /><Td /><Td /><Td /><Td /></tr>
        ) : (
          certificates.map((c) => (
            <tr key={c.id}>
              <Td className="font-mono text-xs">{c.serial}</Td>
              <Td className="font-bold">{nameOf(c.student_id)}</Td>
              <Td>{c.course_name}</Td>
              <Td>{c.group_no}</Td>
              <Td className="tabular-nums">{c.final_score}</Td>
              <Td><Badge tone={c.final_score >= 60 ? 'good' : 'bad'}>{c.grade}</Badge></Td>
              <Td className="tabular-nums">{c.issue_date}</Td>
              <Td>
                <div className="flex gap-1.5">
                  <button type="button" className={btnGhost} onClick={() => setView(c)}><QrCode className="w-3.5 h-3.5" />عرض</button>
                  <button
                    type="button"
                    className={btnGhost}
                    onClick={() => onCopyLink(`${window.location.origin}${window.location.pathname}#/cert/${c.serial}`, 'تم نسخ رابط التحقق')}
                  >
                    <Link2 className="w-3.5 h-3.5" />رابط
                  </button>
                </div>
              </Td>
            </tr>
          ))
        )}
      </Table>

      <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title="إصدار شهادة جديدة">
        <div className="space-y-3">
          <Field label="الطالب">
            <select
              className={inputCls}
              value={sid}
              onChange={(e) => {
                setSid(e.target.value);
                const s = students.find((x) => x.id === e.target.value);
                if (s?.academic_result != null) setScore(String(s.academic_result));
              }}
            >
              <option value="">اختر الطالب</option>
              {eligible.map((s) => <option key={s.id} value={s.id}>{formatFullName(s)}</option>)}
            </select>
          </Field>
          <Field label="اسم الدورة (اختياري)"><input className={inputCls} value={course} onChange={(e) => setCourse(e.target.value)} /></Field>
          <Field label="العلامة النهائية (من 100)"><input className={inputCls} type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} /></Field>
          <p className="text-xs text-muted">البرنامج، المجموعة، المدرب، التواريخ، الساعات ونسبة الحضور تُسحب تلقائياً من بيانات الطالب والمجموعة.</p>
          <button type="button" className={btnPrimary} disabled={!sid || score === ''} onClick={issue}>إصدار</button>
        </div>
      </Modal>

      <Modal open={!!view} onClose={() => setView(null)} title="الشهادة">
        {view && (
          <div className="space-y-4">
            <CertificateCard cert={view} studentName={nameOf(view.student_id)} />
            <button type="button" className={btnPrimary} onClick={() => window.print()}><Printer className="w-4 h-4" />طباعة</button>
          </div>
        )}
      </Modal>
    </div>
  );
};
