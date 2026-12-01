import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, ShieldX, Star } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Student,
  Teacher,
  TrainingClass,
  AttendanceStatus,
  formatFullName,
} from '../data/mockData';
import { Certificate, TrainerEvaluation, todayISO } from '../data/extended';
import { Logo } from '../components/Logo';
import { btnPrimary, inputCls } from '../components/ui';

const Shell: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="min-h-screen bg-canvas flex items-start justify-center p-4 sm:p-8" dir="rtl">
    <div className="w-full max-w-2xl bg-surface rounded-[24px] border border-border-soft p-5 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <Logo size={52} showRingText={false} />
        <div>
          <p className="text-xs font-bold text-muted">مركز سمارت الدولي التدريبي</p>
          <h1 className="text-xl font-extrabold text-ink">{title}</h1>
        </div>
      </div>
      {children}
    </div>
  </div>
);

// ---------------- رابط حضور المدرب ----------------
const OPTIONS: { v: AttendanceStatus; label: string; on: string }[] = [
  { v: 'present', label: 'حاضر', on: 'bg-att-present text-white border-att-present' },
  { v: 'absent', label: 'غائب', on: 'bg-att-absent text-white border-att-absent' },
  { v: 'late', label: 'متأخر', on: 'bg-brand-gold text-brand-navy border-brand-gold' },
  { v: 'excused', label: 'بعذر', on: 'bg-att-excused text-white border-att-excused' },
];

export const TeacherAttendanceView: React.FC<{
  classId: string;
  classes: TrainingClass[];
  students: Student[];
  teachers: Teacher[];
  onSave: (
    classId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus; note: string }[]
  ) => void;
}> = ({ classId, classes, students, teachers, onSave }) => {
  const cls = classes.find((c) => c.id === classId && !c.deleted_at);
  const [date, setDate] = useState(todayISO());
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [saved, setSaved] = useState(false);

  if (!cls) {
    return (
      <Shell title="رابط غير صالح">
        <p className="text-sm text-muted">هذا الرابط غير صحيح أو أن المجموعة غير موجودة.</p>
      </Shell>
    );
  }

  const roster = students.filter((s) => !s.deleted_at && s.status === 'active' && s.class_id === cls.id);
  const teacher = teachers.find((t) => t.id === cls.teacher_id);

  return (
    <Shell title={`تسجيل الحضور — ${cls.name}`}>
      <p className="text-sm text-muted">المدرب: {teacher?.full_name ?? '—'} • {cls.schedule}</p>
      <input type="date" value={date} max={todayISO()} onChange={(e) => { setDate(e.target.value); setSaved(false); }} className={inputCls} />

      <div className="flex gap-2">
        <button type="button" onClick={() => setMarks(Object.fromEntries(roster.map((s) => [s.id, 'present'])))} className="h-9 px-3 rounded-xl border border-border-soft text-xs font-bold hover:bg-canvas">
          تحديد الكل حاضر
        </button>
      </div>

      <div className="space-y-2.5">
        {roster.length === 0 && <p className="text-sm text-muted">لا يوجد طلاب في هذه المجموعة.</p>}
        {roster.map((s) => (
          <div key={s.id} className="rounded-2xl border border-border-soft p-3 space-y-2">
            <p className="text-sm font-bold text-ink">{formatFullName(s)}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {OPTIONS.map((o) => (
                <button
                  key={o.v}
                  type="button"
                  onClick={() => { setMarks((m) => ({ ...m, [s.id]: o.v })); setSaved(false); }}
                  className={`h-10 rounded-xl border text-xs font-bold transition-colors ${
                    marks[s.id] === o.v ? o.on : 'bg-canvas/60 text-muted border-border-soft'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className={`${btnPrimary} w-full justify-center h-12`}
        disabled={Object.keys(marks).length === 0}
        onClick={() => {
          onSave(cls.id, date, Object.entries(marks).map(([studentId, status]) => ({ studentId, status, note: '' })));
          setSaved(true);
        }}
      >
        حفظ حضور هذه الحصة
      </button>
      {saved && (
        <p className="flex items-center gap-2 text-sm font-bold text-att-present">
          <CheckCircle2 className="w-4 h-4" /> تم حفظ الحضور بتاريخ {date}
        </p>
      )}
    </Shell>
  );
};

// ---------------- فورم تقييم المدرب ----------------
export const TrainerRatingView: React.FC<{
  teacherId: string;
  teachers: Teacher[];
  alreadyRated?: boolean;
  onSubmit: (e: Omit<TrainerEvaluation, 'id'>) => Promise<'ok' | 'duplicate' | 'error'>;
}> = ({ teacherId, teachers, alreadyRated, onSubmit }) => {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const teacher = teachers.find((t) => t.id === teacherId && !t.deleted_at);
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);

  if (!teacher) {
    return (
      <Shell title="رابط غير صالح">
        <p className="text-sm text-muted">هذا الرابط غير صحيح.</p>
      </Shell>
    );
  }
  if (alreadyRated) {
    return (
      <Shell title="تم التقييم مسبقاً">
        <p className="flex items-center gap-2 text-sm font-bold text-att-present">
          <CheckCircle2 className="w-5 h-5" /> لقد قمت بتقييم هذا المدرب من قبل، شكراً لك.
        </p>
      </Shell>
    );
  }
  if (done) {
    return (
      <Shell title="شكراً لك">
        <p className="flex items-center gap-2 text-sm font-bold text-att-present">
          <CheckCircle2 className="w-5 h-5" /> تم إرسال تقييمك بنجاح.
        </p>
      </Shell>
    );
  }
  return (
    <Shell title={`تقييم المدرب: ${teacher.full_name}`}>
      <p className="text-sm text-muted">تقييمك يساعدنا على تحسين جودة التدريب. التقييم سري.</p>
      <div className="flex gap-2" dir="ltr">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setScore(n)} aria-label={`${n} نجوم`}>
            <Star className={`w-9 h-9 ${n <= score ? 'fill-brand-gold text-brand-gold' : 'text-border-soft'}`} />
          </button>
        ))}
      </div>
      <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="ملاحظاتك (اختياري)" className="w-full p-3 rounded-xl border border-border-soft bg-canvas/50 text-sm focus:outline-none focus:border-brand-primary" />
      <button
        type="button"
        className={`${btnPrimary} w-full justify-center h-12`}
        disabled={score === 0 || busy}
        onClick={async () => {
          setBusy(true);
          setMsg(null);
          const r = await onSubmit({ teacher_id: teacher.id, score, comment, date: todayISO() });
          setBusy(false);
          if (r === 'ok' || r === 'duplicate') setDone(true);
          else setMsg('تعذّر إرسال التقييم، حاول مرة أخرى');
        }}
      >
        {busy ? 'جارٍ الإرسال...' : 'إرسال التقييم'}
      </button>
      {msg && <p role="alert" className="text-sm font-semibold text-att-absent">{msg}</p>}
    </Shell>
  );
};

// ---------------- التحقق من الشهادة (QR) ----------------
export const CertificateView: React.FC<{
  serial: string;
  certificates: Certificate[];
  students: Student[];
}> = ({ serial, certificates, students }) => {
  const cert = certificates.find((c) => c.serial === serial);
  const student = cert ? students.find((s) => s.id === cert.student_id) : undefined;

  if (!cert || !student) {
    return (
      <Shell title="التحقق من الشهادة">
        <p className="flex items-center gap-2 text-sm font-bold text-att-absent">
          <ShieldX className="w-5 h-5" /> لم يتم العثور على شهادة بهذا الرقم التسلسلي.
        </p>
      </Shell>
    );
  }
  return <Shell title="شهادة موثّقة"><CertificateCard cert={cert} studentName={formatFullName(student)} showVerified /></Shell>;
};

export const CertificateCard: React.FC<{ cert: Certificate; studentName: string; showVerified?: boolean }> = ({
  cert,
  studentName,
  showVerified,
}) => {
  const url = `${window.location.origin}${window.location.pathname}#/cert/${cert.serial}`;
  const rows: [string, string][] = [
    ['اسم الطالب', studentName],
    ['البرنامج', cert.program_name],
    ['الدورة', cert.course_name],
    ['رقم المجموعة', cert.group_no],
    ['المدرب', cert.trainer_name],
    ['تاريخ البداية', cert.start_date],
    ['تاريخ النهاية', cert.end_date],
    ['الساعات التدريبية', String(cert.hours)],
    ['نسبة الحضور', `${cert.attendance_pct}%`],
    ['العلامة النهائية', `${cert.final_score}/100`],
    ['التقدير', cert.grade],
    ['الرقم التسلسلي', cert.serial],
    ['تاريخ الإصدار', cert.issue_date],
  ];
  return (
    <div className="space-y-4">
      {showVerified && (
        <p className="flex items-center gap-2 text-sm font-bold text-att-present">
          <ShieldCheck className="w-5 h-5" /> هذه الشهادة صادرة عن المركز وصالحة.
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-5 items-start">
        <dl className="flex-1 w-full divide-y divide-border-soft text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 py-2">
              <dt className="text-muted">{k}</dt>
              <dd className="font-bold text-ink text-left">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="p-3 bg-white border border-border-soft rounded-2xl shrink-0 self-center">
          <QRCodeSVG value={url} size={132} />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// مسارات عامة مربوطة بقاعدة البيانات (بدون تسجيل دخول، عبر دوال آمنة)
// ============================================================================
import { useEffect } from 'react';
import { AttendancePage } from './AttendancePage';
import { ToastContainer, ToastItem } from '../components/Toast';
import { rpcRoster, rpcSaveAttendance, rpcTeacherName, rpcRate, rpcHasRated, rpcVerifyCert } from '../data/api';
import { getDeviceId } from '../lib/device';
import { AttendanceRecord } from '../data/mockData';

export const PublicAttendanceRoute: React.FC<{ token: string }> = ({ token }) => {
  const [state, setState] = useState<'loading' | 'invalid' | 'ok'>('loading');
  const [cls, setCls] = useState<TrainingClass | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `t-${Date.now()}`;
    setToasts((p) => [...p, { id, message, type }]);
    window.setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3600);
  };

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    rpcRoster(token, today)
      .then((r) => {
        if (!r) return setState('invalid');
        setCls({ id: token, name: r.group_name, program_id: '', level_number: 0, teacher_id: '', schedule: r.schedule ?? '', room: '', max_capacity: 99, deleted_at: null });
        setStudents(r.students.map((s) => ({
          id: s.id, first_name: s.name, father_name: '', grandfather_name: '', phone: '', national_id: '', level_id: 0, program_id: '',
          class_id: token, status: 'active', notes: '', registered_at: '', graduated_at: null, deleted_at: null,
        })));
        setRecords(r.students.filter((s) => s.status).map((s) => ({
          id: `r-${s.id}`, student_id: s.id, class_id: token, date: today, status: s.status as AttendanceRecord['status'], note: s.note ?? '', deleted_at: null,
        })));
        setState('ok');
      })
      .catch(() => setState('invalid'));
  }, [token]);

  if (state === 'loading') return <div className="min-h-screen flex items-center justify-center text-muted" dir="rtl">جارٍ التحميل...</div>;
  if (state === 'invalid' || !cls) return <div className="min-h-screen flex items-center justify-center text-muted" dir="rtl">رابط الحضور غير صالح أو منتهي</div>;

  return (
    <div className="min-h-screen bg-canvas text-ink px-3 pb-6 sm:p-6 max-w-5xl mx-auto" dir="rtl" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}>
      <div className="flex items-center gap-3 mb-4 sm:mb-5">
        <Logo size={40} showRingText={false} />
        <p className="text-sm font-extrabold text-brand-navy">مركز سمارت الدولي التدريبي</p>
      </div>
      <AttendancePage
        students={students}
        programs={[]}
        classes={[cls]}
        attendanceRecords={records}
        lockedClassId={token}
        onSaveAttendance={async (_c, date, entries) => {
          try {
            await rpcSaveAttendance(token, date, entries);
            setRecords((prev) => [
              ...prev.filter((r) => !(r.date === date && entries.some((e) => e.studentId === r.student_id))),
              ...entries.map((e) => ({ id: `r-${e.studentId}-${date}`, student_id: e.studentId, class_id: token, date, status: e.status, note: e.note, deleted_at: null })),
            ]);
            toast('تم حفظ الحضور');
          } catch {
            toast('تعذّر الحفظ، تأكد من الاتصال وحاول مرة أخرى', 'error');
          }
        }}
        onShowToast={toast}
      />
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </div>
  );
};

export const PublicRatingRoute: React.FC<{ teacherId: string }> = ({ teacherId }) => {
  const [name, setName] = useState<string | null | undefined>(undefined);
  const [rated, setRated] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    rpcTeacherName(teacherId).then(setName).catch(() => setName(null));
    rpcHasRated(teacherId, getDeviceId()).then(setRated).catch(() => setRated(false));
  }, [teacherId]);
  if (name === undefined || rated === undefined) return <div className="min-h-screen flex items-center justify-center text-muted" dir="rtl">جارٍ التحميل...</div>;
  const teachers: Teacher[] = name
    ? [{ id: teacherId, full_name: name, phone: '', specialization: '', status: 'active', created_at: '', deleted_at: null }]
    : [];
  return (
    <TrainerRatingView
      teacherId={teacherId}
      teachers={teachers}
      alreadyRated={rated}
      onSubmit={async (e) => {
        try {
          await rpcRate(teacherId, e.score, e.comment, getDeviceId());
          return 'ok';
        } catch (err) {
          return (err as Error).message.includes('already_rated') ? 'duplicate' : 'error';
        }
      }}
    />
  );
};

export const PublicCertRoute: React.FC<{ serial: string }> = ({ serial }) => {
  const [data, setData] = useState<Record<string, unknown> | null | undefined>(undefined);
  useEffect(() => { rpcVerifyCert(serial).then((d) => setData(d)).catch(() => setData(null)); }, [serial]);
  if (data === undefined) return <div className="min-h-screen flex items-center justify-center text-muted" dir="rtl">جارٍ التحميل...</div>;
  const d = data as Record<string, any> | null; // eslint-disable-line @typescript-eslint/no-explicit-any
  const certs: Certificate[] = d ? [{
    id: 'x', serial: d.serial, student_id: 'x', program_name: d.program_name ?? '', course_name: d.course_name ?? '', group_no: d.group_no ?? '',
    trainer_name: d.trainer_name ?? '', start_date: d.start_date ?? '', end_date: d.end_date ?? '', hours: Number(d.hours ?? 0),
    attendance_pct: Number(d.attendance_pct ?? 0), final_score: Number(d.final_score ?? 0), grade: d.grade ?? '', issue_date: d.issue_date ?? '',
  }] : [];
  const studs: Student[] = d ? [{
    id: 'x', first_name: d.student_name, father_name: '', grandfather_name: '', phone: '', national_id: '', level_id: 0, program_id: '',
    class_id: null, status: 'graduated', notes: '', registered_at: '', graduated_at: null, deleted_at: null,
  }] : [];
  return <CertificateView serial={serial} certificates={certs} students={studs} />;
};
