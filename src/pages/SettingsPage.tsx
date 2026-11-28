import React, { useState } from 'react';
import { ShieldCheck, Save, Database, CheckCircle2 } from 'lucide-react';
import { PHONE_REGEX, NATIONAL_ID_REGEX } from '../data/mockData';

interface SettingsPageProps {
  onShowToast: (msg: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onShowToast }) => {
  const [centerName, setCenterName] = useState('مركز سمارت الدولي التدريبي');
  const [absenceThreshold, setAbsenceThreshold] = useState(3);
  const [adminEmail, setAdminEmail] = useState('walaa@smartcenter.edu');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('تم حفظ إعدادات النظام بنجاح');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold text-ink">إعدادات النظام</h2>
        <p className="text-sm text-muted mt-1">
          ضبط معلومات المركز وقواعد التحقق والربط مع قاعدة البيانات
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-surface rounded-[20px] border border-border-soft p-6 space-y-5"
      >
        <h3 className="text-base font-extrabold text-ink">البيانات الأساسية</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              اسم المركز
            </label>
            <input
              type="text"
              value={centerName}
              onChange={(e) => setCenterName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              بريد مدير النظام (ولاء)
            </label>
            <input
              type="email"
              dir="ltr"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink text-right focus:bg-surface focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="max-w-xs">
          <label className="block text-xs font-bold text-ink mb-1.5">
            حد التنبيه للغياب الشهري (أيام)
          </label>
          <input
            type="number"
            min={1}
            max={15}
            value={absenceThreshold}
            onChange={(e) => setAbsenceThreshold(Number(e.target.value))}
            className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </button>
        </div>
      </form>

      {/* Validation & Security Rules Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface rounded-[20px] border border-border-soft p-5 space-y-3">
          <div className="flex items-center gap-2 text-brand-primary">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="text-base font-extrabold text-ink">
              قواعد التحقق والخصوصية
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-muted">
            <li className="flex items-center justify-between gap-2">
              <span>صيغة رقم الجوال:</span>
              <code dir="ltr" className="font-mono text-ink bg-canvas px-2 py-0.5 rounded">
                {PHONE_REGEX.source}
              </code>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span>صيغة رقم الهوية:</span>
              <code dir="ltr" className="font-mono text-ink bg-canvas px-2 py-0.5 rounded">
                {NATIONAL_ID_REGEX.source}
              </code>
            </li>
            <li className="flex items-center gap-1.5 text-att-present font-semibold pt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>إخفاء رقم الهوية تلقائياً في جميع الجداول العامة</span>
            </li>
          </ul>
        </div>

        <div className="bg-surface rounded-[20px] border border-border-soft p-5 space-y-3">
          <div className="flex items-center gap-2 text-brand-navy">
            <Database className="w-5 h-5" />
            <h3 className="text-base font-extrabold text-ink">
              جاهزية قاعدة البيانات (Supabase)
            </h3>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            هيكل البيانات الحالي مطابق تماماً لجداول PostgreSQL في ملف التهجير
            المرفق مع تفعيل سياسات الحماية RLS والحذف الناعم ومنع حذف سجلات
            الطلاب نهائياً.
          </p>
        </div>
      </div>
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
