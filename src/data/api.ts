// ============================================================================
// طبقة الربط مع Supabase: تحميل البيانات وتحويلها لأنواع الواجهة + عمليات الحفظ
// ============================================================================
import { supabase } from '../lib/supabase';
import {
  Student, Teacher, TrainingClass, Program, EnrollmentRecord, AttendanceRecord, LevelItem,
  AttendanceStatus,
} from './mockData';
import {
  PlacementTest, ConversationEval, TrainerEvaluation, ClassObservation, Expense, Certificate,
  MinistryRecord, FluentProfile, Lead, StaffAttendance, StaffStatus, MinistryRequest, Payment,
} from './extended';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

async function fetchAll(table: string, order = 'created_at'): Promise<Row[]> {
  const out: Row[] = [];
  const page = 1000;
  for (let from = 0; ; from += page) {
    const { data, error } = await supabase
      .from(table).select('*').order(order, { ascending: true }).order('id', { ascending: true, nullsFirst: false } as any)
      .range(from, from + page - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...(data ?? []));
    if (!data || data.length < page) break;
  }
  return out;
}
async function fetchSimple(table: string): Promise<Row[]> {
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw new Error(`${table}: ${error.message}`);
  return data ?? [];
}

const num = (v: any) => (v === null || v === undefined ? undefined : Number(v));
const TRACK_ICON: Record<string, Program['icon']> = {
  adults: 'Languages', kids: 'Sparkles', conversation: 'Briefcase', support: 'BookOpen', foundation: 'Award',
};
const TRACK_LABEL: Record<string, string> = {
  adults: 'البرنامج العام للكبار', kids: 'برنامج الأطفال', conversation: 'دورة المحادثة',
  support: 'برنامج الدعم', foundation: 'مرحلة التأسيس',
};

export function splitName(full: string) {
  const p = (full || '').trim().split(/\s+/);
  return { first_name: p[0] ?? '', father_name: p[1] ?? '', grandfather_name: p.slice(2).join(' ') };
}
export const joinName = (f: string, fa: string, g: string) => [f, fa, g].map((x) => x.trim()).filter(Boolean).join(' ');

export interface AppData {
  programs: Program[]; levels: LevelItem[]; teachers: Teacher[]; classes: TrainingClass[];
  students: Student[]; enrollments: EnrollmentRecord[]; attendance: AttendanceRecord[];
  staffAttendance: StaffAttendance[]; placement: PlacementTest[]; convEvals: ConversationEval[];
  trainerEvals: TrainerEvaluation[]; observations: ClassObservation[]; expenses: Expense[];
  certificates: Certificate[]; ministry: MinistryRecord[]; ministryRequests: MinistryRequest[]; payments: Payment[]; fluent: FluentProfile[]; leads: Lead[];
  workDays: number;
  settings: Record<string, any>;
  profiles: { id: string; full_name: string; role: string }[];
}

export async function loadAll(): Promise<AppData> {
  const [programs, teachers, groups, students, enr, att, sAtt, pt, ce, te, ob, ex, certs, mi, fl, ld, st, prof, mreq, pays, sals] =
    await Promise.all([
      fetchSimple('programs'), fetchSimple('teachers'), fetchSimple('groups'), fetchAll('students'),
      fetchAll('enrollments'), fetchAll('attendance_records'), fetchAll('staff_attendance'),
      fetchSimple('placement_tests'), fetchSimple('conversation_evals'), fetchSimple('trainer_evaluations'),
      fetchSimple('class_observations'), fetchSimple('expenses').catch(() => []), fetchSimple('certificates'),
      fetchSimple('ministry_records'), fetchSimple('fluent_profiles'), fetchSimple('leads'), fetchSimple('settings').catch(() => []), fetchSimple('profiles').catch(() => []),
      fetchSimple('ministry_requests').catch(() => []),
      fetchSimple('payments').catch(() => []),
      fetchSimple('teacher_salaries').catch(() => []),
    ]);

  const progs: Program[] = programs.map((p) => ({
    id: p.id, name: p.name, description: TRACK_LABEL[p.track] ?? '', icon: TRACK_ICON[p.track] ?? 'Languages',
    levels_count: 12, created_at: p.created_at?.slice(0, 10) ?? '', deleted_at: null,
  }));
  const levels: LevelItem[] = progs.flatMap((p) =>
    Array.from({ length: 12 }, (_, i) => ({
      id: `${p.id}-lvl-${i + 1}`, program_id: p.id, level_number: i + 1, title: `المستوى ${i + 1}`,
      content: `المحتوى التدريبي للمستوى ${i + 1} ضمن ${p.name}.`, objectives: `اجتياز مهارات المستوى ${i + 1}.`, deleted_at: null,
    })));
  const salMap = new Map(sals.map((x) => [x.teacher_id, x.monthly_salary]));
  const tchs: Teacher[] = teachers.map((t) => ({
    id: t.id, full_name: t.full_name, phone: t.phone ?? '', specialization: t.specialization ?? '',
    status: t.status === 'active' ? 'active' : 'on_leave', monthly_salary: num(salMap.get(t.id)) ?? 0,
    commitment_pct: 100, created_at: t.created_at?.slice(0, 10) ?? '', deleted_at: t.deleted_at,
  }));
  const classes: TrainingClass[] = groups.filter((g) => g.status === 'active' || true).map((g) => ({
    id: g.id, name: g.name, program_id: g.program_id ?? '', level_number: g.level_number ?? 0, teacher_id: g.teacher_id,
    schedule: g.schedule_text ?? '', room: g.room ?? '', max_capacity: g.max_capacity ?? 20, group_no: g.group_no ?? '',
    start_date: g.start_date ?? '', end_date: g.end_date ?? '', total_hours: num(g.total_hours) ?? 0,
    completed_hours: num(g.completed_hours) ?? 0, attendance_token: g.attendance_token, deleted_at: g.deleted_at,
  }));
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const activeEnr = new Map<string, Row>();
  enr.forEach((e) => { if (e.status === 'active' && !activeEnr.has(e.student_id)) activeEnr.set(e.student_id, e); });

  const studs: Student[] = students.map((s) => {
    const e = activeEnr.get(s.id); const g = e ? groupById.get(e.group_id) : undefined;
    return {
      id: s.id, ...splitName(s.full_name), phone: s.phone ?? '', national_id: s.national_id ?? '',
      level_id: s.level_number ?? 0, program_id: g?.program_id ?? '', class_id: g?.id ?? null,
      status: s.status, notes: s.status_note ?? s.notes ?? '', registered_at: s.registered_at ?? '',
      graduated_at: s.graduated_at, age: s.birth_date ? Math.floor((Date.now() - new Date(s.birth_date).getTime()) / 31557600000) : undefined,
      fee_total: num(s.fee_total) ?? 0, fee_paid: num(s.fee_paid) ?? 0, academic_result: num(s.academic_result) ?? null,
      withdrawn_at: s.withdrawn_at, deleted_at: s.deleted_at,
    };
  });
  const enrollments: EnrollmentRecord[] = enr.map((e) => {
    const g = groupById.get(e.group_id);
    return {
      id: e.id, student_id: e.student_id, program_id: g?.program_id ?? '', level_number: e.level_number ?? g?.level_number ?? 0,
      class_id: e.group_id, status: e.status === 'active' ? 'in_progress' : 'completed',
      enrolled_at: e.started_at ?? e.created_at?.slice(0, 10) ?? '', completed_at: e.completed_at, deleted_at: null,
    };
  });
  const wd = st.find((x) => x.key === 'work_days');
  return {
    programs: progs, levels, teachers: tchs, classes, students: studs, enrollments,
    attendance: att.map((a) => ({ id: a.id, student_id: a.student_id, class_id: a.group_id, date: a.date, status: a.status, note: a.note ?? '', deleted_at: null })),
    staffAttendance: sAtt.map((a) => ({ id: a.id, teacher_id: a.teacher_id, date: a.date, status: a.status, note: a.note ?? '' })),
    placement: pt.map((p) => ({ id: p.id, student_id: p.student_id, person_name: p.person_name, phone: p.phone ?? '', date: p.date, score: Number(p.score), recommended_level: p.recommended_level ?? 1 })),
    convEvals: ce.map((c) => ({ id: c.id, student_id: c.student_id, date: c.date, score: Number(c.score), evaluator: c.evaluator ?? '' })),
    trainerEvals: te.map((t) => ({ id: t.id, teacher_id: t.teacher_id, score: t.score, comment: t.comment ?? '', date: t.date })),
    observations: ob.map((o) => ({ id: o.id, teacher_id: o.teacher_id, class_id: o.group_id ?? '', date: o.date, score: Number(o.score), observer: o.observer ?? '', notes: o.notes ?? '' })),
    expenses: ex.map((x) => ({ id: x.id, type: x.type, amount: Number(x.amount), month: x.month, note: x.note ?? '' })),
    certificates: certs.map((c) => ({ id: c.id, serial: c.serial, student_id: c.student_id, program_name: c.program_name ?? '', course_name: c.course_name ?? '', group_no: c.group_no ?? '', trainer_name: c.trainer_name ?? '', start_date: c.start_date ?? '', end_date: c.end_date ?? '', hours: Number(c.hours ?? 0), attendance_pct: Number(c.attendance_pct ?? 0), final_score: Number(c.final_score ?? 0), grade: c.grade ?? '', issue_date: c.issue_date })),
    ministry: mi.map((m) => ({ class_id: m.group_id, sent: m.sent, records_complete: m.records_complete, exam_booking: m.exam_booking, enrollment_registry: m.enrollment_registry, results_sent: m.results_sent, note: m.note ?? '' })),
    payments: pays.map((p) => ({ id: p.id, student_id: p.student_id, amount: Number(p.amount), paid_at: p.paid_at, note: p.note ?? '', method: (p.method ?? 'cash') as Payment['method'] })),
    ministryRequests: mreq.map((r) => ({ id: r.id, type: r.type, group_id: r.group_id, ref_no: r.ref_no ?? '', status: r.status, submitted_on: r.submitted_on ?? '', due_on: r.due_on ?? '', note: r.note ?? '' })),
    fluent: fl.map((f) => ({ student_id: f.student_id, entry_level: f.entry_level ?? 1, trade_name: f.trade_name ?? '', speaker_score: Number(f.speaker_score ?? 0), fluent_score: Number(f.fluent_score ?? 0), last_assessment: f.last_assessment ?? '', before_video: f.before_video ?? '', after_video: f.after_video ?? '', media_consent: f.media_consent })),
    leads: ld.map((l) => ({ id: l.id, name: l.name, phone: l.phone ?? '', course: l.course ?? '', inquiry_date: l.inquiry_date, secretary: l.secretary ?? '', status: l.status, lost_reason: l.lost_reason ?? '' })),
    workDays: wd ? Number(wd.value) : 26,
    settings: Object.fromEntries(st.map((x) => [x.key, x.value])),
    profiles: prof.map((p) => ({ id: p.id, full_name: p.full_name ?? '', role: p.role })),
  };
}

// ---------- عمليات الحفظ ----------
const ok = <T>(r: { data: T | null; error: any }): T => {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
};
const nz = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);

export interface StudentInput {
  first_name: string; father_name: string; grandfather_name: string; phone: string; national_id: string;
  level_id: number; program_id: string; class_id: string | null; notes: string; age?: number; fee_total: number; fee_paid: number;
}

export async function createStudent(v: StudentInput): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const row = ok(await supabase.from('students').insert({
    full_name: joinName(v.first_name, v.father_name, v.grandfather_name), phone: nz(v.phone), national_id: nz(v.national_id),
    level_number: v.level_id || null, status: 'active', status_note: nz(v.notes), registered_at: today,
    fee_total: v.fee_total, fee_paid: 0,
    birth_date: v.age ? `${new Date().getFullYear() - v.age}-01-01` : null,
  }).select('id').single()) as Row;
  if (v.fee_paid > 0) {
    ok(await supabase.rpc('collect_payment', { p_student: row.id, p_amount: v.fee_paid, p_date: today, p_note: 'دفعة عند التسجيل', p_method: 'cash', p_fee_total: null }));
  }
  if (v.class_id) {
    const { count } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('group_id', v.class_id);
    ok(await supabase.from('enrollments').insert({ student_id: row.id, group_id: v.class_id, seq: (count ?? 0) + 1, level_number: v.level_id || null, status: 'active', started_at: today }).select('id').single());
  }
  return row.id;
}
export async function updateStudent(id: string, v: StudentInput, prevClassId: string | null, prevPaid = 0) {
  ok(await supabase.from('students').update({
    full_name: joinName(v.first_name, v.father_name, v.grandfather_name), phone: nz(v.phone), national_id: nz(v.national_id),
    level_number: v.level_id || null, status_note: nz(v.notes), fee_total: v.fee_total,
  }).eq('id', id).select('id').single());
  // تعديل المدفوع من نموذج الطالب = دفعة تسوية (موجبة أو سالبة) تبقي سجل التحصيل مطابقاً
  const diff = Math.round((v.fee_paid - prevPaid) * 100) / 100;
  if (diff !== 0) {
    ok(await supabase.from('payments').insert({
      student_id: id, amount: diff, paid_at: new Date().toISOString().slice(0, 10),
      note: diff > 0 ? 'تعديل من بيانات الطالب (زيادة)' : 'تعديل من بيانات الطالب (تصحيح)', method: 'cash',
    }).select('id').single());
  }
  if ((v.class_id || null) !== prevClassId) {
    if (prevClassId) await supabase.from('enrollments').update({ status: 'dropped' }).eq('student_id', id).eq('group_id', prevClassId);
    if (v.class_id) {
      const { count } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('group_id', v.class_id);
      const { error } = await supabase.from('enrollments').upsert(
        { student_id: id, group_id: v.class_id, seq: (count ?? 0) + 1, level_number: v.level_id || null, status: 'active' },
        { onConflict: 'student_id,group_id' });
      if (error) throw new Error(error.message);
    }
  }
}
export async function setStudentStatus(id: string, status: Student['status'], patch: Row = {}) {
  ok(await supabase.from('students').update({ status, ...patch }).eq('id', id).select('id').single());
}
export async function setStudentLevel(id: string, level: number) {
  ok(await supabase.from('students').update({ level_number: level }).eq('id', id).select('id').single());
}

export async function saveTeacher(v: { full_name: string; phone: string; specialization: string; status: string; monthly_salary?: number }, id?: string): Promise<string> {
  const row = { full_name: v.full_name, phone: nz(v.phone), specialization: nz(v.specialization), status: v.status === 'active' ? 'active' : 'on_leave' };
  let tid = id;
  if (id) ok(await supabase.from('teachers').update(row).eq('id', id).select('id').single());
  else tid = (ok(await supabase.from('teachers').insert(row).select('id').single()) as Row).id;
  // الراتب في جدول خاص بالمدير؛ نكتبه فقط إن وُجدت قيمة (المدير)
  if (tid && v.monthly_salary !== undefined) {
    const { error } = await supabase.from('teacher_salaries').upsert({ teacher_id: tid, monthly_salary: v.monthly_salary }, { onConflict: 'teacher_id' });
    if (error) throw new Error(error.message);
  }
  return tid as string;
}

export async function saveProgram(v: { name: string; description: string }, id?: string): Promise<string> {
  if (id) { ok(await supabase.from('programs').update({ name: v.name }).eq('id', id).select('id').single()); return id; }
  return (ok(await supabase.from('programs').insert({ name: v.name, track: 'adults' }).select('id').single()) as Row).id;
}
export async function saveClass(v: Omit<TrainingClass, 'id' | 'deleted_at'>, id?: string): Promise<Row> {
  const row = {
    name: v.name, program_id: nz(v.program_id), level_number: v.level_number || null, teacher_id: v.teacher_id,
    schedule_text: nz(v.schedule), room: nz(v.room), max_capacity: v.max_capacity, group_no: nz(v.group_no),
    start_date: nz(v.start_date), end_date: nz(v.end_date), total_hours: v.total_hours ?? null, completed_hours: v.completed_hours ?? 0,
  };
  if (id) return ok(await supabase.from('groups').update(row).eq('id', id).select('id, attendance_token').single()) as Row;
  return ok(await supabase.from('groups').insert(row).select('id, attendance_token').single()) as Row;
}

export async function saveAttendance(groupId: string, date: string, entries: { studentId: string; status: AttendanceStatus; note: string }[]) {
  const rows = entries.map((e) => ({ group_id: groupId, student_id: e.studentId, date, status: e.status, note: nz(e.note) }));
  const { error } = await supabase.from('attendance_records').upsert(rows, { onConflict: 'group_id,student_id,date' });
  if (error) throw new Error(error.message);
}
export async function saveStaffAttendance(date: string, entries: { teacherId: string; status: StaffStatus; note: string }[]) {
  const rows = entries.map((e) => ({ teacher_id: e.teacherId, date, status: e.status, note: nz(e.note) }));
  const { error } = await supabase.from('staff_attendance').upsert(rows, { onConflict: 'teacher_id,date' });
  if (error) throw new Error(error.message);
}

export async function addPlacement(p: Omit<PlacementTest, 'id'>): Promise<string> {
  return (ok(await supabase.from('placement_tests').insert({ student_id: p.student_id, person_name: p.person_name, phone: nz(p.phone), date: p.date, score: p.score, recommended_level: p.recommended_level }).select('id').single()) as Row).id;
}
export async function addConvEval(c: Omit<ConversationEval, 'id'>): Promise<string> {
  return (ok(await supabase.from('conversation_evals').insert({ student_id: c.student_id, date: c.date, score: c.score, evaluator: nz(c.evaluator) }).select('id').single()) as Row).id;
}
export async function addObservation(o: Omit<ClassObservation, 'id'>): Promise<string> {
  return (ok(await supabase.from('class_observations').insert({ teacher_id: o.teacher_id, group_id: nz(o.class_id), date: o.date, score: o.score, observer: nz(o.observer), notes: nz(o.notes) }).select('id').single()) as Row).id;
}
export async function addExpense(e: Omit<Expense, 'id'>): Promise<string> {
  return (ok(await supabase.from('expenses').insert({ type: e.type, amount: e.amount, month: e.month, note: nz(e.note) }).select('id').single()) as Row).id;
}
export async function issueCertificate(c: Certificate): Promise<string> {
  return (ok(await supabase.from('certificates').insert({
    serial: c.serial, student_id: c.student_id, program_name: nz(c.program_name), course_name: nz(c.course_name), group_no: nz(c.group_no),
    trainer_name: nz(c.trainer_name), start_date: nz(c.start_date), end_date: nz(c.end_date), hours: c.hours, attendance_pct: c.attendance_pct,
    final_score: c.final_score, grade: c.grade, issue_date: c.issue_date,
  }).select('id').single()) as Row).id;
}
export async function nextCertSerial(): Promise<string> {
  const { count } = await supabase.from('certificates').select('*', { count: 'exact', head: true });
  return `SMC-${new Date().getFullYear()}-${String((count ?? 0) + 1).padStart(5, '0')}`;
}
export async function saveMinistry(m: MinistryRecord) {
  const { error } = await supabase.from('ministry_records').upsert({ ...m, group_id: m.class_id, class_id: undefined, note: nz(m.note), updated_at: new Date().toISOString() } as any, { onConflict: 'group_id' });
  if (error) throw new Error(error.message);
}
export async function saveFluent(f: FluentProfile) {
  const { error } = await supabase.from('fluent_profiles').upsert({ ...f, last_assessment: nz(f.last_assessment), trade_name: nz(f.trade_name), before_video: nz(f.before_video), after_video: nz(f.after_video) }, { onConflict: 'student_id' });
  if (error) throw new Error(error.message);
}
export async function addLead(l: Omit<Lead, 'id'>): Promise<string> {
  return (ok(await supabase.from('leads').insert({ name: l.name, phone: nz(l.phone), course: nz(l.course), inquiry_date: l.inquiry_date, secretary: nz(l.secretary), status: l.status, lost_reason: nz(l.lost_reason) }).select('id').single()) as Row).id;
}
export async function updateLead(id: string, patch: Partial<Lead>) {
  const p: Row = { ...patch }; delete p.id; if ('lost_reason' in p) p.lost_reason = nz(p.lost_reason);
  ok(await supabase.from('leads').update(p).eq('id', id).select('id').single());
}
export async function saveWorkDays(n: number) {
  const { error } = await supabase.from('settings').upsert({ key: 'work_days', value: n }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}

export async function completeLevel(id: string, graduate: boolean, nextLevel: number) {
  const today = new Date().toISOString().slice(0, 10);
  if (graduate) {
    ok(await supabase.from('students').update({ status: 'graduated', graduated_at: today }).eq('id', id).select('id').single());
    await supabase.from('enrollments').update({ status: 'completed', completed_at: today }).eq('student_id', id).eq('status', 'active');
  } else {
    ok(await supabase.from('students').update({ level_number: nextLevel }).eq('id', id).select('id').single());
    await supabase.from('enrollments').update({ level_number: nextLevel }).eq('student_id', id).eq('status', 'active');
  }
}

// ---------- الدوال العامة (روابط بدون تسجيل دخول) ----------
export async function rpcRoster(token: string, date: string) {
  const { data, error } = await supabase.rpc('public_attendance_roster', { p_token: token, p_date: date });
  if (error) throw new Error(error.message);
  return data as null | { group_name: string; schedule: string | null; teacher: string | null; students: { id: string; name: string; seq: number | null; status: string | null; note: string | null }[] };
}
export async function rpcSaveAttendance(token: string, date: string, entries: { studentId: string; status: string; note: string }[]) {
  const { error } = await supabase.rpc('public_save_attendance', {
    p_token: token, p_date: date, p_entries: entries.map((e) => ({ student_id: e.studentId, status: e.status, note: e.note })),
  });
  if (error) throw new Error(error.message);
}
export async function rpcTeacherName(id: string) {
  const { data, error } = await supabase.rpc('public_teacher_name', { p_teacher: id });
  if (error) throw new Error(error.message);
  return data as string | null;
}
export async function rpcRate(id: string, score: number, comment: string, device: string) {
  const { error } = await supabase.rpc('public_rate_trainer', { p_teacher: id, p_score: score, p_comment: comment, p_device: device });
  if (error) throw new Error(error.message);
}
export async function rpcHasRated(id: string, device: string) {
  const { data, error } = await supabase.rpc('public_has_rated', { p_teacher: id, p_device: device });
  if (error) throw new Error(error.message);
  return !!data;
}
export async function rpcVerifyCert(serial: string) {
  const { data, error } = await supabase.rpc('public_verify_certificate', { p_serial: serial });
  if (error) throw new Error(error.message);
  return data as null | Row;
}

export async function deleteStudent(id: string) {
  ok(await supabase.from('students').update({ deleted_at: new Date().toISOString() }).eq('id', id).select('id').single());
  await supabase.from('enrollments').update({ status: 'dropped' }).eq('student_id', id).eq('status', 'active');
}
export async function saveSetting(key: string, value: unknown) {
  const { error } = await supabase.from('settings').upsert({ key, value: value as any }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}
export async function setUserRole(id: string, role: string) {
  ok(await supabase.from('profiles').update({ role }).eq('id', id).select('id').single());
}
export async function changePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

export async function updateExpense(id: string, e: Omit<Expense, 'id'>) {
  ok(await supabase.from('expenses').update({ type: e.type, amount: e.amount, month: e.month, note: nz(e.note) }).eq('id', id).select('id').single());
}
export async function deleteExpense(id: string) {
  const { error } = await supabase.from('expenses').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function removeFluent(studentId: string) {
  const { error } = await supabase.from('fluent_profiles').delete().eq('student_id', studentId);
  if (error) throw new Error(error.message);
}

export async function saveMinistryRequest(r: Omit<MinistryRequest, 'id'>, id?: string): Promise<string> {
  const row = { type: r.type, group_id: nz(r.group_id), ref_no: nz(r.ref_no), status: r.status, submitted_on: nz(r.submitted_on), due_on: nz(r.due_on), note: nz(r.note) };
  if (id) { ok(await supabase.from('ministry_requests').update(row).eq('id', id).select('id').single()); return id; }
  return (ok(await supabase.from('ministry_requests').insert(row).select('id').single()) as Row).id;
}
export async function deleteMinistryRequest(id: string) {
  const { error } = await supabase.from('ministry_requests').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export interface PaymentInput { student_id: string; amount: number; paid_at: string; note: string; method: Payment['method'] }
export async function addPayment(p: PaymentInput & { fee_total?: number }): Promise<string> {
  const { data, error } = await supabase.rpc('collect_payment', {
    p_student: p.student_id, p_amount: p.amount, p_date: p.paid_at, p_note: p.note || null, p_method: p.method, p_fee_total: p.fee_total ?? null,
  });
  if (error) throw new Error(error.message);
  return data as string;
}
export async function updatePayment(id: string, p: Omit<PaymentInput, 'student_id'>) {
  ok(await supabase.from('payments').update({ amount: p.amount, paid_at: p.paid_at, note: nz(p.note), method: p.method }).eq('id', id).select('id').single());
}
export async function deletePayment(id: string) {
  const { error } = await supabase.from('payments').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
export async function setStudentFee(id: string, total: number) {
  ok(await supabase.from('students').update({ fee_total: total }).eq('id', id).select('id').single());
}
