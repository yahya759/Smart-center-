// ============================================================================
// مركز سمارت الدولي التدريبي - نظام إدارة المركز
// Single-file structured mock store (Supabase-ready schema alignment)
// ============================================================================

// Single configurable validation constants
export const PHONE_REGEX = /^05\d{8}$/;
export const NATIONAL_ID_REGEX = /^\d{9}$/;

export const PHONE_HINT = '10 أرقام تبدأ بـ 05 (مثال: 0597123456)';
export const NATIONAL_ID_HINT = '9 أرقام فقط (مثال: 403812945)';

export const TRAINER_SPECIALIZATION_SUGGESTIONS = [
  'محادثة',
  'قواعد',
  'كتابة',
  'IELTS',
  'أطفال',
  'لغة أعمال',
] as const;

export type StudentStatus = 'active' | 'graduated' | 'withdrawn' | 'suspended' | 'postponed' | 'finished';
export type TrainerStatus = 'active' | 'on_leave';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface LevelItem {
  id: string;
  program_id: string;
  level_number: number; // 1 to 12
  title: string;
  content: string;
  objectives: string;
  deleted_at: string | null;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  icon: 'Languages' | 'Award' | 'Briefcase' | 'Code2' | 'Sparkles' | 'BookOpen';
  levels_count: number;
  created_at: string;
  deleted_at: string | null;
}

export interface Teacher {
  id: string;
  full_name: string;
  phone: string;
  specialization: string;
  status: TrainerStatus;
  monthly_salary?: number;
  commitment_pct?: number; // الالتزام بالدوام
  created_at: string;
  deleted_at: string | null;
}

export interface TrainingClass {
  id: string;
  name: string;
  program_id: string;
  level_number: number; // 1 to 12
  teacher_id: string;
  schedule: string;
  room: string;
  max_capacity: number;
  group_no?: string;
  attendance_token?: string;
  start_date?: string;
  end_date?: string;
  total_hours?: number;
  completed_hours?: number;
  deleted_at: string | null;
}

export interface EnrollmentRecord {
  id: string;
  student_id: string;
  program_id: string;
  level_number: number;
  class_id: string | null;
  status: 'in_progress' | 'completed';
  enrolled_at: string;
  completed_at: string | null;
  deleted_at: string | null;
}

export interface Student {
  id: string;
  first_name: string;
  father_name: string;
  grandfather_name: string;
  phone: string;
  national_id: string;
  level_id: number; // 1 to 12
  program_id: string;
  class_id: string | null;
  status: StudentStatus;
  notes: string;
  registered_at: string;
  graduated_at: string | null;
  age?: number;
  fee_total?: number;
  fee_paid?: number;
  academic_result?: number | null; // النتيجة الأكاديمية /100
  withdrawn_at?: string | null;
  deleted_at: string | null;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  class_id: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note: string;
  deleted_at: string | null;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'class' | 'absence' | 'system';
  unread: boolean;
  targetPage?: string;
}

export interface AppMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  time: string;
  unread: boolean;
}

// Helpers
export function formatFullName(
  student: Pick<Student, 'first_name' | 'father_name' | 'grandfather_name'>
): string {
  return `${student.first_name} ${student.father_name} ${student.grandfather_name}`.trim();
}

export function maskNationalId(nationalId: string): string {
  if (!nationalId) return '•••••••••';
  const visible = nationalId.slice(-4);
  return `••••• ${visible}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`;
}

const LEVEL_NAMES_AR: Record<number, { title: string; focus: string }> = {
  1: { title: 'المستوى التأسيسي الأول', focus: 'الأبجدية، النطق الصحيح، والمفردات اليومية الأساسية' },
  2: { title: 'المستوى التأسيسي الثاني', focus: 'بناء الجمل البسيطة، الأفعال المساعدة، والحوارات القصيرة' },
  3: { title: 'المستوى المبتدئ الأول', focus: 'الأزمنة الأساسية، وصف الروتين اليومي، وفهم المقروء القصير' },
  4: { title: 'المستوى المبتدئ الثاني', focus: 'توسيع المفردات، الاستماع الموجه، ومهارات التعبير الكتابي' },
  5: { title: 'المستوى قبل المتوسط الأول', focus: 'ربط الجمل، المحادثة التفاعلية، وقواعد المقارنة والربط' },
  6: { title: 'المستوى قبل المتوسط الثاني', focus: 'كتابة الفقرات المنظمة، ومناقشة مواقف الحياة العملية' },
  7: { title: 'المستوى المتوسط الأول', focus: 'الطلاقة في الحوار، قراءة المقالات، والأزمنة المركبة' },
  8: { title: 'المستوى المتوسط الثاني', focus: 'العروض التقديمية، تلخيص النصوص، والمناظرات البسيطة' },
  9: { title: 'المستوى فوق المتوسط الأول', focus: 'التعبير الأكاديمي، الاستماع لنشرات الأخبار، والكتابة الرسمية' },
  10: { title: 'المستوى فوق المتوسط الثاني', focus: 'تحليل النصوص المتخصصة، المصطلحات المهنية، والطلاقة المتقدمة' },
  11: { title: 'المستوى المتقدم الأول', focus: 'الكتابة البحثية، الخطابة والإلقاء، واستراتيجيات الفهم العميق' },
  12: { title: 'المستوى المتقدم الثاني (التخرج)', focus: 'مشروع التخرج النهائي، التقييم الشامل، والإتقان الكامل للمهارات' },
};

function generateProgramLevels(programId: string, programName: string): LevelItem[] {
  return Array.from({ length: 12 }, (_, idx) => {
    const levelNum = idx + 1;
    const meta = LEVEL_NAMES_AR[levelNum];
    return {
      id: `${programId}-lvl-${levelNum}`,
      program_id: programId,
      level_number: levelNum,
      title: `المستوى ${levelNum}: ${meta.title}`,
      content: `${meta.focus} ضمن مسار ${programName}.`,
      objectives: `إتقان مهارات المستوى ${levelNum} بنسبة اجتياز لا تقل عن 75% في الاختبار النهائي والتطبيق العملي.`,
      deleted_at: null,
    };
  });
}

export const INITIAL_PROGRAMS: Program[] = [
  {
    id: 'prog-eng',
    name: 'اللغة الإنجليزية الشاملة',
    description: 'برنامج متكامل من 12 مستوى يركز على المحادثة، القواعد، الاستماع، والكتابة الأكاديمية والعملية.',
    icon: 'Languages',
    levels_count: 12,
    created_at: '2025-01-10',
    deleted_at: null,
  },
  {
    id: 'prog-ielts',
    name: 'التحضير لاختبار IELTS',
    description: 'تأهيل مكثف لاجتياز اختبار الآيلتس الأكاديمي والعام عبر نماذج محاكاة وتدريبات عملية.',
    icon: 'Award',
    levels_count: 12,
    created_at: '2025-02-14',
    deleted_at: null,
  },
  {
    id: 'prog-biz',
    name: 'لغة الأعمال والتواصل المؤسسي',
    description: 'تطوير مهارات المراسلات الرسمية، إدارة الاجتماعات، والعروض التقديمية في بيئة العمل.',
    icon: 'Briefcase',
    levels_count: 12,
    created_at: '2025-03-05',
    deleted_at: null,
  },
  {
    id: 'prog-kids',
    name: 'إنجليزية الأطفال والناشئة',
    description: 'تعليم تفاعلي للأطفال والناشئة بأسلوب القصص والأنشطة الحوارية وبناء الثقة بالنطق.',
    icon: 'Sparkles',
    levels_count: 12,
    created_at: '2025-04-01',
    deleted_at: null,
  },
  {
    id: 'prog-tech',
    name: 'اللغة الإنجليزية للتقنية والبرمجة',
    description: 'مصطلحات هندسة البرمجيات، قراءة التوثيق التقني، ومهارات المقابلات الوظيفية التقنية.',
    icon: 'Code2',
    levels_count: 12,
    created_at: '2025-05-12',
    deleted_at: null,
  },
];

export const INITIAL_LEVELS: LevelItem[] = INITIAL_PROGRAMS.flatMap((p) =>
  generateProgramLevels(p.id, p.name)
);

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'tr-1',
    full_name: 'أ. أحمد محمود الخطيب',
    phone: '0599112233',
    specialization: 'محادثة',
    status: 'active',
    created_at: '2024-09-01',
    deleted_at: null,
  },
  {
    id: 'tr-2',
    full_name: 'أ. سارة عبد الله العلي',
    phone: '0598223344',
    specialization: 'IELTS',
    status: 'active',
    created_at: '2024-10-12',
    deleted_at: null,
  },
  {
    id: 'tr-3',
    full_name: 'أ. خالد يوسف الحسن',
    phone: '0597334455',
    specialization: 'قواعد',
    status: 'active',
    created_at: '2025-01-05',
    deleted_at: null,
  },
  {
    id: 'tr-4',
    full_name: 'أ. نورة سعد القحطاني',
    phone: '0596445566',
    specialization: 'أطفال',
    status: 'active',
    created_at: '2025-02-20',
    deleted_at: null,
  },
  {
    id: 'tr-5',
    full_name: 'أ. طارق سمير المنصور',
    phone: '0595556677',
    specialization: 'لغة أعمال',
    status: 'on_leave',
    created_at: '2025-03-11',
    deleted_at: null,
  },
  {
    id: 'tr-6',
    full_name: 'أ. ليلى فهد السالم',
    phone: '0594667788',
    specialization: 'كتابة',
    status: 'active',
    created_at: '2025-04-18',
    deleted_at: null,
  },
];

export const INITIAL_CLASSES: TrainingClass[] = [
  {
    id: 'cls-1',
    name: 'شعبة المحادثة الصباحية (أ)',
    program_id: 'prog-eng',
    level_number: 4,
    teacher_id: 'tr-1',
    schedule: 'السبت - الاثنين - الأربعاء | 10:00 ص - 12:00 م',
    room: 'قاعة 101',
    max_capacity: 18,
    deleted_at: null,
  },
  {
    id: 'cls-2',
    name: 'شعبة القواعد المسائية (ب)',
    program_id: 'prog-eng',
    level_number: 6,
    teacher_id: 'tr-3',
    schedule: 'الأحد - الثلاثاء - الخميس | 04:00 م - 06:00 م',
    room: 'قاعة 104',
    max_capacity: 20,
    deleted_at: null,
  },
  {
    id: 'cls-3',
    name: 'شعبة التحضير المكثف IELTS',
    program_id: 'prog-ielts',
    level_number: 9,
    teacher_id: 'tr-2',
    schedule: 'السبت - الاثنين - الأربعاء | 05:00 م - 07:30 م',
    room: 'قاعة 202',
    max_capacity: 15,
    deleted_at: null,
  },
  {
    id: 'cls-4',
    name: 'شعبة الناشئة التفاعلية',
    program_id: 'prog-kids',
    level_number: 2,
    teacher_id: 'tr-4',
    schedule: 'الأحد - الثلاثاء | 03:30 م - 05:00 م',
    room: 'قاعة 108',
    max_capacity: 14,
    deleted_at: null,
  },
  {
    id: 'cls-5',
    name: 'شعبة لغة الأعمال التنفيذية',
    program_id: 'prog-biz',
    level_number: 7,
    teacher_id: 'tr-6',
    schedule: 'الاثنين - الأربعاء | 06:00 م - 08:00 م',
    room: 'قاعة 205',
    max_capacity: 16,
    deleted_at: null,
  },
  {
    id: 'cls-6',
    name: 'شعبة التأسيس الصباحية',
    program_id: 'prog-eng',
    level_number: 1,
    teacher_id: 'tr-1',
    schedule: 'الأحد - الثلاثاء - الخميس | 09:00 ص - 11:00 ص',
    room: 'قاعة 102',
    max_capacity: 20,
    deleted_at: null,
  },
  {
    id: 'cls-7',
    name: 'شعبة التخرج المتقدمة (12)',
    program_id: 'prog-eng',
    level_number: 12,
    teacher_id: 'tr-2',
    schedule: 'السبت - الأربعاء | 04:00 م - 06:00 م',
    room: 'قاعة 301',
    max_capacity: 12,
    deleted_at: null,
  },
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'stu-1',
    first_name: 'محمد',
    father_name: 'خالد',
    grandfather_name: 'العبدالله',
    phone: '0597123451',
    national_id: '403812901',
    level_id: 4,
    program_id: 'prog-eng',
    class_id: 'cls-1',
    status: 'active',
    notes: 'ملتزم جداً ويشارك بفعالية في أنشطة المحادثة.',
    registered_at: '2026-08-12',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-2',
    first_name: 'فاطمة',
    father_name: 'أحمد',
    grandfather_name: 'الشريف',
    phone: '0598234512',
    national_id: '405923812',
    level_id: 4,
    program_id: 'prog-eng',
    class_id: 'cls-1',
    status: 'active',
    notes: '',
    registered_at: '2026-08-15',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-3',
    first_name: 'عمر',
    father_name: 'سامي',
    grandfather_name: 'النجار',
    phone: '0599345623',
    national_id: '401734923',
    level_id: 4,
    program_id: 'prog-eng',
    class_id: 'cls-1',
    status: 'active',
    notes: 'يحتاج إلى متابعة إضافية في الواجبات المنزلية بسبب تغيبه المتكرر.',
    registered_at: '2026-08-18',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-4',
    first_name: 'ريم',
    father_name: 'ناصر',
    grandfather_name: 'الدوسري',
    phone: '0596456734',
    national_id: '408845134',
    level_id: 4,
    program_id: 'prog-eng',
    class_id: 'cls-1',
    status: 'active',
    notes: '',
    registered_at: '2026-09-01',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-5',
    first_name: 'يوسف',
    father_name: 'إبراهيم',
    grandfather_name: 'الحمدان',
    phone: '0595567845',
    national_id: '407656245',
    level_id: 4,
    program_id: 'prog-eng',
    class_id: 'cls-1',
    status: 'active',
    notes: 'تأخر مرتين بسبب ظروف المواصلات الصباحية.',
    registered_at: '2026-09-03',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-6',
    first_name: 'مريم',
    father_name: 'سعيد',
    grandfather_name: 'الزهراني',
    phone: '0594678956',
    national_id: '409567356',
    level_id: 6,
    program_id: 'prog-eng',
    class_id: 'cls-2',
    status: 'active',
    notes: '',
    registered_at: '2026-07-10',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-7',
    first_name: 'عبدالرحمن',
    father_name: 'وليد',
    grandfather_name: 'العمري',
    phone: '0593789067',
    national_id: '402478467',
    level_id: 6,
    program_id: 'prog-eng',
    class_id: 'cls-2',
    status: 'active',
    notes: 'متفوق في اختبارات القواعد.',
    registered_at: '2026-07-14',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-8',
    first_name: 'هدى',
    father_name: 'جمال',
    grandfather_name: 'المصري',
    phone: '0592890178',
    national_id: '406389578',
    level_id: 9,
    program_id: 'prog-ielts',
    class_id: 'cls-3',
    status: 'active',
    notes: 'الهدف الحصول على درجة 7.5 في اختبار الآيلتس.',
    registered_at: '2026-09-10',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-9',
    first_name: 'باسل',
    father_name: 'تيسير',
    grandfather_name: 'أبو عيشة',
    phone: '0591901289',
    national_id: '404290689',
    level_id: 9,
    program_id: 'prog-ielts',
    class_id: 'cls-3',
    status: 'active',
    notes: '',
    registered_at: '2026-09-12',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-10',
    first_name: 'جود',
    father_name: 'رامي',
    grandfather_name: 'التميمي',
    phone: '0597012390',
    national_id: '411101790',
    level_id: 2,
    program_id: 'prog-kids',
    class_id: 'cls-4',
    status: 'active',
    notes: 'تحب الأنشطة التفاعلية والقصص المصورة.',
    registered_at: '2026-10-02',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-11',
    first_name: 'تيم',
    father_name: 'مهند',
    grandfather_name: 'بركات',
    phone: '0598123401',
    national_id: '412212801',
    level_id: 2,
    program_id: 'prog-kids',
    class_id: 'cls-4',
    status: 'active',
    notes: '',
    registered_at: '2026-10-05',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-12',
    first_name: 'سلمى',
    father_name: 'طارق',
    grandfather_name: 'الكيلاني',
    phone: '0599234513',
    national_id: '403323912',
    level_id: 7,
    program_id: 'prog-biz',
    class_id: 'cls-5',
    status: 'active',
    notes: 'موظفة في قطاع البنوك، تركز على المراسلات التنفيذية.',
    registered_at: '2026-08-22',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-13',
    first_name: 'زياد',
    father_name: 'حسين',
    grandfather_name: 'الشهري',
    phone: '0596345624',
    national_id: '405434023',
    level_id: 1,
    program_id: 'prog-eng',
    class_id: 'cls-6',
    status: 'active',
    notes: '',
    registered_at: '2026-11-01',
    graduated_at: null,
    deleted_at: null,
  },
  {
    id: 'stu-14',
    first_name: 'دانة',
    father_name: 'فيصل',
    grandfather_name: 'الحربي',
    phone: '0595456735',
    national_id: '407545134',
    level_id: 12,
    program_id: 'prog-eng',
    class_id: 'cls-7',
    status: 'active',
    notes: 'في المرحلة النهائية لمشروع التخرج للمستوى 12.',
    registered_at: '2025-11-18',
    graduated_at: null,
    deleted_at: null,
  },
  // Graduated archive students
  {
    id: 'stu-15',
    first_name: 'أنس',
    father_name: 'ماجد',
    grandfather_name: 'السباعي',
    phone: '0597567846',
    national_id: '401656245',
    level_id: 12,
    program_id: 'prog-eng',
    class_id: 'cls-7',
    status: 'graduated',
    notes: 'أتم جميع المستويات الاثني عشر بتقدير امتياز.',
    registered_at: '2025-05-01',
    graduated_at: '2026-10-20',
    deleted_at: null,
  },
  {
    id: 'stu-16',
    first_name: 'شهد',
    father_name: 'عادل',
    grandfather_name: 'المنيع',
    phone: '0598678957',
    national_id: '402767356',
    level_id: 12,
    program_id: 'prog-ielts',
    class_id: 'cls-3',
    status: 'graduated',
    notes: 'حققت درجة 8.0 في الاختبار الرسمي.',
    registered_at: '2025-06-12',
    graduated_at: '2026-11-04',
    deleted_at: null,
  },
  {
    id: 'stu-17',
    first_name: 'راشد',
    father_name: 'سليمان',
    grandfather_name: 'المالكي',
    phone: '0599789068',
    national_id: '403878467',
    level_id: 12,
    program_id: 'prog-biz',
    class_id: 'cls-5',
    status: 'graduated',
    notes: '',
    registered_at: '2025-04-03',
    graduated_at: '2026-09-28',
    deleted_at: null,
  },
];

export const INITIAL_ENROLLMENTS: EnrollmentRecord[] = [
  {
    id: 'enr-1',
    student_id: 'stu-1',
    program_id: 'prog-eng',
    level_number: 2,
    class_id: 'cls-6',
    status: 'completed',
    enrolled_at: '2026-04-10',
    completed_at: '2026-06-15',
    deleted_at: null,
  },
  {
    id: 'enr-2',
    student_id: 'stu-1',
    program_id: 'prog-eng',
    level_number: 3,
    class_id: 'cls-6',
    status: 'completed',
    enrolled_at: '2026-06-20',
    completed_at: '2026-08-10',
    deleted_at: null,
  },
  {
    id: 'enr-3',
    student_id: 'stu-1',
    program_id: 'prog-eng',
    level_number: 4,
    class_id: 'cls-1',
    status: 'in_progress',
    enrolled_at: '2026-08-12',
    completed_at: null,
    deleted_at: null,
  },
  {
    id: 'enr-4',
    student_id: 'stu-14',
    program_id: 'prog-eng',
    level_number: 11,
    class_id: 'cls-7',
    status: 'completed',
    enrolled_at: '2026-08-01',
    completed_at: '2026-10-01',
    deleted_at: null,
  },
  {
    id: 'enr-5',
    student_id: 'stu-14',
    program_id: 'prog-eng',
    level_number: 12,
    class_id: 'cls-7',
    status: 'in_progress',
    enrolled_at: '2026-10-05',
    completed_at: null,
    deleted_at: null,
  },
];

// Generate realistic monthly attendance records for November 2026
// Including stu-3 (عمر) with >3 absences so monthly report highlights him in red!
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Class 1 (شعبة المحادثة الصباحية) - multiple dates in Nov 2026
  { id: 'att-1', student_id: 'stu-1', class_id: 'cls-1', date: '2026-11-21', status: 'present', note: '', deleted_at: null },
  { id: 'att-2', student_id: 'stu-2', class_id: 'cls-1', date: '2026-11-21', status: 'present', note: '', deleted_at: null },
  { id: 'att-3', student_id: 'stu-3', class_id: 'cls-1', date: '2026-11-21', status: 'absent', note: 'بدون عذر مسبق', deleted_at: null },
  { id: 'att-4', student_id: 'stu-4', class_id: 'cls-1', date: '2026-11-21', status: 'present', note: '', deleted_at: null },
  { id: 'att-5', student_id: 'stu-5', class_id: 'cls-1', date: '2026-11-21', status: 'late', note: 'تأخر 15 دقيقة', deleted_at: null },

  { id: 'att-6', student_id: 'stu-1', class_id: 'cls-1', date: '2026-11-23', status: 'present', note: '', deleted_at: null },
  { id: 'att-7', student_id: 'stu-2', class_id: 'cls-1', date: '2026-11-23', status: 'present', note: '', deleted_at: null },
  { id: 'att-8', student_id: 'stu-3', class_id: 'cls-1', date: '2026-11-23', status: 'absent', note: 'غياب ثانٍ على التوالي', deleted_at: null },
  { id: 'att-9', student_id: 'stu-4', class_id: 'cls-1', date: '2026-11-23', status: 'excused', note: 'موعد طبي', deleted_at: null },
  { id: 'att-10', student_id: 'stu-5', class_id: 'cls-1', date: '2026-11-23', status: 'present', note: '', deleted_at: null },

  { id: 'att-11', student_id: 'stu-1', class_id: 'cls-1', date: '2026-11-25', status: 'present', note: '', deleted_at: null },
  { id: 'att-12', student_id: 'stu-2', class_id: 'cls-1', date: '2026-11-25', status: 'present', note: '', deleted_at: null },
  { id: 'att-13', student_id: 'stu-3', class_id: 'cls-1', date: '2026-11-25', status: 'absent', note: 'تم التواصل مع ولي الأمر', deleted_at: null },
  { id: 'att-14', student_id: 'stu-4', class_id: 'cls-1', date: '2026-11-25', status: 'present', note: '', deleted_at: null },
  { id: 'att-15', student_id: 'stu-5', class_id: 'cls-1', date: '2026-11-25', status: 'present', note: '', deleted_at: null },

  { id: 'att-16', student_id: 'stu-1', class_id: 'cls-1', date: '2026-11-16', status: 'present', note: '', deleted_at: null },
  { id: 'att-17', student_id: 'stu-2', class_id: 'cls-1', date: '2026-11-16', status: 'late', note: 'تأخر 10 دقائق', deleted_at: null },
  { id: 'att-18', student_id: 'stu-3', class_id: 'cls-1', date: '2026-11-16', status: 'absent', note: 'غياب رابع هذا الشهر', deleted_at: null },
  { id: 'att-19', student_id: 'stu-4', class_id: 'cls-1', date: '2026-11-16', status: 'present', note: '', deleted_at: null },
  { id: 'att-20', student_id: 'stu-5', class_id: 'cls-1', date: '2026-11-16', status: 'present', note: '', deleted_at: null },

  { id: 'att-21', student_id: 'stu-1', class_id: 'cls-1', date: '2026-11-18', status: 'present', note: '', deleted_at: null },
  { id: 'att-22', student_id: 'stu-2', class_id: 'cls-1', date: '2026-11-18', status: 'present', note: '', deleted_at: null },
  { id: 'att-23', student_id: 'stu-3', class_id: 'cls-1', date: '2026-11-18', status: 'absent', note: 'تجاوز الحد المسموح للغياب', deleted_at: null },
  { id: 'att-24', student_id: 'stu-4', class_id: 'cls-1', date: '2026-11-18', status: 'present', note: '', deleted_at: null },
  { id: 'att-25', student_id: 'stu-5', class_id: 'cls-1', date: '2026-11-18', status: 'late', note: '', deleted_at: null },

  // Class 2 & 3 records
  { id: 'att-26', student_id: 'stu-6', class_id: 'cls-2', date: '2026-11-26', status: 'present', note: '', deleted_at: null },
  { id: 'att-27', student_id: 'stu-7', class_id: 'cls-2', date: '2026-11-26', status: 'present', note: '', deleted_at: null },
  { id: 'att-28', student_id: 'stu-8', class_id: 'cls-3', date: '2026-11-25', status: 'present', note: '', deleted_at: null },
  { id: 'att-29', student_id: 'stu-9', class_id: 'cls-3', date: '2026-11-25', status: 'excused', note: 'ظرف عمل طارئ', deleted_at: null },
  { id: 'att-30', student_id: 'stu-10', class_id: 'cls-4', date: '2026-11-24', status: 'present', note: '', deleted_at: null },
  { id: 'att-31', student_id: 'stu-11', class_id: 'cls-4', date: '2026-11-24', status: 'present', note: '', deleted_at: null },
  { id: 'att-32', student_id: 'stu-12', class_id: 'cls-5', date: '2026-11-25', status: 'present', note: '', deleted_at: null },
  { id: 'att-33', student_id: 'stu-13', class_id: 'cls-6', date: '2026-11-26', status: 'present', note: '', deleted_at: null },
  { id: 'att-34', student_id: 'stu-14', class_id: 'cls-7', date: '2026-11-25', status: 'present', note: '', deleted_at: null },
];

export const WEEKLY_ATTENDANCE_MOCK = [
  { day: 'السبت', rate: 92, count: 148, isToday: true },
  { day: 'الأحد', rate: 84, count: 135, isToday: false },
  { day: 'الاثنين', rate: 79, count: 127, isToday: false },
  { day: 'الثلاثاء', rate: 88, count: 141, isToday: false },
  { day: 'الأربعاء', rate: 91, count: 146, isToday: false },
  { day: 'الخميس', rate: 73, count: 117, isToday: false },
  { day: 'الجمعة', rate: 45, count: 72, isToday: false },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'تجاوز حد الغياب الشهري',
    description: 'الطالب عمر سامي النجار سجل 5 غيابات خلال شهر نوفمبر.',
    time: 'منذ 12 دقيقة',
    type: 'absence',
    unread: true,
    targetPage: 'attendance',
  },
  {
    id: 'notif-2',
    title: 'موعد الحصة القادمة اليوم',
    description: 'شعبة المحادثة الصباحية (أ) مع أ. أحمد محمود الخطيب الساعة 10:00 ص.',
    time: 'منذ 35 دقيقة',
    type: 'class',
    unread: true,
    targetPage: 'attendance',
  },
  {
    id: 'notif-3',
    title: 'طالب جاهز للتخرج',
    description: 'الطالبة دانة فيصل الحربي في المستوى 12 ومؤهلة لإنهاء المستوى.',
    time: 'منذ ساعتين',
    type: 'system',
    unread: false,
    targetPage: 'students',
  },
];

export const INITIAL_MESSAGES: AppMessage[] = [
  {
    id: 'msg-1',
    sender: 'أ. سارة عبد الله العلي',
    role: 'مدربة IELTS',
    text: 'تم رفع درجات الاختبار التجريبي لطالبات الشعبة المسائية.',
    time: '09:15 ص',
    unread: true,
  },
  {
    id: 'msg-2',
    sender: 'أ. أحمد محمود الخطيب',
    role: 'مدرب محادثة',
    text: 'يرجى تأكيد تجهيز جهاز العرض في قاعة 101 لحصة اليوم.',
    time: 'أمس',
    unread: false,
  },
];
