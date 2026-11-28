import React, { useState, useCallback } from 'react';
import { Smartphone, X, CheckCircle2 } from 'lucide-react';
import {
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_PROGRAMS,
  INITIAL_LEVELS,
  INITIAL_CLASSES,
  INITIAL_ENROLLMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_NOTIFICATIONS,
  INITIAL_MESSAGES,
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
import { Sidebar, NavPage } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { ToastContainer, ToastItem } from './components/Toast';
import { StudentForm, StudentFormValues } from './components/StudentForm';
import { TrainerForm, TrainerFormValues } from './components/TrainerForm';
import { ProgramForm, ProgramFormValues } from './components/ProgramForm';
import { ClassForm, ClassFormValues } from './components/ClassForm';
import { Logo } from './components/Logo';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage } from './pages/StudentsPage';
import { StudentDetailsPage } from './pages/StudentDetailsPage';
import { TrainersPage } from './pages/TrainersPage';
import { AttendancePage } from './pages/AttendancePage';
import { ProgramsPage } from './pages/ProgramsPage';
import { ProgramDetailsPage } from './pages/ProgramDetailsPage';
import { ClassesPage } from './pages/ClassesPage';
import { GraduatesPage } from './pages/GraduatesPage';
import { SettingsPage, HelpPage } from './pages/SettingsPage';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [attendanceInitialClassId, setAttendanceInitialClassId] = useState<string | null>(null);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileAppModalOpen, setMobileAppModalOpen] = useState(false);

  // Domain state (structured identically to Supabase tables)
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [programs, setPrograms] = useState<Program[]>(INITIAL_PROGRAMS);
  const [levels, setLevels] = useState<LevelItem[]>(INITIAL_LEVELS);
  const [classes, setClasses] = useState<TrainingClass[]>(INITIAL_CLASSES);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>(INITIAL_ENROLLMENTS);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [messages, setMessages] = useState<AppMessage[]>(INITIAL_MESSAGES);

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

  const handleViewProgram = (programId: string) => {
    setSelectedProgramId(programId);
    setActivePage('program-details');
  };

  const handleStartClassAttendance = (classId: string) => {
    setAttendanceInitialClassId(classId);
    setActivePage('attendance');
  };

  // Student CRUD
  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    setStudentFormOpen(true);
  };

  const handleOpenEditStudent = (student: Student) => {
    setEditingStudent(student);
    setStudentFormOpen(true);
  };

  const handleSubmitStudent = (values: StudentFormValues, editingId?: string) => {
    const today = new Date().toISOString().slice(0, 10);

    if (editingId) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                first_name: values.first_name,
                father_name: values.father_name,
                grandfather_name: values.grandfather_name,
                phone: values.phone,
                national_id: values.national_id,
                level_id: values.level_id,
                program_id: values.program_id,
                class_id: values.class_id || null,
                notes: values.notes ?? '',
              }
            : s
        )
      );
      showToast('تم تحديث بيانات الطالب بنجاح');
    } else {
      const newId = `stu-${Date.now()}`;
      const newStudent: Student = {
        id: newId,
        first_name: values.first_name,
        father_name: values.father_name,
        grandfather_name: values.grandfather_name,
        phone: values.phone,
        national_id: values.national_id,
        level_id: values.level_id,
        program_id: values.program_id,
        class_id: values.class_id || null,
        status: 'active',
        notes: values.notes ?? '',
        registered_at: today,
        graduated_at: null,
        deleted_at: null,
      };
      setStudents((prev) => [newStudent, ...prev]);
      setEnrollments((prev) => [
        ...prev,
        {
          id: `enr-${Date.now()}`,
          student_id: newId,
          program_id: values.program_id,
          level_number: values.level_id,
          class_id: values.class_id || null,
          status: 'in_progress',
          enrolled_at: today,
          completed_at: null,
          deleted_at: null,
        },
      ]);
      showToast('تمت إضافة الطالب بنجاح');
    }

    setStudentFormOpen(false);
    setEditingStudent(null);
  };

  // Promote student to next level or graduate after level 12
  const handleCompleteStudentLevel = (studentId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const target = students.find((s) => s.id === studentId);
    if (!target || target.status === 'graduated') return;

    if (target.level_id >= 12) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId
            ? { ...s, status: 'graduated', graduated_at: today }
            : s
        )
      );
      setEnrollments((prev) =>
        prev.map((e) =>
          e.student_id === studentId && e.status === 'in_progress'
            ? { ...e, status: 'completed', completed_at: today }
            : e
        )
      );
      showToast('تم إنهاء المستوى 12 ونقل الطالب إلى أرشيف الخريجين');
    } else {
      const nextLevel = target.level_id + 1;
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId ? { ...s, level_id: nextLevel } : s
        )
      );
      setEnrollments((prev) => {
        const updated = prev.map((e) =>
          e.student_id === studentId && e.status === 'in_progress'
            ? { ...e, status: 'completed' as const, completed_at: today }
            : e
        );
        return [
          ...updated,
          {
            id: `enr-${Date.now()}`,
            student_id: studentId,
            program_id: target.program_id,
            level_number: nextLevel,
            class_id: target.class_id,
            status: 'in_progress',
            enrolled_at: today,
            completed_at: null,
            deleted_at: null,
          },
        ];
      });
      showToast(`تمت ترقية الطالب إلى المستوى ${nextLevel} بنجاح`);
    }
  };

  // Trainer CRUD
  const handleOpenAddTrainer = () => {
    setEditingTrainer(null);
    setTrainerFormOpen(true);
  };

  const handleOpenEditTrainer = (trainer: Teacher) => {
    setEditingTrainer(trainer);
    setTrainerFormOpen(true);
  };

  const handleSubmitTrainer = (values: TrainerFormValues, editingId?: string) => {
    const today = new Date().toISOString().slice(0, 10);

    if (editingId) {
      setTeachers((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? {
                ...t,
                full_name: values.full_name,
                phone: values.phone,
                specialization: values.specialization,
                status: values.status,
              }
            : t
        )
      );
      showToast('تم تحديث بيانات المدرب بنجاح');
    } else {
      const newTrainer: Teacher = {
        id: `tr-${Date.now()}`,
        full_name: values.full_name,
        phone: values.phone,
        specialization: values.specialization,
        status: values.status,
        created_at: today,
        deleted_at: null,
      };
      setTeachers((prev) => [newTrainer, ...prev]);
      showToast('تمت إضافة المدرب بنجاح');
    }

    setTrainerFormOpen(false);
    setEditingTrainer(null);
  };

  // Program CRUD
  const handleSubmitProgram = (values: ProgramFormValues, editingId?: string) => {
    const today = new Date().toISOString().slice(0, 10);
    if (editingId) {
      setPrograms((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: values.name,
                description: values.description,
                icon: values.icon,
                levels_count: values.levels_count,
              }
            : p
        )
      );
      showToast('تم تحديث البرنامج التدريبي بنجاح');
    } else {
      const newProgId = `prog-${Date.now()}`;
      const newProg: Program = {
        id: newProgId,
        name: values.name,
        description: values.description,
        icon: values.icon,
        levels_count: values.levels_count,
        created_at: today,
        deleted_at: null,
      };
      const newLevels: LevelItem[] = Array.from(
        { length: values.levels_count },
        (_, idx) => ({
          id: `${newProgId}-lvl-${idx + 1}`,
          program_id: newProgId,
          level_number: idx + 1,
          title: `المستوى ${idx + 1}`,
          content: `المحتوى التدريبي للمستوى ${idx + 1} ضمن برنامج ${values.name}.`,
          objectives: `اجتياز المهارات العملية للمستوى ${idx + 1}.`,
          deleted_at: null,
        })
      );
      setPrograms((prev) => [...prev, newProg]);
      setLevels((prev) => [...prev, ...newLevels]);
      showToast('تمت إضافة البرنامج التدريبي بنجاح');
    }
    setProgramFormOpen(false);
    setEditingProgram(null);
  };

  // Class CRUD
  const handleSubmitClass = (values: ClassFormValues, editingId?: string) => {
    if (editingId) {
      setClasses((prev) =>
        prev.map((c) =>
          c.id === editingId ? { ...c, ...values } : c
        )
      );
      showToast('تم تحديث بيانات الشعبة بنجاح');
    } else {
      const newClass: TrainingClass = {
        id: `cls-${Date.now()}`,
        ...values,
        deleted_at: null,
      };
      setClasses((prev) => [newClass, ...prev]);
      showToast('تمت إضافة الشعبة بنجاح');
    }
    setClassFormOpen(false);
    setEditingClass(null);
  };

  // Save Attendance
  const handleSaveAttendance = (
    classId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus; note: string }[]
  ) => {
    setAttendanceRecords((prev) => {
      const filtered = prev.filter(
        (rec) =>
          !(
            rec.class_id === classId &&
            rec.date === date &&
            entries.some((e) => e.studentId === rec.student_id)
          )
      );
      const added: AttendanceRecord[] = entries.map((e) => ({
        id: `att-${Date.now()}-${e.studentId}`,
        student_id: e.studentId,
        class_id: classId,
        date,
        status: e.status,
        note: e.note,
        deleted_at: null,
      }));
      return [...filtered, ...added];
    });
    showToast('تم حفظ الحضور');
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLoginSuccess={() => {
          setIsAuthenticated(true);
          setActivePage('dashboard');
          showToast('مرحباً بكِ ولاء في نظام إدارة المركز');
        }}
      />
    );
  }

  const activeStudent = students.find((s) => s.id === selectedStudentId);
  const activeProgram = programs.find((p) => p.id === selectedProgramId);

  return (
    <div className="min-h-screen bg-canvas text-ink flex" dir="rtl">
      {/* Right Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={() => {
          setIsAuthenticated(false);
        }}
        onOpenMobileAppModal={() => setMobileAppModalOpen(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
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
              onSelectProgram={handleViewProgram}
              onStartClassAttendance={handleStartClassAttendance}
            />
          )}

          {activePage === 'students' && (
            <StudentsPage
              students={students}
              programs={programs}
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
              onBack={() => setActivePage('students')}
              onEditStudent={handleOpenEditStudent}
              onCompleteLevel={handleCompleteStudentLevel}
            />
          )}

          {activePage === 'trainers' && (
            <TrainersPage
              teachers={teachers}
              classes={classes}
              onAddTrainer={handleOpenAddTrainer}
              onEditTrainer={handleOpenEditTrainer}
            />
          )}

          {activePage === 'attendance' && (
            <AttendancePage
              students={students}
              programs={programs}
              classes={classes}
              attendanceRecords={attendanceRecords}
              initialClassId={attendanceInitialClassId}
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
              onViewProgram={handleViewProgram}
            />
          )}

          {activePage === 'program-details' && activeProgram && (
            <ProgramDetailsPage
              program={activeProgram}
              levels={levels}
              classes={classes}
              teachers={teachers}
              onBack={() => setActivePage('programs')}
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
            />
          )}

          {activePage === 'graduates' && (
            <GraduatesPage
              students={students}
              programs={programs}
              onViewStudent={handleViewStudent}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage onShowToast={(m) => showToast(m)} />
          )}

          {activePage === 'help' && <HelpPage />}
        </main>
      </div>

      {/* Drawers & Modals */}
      <StudentForm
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
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
