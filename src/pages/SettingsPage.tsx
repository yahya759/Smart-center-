import React, { useEffect, useState } from 'react';
import { Save, KeyRound, Users, Building2, CheckCircle2, Sun, Moon, MonitorSmartphone } from 'lucide-react';
import { setThemeChoice, useThemeChoice, ThemeChoice } from '../lib/theme';
import { Badge, Card, Field, PageHeader, btnPrimary, inputCls } from '../components/ui';

interface ProfileRow { id: string; full_name: string; role: string }

interface SettingsPageProps {
  settings: Record<string, unknown>;
  workDays: number;
  userEmail: string;
  currentUserId: string;
  profiles: ProfileRow[];
  isAdmin: boolean;
  onSaveSettings: (patch: { center_name: string; absence_threshold: number; work_days: number }) => Promise<void>;
  onChangePassword: (pw: string) => Promise<boolean>;
  onChangeRole: (id: string, role: string) => Promise<void>;
}

const ROLE_LABEL: Record<string, string> = { admin: 'مدير', secretary: 'سكرتارية', teacher: 'مدرب', pending: 'بانتظار الموافقة' };

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings, workDays, userEmail, currentUserId, profiles, isAdmin, onSaveSettings, onChangePassword, onChangeRole,
}) => {
  const [centerName, setCenterName] = useState('مركز سمارت الدولي التدريبي');
  const [absence, setAbsence] = useState(3);
  const [wd, setWd] = useState(workDays);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [pwErr, setPwErr] = useState<string | null>(null);
  const themeChoice = useThemeChoice();

  useEffect(() => {
    if (typeof settings.center_name === 'string') setCenterName(settings.center_name);
    if (settings.absence_threshold != null) setAbsence(Number(settings.absence_threshold));
  }, [settings]);
  useEffect(() => setWd(workDays), [workDays]);

  const pending = profiles.filter((p) => p.role === 'pending');

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="إعدادات النظام" desc="معلومات المركز، قواعد الدوام، الحساب والمستخدمون" />

      <Card title="بيانات المركز والقواعد" right={<Building2 className="w-5 h-5 text-brand-primary" />}>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            await onSaveSettings({ center_name: centerName.trim(), absence_threshold: absence, work_days: wd });
            setSaving(false);
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="اسم المركز">
              <input className={inputCls} value={centerName} onChange={(e) => setCenterName(e.target.value)} />
            </Field>
            {isAdmin && (
              <Field label="أيام العمل في الشهر (لحساب مستحقات المدربين)">
                <input className={inputCls} type="number" min={1} max={31} value={wd} onChange={(e) => setWd(Math.max(1, Number(e.target.value) || 1))} />
              </Field>
            )}
            <Field label="حد التنبيه للغياب الشهري للطالب (أيام)">
              <input className={inputCls} type="number" min={1} max={30} value={absence} onChange={(e) => setAbsence(Math.max(1, Number(e.target.value) || 1))} />
            </Field>
          </div>
          <button type="submit" disabled={saving || !isAdmin} className={btnPrimary}>
            <Save className="w-4 h-4" />
            {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
          </button>
          {!isAdmin && <p className="text-xs text-muted">تعديل الإعدادات متاح للمدير فقط.</p>}
        </form>
      </Card>

      <Card title="المظهر" right={<Sun className="w-5 h-5 text-brand-gold" />}>
        <p className="text-sm text-muted mb-3">اختر مظهر التطبيق. الاختيار بيتحفظ على هالجهاز فقط.</p>
        <div className="grid grid-cols-3 gap-2 max-w-md" role="radiogroup" aria-label="المظهر">
          {([
            { id: 'light', label: 'فاتح', icon: Sun },
            { id: 'dark', label: 'داكن', icon: Moon },
            { id: 'system', label: 'تلقائي', icon: MonitorSmartphone },
          ] as { id: ThemeChoice; label: string; icon: React.ComponentType<{ className?: string }> }[]).map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={themeChoice === o.id}
              onClick={() => setThemeChoice(o.id)}
              className={`h-20 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-sm font-bold transition-colors ${
                themeChoice === o.id ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border-soft text-muted hover:border-brand-primary/40'
              }`}
            >
              <o.icon className="w-5 h-5" />
              {o.label}
            </button>
          ))}
        </div>
      </Card>

      <Card title="حسابي" right={<KeyRound className="w-5 h-5 text-brand-navy" />}>
        <p className="text-sm text-muted mb-4">البريد الإلكتروني: <span dir="ltr" className="font-bold text-ink">{userEmail}</span></p>
        <form
          className="space-y-4 max-w-md"
          onSubmit={async (e) => {
            e.preventDefault();
            setPwErr(null);
            if (pw.length < 8) return setPwErr('كلمة المرور يجب ألا تقل عن 8 أحرف');
            if (pw !== pw2) return setPwErr('كلمتا المرور غير متطابقتين');
            const ok = await onChangePassword(pw);
            if (ok) { setPw(''); setPw2(''); }
          }}
        >
          <Field label="كلمة المرور الجديدة"><input className={inputCls} type="password" dir="ltr" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
          <Field label="تأكيد كلمة المرور"><input className={inputCls} type="password" dir="ltr" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></Field>
          {pwErr && <p role="alert" className="text-sm font-semibold text-att-absent">{pwErr}</p>}
          <button type="submit" className={btnPrimary}>تغيير كلمة المرور</button>
        </form>
      </Card>

      {isAdmin && <Card title="المستخدمون وصلاحيات الدخول" right={<Users className="w-5 h-5 text-brand-primary" />}>
        {pending.length > 0 && (
          <p className="flex items-center gap-2 text-sm font-bold text-att-late mb-3">
            {pending.length} حساب بانتظار موافقتك، اختر صلاحيته من القائمة.
          </p>
        )}
        <ul className="divide-y divide-border-soft">
          {profiles.map((p) => (
            <li key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink break-all" dir="auto">{p.full_name || 'بدون اسم'}{p.id === currentUserId && <span className="text-muted font-medium"> (أنت)</span>}</p>
                <Badge tone={p.role === 'admin' ? 'gold' : p.role === 'pending' ? 'warn' : 'info'}>{ROLE_LABEL[p.role] ?? p.role}</Badge>
              </div>
              {isAdmin && p.id !== currentUserId ? (
                <select className={`${inputCls} sm:w-48`} value={p.role} onChange={(e) => onChangeRole(p.id, e.target.value)}>
                  <option value="pending">بانتظار الموافقة (بدون وصول)</option>
                  <option value="secretary">سكرتارية (وصول كامل)</option>
                  <option value="admin">مدير</option>
                </select>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-1.5 text-xs text-att-present font-semibold mt-4">
          <CheckCircle2 className="w-4 h-4" /> الداتا محمية: لا يرى بيانات الطلاب إلا المدير والسكرتارية.
        </p>
      </Card>}
    </div>
  );
};

export const HelpPage: React.FC = () => {
  const guides = [
    {
      title: 'إضافة وتعديل الطلاب',
      desc: 'اضغط على "+ إضافة طالب" من لوحة التحكم أو صفحة الطلاب. يتم التحقق من عدم تكرار رقم الهوية المكون من 9 أرقام وتنسيق الجوال المكون من 10 أرقام يبدأ بـ 05.',
    },
    {
      title: 'الترقية بين المستويات والتخرج',
      desc: 'من صفحة تفاصيل الطالب، اضغط على "إنهاء المستوى" لنقل الطالب إلى المستوى التالي. عند إنهاء المستوى 12 يتحول الطالب تلقائياً إلى "خريج" مع تسجيل تاريخ التخرج.',
    },
    {
      title: 'تسجيل الحضور اليومي والتقارير',
      desc: 'من صفحة "الحضور والغياب" حدد البرنامج والمستوى والشعبة والتاريخ، ثم اختر حالة كل طالب أو اضغط "تحديد الكل حاضر". يمكنك تصدير التقرير الشهري بصيغة CSV.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold text-ink">مركز المساعدة</h2>
        <p className="text-sm text-muted mt-1">
          دليل استخدام نظام إدارة المركز السريع للمشرفين والمدراء
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {guides.map((item, idx) => (
          <div
            key={idx}
            className="bg-surface rounded-[20px] border border-border-soft p-5"
          >
            <h3 className="text-base font-extrabold text-brand-navy">
              {idx + 1}. {item.title}
            </h3>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
