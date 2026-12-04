import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  Layers,
  ClipboardCheck,
  GraduationCap,
  Settings,
  HelpCircle,
  LogOut,
  Smartphone,
  X,
  PanelRightClose,
  PanelRightOpen,
  BarChart3,
  Award,
  Landmark,
  Mic2,
  Megaphone,
  CalendarCheck,
} from 'lucide-react';
import { Logo } from './Logo';

export type NavPage =
  | 'dashboard'
  | 'students'
  | 'student-details'
  | 'trainers'
  | 'programs'
  | 'program-details'
  | 'classes'
  | 'attendance'
  | 'graduates'
  | 'academic'
  | 'certificates'
  | 'ministry'
  | 'fluent'
  | 'leads'
  | 'staff-attendance'
  | 'settings'
  | 'help';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onLogout: () => void;
  onOpenMobileAppModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  centerName?: string;
}

const MAIN_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'students', label: 'الطلاب', icon: Users },
  { id: 'trainers', label: 'المدربين', icon: UserCheck },
  { id: 'programs', label: 'البرامج', icon: BookOpen },
  { id: 'classes', label: 'الشعب', icon: Layers },
  { id: 'attendance', label: 'الحضور والغياب', icon: ClipboardCheck },
  { id: 'staff-attendance', label: 'حضور المدربين', icon: CalendarCheck },
  { id: 'graduates', label: 'الخريجين', icon: GraduationCap },
  { id: 'academic', label: 'الإدارة الأكاديمية والمالية', icon: BarChart3 },
  { id: 'certificates', label: 'الشهادات', icon: Award },
  { id: 'ministry', label: 'المعاملات الوزارية', icon: Landmark },
  { id: 'fluent', label: 'المتحدثون بطلاقة', icon: Mic2 },
  { id: 'leads', label: 'التسجيل والعملاء', icon: Megaphone },
];

const GENERAL_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'settings', label: 'الإعدادات', icon: Settings },
  { id: 'help', label: 'المساعدة', icon: HelpCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  onLogout,
  onOpenMobileAppModal,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  centerName = 'مركز سمارت الدولي التدريبي',
}) => {
  const isItemActive = (id: NavPage) => {
    if (id === 'students' && activePage === 'student-details') return true;
    if (id === 'programs' && activePage === 'program-details') return true;
    return activePage === id;
  };

  const renderContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex flex-col h-full bg-surface border-l border-border-soft">
        {/* Brand Header */}
        <div
          className={`flex items-center justify-between gap-2 px-4 py-5 border-b border-border-soft ${
            isCompact ? 'justify-center px-2' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              onCloseMobile();
            }}
            className={`flex items-center gap-3 text-right focus-visible:outline-2 focus-visible:outline-brand-primary rounded-xl ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <Logo size={isCompact ? 44 : 56} showRingText={true} />
            {!isCompact && (
              <div className="min-w-0">
                <h1 className="text-sm font-extrabold text-brand-navy leading-snug">
                  {centerName}
                </h1>
                <p className="text-[11px] font-semibold text-muted mt-0.5">
                  نظام إدارة المركز
                </p>
              </div>
            )}
          </button>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-2 rounded-xl text-muted hover:bg-canvas hover:text-ink transition-colors lg:hidden"
              aria-label="إغلاق القائمة"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-muted hover:bg-canvas hover:text-ink transition-colors shrink-0"
              aria-label={isCompact ? 'توسيع القائمة' : 'طي القائمة'}
              title={isCompact ? 'توسيع القائمة' : 'طي القائمة'}
            >
              {isCompact ? (
                <PanelRightOpen className="w-4 h-4" />
              ) : (
                <PanelRightClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[11px] font-bold text-muted">
                القائمة
              </p>
            )}
            <nav className="space-y-1" aria-label="القائمة الرئيسية">
              {MAIN_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onCloseMobile();
                    }}
                    title={isCompact ? item.label : undefined}
                    className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-brand-primary ${
                      isCompact ? 'justify-center px-2' : ''
                    } ${
                      active
                        ? 'bg-brand-primary/10 text-brand-primary font-bold'
                        : 'text-muted hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute right-0 top-2 bottom-2 w-1 rounded-l-full bg-brand-primary"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? 'text-brand-primary' : 'text-muted'
                      }`}
                    />
                    {!isCompact && <span>{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            {!isCompact && (
              <p className="px-3 mb-2 text-[11px] font-bold text-muted">عام</p>
            )}
            <nav className="space-y-1" aria-label="الإعدادات والحساب">
              {GENERAL_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onCloseMobile();
                    }}
                    title={isCompact ? item.label : undefined}
                    className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-brand-primary ${
                      isCompact ? 'justify-center px-2' : ''
                    } ${
                      active
                        ? 'bg-brand-primary/10 text-brand-primary font-bold'
                        : 'text-muted hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute right-0 top-2 bottom-2 w-1 rounded-l-full bg-brand-primary"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? 'text-brand-primary' : 'text-muted'
                      }`}
                    />
                    {!isCompact && <span>{item.label}</span>}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onLogout();
                }}
                title={isCompact ? 'تسجيل الخروج' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted hover:bg-att-absent-bg hover:text-att-absent transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-brand-primary ${
                  isCompact ? 'justify-center px-2' : ''
                }`}
              >
                <LogOut className="w-[18px] h-[18px] shrink-0" />
                {!isCompact && <span>تسجيل الخروج</span>}
              </button>
            </nav>
          </div>
        </div>

        {/* Bottom Dark Navy Mobile App Card */}
        {!isCompact ? (
          <div className="p-3.5">
            <div className="rounded-[18px] bg-brand-navy text-white p-4 relative overflow-hidden">
              <div
                className="absolute -left-6 -top-6 w-24 h-24 rounded-full bg-brand-primary/40 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-brand-gold">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-snug">
                    تابع الحضور من الموبايل
                  </p>
                  <p className="text-[11px] text-white/75 mt-0.5">
                    وصول سريع لكشوف الحضور والتنبيهات
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenMobileAppModal}
                  className="w-full py-2 px-4 rounded-xl bg-brand-gold hover:bg-brand-gold-hover text-brand-navy text-xs font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  افتح
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-2 flex justify-center">
            <button
              type="button"
              onClick={onOpenMobileAppModal}
              title="تابع الحضور من الموبايل"
              className="w-11 h-11 rounded-xl bg-brand-navy text-brand-gold flex items-center justify-center hover:bg-brand-primary transition-colors"
              aria-label="تابع الحضور من الموبايل"
            >
              <Smartphone className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[84px]' : 'w-[264px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
