// ============================================================================
// بيانات وأنواع الوحدات الموسّعة (أكاديمي، مالي، شهادات، وزارة، طلاقة، استفسارات)
// ============================================================================
import {
  Student,
  Teacher,
  TrainingClass,
  AttendanceRecord,
} from './mockData';

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const monthKey = (d: string) => d.slice(0, 7);

// ---------- الأنواع ----------
export interface PlacementTest {
  id: string;
  student_id: string | null;
  person_name: string;
  phone: string;
  date: string;
  score: number; // /100
  recommended_level: number;
}

export interface ConversationEval {
  id: string;
  student_id: string;
  date: string;
  score: number; // /100
  evaluator: string;
}

export interface TrainerEvaluation {
  id: string;
  teacher_id: string;
  score: number; // 1..5
  comment: string;
  date: string;
}

export interface ClassObservation {
  id: string;
  teacher_id: string;
  class_id: string;
  date: string;
  score: number; // /100
  observer: string;
  notes: string;
}

export type ExpenseType = 'rent' | 'supplies' | 'operations' | 'other';
export interface Expense {
  id: string;
  type: ExpenseType;
  amount: number;
  month: string; // YYYY-MM
  note: string;
}

export interface Certificate {
  id: string;
  serial: string;
  student_id: string;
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
}

export interface MinistryRecord {
  class_id: string;
  sent: boolean;
  records_complete: boolean;
  exam_booking: boolean;
  enrollment_registry: boolean;
  results_sent: boolean;
  note?: string;
}

export interface FluentProfile {
  student_id: string;
  entry_level: number;
  trade_name: string;
  speaker_score: number;
  fluent_score: number;
  last_assessment: string;
  before_video: string;
  after_video: string;
  media_consent: boolean;
}

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'interested'
  | 'booked'
  | 'registered'
  | 'lost';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  course: string;
  inquiry_date: string;
  secretary: string;
  status: LeadStatus;
  lost_reason: string;
}

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  new: 'استفسار جديد',
  contacted: 'تم التواصل',
  interested: 'مهتم بالتسجيل',
  booked: 'حجز مقعد',
  registered: 'سجّل فعلياً',
  lost: 'لم يسجّل',
};

export const EXPENSE_LABEL: Record<ExpenseType, string> = {
  rent: 'الإيجار',
  supplies: 'التسوق والمستلزمات',
  operations: 'مصاريف تشغيلية',
  other: 'أخرى',
};

// ---------- مساعدات ----------
export function gradeFromScore(score: number): string {
  if (score >= 90) return 'ممتاز';
  if (score >= 80) return 'جيد جداً';
  if (score >= 70) return 'جيد';
  if (score >= 60) return 'مقبول';
  return 'راسب';
}

export function attendancePct(
  records: AttendanceRecord[],
  filter: (r: AttendanceRecord) => boolean
): number | null {
  const rs = records.filter((r) => !r.deleted_at && filter(r));
  if (rs.length === 0) return null;
  const ok = rs.filter((r) => r.status === 'present' || r.status === 'late').length;
  return Math.round((ok / rs.length) * 100);
}

export function feeRemaining(s: Student): number {
  return Math.max(0, (s.fee_total ?? 0) - (s.fee_paid ?? 0));
}

export const fmtMoney = (n: number) => `${n.toLocaleString('en-US')} ₪`;

export function makeSerial(n: number): string {
  return `SMC-${new Date().getFullYear()}-${String(n).padStart(5, '0')}`;
}

// ---------- إثراء البيانات الأولية ----------
const AGES = [14, 17, 22, 26, 19, 31, 16, 24, 28, 20, 35, 18, 23, 29];
const FEES = [900, 1200, 1500];

export function enrichStudents(list: Student[]): Student[] {
  return list.map((s, i) => {
    const total = FEES[i % FEES.length];
    const paidRatio = [1, 0.5, 0.75, 1, 0.25][i % 5];
    let status = s.status;
    let withdrawn_at: string | null = null;
    if (s.status === 'active' && i === 6) {
      status = 'withdrawn';
      withdrawn_at = '2026-11-10';
    }
    if (s.status === 'active' && i === 9) status = 'suspended';
    return {
      ...s,
      status,
      withdrawn_at,
      age: s.age ?? AGES[i % AGES.length],
      fee_total: s.fee_total ?? total,
      fee_paid: s.fee_paid ?? Math.round(total * paidRatio),
      academic_result:
        s.academic_result ?? (s.status === 'graduated' ? 78 + (i % 18) : i % 3 === 0 ? 70 + (i % 25) : null),
    };
  });
}

export function enrichTeachers(list: Teacher[]): Teacher[] {
  const salaries = [3200, 3400, 3000, 2800, 3100, 2900];
  const commit = [96, 92, 98, 90, 85, 94];
  return list.map((t, i) => ({
    ...t,
    monthly_salary: t.monthly_salary ?? salaries[i % salaries.length],
    commitment_pct: t.commitment_pct ?? commit[i % commit.length],
  }));
}

export function enrichClasses(list: TrainingClass[]): TrainingClass[] {
  return list.map((c, i) => {
    const total = 60 + (i % 3) * 12;
    return {
      ...c,
      group_no: c.group_no ?? `G-${String(i + 1).padStart(3, '0')}`,
      start_date: c.start_date ?? `2026-0${8 + (i % 3)}-01`,
      end_date: c.end_date ?? `2027-0${1 + (i % 3)}-15`,
      total_hours: c.total_hours ?? total,
      completed_hours: c.completed_hours ?? Math.round(total * (0.25 + (i % 4) * 0.18)),
    };
  });
}

export const INITIAL_PLACEMENT: PlacementTest[] = [
  { id: 'pt-1', student_id: 'stu-1', person_name: 'محمد خالد العبدالله', phone: '0597123451', date: '2026-08-10', score: 41, recommended_level: 4 },
  { id: 'pt-2', student_id: 'stu-2', person_name: 'فاطمة أحمد الشريف', phone: '0598234512', date: '2026-08-14', score: 43, recommended_level: 4 },
  { id: 'pt-3', student_id: null, person_name: 'رنا سامي حداد', phone: '0592001122', date: '2026-11-20', score: 62, recommended_level: 6 },
];

export const INITIAL_CONV_EVALS: ConversationEval[] = [
  { id: 'ce-1', student_id: 'stu-1', date: '2026-09-15', score: 62, evaluator: 'أ. أحمد محمود الخطيب' },
  { id: 'ce-2', student_id: 'stu-1', date: '2026-11-15', score: 78, evaluator: 'أ. أحمد محمود الخطيب' },
  { id: 'ce-3', student_id: 'stu-2', date: '2026-09-16', score: 58, evaluator: 'أ. أحمد محمود الخطيب' },
  { id: 'ce-4', student_id: 'stu-2', date: '2026-11-16', score: 71, evaluator: 'أ. أحمد محمود الخطيب' },
  { id: 'ce-5', student_id: 'stu-6', date: '2026-11-12', score: 84, evaluator: 'أ. خالد يوسف الحسن' },
];

export const INITIAL_TRAINER_EVALS: TrainerEvaluation[] = [
  { id: 'te-1', teacher_id: 'tr-1', score: 5, comment: 'شرح ممتاز ومحفّز', date: '2026-11-10' },
  { id: 'te-2', teacher_id: 'tr-1', score: 4, comment: 'جيد جداً', date: '2026-11-11' },
  { id: 'te-3', teacher_id: 'tr-2', score: 5, comment: '', date: '2026-11-12' },
  { id: 'te-4', teacher_id: 'tr-3', score: 4, comment: 'يحتاج أمثلة أكثر', date: '2026-11-12' },
];

export const INITIAL_OBSERVATIONS: ClassObservation[] = [
  { id: 'ob-1', teacher_id: 'tr-1', class_id: 'cls-1', date: '2026-11-05', score: 88, observer: 'الإدارة الأكاديمية', notes: 'إدارة صف ممتازة' },
  { id: 'ob-2', teacher_id: 'tr-2', class_id: 'cls-3', date: '2026-11-07', score: 92, observer: 'الإدارة الأكاديمية', notes: '' },
];

export const INITIAL_EXPENSES: Expense[] = [
  { id: 'ex-1', type: 'rent', amount: 4500, month: '2026-11', note: 'إيجار المقر' },
  { id: 'ex-2', type: 'supplies', amount: 650, month: '2026-11', note: 'قرطاسية وكتب' },
  { id: 'ex-3', type: 'operations', amount: 1100, month: '2026-11', note: 'كهرباء وإنترنت ومياه' },
];

export const INITIAL_CERTS: Certificate[] = [];

export const INITIAL_LEADS: Lead[] = [
  { id: 'ld-1', name: 'ليث عمر', phone: '0591110001', course: 'اللغة الإنجليزية الشاملة', inquiry_date: '2026-11-20', secretary: 'ولاء', status: 'registered', lost_reason: '' },
  { id: 'ld-2', name: 'ديما ناصر', phone: '0591110002', course: 'IELTS', inquiry_date: '2026-11-21', secretary: 'ولاء', status: 'booked', lost_reason: '' },
  { id: 'ld-3', name: 'يزن حسن', phone: '0591110003', course: 'إنجليزية الأطفال', inquiry_date: '2026-11-22', secretary: 'ولاء', status: 'interested', lost_reason: '' },
  { id: 'ld-4', name: 'سلمى رائد', phone: '0591110004', course: 'لغة الأعمال', inquiry_date: '2026-11-23', secretary: 'ولاء', status: 'contacted', lost_reason: '' },
  { id: 'ld-5', name: 'عامر زيد', phone: '0591110005', course: 'اللغة الإنجليزية الشاملة', inquiry_date: '2026-11-24', secretary: 'ولاء', status: 'lost', lost_reason: 'السعر مرتفع' },
  { id: 'ld-6', name: 'هبة وليد', phone: '0591110006', course: 'IELTS', inquiry_date: '2026-11-25', secretary: 'ولاء', status: 'new', lost_reason: '' },
];

export function seedMinistry(classes: TrainingClass[]): MinistryRecord[] {
  return classes.map((c, i) => ({
    class_id: c.id,
    sent: i % 2 === 0,
    records_complete: i % 3 !== 2,
    exam_booking: i % 4 === 0,
    enrollment_registry: i % 2 === 0,
    results_sent: i === 0,
  }));
}

export function seedFluent(students: Student[]): FluentProfile[] {
  return students
    .filter((s) => s.level_id >= 6 || s.status === 'graduated')
    .map((s, i) => ({
      student_id: s.id,
      entry_level: Math.max(1, s.level_id - 3),
      trade_name: '',
      speaker_score: 70 + ((i * 7) % 28),
      fluent_score: 65 + ((i * 11) % 32),
      last_assessment: '2026-11-1' + (i % 9),
      before_video: '',
      after_video: '',
      media_consent: i % 2 === 0,
    }));
}

// ---------- حضور وغياب المدربين ----------
export type StaffStatus = 'present' | 'absent' | 'late' | 'excused';
export interface StaffAttendance {
  id: string;
  teacher_id: string;
  date: string;
  status: StaffStatus;
  note: string;
}
export const DEFAULT_WORK_DAYS = 26;

export interface StaffSummary {
  present: number;
  late: number;
  absent: number;
  excused: number;
  recorded: number;
  commitment: number | null;
  salary: number;
  due: number;
  deduction: number;
}

// الأجر اليومي = الراتب ÷ أيام العمل. الحاضر والمتأخر والمجاز يُحتسبون، الغياب بدون عذر يُخصم.
export function staffMonthSummary(
  teacher: Teacher,
  records: StaffAttendance[],
  month: string,
  workDays: number
): StaffSummary {
  const rs = records.filter((r) => r.teacher_id === teacher.id && monthKey(r.date) === month);
  const c = (s: StaffStatus) => rs.filter((r) => r.status === s).length;
  const present = c('present');
  const late = c('late');
  const absent = c('absent');
  const excused = c('excused');
  const salary = teacher.monthly_salary ?? 0;
  const recorded = rs.length;
  const attended = present + late + excused;
  const due = recorded === 0 ? salary : Math.min(salary, Math.round((salary / Math.max(1, workDays)) * attended));
  return {
    present,
    late,
    absent,
    excused,
    recorded,
    commitment: recorded ? Math.round(((present + late) / recorded) * 100) : null,
    salary,
    due,
    deduction: salary - due,
  };
}

export const INITIAL_STAFF_ATTENDANCE: StaffAttendance[] = [
  { id: 'sa-1', teacher_id: 'tr-1', date: '2026-11-24', status: 'present', note: '' },
  { id: 'sa-2', teacher_id: 'tr-1', date: '2026-11-25', status: 'present', note: '' },
  { id: 'sa-3', teacher_id: 'tr-1', date: '2026-11-26', status: 'late', note: '' },
  { id: 'sa-4', teacher_id: 'tr-2', date: '2026-11-24', status: 'present', note: '' },
  { id: 'sa-5', teacher_id: 'tr-2', date: '2026-11-25', status: 'absent', note: '' },
  { id: 'sa-6', teacher_id: 'tr-3', date: '2026-11-24', status: 'present', note: '' },
];

// ---------- معاملات وزارية (طلبات مرتبطة بمجموعة أو عامة) ----------
export type MinistryReqType = 'send_group' | 'records' | 'exam_booking' | 'registry' | 'results' | 'other';
export type MinistryReqStatus = 'new' | 'in_progress' | 'done' | 'rejected';
export interface MinistryRequest {
  id: string;
  type: MinistryReqType;
  group_id: string | null;
  ref_no: string;
  status: MinistryReqStatus;
  submitted_on: string;
  due_on: string;
  note: string;
}
export const MIN_TYPE_LABEL: Record<MinistryReqType, string> = {
  send_group: 'إرسال مجموعة للوزارة',
  records: 'استكمال السجلات',
  exam_booking: 'حجز اختبار',
  registry: 'سجل الملتحقين',
  results: 'إرسال النتائج',
  other: 'معاملة أخرى',
};
export const MIN_STATUS_LABEL: Record<MinistryReqStatus, string> = {
  new: 'جديدة',
  in_progress: 'قيد المتابعة',
  done: 'منجزة',
  rejected: 'مرفوضة / تحتاج تعديل',
};

// ---------- التحصيل (دفعات الطلاب) ----------
export type PayMethod = 'cash' | 'transfer' | 'cheque';
export interface Payment {
  id: string;
  student_id: string;
  amount: number;
  paid_at: string;
  note: string;
  method: PayMethod;
}
export const PAY_METHOD_LABEL: Record<PayMethod, string> = { cash: 'نقداً', transfer: 'تحويل', cheque: 'شيك' };
