import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Smartphone, X, CheckCircle2 } from 'lucide-react';
import {
  Student,
  Teacher,
  Program,
  LevelItem,
  TrainingClass,
  EnrollmentRecord,
  AttendanceRecord,
  AttendanceStatus,
  AppNotification,
  AppMessage,
} from './data/mockData';
import {
  PlacementTest,
  ConversationEval,
  TrainerEvaluation,
  ClassObservation,
  Expense,
  Certificate,
  MinistryRecord,
  MinistryRequest,
  Payment,
  FluentProfile,
  Lead,
  todayISO,
  StaffAttendance,
  StaffStatus,
  DEFAULT_WORK_DAYS,
} from './data/extended';
import { StaffAttendancePage } from './pages/StaffAttendancePage';
import { AcademicPage } from './pages/AcademicPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { MinistryPage } from './pages/MinistryPage';
import { FluentPage } from './pages/FluentPage';
import { LeadsPage } from './pages/LeadsPage';
import { Sidebar, NavPage } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { ToastContainer, ToastItem } from './components/Toast';
import { StudentForm, StudentFormValues } from './components/StudentForm';
import { TrainerForm, TrainerFormValues } from './components/TrainerForm';
import { ProgramForm, ProgramFormValues } from './components/ProgramForm';
import { ClassForm, ClassFormValues } from './components/ClassForm';
import { Logo } from './components/Logo';

import { LoginPage } from './pages/LoginPage';
import { SplashScreen } from './components/SplashScreen';
import { FloatingHScroll } from './components/FloatingHScroll';
import { DEFAULT_CENTER_NAME } from './components/SplashScreen';
import { supabase } from './lib/supabase';
import * as api from './data/api';
import { PublicAttendanceRoute, PublicRatingRoute, PublicCertRoute } from './pages/PublicPages';
import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage } from './pages/StudentsPage';
import { StudentDetailsPage } from './pages/StudentDetailsPage';
import { TrainersPage } from './pages/TrainersPage';
import { AttendancePage } from './pages/AttendancePage';
import { ProgramsPage } from './pages/ProgramsPage';
import { ClassesPage } from './pages/ClassesPage';
import { GraduatesPage } from './pages/GraduatesPage';
import { SettingsPage, HelpPage } from './pages/SettingsPage';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [profiles, setProfiles] = useState<{ id: string; full_name: string; role: string }[]>([]);
  const localWriteAt = useRef(0);
  const [dataLoading, setDataLoading] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [attendanceInitialClassId, setAttendanceInitialClassId] = useState<string | null>(null);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileAppModalOpen, setMobileAppModalOpen] = useState(false);

  // Domain state (structured identically to Supabase tables)
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [levels, setLevels] = useState<LevelItem[]>([]);
  const [classes, setClasses] = useState<TrainingClass[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [messages, setMessages] = useState<AppMessage[]>([]);

  // Extended domain state
  const [placementTests, setPlacementTests] = useState<PlacementTest[]>([]);
  const [convEvals, setConvEvals] = useState<ConversationEval[]>([]);
  const [trainerEvals, setTrainerEvals] = useState<TrainerEvaluation[]>([]);
  const [observations, setObservations] = useState<ClassObservation[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [ministry, setMinistry] = useState<MinistryRecord[]>([]);
  const [ministryRequests, setMinistryRequests] = useState<MinistryRequest[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [fluent, setFluent] = useState<FluentProfile[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [staffAttendance, setStaffAttendance] = useState<StaffAttendance[]>([]);
  const [workDays, setWorkDays] = useState(DEFAULT_WORK_DAYS);

  // Hash routing for public links (#/attend/:classId, #/rate/:teacherId, #/cert/:serial)
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Form modals state
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [trainerFormOpen, setTrainerFormOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Teacher | null>(null);

  const [programFormOpen, setProgramFormOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);

  const [classFormOpen, setClassFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<TrainingClass | null>(null);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const copyLink = useCallback(
    (text: string, msg: string) => {
      navigator.clipboard?.writeText(text).then(
        () => showToast(msg),
        () => showToast(text, 'info')
      );
    },
    [showToast]
  );

  // Navigation helpers
  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    if (page !== 'attendance') {
      setAttendanceInitialClassId(null);
    }
  };

  const handleViewStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActivePage('student-details');
  };

  const handleStartClassAttendance = (classId: string) => {
    setAttendanceInitialClassId(classId);
    setActivePage('attendance');
  };

  // ===== تحميل البيانات من Supabase =====
  const refreshSeq = useRef(0);
  const refresh = useCallback(async () => {
    const seq = ++refreshSeq.current;
    const d = await api.loadAll();
    if (seq !== refreshSeq.current) return; // نتيجة أقدم من طلب أحدث
    setStudents(d.students); setTeachers(d.teachers); setPrograms(d.programs); setLevels(d.levels); setClasses(d.classes);
    setEnrollments(d.enrollments); setAttendanceRecords(d.attendance); setStaffAttendance(d.staffAttendance);
    setPlacementTests(d.placement); setConvEvals(d.convEvals); setTrainerEvals(d.trainerEvals); setObservations(d.observations);
    setExpenses(d.expenses); setCertificates(d.certificates); setMinistry(d.ministry); setMinistryRequests(d.ministryRequests); setPayments(d.payments); setFluent(d.fluent); setLeads(d.leads);
    setWorkDays(d.workDays);
    setSettings(d.settings);
    if (typeof d.settings.center_name === 'string' && d.settings.center_name) {
      try { localStorage.setItem('smc_center_name', d.settings.center_name as string); } catch { /* ignore */ }
    }
    setProfiles(d.profiles);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsAuthenticated(!!data.session);
      setUserEmail(data.session?.user.email ?? '');
      setUserId(data.session?.user.id ?? '');
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsAuthenticated(!!session);
      setUserEmail(session?.user.email ?? '');
      setUserId(session?.user.id ?? '');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // ===== تحديث لحظي: أي تغيير بقاعدة البيانات (من أي جهاز أو رابط مدرب) ينعكس بدون ريفرش =====
  useEffect(() => {
    if (!isAuthenticated) return;
    let timer: number | undefined;
    const trigger = () => {
      if (Date.now() - localWriteAt.current < 1200) return; // تغييراتي أنا محدّثة محلياً
      window.clearTimeout(timer);
      timer = window.setTimeout(() => refresh().catch(() => undefined), 700);
    };
    const channel = supabase.channel('db-changes');
    [
      'students', 'enrollments', 'groups', 'teachers', 'programs', 'attendance_records', 'staff_attendance',
      'placement_tests', 'conversation_evals', 'trainer_evaluations', 'class_observations', 'expenses',
      'certificates', 'ministry_records', 'ministry_requests', 'payments', 'teacher_salaries', 'fluent_profiles', 'leads', 'settings', 'profiles',
    ].forEach((table) => channel.on('postgres_changes', { event: '*', schema: 'public', table }, trigger));
    channel.subscribe();
    // شبكة أمان: مزامنة دورية كل 30 ثانية والتبويب ظاهر (لو انقطع الاتصال اللحظي)
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh().catch(() => undefined);
    }, 30000);
    // تحديث احتياطي عند العودة للتبويب
    const onVisible = () => { if (document.visibilityState === 'visible') refresh().catch(() => undefined); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      void supabase.removeChannel(channel);
    };
  }, [isAuthenticated, refresh]);

  useEffect(() => {
    if (!isAuthenticated) { setInitialLoaded(false); return; }
    setDataLoading(true);
    refresh()
      .catch((e: Error) => showToast(`تعذّر تحميل البيانات: ${e.message}`, 'error'))
      .finally(() => { setDataLoading(false); setInitialLoaded(true); });
  }, [isAuthenticated, refresh, showToast]);

  // حفظ ثم إعادة تحميل
  const run = async (fn: () => Promise<unknown>, okMsg?: string, reload = true): Promise<boolean> => {
    localWriteAt.current = Date.now();
    try {
      await fn();
      localWriteAt.current = Date.now();
      if (reload) await refresh();
      if (okMsg) showToast(okMsg);
      return true;
    } catch (e) {
      showToast(`تعذّر الحفظ: ${(e as Error).message}`, 'error');
      return false;
    }
  };
  // تحديث فوري ثم حفظ، وإن فشل نُعيد التحميل
  const optimistic = async (apply: () => void, persist: () => Promise<unknown>, okMsg?: string) => {
    localWriteAt.current = Date.now();
    apply();
    try {
      await persist();
      localWriteAt.current = Date.now();
      if (okMsg) showToast(okMsg);
    } catch (e) {
      showToast(`تعذّر الحفظ: ${(e as Error).message}`, 'error');
      refresh().catch(() => undefined);
    }
  };

  // Student CRUD
  const handleOpenAddStudent = () => { setEditingStudent(null); setStudentFormOpen(true); };
  const handleOpenEditStudent = (student: Student) => { setEditingStudent(student); setStudentFormOpen(true); };

  const handleSubmitStudent = async (values: StudentFormValues, editingId?: string) => {
    const input: api.StudentInput = {
      first_name: values.first_name, father_name: values.father_name, grandfather_name: values.grandfather_name,
      phone: values.phone, national_id: values.national_id, level_id: Number(values.level_id), program_id: values.program_id,
      class_id: values.class_id || null, notes: values.notes ?? '', age: values.age, fee_total: values.fee_total, fee_paid: values.fee_paid,
    };
    const ok = await run(async () => {
      if (editingId) {
        const prev = students.find((s) => s.id === editingId);
        await api.updateStudent(editingId, input, prev?.class_id ?? null, prev?.fee_paid ?? 0);
      } else {
        await api.createStudent(input);
      }
    }, editingId ? 'تم تحديث بيانات الطالب' : 'تمت إضافة الطالب بنجاح');
    if (ok) { setStudentFormOpen(false); setEditingStudent(null); }
  };

  // Promote student to next level or graduate after level 12
  const handleCompleteStudentLevel = async (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    const graduate = target.level_id >= 12;
    const next = target.level_id + 1;
    await run(() => api.completeLevel(studentId, graduate, next), graduate ? 'تم تخريج الطالب بنجاح' : `تمت ترقية الطالب إلى المستوى ${next} بنجاح`);
  };

  // Trainer CRUD
  const handleOpenAddTrainer = () => { setEditingTrainer(null); setTrainerFormOpen(true); };
  const handleOpenEditTrainer = (trainer: Teacher) => { setEditingTrainer(trainer); setTrainerFormOpen(true); };
  const handleSubmitTrainer = async (values: TrainerFormValues, editingId?: string) => {
    const ok = await run(() => api.saveTeacher(canSeeMoney ? values : { ...values, monthly_salary: undefined }, editingId), editingId ? 'تم تحديث بيانات المدرب' : 'تمت إضافة المدرب بنجاح');
    if (ok) { setTrainerFormOpen(false); setEditingTrainer(null); }
  };

  // Program CRUD
  const handleSubmitProgram = async (values: ProgramFormValues, editingId?: string) => {
    const ok = await run(() => api.saveProgram(values, editingId), editingId ? 'تم تحديث البرنامج' : 'تمت إضافة البرنامج التدريبي بنجاح');
    if (ok) { setProgramFormOpen(false); setEditingProgram(null); }
  };

  // Class CRUD
  const handleSubmitClass = async (values: ClassFormValues, editingId?: string) => {
    const ok = await run(
      () => api.saveClass({ ...values } as Omit<TrainingClass, 'id' | 'deleted_at'>, editingId),
      editingId ? 'تم تحديث المجموعة' : 'تمت إضافة المجموعة بنجاح'
    );
    if (ok) { setClassFormOpen(false); setEditingClass(null); }
  };

  // Save Attendance
  const handleSaveAttendance = (
    classId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus; note: string }[]
  ) =>
    optimistic(
      () =>
        setAttendanceRecords((prev) => [
          ...prev.filter((r) => !(r.class_id === classId && r.date === date && entries.some((e) => e.studentId === r.student_id))),
          ...entries.map((e) => ({ id: `att-${Date.now()}-${e.studentId}`, student_id: e.studentId, class_id: classId, date, status: e.status, note: e.note, deleted_at: null })),
        ]),
      () => api.saveAttendance(classId, date, entries),
      'تم حفظ الحضور'
    );

  const handleSaveStaffAttendance = (date: string, entries: { teacherId: string; status: StaffStatus; note: string }[]) =>
    optimistic(
      () =>
        setStaffAttendance((prev) => [
          ...prev.filter((r) => !(r.date === date && entries.some((e) => e.teacherId === r.teacher_id))),
          ...entries.map((e) => ({ id: `sa-${Date.now()}-${e.teacherId}`, teacher_id: e.teacherId, date, status: e.status, note: e.note })),
        ]),
      () => api.saveStaffAttendance(date, entries),
      'تم حفظ دوام المدربين'
    );

  // Withdraw / reactivate
  const handleWithdrawStudent = (id: string) =>
    optimistic(
      () => setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'withdrawn', withdrawn_at: todayISO() } : s))),
      () => api.setStudentStatus(id, 'withdrawn', { withdrawn_at: todayISO() }),
      'تم تسجيل انسحاب الطالب'
    );
  const handleReactivateStudent = (id: string) =>
    optimistic(
      () => setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'active', withdrawn_at: null } : s))),
      () => api.setStudentStatus(id, 'active', { withdrawn_at: null }),
      'تمت إعادة تفعيل الطالب'
    );

  const handleDeleteStudent = (id: string) =>
    optimistic(
      () => setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, deleted_at: new Date().toISOString() } : s))),
      () => api.deleteStudent(id),
      'تم حذف الطالب'
    );

  const centerName = typeof settings.center_name === 'string' && settings.center_name.trim() ? (settings.center_name as string) : DEFAULT_CENTER_NAME;
  useEffect(() => { document.title = centerName; }, [centerName]);
  const myRole = profiles.find((p) => p.id === userId)?.role ?? '';
  const isAdmin = myRole === 'admin';
  const canSeeMoney = isAdmin; // السكرتارية لا ترى الأرباح والرواتب والمحصّل والمصاريف
  const handleSaveSettings = async (v: { center_name: string; absence_threshold: number; work_days: number }) => {
    await run(async () => {
      await api.saveSetting('center_name', v.center_name);
      await api.saveSetting('absence_threshold', v.absence_threshold);
      await api.saveSetting('work_days', v.work_days);
    }, 'تم حفظ الإعدادات');
  };
  const handleChangePassword = async (pw: string) => {
    try {
      await api.changePassword(pw);
      showToast('تم تغيير كلمة المرور');
      return true;
    } catch (e) {
      showToast(`تعذّر تغيير كلمة المرور: ${(e as Error).message}`, 'error');
      return false;
    }
  };
  const handleChangeRole = async (id: string, role: string) => {
    await run(() => api.setUserRole(id, role), 'تم تحديث الصلاحية');
  };

  // الوحدات الموسّعة
  const handleAddPlacement = (p: Omit<PlacementTest, 'id'>) => run(() => api.addPlacement(p), 'تم حفظ نتيجة تحديد المستوى');
  const handleAddConvEval = (c: Omit<ConversationEval, 'id'>) => run(() => api.addConvEval(c), 'تم حفظ تقييم المحادثة');
  const handleAddExpense = (e: Omit<Expense, 'id'>) => run(() => api.addExpense(e), 'تم حفظ المصروف');
  const handleUpdateExpense = (id: string, e: Omit<Expense, 'id'>) => run(() => api.updateExpense(id, e), 'تم تعديل المصروف');
  const handleDeleteExpense = (id: string) => run(() => api.deleteExpense(id), 'تم حذف المصروف');
  const handleAddObservation = (o: Omit<ClassObservation, 'id'>) => run(() => api.addObservation(o), 'تم حفظ تقييم الحصة');
  const handleIssueCert = async (c: Certificate) => {
    await run(async () => api.issueCertificate({ ...c, serial: await api.nextCertSerial() }), 'تم إصدار الشهادة');
  };
  const handleToggleMinistry = (classId: string, key: keyof Omit<MinistryRecord, 'class_id'>) => {
    const cur = ministry.find((r) => r.class_id === classId) ?? { class_id: classId, sent: false, records_complete: false, exam_booking: false, enrollment_registry: false, results_sent: false };
    const next = { ...cur, [key]: !cur[key] };
    return optimistic(
      () => setMinistry((prev) => (prev.some((r) => r.class_id === classId) ? prev.map((r) => (r.class_id === classId ? next : r)) : [...prev, next])),
      () => api.saveMinistry(next)
    );
  };
  const FLAG_OF: Record<string, keyof Omit<MinistryRecord, 'class_id' | 'note'> | undefined> = {
    send_group: 'sent', records: 'records_complete', exam_booking: 'exam_booking', registry: 'enrollment_registry', results: 'results_sent',
  };
  const handleSaveMinistryRequest = async (r: Omit<MinistryRequest, 'id'>, id?: string) => {
    const ok = await run(async () => {
      await api.saveMinistryRequest(r, id);
      // عند إنجاز المعاملة نعلّم الخطوة المقابلة في لوحة المجموعة
      const flag = FLAG_OF[r.type];
      if (r.status === 'done' && r.group_id && flag) {
        const cur = ministry.find((m) => m.class_id === r.group_id) ?? { class_id: r.group_id, sent: false, records_complete: false, exam_booking: false, enrollment_registry: false, results_sent: false };
        if (!cur[flag]) await api.saveMinistry({ ...cur, [flag]: true });
      }
    }, id ? 'تم تعديل المعاملة' : 'تمت إضافة المعاملة');
    return ok;
  };
  const handleDeleteMinistryRequest = (id: string) => run(() => api.deleteMinistryRequest(id), 'تم حذف المعاملة');
  const handleMinistryNote = (classId: string, note: string) => {
    const cur = ministry.find((m) => m.class_id === classId) ?? { class_id: classId, sent: false, records_complete: false, exam_booking: false, enrollment_registry: false, results_sent: false };
    const next = { ...cur, note };
    return optimistic(
      () => setMinistry((prev) => (prev.some((r) => r.class_id === classId) ? prev.map((r) => (r.class_id === classId ? next : r)) : [...prev, next])),
      () => api.saveMinistry(next)
    );
  };

  const handleSavePayment = async (
    v: { student_id: string; amount: number; paid_at: string; note: string; method: Payment['method']; fee_total?: number },
    id?: string
  ) =>
    run(async () => {
      if (id) {
        if (v.fee_total !== undefined) await api.setStudentFee(v.student_id, v.fee_total);
        await api.updatePayment(id, v);
      } else {
        await api.addPayment(v);
      }
    }, id ? 'تم تعديل الدفعة' : 'تم تسجيل الدفعة');
  const handleDeletePayment = (id: string) => run(() => api.deletePayment(id), 'تم حذف الدفعة');

  const handleUpdateFluent = (sid: string, patch: Partial<FluentProfile>) => {
    const cur = fluent.find((f) => f.student_id === sid);
    if (!cur) return;
    const next = { ...cur, ...patch };
    return optimistic(() => setFluent((prev) => prev.map((f) => (f.student_id === sid ? next : f))), () => api.saveFluent(next));
  };
  const handleAddFluent = (next: FluentProfile) =>
    optimistic(() => setFluent((prev) => [...prev.filter((f) => f.student_id !== next.student_id), next]), () => api.saveFluent(next), 'تمت إضافة الطالب لقاعدة المتحدثين بطلاقة');
  const handleRemoveFluent = (sid: string) =>
    optimistic(() => setFluent((prev) => prev.filter((f) => f.student_id !== sid)), () => api.removeFluent(sid), 'تمت إزالة الطالب من القاعدة');
  const handleAddLead = (l: Omit<Lead, 'id'>) => run(() => api.addLead(l), 'تم تسجيل الاستفسار');
  const handleUpdateLead = (id: string, patch: Partial<Lead>) =>
    optimistic(() => setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l))), () => api.updateLead(id, patch));
  const handleChangeWorkDays = (n: number) => optimistic(() => setWorkDays(n), () => api.saveWorkDays(n));

  const studentCompletedCourses = (sid: string) =>
    enrollments.filter((e) => e.student_id === sid && e.status === 'completed').length;
  const studentHours = (sid: string) =>
    enrollments
      .filter((e) => e.student_id === sid)
      .reduce((a, e) => {
        const c = classes.find((x) => x.id === e.class_id);
        if (!c) return a;
        return a + (e.status === 'completed' ? c.total_hours ?? 0 : c.completed_hours ?? 0);
      }, 0);

  // Public routes (no sidebar / no login): تعمل بدالّات آمنة في قاعدة البيانات
  const publicMatch = hash.match(/^#\/(attend|rate|cert)\/(.+)$/);
  if (publicMatch) {
    const [, kind, param] = publicMatch;
    const id = decodeURIComponent(param);
    if (kind === 'attend') return <PublicAttendanceRoute token={id} />;
    if (kind === 'rate') return <PublicRatingRoute teacherId={id} />;
    return <PublicCertRoute serial={id} />;
  }

  if (!authReady || (isAuthenticated && !initialLoaded)) {
    return <SplashScreen message={!authReady ? 'جارٍ التحقق من الحساب...' : 'جارٍ تحميل البيانات...'} />;
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={async (email, password) => {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
          setActivePage('dashboard');
          return null;
        }}
      />
    );
  }

  const activeStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <div className="min-h-screen bg-canvas text-ink flex smc-fade" dir="rtl">
      {/* Right Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={() => {
          void supabase.auth.signOut();
        }}
        onOpenMobileAppModal={() => setMobileAppModalOpen(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        centerName={centerName}
      />

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          students={students}
          teachers={teachers}
          notifications={notifications}
          messages={messages}
          onMarkNotificationsRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onMarkMessagesRead={() =>
            setMessages((prev) => prev.map((m) => ({ ...m, unread: false })))
          }
          onSelectStudent={handleViewStudent}
          onNavigate={handleNavigate}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardPage
              attendanceRecords={attendanceRecords}
              students={students}
              teachers={teachers}
              programs={programs}
              classes={classes}
              onNavigate={handleNavigate}
              onOpenAddStudent={handleOpenAddStudent}
              onOpenAddTrainer={handleOpenAddTrainer}
              onOpenAddProgram={() => {
                setEditingProgram(null);
                setProgramFormOpen(true);
              }}
              onSelectProgram={() => setActivePage('programs')}
              onStartClassAttendance={handleStartClassAttendance}
            />
          )}

          {activePage === 'students' && (
            <StudentsPage
              students={students}
              programs={programs}
              classes={classes}
              attendanceRecords={attendanceRecords}
              loading={dataLoading}
              onWithdrawStudent={handleWithdrawStudent}
              onReactivateStudent={handleReactivateStudent}
              onDeleteStudent={handleDeleteStudent}
              onAddStudent={handleOpenAddStudent}
              onEditStudent={handleOpenEditStudent}
              onViewStudent={handleViewStudent}
            />
          )}

          {activePage === 'student-details' && activeStudent && (
            <StudentDetailsPage
              student={activeStudent}
              programs={programs}
              classes={classes}
              enrollments={enrollments}
              attendanceRecords={attendanceRecords}
              payments={payments.filter((p) => p.student_id === activeStudent.id)}
              onBack={() => setActivePage('students')}
              onEditStudent={handleOpenEditStudent}
              onCompleteLevel={handleCompleteStudentLevel}
              onDeleteStudent={handleDeleteStudent}
            />
          )}

          {activePage === 'trainers' && (
            <TrainersPage
              canSeeMoney={canSeeMoney}
              students={students}
              teachers={teachers}
              classes={classes}
              onAddTrainer={handleOpenAddTrainer}
              onEditTrainer={handleOpenEditTrainer}
              trainerEvals={trainerEvals}
              observations={observations}
              staffAttendance={staffAttendance}
              workDays={workDays}
              attendanceRecords={attendanceRecords}
              onAddObservation={handleAddObservation}
              onCopyLink={copyLink}
            />
          )}

          {activePage === 'attendance' && (
            <AttendancePage
              teachers={teachers.filter((t) => !t.deleted_at)}
              students={students}
              programs={programs}
              classes={classes}
              attendanceRecords={attendanceRecords}
              initialClassId={attendanceInitialClassId}
              onCopyLink={copyLink}
              onSaveAttendance={handleSaveAttendance}
              onShowToast={showToast}
            />
          )}

          {activePage === 'programs' && (
            <ProgramsPage
              programs={programs}
              students={students}
              classes={classes}
              onAddProgram={() => {
                setEditingProgram(null);
                setProgramFormOpen(true);
              }}
              onEditProgram={(prog) => {
                setEditingProgram(prog);
                setProgramFormOpen(true);
              }}
            />
          )}

          {activePage === 'classes' && (
            <ClassesPage
              classes={classes}
              programs={programs}
              teachers={teachers}
              students={students}
              onAddClass={() => {
                setEditingClass(null);
                setClassFormOpen(true);
              }}
              onEditClass={(cls) => {
                setEditingClass(cls);
                setClassFormOpen(true);
              }}
              onOpenAttendance={handleStartClassAttendance}
              onCopyLink={copyLink}
            />
          )}

          {activePage === 'graduates' && (
            <GraduatesPage
              students={students}
              programs={programs}
              onViewStudent={handleViewStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}

          {activePage === 'staff-attendance' && (
            <StaffAttendancePage
              canSeeMoney={canSeeMoney}
              teachers={teachers}
              records={staffAttendance}
              workDays={workDays}
              onChangeWorkDays={handleChangeWorkDays}
              onSave={handleSaveStaffAttendance}
            />
          )}

          {activePage === 'academic' && (
            <AcademicPage
              canSeeMoney={canSeeMoney}
              students={students}
              teachers={teachers}
              classes={classes}
              programs={programs}
              attendanceRecords={attendanceRecords}
              placementTests={placementTests}
              convEvals={convEvals}
              expenses={expenses}
              staffAttendance={staffAttendance}
              workDays={workDays}
              onAddPlacement={handleAddPlacement}
              onAddConvEval={handleAddConvEval}
              onAddExpense={handleAddExpense}
              onUpdateExpense={handleUpdateExpense}
              payments={payments}
              onSavePayment={handleSavePayment}
              onDeletePayment={handleDeletePayment}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activePage === 'certificates' && (
            <CertificatesPage
              certificates={certificates}
              students={students}
              programs={programs}
              classes={classes}
              teachers={teachers}
              attendanceRecords={attendanceRecords}
              onIssue={handleIssueCert}
              onCopyLink={copyLink}
            />
          )}

          {activePage === 'ministry' && (
            <MinistryPage
              classes={classes}
              programs={programs}
              teachers={teachers}
              records={ministry}
              requests={ministryRequests}
              onToggle={handleToggleMinistry}
              onNote={handleMinistryNote}
              onSaveRequest={handleSaveMinistryRequest}
              onDeleteRequest={handleDeleteMinistryRequest}
            />
          )}

          {activePage === 'fluent' && (
            <FluentPage
              students={students}
              programs={programs}
              profiles={fluent}
              onUpdate={handleUpdateFluent}
              onAdd={handleAddFluent}
              onRemove={handleRemoveFluent}
              completedCourses={studentCompletedCourses}
              totalHours={studentHours}
            />
          )}

          {activePage === 'leads' && <LeadsPage leads={leads} onAdd={handleAddLead} onUpdate={handleUpdateLead} />}

          {activePage === 'settings' && (
            <SettingsPage
              settings={settings}
              workDays={workDays}
              userEmail={userEmail}
              currentUserId={userId}
              profiles={profiles}
              isAdmin={isAdmin}
              onSaveSettings={handleSaveSettings}
              onChangePassword={handleChangePassword}
              onChangeRole={handleChangeRole}
            />
          )}

          {activePage === 'help' && <HelpPage />}
        </main>
      </div>

      {/* Drawers & Modals */}
      <StudentForm
        feesLocked={!canSeeMoney}
        open={studentFormOpen}
        editingStudent={editingStudent}
        existingStudents={students}
        programs={programs}
        classes={classes}
        onClose={() => {
          setStudentFormOpen(false);
          setEditingStudent(null);
        }}
        onSubmitStudent={handleSubmitStudent}
      />

      <TrainerForm
        showSalary={canSeeMoney}
        open={trainerFormOpen}
        editingTrainer={editingTrainer}
        onClose={() => {
          setTrainerFormOpen(false);
          setEditingTrainer(null);
        }}
        onSubmitTrainer={handleSubmitTrainer}
      />

      <ProgramForm
        open={programFormOpen}
        editingProgram={editingProgram}
        onClose={() => {
          setProgramFormOpen(false);
          setEditingProgram(null);
        }}
        onSubmitProgram={handleSubmitProgram}
      />

      <ClassForm
        open={classFormOpen}
        editingClass={editingClass}
        programs={programs}
        teachers={teachers}
        onClose={() => {
          setClassFormOpen(false);
          setEditingClass(null);
        }}
        onSubmitClass={handleSubmitClass}
      />

      {/* Mobile App Companion Modal */}
      {mobileAppModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
            onClick={() => setMobileAppModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-sm bg-brand-navy text-white rounded-[24px] p-6 shadow-2xl border border-white/10 text-center space-y-4">
            <button
              type="button"
              onClick={() => setMobileAppModalOpen(false)}
              className="absolute left-4 top-4 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center pt-1">
              <Logo size={72} showRingText={true} />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold text-brand-navy text-xs font-extrabold mb-2">
                <Smartphone className="w-3.5 h-3.5" />
                <span>نسخة الجوال للمشرفين</span>
              </div>
              <h3 className="text-lg font-extrabold">تابع الحضور من الموبايل</h3>
              <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
                يمكنك فتح النظام مباشرة من متصفح الهاتف لتسجيل حضور الشعب
                ومتابعة تنبيهات الغياب أثناء الجولات الميدانية.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-3.5 text-right space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                <span>واجهة متجاوبة بالكامل مع شاشات الجوال</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                <span>تسجيل حضور سريع بلمسة واحدة</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileAppModalOpen(false);
                handleNavigate('attendance');
              }}
              className="w-full h-11 rounded-xl bg-brand-gold hover:bg-brand-gold-hover text-brand-navy text-sm font-extrabold transition-colors"
            >
              فتح سجل الحضور الآن
            </button>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <FloatingHScroll />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
