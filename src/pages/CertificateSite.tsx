import React, { useMemo, useState } from 'react';
import { Printer, Link2, ShieldCheck, ShieldX, MessageCircle, Search, Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Logo } from '../components/Logo';

export interface CertData {
  serial: string;
  student_name: string;
  program_name: string;
  course_name: string;
  group_no: string;
  trainer_name: string;
  start_date: string;
  end_date: string;
  hours: number;
  attendance_pct: number;
  final_score: number;
  grade: string;
  issue_date: string;
  center_name: string;
}

const NAVY = '#0F2A6B';
const ROYAL = '#1E40AF';
const GOLD = '#E9B824';
const GOLD_DEEP = '#B98A10';
const PAPER = '#FFFDF7';

const fmtDate = (d: string) => {
  if (!d) return '—';
  const t = new Date(d);
  if (isNaN(t.getTime())) return d;
  return t.toLocaleDateString('ar-PS-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
};
const scoreText = (n: number) => `${n} من 100`;
const Nb: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const certUrl = (serial: string) => `${window.location.origin}${window.location.pathname}#/cert/${serial}`;

/* ---------- عناصر الزخرفة ---------- */
const Corner: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <svg viewBox="0 0 100 100" className="absolute" style={{ width: '9cqw', height: '9cqw', ...style }} aria-hidden="true">
    <path d="M3 3 H70 M3 3 V70" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="square" />
    <path d="M11 11 H46 M11 11 V46" stroke={NAVY} strokeWidth="1.2" fill="none" />
    <path d="M22 22 l6 -6 l6 6 l-6 6 z" fill={GOLD} />
    <circle cx="48" cy="11" r="1.8" fill={GOLD} />
    <circle cx="11" cy="48" r="1.8" fill={GOLD} />
  </svg>
);

const Seal: React.FC<{ size: string }> = ({ size }) => {
  const id = React.useId().replace(/:/g, '');
  const petals = useMemo(() => {
    const pts: string[] = [];
    const n = 28;
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * 2 * i) / (n * 2);
      const r = i % 2 === 0 ? 56 : 51;
      pts.push(`${(60 + r * Math.cos(a)).toFixed(2)},${(62 + r * Math.sin(a)).toFixed(2)}`);
    }
    return pts.join(' ');
  }, []);
  return (
    <svg viewBox="0 0 120 150" style={{ width: size, height: `calc(${size} * 1.25)` }} aria-label="ختم الاعتماد" role="img">
      <defs>
        <radialGradient id={`g${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FBE7A1" />
          <stop offset="45%" stopColor={GOLD} />
          <stop offset="100%" stopColor={GOLD_DEEP} />
        </radialGradient>
      </defs>
      <polygon points="38,100 22,148 44,138 56,150 62,104" fill={NAVY} />
      <polygon points="82,100 98,148 76,138 64,150 58,104" fill={ROYAL} />
      <polygon points={petals} fill={`url(#g${id})`} stroke={GOLD_DEEP} strokeWidth="0.8" />
      <circle cx="60" cy="62" r="42" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.6" />
      <circle cx="60" cy="62" r="37" fill="none" stroke={NAVY} strokeOpacity="0.55" strokeWidth="0.8" />
      <path d="M60 30 l4 9 l10 1 l-7.5 6.5 l2.5 9.5 l-9 -5.5 l-9 5.5 l2.5 -9.5 l-7.5 -6.5 l10 -1 z" fill={NAVY} transform="translate(0,-2) scale(1)" />
      <text x="60" y="76" textAnchor="middle" fontFamily="Cairo, sans-serif" fontWeight="800" fontSize="15" fill={NAVY}>معتمدة</text>
      <text x="60" y="90" textAnchor="middle" fontFamily="Cairo, sans-serif" fontWeight="700" fontSize="7.5" fill={NAVY} opacity="0.8">شهادة موثّقة</text>
    </svg>
  );
};

const Divider: React.FC<{ width?: string }> = ({ width = '34cqw' }) => (
  <div className="flex items-center justify-center" style={{ width, gap: '1cqw' }} aria-hidden="true">
    <span style={{ flex: 1, height: '0.18cqw', background: `linear-gradient(to left, ${GOLD}, transparent)` }} />
    <span style={{ width: '0.9cqw', height: '0.9cqw', background: GOLD, transform: 'rotate(45deg)' }} />
    <span style={{ flex: 1, height: '0.18cqw', background: `linear-gradient(to right, ${GOLD}, transparent)` }} />
  </div>
);

/* ---------- الشهادة الأفقية (للشاشات الكبيرة والطباعة) ---------- */
const LandscapeCertificate: React.FC<{ c: CertData }> = ({ c }) => {
  const stats: [string, string][] = [
    ['العلامة النهائية', scoreText(c.final_score)],
    ['التقدير', c.grade || '—'],
    ['نسبة الحضور', `${c.attendance_pct}%`],
    ['الساعات التدريبية', `${c.hours} ساعة`],
  ];
  return (
    <div id="cert-landscape" className="hidden md:block w-full max-w-[1120px] mx-auto" style={{ containerType: 'inline-size' }}>
      <div className="relative overflow-hidden shadow-[0_30px_80px_-30px_rgba(15,42,107,0.55)]" style={{ aspectRatio: '297 / 210', background: PAPER }}>
        <div className="absolute inset-0" style={{ border: `1.4cqw solid ${NAVY}` }} />
        <div className="absolute" style={{ inset: '1.4cqw', border: `0.28cqw solid ${GOLD}` }} />
        <div className="absolute" style={{ inset: '2.1cqw', border: `0.1cqw solid ${NAVY}`, opacity: 0.35 }} />
        <Corner style={{ top: '2.6cqw', right: '2.6cqw' }} />
        <Corner style={{ top: '2.6cqw', left: '2.6cqw', transform: 'scaleX(-1)' }} />
        <Corner style={{ bottom: '2.6cqw', right: '2.6cqw', transform: 'scaleY(-1)' }} />
        <Corner style={{ bottom: '2.6cqw', left: '2.6cqw', transform: 'scale(-1,-1)' }} />

        {/* علامة مائية */}
        <div className="absolute left-1/2 top-1/2 pointer-events-none" style={{ transform: 'translate(-50%,-50%)', opacity: 0.035, width: '46cqw' }} aria-hidden="true">
          <Logo size={600} showRingText className="w-full h-auto" />
        </div>

        <div className="absolute flex flex-col items-center text-center" style={{ inset: '4.4cqw 11cqw 5.2cqw', direction: 'rtl' }}>
          <div className="flex items-center" style={{ gap: '1.2cqw' }}>
            <div style={{ width: '6.4cqw', height: '6.4cqw' }}><Logo size={200} showRingText className="w-full h-full" /></div>
            <div className="text-right">
              <p style={{ fontFamily: 'Amiri, serif', fontWeight: 700, fontSize: '2.5cqw', color: NAVY, lineHeight: 1.2 }}>{c.center_name}</p>
              <p style={{ fontSize: '1.15cqw', color: '#64748B', letterSpacing: '0.04em' }} dir="ltr">Smart International Center</p>
            </div>
          </div>

          <h2 style={{ fontFamily: 'Amiri, serif', fontWeight: 700, fontSize: '5.6cqw', color: NAVY, lineHeight: 1.15, marginTop: '1.8cqw' }}>شهادة إتمام دورة تدريبية</h2>
          <Divider />
          <p style={{ fontSize: '1.55cqw', color: '#475569', marginTop: '1.3cqw' }}>تشهد إدارة المركز بأن الطالب/ـة</p>
          <p style={{ fontFamily: 'Amiri, serif', fontWeight: 700, fontSize: '6.2cqw', color: ROYAL, lineHeight: 1.25, marginTop: '0.6cqw' }}>{c.student_name}</p>
          <Divider width="26cqw" />
          <p style={{ fontSize: '1.85cqw', color: '#1E293B', lineHeight: 1.8, marginTop: '1.4cqw', maxWidth: '68cqw' }}>
            قد أتمّ بنجاح دورة <b style={{ color: NAVY }}>«{c.course_name}»</b> ضمن {c.program_name}،
            في الفترة من <Nb>{fmtDate(c.start_date)}</Nb> إلى <Nb>{fmtDate(c.end_date)}</Nb>، وحصل على تقدير <b style={{ color: NAVY }}>{c.grade}</b>.
          </p>
          <p style={{ fontSize: '1.3cqw', color: '#64748B', marginTop: '0.7cqw' }}>
            المدرب: {c.trainer_name} &nbsp;•&nbsp; رقم المجموعة: {c.group_no}
          </p>

          <div className="grid w-full" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginTop: '2.2cqw', maxWidth: '72cqw', borderTop: `0.12cqw solid ${GOLD}`, borderBottom: `0.12cqw solid ${GOLD}` }}>
            {stats.map(([k, v], i) => (
              <div key={k} style={{ padding: '0.9cqw 0', borderInlineStart: i ? `0.1cqw solid ${NAVY}33` : undefined }}>
                <p style={{ fontSize: '1.1cqw', color: '#64748B' }}>{k}</p>
                <p style={{ fontSize: '2.4cqw', fontWeight: 800, color: NAVY, lineHeight: 1.35 }}>{v}</p>
              </div>
            ))}
          </div>

          <div className="grid w-full items-end" style={{ gridTemplateColumns: '1fr auto 1fr', marginTop: 'auto', maxWidth: '74cqw' }}>
            <div className="text-center justify-self-start" style={{ width: '17cqw' }}>
              <div style={{ borderTop: `0.14cqw solid ${NAVY}`, marginBottom: '0.5cqw' }} />
              <p style={{ fontSize: '1.3cqw', fontWeight: 700, color: NAVY }}>مدير المركز</p>
              <p style={{ fontSize: '1cqw', color: '#64748B' }}>تاريخ الإصدار: {fmtDate(c.issue_date)}</p>
            </div>
            <div className="justify-self-center"><Seal size="10.4cqw" /></div>
            <div className="flex items-end justify-self-end" style={{ gap: '0.9cqw' }}>
              <div className="text-left" dir="ltr">
                <p style={{ fontSize: '0.95cqw', color: '#64748B' }}>Serial No.</p>
                <p style={{ fontSize: '1.3cqw', fontWeight: 700, color: NAVY, fontFamily: '"IBM Plex Mono", monospace' }}>{c.serial}</p>
                <p style={{ fontSize: '0.9cqw', color: '#64748B' }}>امسح للتحقق</p>
              </div>
              <div style={{ background: '#fff', padding: '0.6cqw', border: `0.12cqw solid ${GOLD}` }}>
                <QRCodeSVG value={certUrl(c.serial)} size={120} style={{ width: '7.6cqw', height: '7.6cqw', display: 'block' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- الشهادة العمودية (للجوال) ---------- */
const PortraitCertificate: React.FC<{ c: CertData }> = ({ c }) => {
  const rows: [string, string][] = [
    ['الدورة', c.course_name], ['البرنامج', c.program_name], ['رقم المجموعة', c.group_no], ['المدرب', c.trainer_name],
    ['من', fmtDate(c.start_date)], ['إلى', fmtDate(c.end_date)], ['الساعات التدريبية', `${c.hours} ساعة`],
    ['نسبة الحضور', `${c.attendance_pct}%`], ['العلامة النهائية', scoreText(c.final_score)],
  ];
  return (
    <div className="md:hidden relative mx-auto max-w-md" style={{ background: PAPER, border: `7px solid ${NAVY}`, boxShadow: '0 24px 60px -28px rgba(15,42,107,.6)' }}>
      <div className="m-1.5 px-5 pt-6 pb-6 text-center" style={{ border: `2px solid ${GOLD}`, direction: 'rtl' }}>
        <div className="mx-auto w-20"><Logo size={160} showRingText className="w-full h-auto" /></div>
        <p className="mt-2" style={{ fontFamily: 'Amiri, serif', fontWeight: 700, fontSize: 20, color: NAVY }}>{c.center_name}</p>
        <h2 className="mt-3" style={{ fontFamily: 'Amiri, serif', fontWeight: 700, fontSize: 30, color: NAVY, lineHeight: 1.2 }}>شهادة إتمام دورة تدريبية</h2>
        <div className="mx-auto my-3 h-px w-32" style={{ background: `linear-gradient(to right, transparent, ${GOLD}, transparent)` }} />
        <p className="text-sm text-slate-600">تشهد إدارة المركز بأن الطالب/ـة</p>
        <p className="mt-1" style={{ fontFamily: 'Amiri, serif', fontWeight: 700, fontSize: 32, color: ROYAL, lineHeight: 1.3 }}>{c.student_name}</p>
        <div className="mx-auto my-3 h-px w-24" style={{ background: `linear-gradient(to right, transparent, ${GOLD}, transparent)` }} />
        <p className="text-[15px] leading-8 text-slate-800">
          قد أتمّ بنجاح دورة <b style={{ color: NAVY }}>«{c.course_name}»</b> وحصل على تقدير
        </p>
        <p className="mt-1 inline-block px-5 py-1 rounded-full text-lg font-extrabold" style={{ background: NAVY, color: '#fff' }}>{c.grade}</p>

        <dl className="mt-5 text-right divide-y" style={{ borderColor: `${NAVY}22` }}>
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2 text-sm" style={{ borderColor: `${NAVY}1f` }}>
              <dt className="text-slate-500">{k}</dt>
              <dd className="font-bold text-left" style={{ color: NAVY }}>{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div className="text-right text-xs text-slate-500">
            <p>تاريخ الإصدار</p>
            <p className="font-bold text-[13px] whitespace-nowrap" style={{ color: NAVY }}>{fmtDate(c.issue_date)}</p>
            <p className="mt-2">الرقم التسلسلي</p>
            <p className="font-bold text-[12px] whitespace-nowrap" dir="ltr" style={{ color: NAVY, fontFamily: '"IBM Plex Mono", monospace' }}>{c.serial}</p>
          </div>
          <Seal size="84px" />
          <div className="p-1.5 bg-white" style={{ border: `1.5px solid ${GOLD}` }}>
            <QRCodeSVG value={certUrl(c.serial)} size={92} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- صفحة الموقع ---------- */
const SiteHeader: React.FC<{ name: string }> = ({ name }) => (
  <header className="no-print" style={{ background: `linear-gradient(135deg, ${NAVY}, ${ROYAL})` }}>
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-12 h-12 shrink-0"><Logo size={96} showRingText={false} className="w-full h-full" /></div>
        <div className="min-w-0">
          <p className="text-white font-extrabold text-base sm:text-lg truncate">{name}</p>
          <p className="text-white/70 text-xs" dir="ltr">Smart International Center</p>
        </div>
      </div>
      <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: 'rgba(233,184,36,.18)', color: GOLD }}>
        <ShieldCheck className="w-4 h-4" /> بوابة التحقق من الشهادات
      </span>
    </div>
  </header>
);

const VerifyBox: React.FC = () => {
  const [v, setV] = useState('');
  return (
    <form
      className="no-print flex flex-col sm:flex-row gap-2 w-full max-w-xl"
      onSubmit={(e) => { e.preventDefault(); if (v.trim()) window.location.hash = `#/cert/${encodeURIComponent(v.trim().toUpperCase())}`; }}
    >
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input value={v} onChange={(e) => setV(e.target.value)} dir="ltr" placeholder="SMC-2026-00001" aria-label="الرقم التسلسلي للشهادة"
          className="w-full h-12 pr-10 pl-3 rounded-xl border border-slate-300 bg-white text-ink focus:outline-none focus:border-[#1E40AF]" style={{ fontFamily: '"IBM Plex Mono", monospace' }} />
      </div>
      <button type="submit" className="h-12 px-6 rounded-xl text-white font-bold" style={{ background: NAVY }}>تحقق</button>
    </form>
  );
};

const SiteShell: React.FC<{ name: string; children: React.ReactNode }> = ({ name, children }) => (
  <div className="min-h-screen" dir="rtl" data-theme-lock="light" style={{ background: '#F4F7FC', colorScheme: 'light' }}>
    <SiteHeader name={name} />
    <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-8">{children}</main>
    <footer className="no-print mt-6 py-8 text-center text-xs text-slate-500" style={{ borderTop: '1px solid #E2E8F0' }}>
      <p className="font-bold text-slate-700">{name}</p>
      <p className="mt-1">للتحقق من أي شهادة، امسح رمز QR الموجود عليها أو أدخل رقمها التسلسلي في بوابة التحقق.</p>
    </footer>
  </div>
);

export const CertificateNotFound: React.FC<{ serial: string; centerName?: string }> = ({ serial, centerName = 'مركز سمارت الدولي التدريبي' }) => (
  <SiteShell name={centerName}>
    <section className="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-10 text-center border border-slate-200">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center"><ShieldX className="w-8 h-8" /></div>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">لم نعثر على هذه الشهادة</h1>
      <p className="mt-2 text-slate-600 leading-7">
        لا توجد شهادة مسجلة بالرقم <span dir="ltr" className="font-bold" style={{ fontFamily: '"IBM Plex Mono", monospace' }}>{serial}</span>.
        تأكد من كتابة الرقم كما هو مطبوع على الشهادة، أو أعد مسح رمز QR.
      </p>
      <div className="mt-6 flex justify-center"><VerifyBox /></div>
    </section>
  </SiteShell>
);

export const CertificateSite: React.FC<{ cert: CertData }> = ({ cert: c }) => {
  const [copied, setCopied] = useState(false);
  const url = certUrl(c.serial);
  const details: [string, string][] = [
    ['اسم الطالب', c.student_name], ['الدورة', c.course_name], ['البرنامج', c.program_name], ['رقم المجموعة', c.group_no],
    ['المدرب', c.trainer_name], ['بداية الدورة', fmtDate(c.start_date)], ['نهاية الدورة', fmtDate(c.end_date)],
    ['الساعات التدريبية', `${c.hours} ساعة`], ['نسبة الحضور', `${c.attendance_pct}%`], ['العلامة النهائية', scoreText(c.final_score)],
    ['التقدير', c.grade], ['تاريخ الإصدار', fmtDate(c.issue_date)],
  ];
  return (
    <SiteShell name={c.center_name}>
      <section className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl px-5 py-4" style={{ background: '#E8F7EE', border: '1px solid #B7E4C7' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-7 h-7 shrink-0 text-green-700" />
          <div>
            <h1 className="text-lg font-extrabold text-green-900">شهادة موثّقة وصالحة</h1>
            <p className="text-sm text-green-900/80">
              صادرة عن {c.center_name} للطالب/ـة <b>{c.student_name}</b> برقم تسلسلي <span dir="ltr" className="font-bold">{c.serial}</span>.
            </p>
          </div>
        </div>
      </section>

      <LandscapeCertificate c={c} />
      <PortraitCertificate c={c} />

      <section className="no-print flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => window.print()} className="h-12 px-6 rounded-xl font-extrabold inline-flex items-center gap-2" style={{ background: GOLD, color: NAVY }}>
          <Printer className="w-5 h-5" /> طباعة / حفظ PDF
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(`شهادة ${c.student_name} من ${c.center_name}\n${url}`)}`} target="_blank" rel="noreferrer"
          className="h-12 px-6 rounded-xl font-bold inline-flex items-center gap-2 text-white" style={{ background: '#128C7E' }}>
          <MessageCircle className="w-5 h-5" /> مشاركة عبر واتساب
        </a>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(url).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2200); }); }}
          className="h-12 px-6 rounded-xl font-bold inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-800">
          {copied ? <Check className="w-5 h-5 text-green-700" /> : <Link2 className="w-5 h-5" />} {copied ? 'تم نسخ الرابط' : 'نسخ رابط الشهادة'}
        </button>
      </section>

      <section className="no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">بيانات الشهادة</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-slate-100 text-sm">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-bold text-slate-900 text-left">{v || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-slate-900">تحقق من شهادة أخرى</h2>
          <p className="text-sm text-slate-600 mt-1 mb-4">أدخل الرقم التسلسلي المطبوع على الشهادة.</p>
          <VerifyBox />
        </div>
      </section>
    </SiteShell>
  );
};
