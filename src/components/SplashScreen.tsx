import React from 'react';
import { Logo } from './Logo';

export const DEFAULT_CENTER_NAME = 'مركز سمارت الدولي التدريبي';

export function cachedCenterName(): string {
  try {
    return localStorage.getItem('smc_center_name') || DEFAULT_CENTER_NAME;
  } catch {
    return DEFAULT_CENTER_NAME;
  }
}

// شاشة تحميل باسم المركز حتى تصل البيانات (بدل عرض أصفار)
export const SplashScreen: React.FC<{ message?: string }> = ({ message = 'جارٍ تحميل البيانات...' }) => (
  <div className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-6 px-6" dir="rtl" role="status" aria-live="polite">
    <div className="relative">
      <span className="absolute inset-0 rounded-full bg-brand-primary/15 animate-ping" aria-hidden="true" />
      <div className="relative smc-pop">
        <Logo size={96} showRingText={false} />
      </div>
    </div>
    <div className="text-center space-y-1.5 smc-rise" style={{ ['--d' as string]: '250ms' }}>
      <h1 className="text-xl sm:text-2xl font-extrabold text-brand-navy">{cachedCenterName()}</h1>
      <p className="text-sm text-muted">{message}</p>
    </div>
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  </div>
);
