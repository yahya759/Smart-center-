import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Mail,
  Menu,
  User,
  UserCheck,
  CheckCheck,
  Moon,
  Sun,
} from 'lucide-react';
import { resolveTheme, setThemeChoice, useThemeChoice } from '../lib/theme';
import {
  Student,
  Teacher,
  AppNotification,
  AppMessage,
  formatFullName,
} from '../data/mockData';
import { Logo } from './Logo';
import { NavPage } from './Sidebar';

interface TopbarProps {
  students: Student[];
  teachers: Teacher[];
  notifications: AppNotification[];
  messages: AppMessage[];
  onMarkNotificationsRead: () => void;
  onMarkMessagesRead: () => void;
  onSelectStudent: (studentId: string) => void;
  onNavigate: (page: NavPage) => void;
  onOpenMobileSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  students,
  teachers,
  notifications,
  messages,
  onMarkNotificationsRead,
  onMarkMessagesRead,
  onSelectStudent,
  onNavigate,
  onOpenMobileSidebar,
}) => {
  const themeChoice = useThemeChoice();
  const isDark = resolveTheme(themeChoice) === 'dark';
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [openMenu, setOpenMenu] = useState<'notifications' | 'messages' | null>(
    null
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const matchedStudents = trimmed
    ? students
        .filter((s) => !s.deleted_at)
        .filter(
          (s) =>
            formatFullName(s).toLowerCase().includes(trimmed) ||
            s.phone.includes(trimmed)
        )
        .slice(0, 4)
    : [];

  const matchedTeachers = trimmed
    ? teachers
        .filter((t) => !t.deleted_at)
        .filter(
          (t) =>
            t.full_name.toLowerCase().includes(trimmed) ||
            t.specialization.toLowerCase().includes(trimmed) ||
            t.phone.includes(trimmed)
        )
        .slice(0, 3)
    : [];

  const unreadNotifs = notifications.filter((n) => n.unread).length;
  const unreadMsgs = messages.filter((m) => m.unread).length;

  return (
    <header
      ref={containerRef}
      className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border-soft px-4 sm:px-6 lg:px-8 py-3.5"
    >
      <div className="flex items-center justify-between gap-4">
        {/* Mobile menu trigger + compact logo badge */}
        <div className="flex items-center gap-2.5 lg:hidden shrink-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="p-2 rounded-xl border border-border-soft bg-canvas text-ink hover:bg-border-soft/50 transition-colors"
            aria-label="فتح القائمة"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Logo size={38} showRingText={false} />
        </div>

        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="ابحث عن طالب أو مدرب..."
            className="w-full h-10 pr-10 pl-4 rounded-xl bg-canvas border border-border-soft text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand-primary focus:bg-surface transition-colors"
          />

          {/* Live quick search results dropdown */}
          {searchFocused && trimmed.length > 0 && (
            <div className="absolute right-0 left-0 top-12 bg-surface border border-border-soft rounded-2xl shadow-xl p-2 z-40">
              {matchedStudents.length === 0 && matchedTeachers.length === 0 ? (
                <p className="text-xs text-muted text-center py-4">
                  لا توجد نتائج مطابقة لـ "{query}"
                </p>
              ) : (
                <div className="space-y-2">
                  {matchedStudents.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[11px] font-bold text-muted">
                        الطلاب
                      </p>
                      {matchedStudents.map((stu) => (
                        <button
                          key={stu.id}
                          type="button"
                          onClick={() => {
                            onSelectStudent(stu.id);
                            setQuery('');
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-canvas text-right transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                              <User className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-sm font-semibold text-ink truncate">
                              {formatFullName(stu)}
                            </span>
                          </div>
                          <span className="text-xs text-muted tabular-nums shrink-0">
                            المستوى {stu.level_id}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedTeachers.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[11px] font-bold text-muted">
                        المدربين
                      </p>
                      {matchedTeachers.map((tr) => (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            onNavigate('trainers');
                            setQuery('');
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-canvas text-right transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-navy flex items-center justify-center shrink-0">
                              <UserCheck className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-sm font-semibold text-ink truncate">
                              {tr.full_name}
                            </span>
                          </div>
                          <span className="text-xs text-muted shrink-0">
                            {tr.specialization}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right/End actions: Messages, Notifications, Admin Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setThemeChoice(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="w-10 h-10 rounded-full bg-surface border border-border-soft text-muted hover:text-brand-primary hover:border-brand-primary/40 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary"
          >
            {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>
          {/* Messages button */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === 'messages' ? null : 'messages')
              }
              className="relative w-10 h-10 rounded-xl bg-canvas border border-border-soft flex items-center justify-center text-ink hover:border-brand-primary/40 hover:text-brand-primary transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary"
              aria-label="الرسائل"
            >
              <Mail className="w-[18px] h-[18px]" />
              {unreadMsgs > 0 && (
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-primary text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadMsgs}
                </span>
              )}
            </button>

            {openMenu === 'messages' && (
              <div className="absolute left-0 top-12 w-80 bg-surface border border-border-soft rounded-2xl shadow-xl p-3 z-40">
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-border-soft">
                  <span className="text-sm font-bold text-ink">الرسائل</span>
                  <button
                    type="button"
                    onClick={onMarkMessagesRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    تحديد كمقروء
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-2.5 rounded-xl border ${
                        msg.unread
                          ? 'bg-brand-primary/5 border-brand-primary/20'
                          : 'bg-canvas/60 border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink">
                          {msg.sender}
                        </span>
                        <span className="text-[11px] text-muted">
                          {msg.time}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-1 leading-relaxed">
                        {msg.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications button */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(
                  openMenu === 'notifications' ? null : 'notifications'
                )
              }
              className="relative w-10 h-10 rounded-xl bg-canvas border border-border-soft flex items-center justify-center text-ink hover:border-brand-primary/40 hover:text-brand-primary transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary"
              aria-label="الإشعارات"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-gold text-brand-navy text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                  {unreadNotifs}
                </span>
              )}
            </button>

            {openMenu === 'notifications' && (
              <div className="absolute left-0 top-12 w-80 bg-surface border border-border-soft rounded-2xl shadow-xl p-3 z-40">
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-border-soft">
                  <span className="text-sm font-bold text-ink">الإشعارات</span>
                  <button
                    type="button"
                    onClick={onMarkNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    قراءة الكل
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.targetPage) {
                          onNavigate(n.targetPage as NavPage);
                        }
                        setOpenMenu(null);
                      }}
                      className={`w-full text-right p-2.5 rounded-xl border transition-colors ${
                        n.unread
                          ? 'bg-brand-primary/5 border-brand-primary/20 hover:bg-brand-primary/10'
                          : 'bg-canvas/60 border-transparent hover:bg-canvas'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink">
                          {n.title}
                        </span>
                        <span className="text-[11px] text-muted">{n.time}</span>
                      </div>
                      <p className="text-xs text-muted mt-1 leading-relaxed">
                        {n.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="h-7 w-px bg-border-soft hidden sm:block" />

          {/* Admin user profile: ولاء / مدير النظام */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-brand-navy text-white flex items-center justify-center font-bold text-sm border-2 border-brand-gold shrink-0">
              و
            </div>
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-sm font-bold text-ink">ولاء</p>
              <p className="text-xs text-muted">مدير النظام</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
