import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn, Lock, Mail } from 'lucide-react';
import { Logo } from '../components/Logo';

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<string | null>;
}

const loginSchema = z.object({
  email: z.string().trim().email('يرجى إدخال بريد إلكتروني صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [loginError, setLoginError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <div className="min-h-screen bg-canvas relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Diagonal royal-blue & gold decorative band inspired by the logo's background */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-32 -right-32 w-[150%] h-72 sm:h-96 bg-gradient-to-l from-brand-navy via-brand-primary to-brand-navy -rotate-12 origin-top-right shadow-xl"
        />
        <div
          className="absolute top-36 sm:top-52 -right-32 w-[150%] h-3 sm:h-4 bg-brand-gold -rotate-12 origin-top-right"
        />
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md bg-surface rounded-[24px] border border-border-soft shadow-xl p-7 sm:p-9">
        <div className="flex flex-col items-center text-center mb-7">
          <Logo size={96} showRingText={true} className="mb-4 drop-shadow-sm" />
          <h1 className="text-xl sm:text-2xl font-extrabold text-brand-navy">
            مركز سمارت الدولي التدريبي
          </h1>
          <p className="text-sm font-semibold text-muted mt-1">
            نظام إدارة المركز — بوابة الإدارة
          </p>
        </div>

        <form
          onSubmit={handleSubmit(async (v) => {
            setBusy(true);
            setLoginError(null);
            const err = await onLogin(v.email, v.password);
            if (err) setLoginError(err);
            setBusy(false);
          })}
          className="space-y-4"
          noValidate
        >
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="email"
                dir="ltr"
                {...register('email')}
                className="w-full h-11 pr-10 pl-3.5 rounded-xl border border-border-soft bg-canvas/60 text-sm text-ink text-right focus:bg-surface focus:border-brand-primary focus:outline-none transition-colors"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="password"
                dir="ltr"
                {...register('password')}
                className="w-full h-11 pr-10 pl-3.5 rounded-xl border border-border-soft bg-canvas/60 text-sm text-ink text-right focus:bg-surface focus:border-brand-primary focus:outline-none transition-colors"
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.password.message}
              </p>
            )}
          </div>

          {loginError && (
            <p role="alert" className="text-sm font-semibold text-att-absent">{loginError}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors mt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <LogIn className="w-4 h-4" />
            <span>{busy ? 'جارٍ الدخول...' : 'دخول إلى لوحة التحكم'}</span>
          </button>
        </form>

        <p className="text-center text-xs text-muted mt-6">
          دخول مخصص لإدارة المركز التدريبي فقط (ولاء — مدير النظام)
        </p>
      </div>
    </div>
  );
};
