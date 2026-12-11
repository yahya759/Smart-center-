import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, UserPlus, Save } from 'lucide-react';
import {
  Student,
  Program,
  TrainingClass,
  PHONE_REGEX,
  NATIONAL_ID_REGEX,
  PHONE_HINT,
  NATIONAL_ID_HINT,
} from '../data/mockData';

export interface StudentFormValues {
  first_name: string;
  father_name: string;
  grandfather_name: string;
  phone: string;
  national_id: string;
  level_id: number;
  program_id: string;
  class_id: string;
  notes: string;
  age: number;
  fee_total: number;
  fee_paid: number;
}

interface StudentFormProps {
  open: boolean;
  editingStudent: Student | null;
  existingStudents: Student[];
  programs: Program[];
  classes: TrainingClass[];
  onClose: () => void;
  onSubmitStudent: (values: StudentFormValues, editingId?: string) => void;
  feesLocked?: boolean;
}

export const StudentForm: React.FC<StudentFormProps> = ({
  open,
  editingStudent,
  existingStudents,
  programs,
  classes,
  onClose,
  onSubmitStudent,
  feesLocked = false,
}) => {
  const activePrograms = programs.filter((p) => !p.deleted_at);

  const schema = z
    .object({
      first_name: z
        .string()
        .trim()
        .min(1, 'الاسم الأول مطلوب')
        .min(2, 'الاسم الأول يجب أن يكون حرفين على الأقل'),
      father_name: z
        .string()
        .trim()
        .min(1, 'اسم الأب مطلوب')
        .min(2, 'اسم الأب يجب أن يكون حرفين على الأقل'),
      grandfather_name: z
        .string()
        .trim()
        .min(1, 'اسم الجد مطلوب')
        .min(2, 'اسم الجد يجب أن يكون حرفين على الأقل'),
      phone: z
        .string()
        .trim()
        .min(1, 'رقم الجوال مطلوب')
        .regex(PHONE_REGEX, 'رقم الجوال يجب أن يكون 10 أرقام ويبدأ بـ 05'),
      national_id: z
        .string()
        .trim()
        .refine((v) => v === '' || NATIONAL_ID_REGEX.test(v), 'رقم الهوية يجب أن يكون 9 أرقام'),
      level_id: z
        .number({ error: 'يرجى اختيار المستوى' })
        .min(1, 'يرجى اختيار المستوى')
        .max(12, 'المستوى يجب أن يكون بين 1 و 12'),
      program_id: z.string().min(1, 'يرجى اختيار البرنامج'),
      class_id: z.string(),
      notes: z.string(),
      age: z.number({ error: 'العمر مطلوب' }).min(3, 'العمر غير صحيح').max(90, 'العمر غير صحيح'),
      fee_total: z.number({ error: 'الرسوم مطلوبة' }).min(0),
      fee_paid: z.number({ error: 'المبلغ المدفوع مطلوب' }).min(0),
    })
    .superRefine((data, ctx) => {
      const duplicate = existingStudents.some(
        (s) =>
          !s.deleted_at &&
          data.national_id !== '' &&
          s.national_id === data.national_id &&
          s.id !== editingStudent?.id
      );
      if (duplicate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['national_id'],
          message: 'رقم الهوية مسجل مسبقاً',
        });
      }
    });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: '',
      father_name: '',
      grandfather_name: '',
      phone: '',
      national_id: '',
      level_id: 1,
      program_id: activePrograms[0]?.id ?? '',
      class_id: '',
      notes: '',
      age: 18,
      fee_total: 0,
      fee_paid: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingStudent) {
      reset({
        first_name: editingStudent.first_name,
        father_name: editingStudent.father_name,
        grandfather_name: editingStudent.grandfather_name,
        phone: editingStudent.phone,
        national_id: editingStudent.national_id,
        level_id: editingStudent.level_id,
        program_id: editingStudent.program_id,
        class_id: editingStudent.class_id ?? '',
        notes: editingStudent.notes ?? '',
        age: editingStudent.age ?? 18,
        fee_total: editingStudent.fee_total ?? 0,
        fee_paid: editingStudent.fee_paid ?? 0,
      });
    } else {
      reset({
        first_name: '',
        father_name: '',
        grandfather_name: '',
        phone: '',
        national_id: '',
        level_id: 1,
        program_id: activePrograms[0]?.id ?? '',
        class_id: '',
        notes: '',
        age: 18,
        fee_total: 0,
        fee_paid: 0,
      });
    }
  }, [open, editingStudent, reset]);

  const selectedProgramId = watch('program_id');
  const selectedLevelId = watch('level_id');
  const selectedClassId = watch('class_id');

  const availableClasses = classes.filter(
    (c) =>
      !c.deleted_at &&
      c.program_id === selectedProgramId &&
      c.level_number === Number(selectedLevelId)
  );

  // Clear class_id if selected program + level no longer matches it
  useEffect(() => {
    if (
      selectedClassId &&
      !availableClasses.some((c) => c.id === selectedClassId)
    ) {
      setValue('class_id', '');
    }
  }, [selectedProgramId, selectedLevelId, selectedClassId, availableClasses, setValue]);

  if (!open) return null;

  const onSubmit = (values: StudentFormValues) => {
    onSubmitStudent(values, editingStudent?.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl bg-surface h-[100dvh] shadow-2xl flex flex-col border-r border-border-soft">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-soft">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="student-form-title"
                className="text-lg font-extrabold text-ink"
              >
                {editingStudent ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد'}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                {editingStudent
                  ? 'قم بتحديث بيانات الطالب ثم اضغط حفظ'
                  : 'أدخل البيانات المطلوبة لتسجيل الطالب في المركز'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:bg-canvas hover:text-ink transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5"
          noValidate
        >
          {/* Full name: 3 fields in 1 row on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                الاسم الأول <span className="text-att-absent">*</span>
              </label>
              <input
                type="text"
                {...register('first_name')}
                placeholder="مثال: محمد"
                className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                  errors.first_name
                    ? 'border-att-absent focus:border-att-absent'
                    : 'border-border-soft focus:border-brand-primary'
                }`}
              />
              {errors.first_name && (
                <p className="mt-1 text-xs font-semibold text-att-absent">
                  {errors.first_name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                اسم الأب <span className="text-att-absent">*</span>
              </label>
              <input
                type="text"
                {...register('father_name')}
                placeholder="مثال: خالد"
                className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                  errors.father_name
                    ? 'border-att-absent focus:border-att-absent'
                    : 'border-border-soft focus:border-brand-primary'
                }`}
              />
              {errors.father_name && (
                <p className="mt-1 text-xs font-semibold text-att-absent">
                  {errors.father_name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                اسم الجد <span className="text-att-absent">*</span>
              </label>
              <input
                type="text"
                {...register('grandfather_name')}
                placeholder="مثال: العبدالله"
                className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                  errors.grandfather_name
                    ? 'border-att-absent focus:border-att-absent'
                    : 'border-border-soft focus:border-brand-primary'
                }`}
              />
              {errors.grandfather_name && (
                <p className="mt-1 text-xs font-semibold text-att-absent">
                  {errors.grandfather_name.message}
                </p>
              )}
            </div>
          </div>

          {/* Phone & National ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                رقم الجوال <span className="text-att-absent">*</span>
              </label>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <input
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={10}
                    value={field.value}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      field.onChange(digits);
                    }}
                    placeholder="0597123456"
                    className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink text-right tabular-nums focus:bg-surface focus:outline-none transition-colors ${
                      errors.phone
                        ? 'border-att-absent focus:border-att-absent'
                        : 'border-border-soft focus:border-brand-primary'
                    }`}
                  />
                )}
              />
              <p className="mt-1 text-[11px] text-muted">{PHONE_HINT}</p>
              {errors.phone && (
                <p className="mt-0.5 text-xs font-semibold text-att-absent">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                رقم الهوية <span className="text-att-absent">*</span>
              </label>
              <Controller
                name="national_id"
                control={control}
                render={({ field }) => (
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={9}
                    value={field.value}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 9);
                      field.onChange(digits);
                    }}
                    placeholder="403812945"
                    className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink text-right tabular-nums focus:bg-surface focus:outline-none transition-colors ${
                      errors.national_id
                        ? 'border-att-absent focus:border-att-absent'
                        : 'border-border-soft focus:border-brand-primary'
                    }`}
                  />
                )}
              />
              <p className="mt-1 text-[11px] text-muted">{NATIONAL_ID_HINT}</p>
              {errors.national_id && (
                <p className="mt-0.5 text-xs font-semibold text-att-absent">
                  {errors.national_id.message}
                </p>
              )}
            </div>
          </div>

          {/* Program & Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                البرنامج التدريبي <span className="text-att-absent">*</span>
              </label>
              <select
                {...register('program_id')}
                className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                  errors.program_id
                    ? 'border-att-absent'
                    : 'border-border-soft focus:border-brand-primary'
                }`}
              >
                <option value="">اختر البرنامج</option>
                {activePrograms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {errors.program_id && (
                <p className="mt-1 text-xs font-semibold text-att-absent">
                  {errors.program_id.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                المستوى <span className="text-att-absent">*</span>
              </label>
              <Controller
                name="level_id"
                control={control}
                render={({ field }) => (
                  <select
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                      errors.level_id
                        ? 'border-att-absent'
                        : 'border-border-soft focus:border-brand-primary'
                    }`}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        المستوى {lvl}
                      </option>
                    ))}
                  </select>
                )}
              />
              {errors.level_id && (
                <p className="mt-1 text-xs font-semibold text-att-absent">
                  {errors.level_id.message}
                </p>
              )}
            </div>
          </div>

          {/* Class (filtered by chosen program + level, optional) */}
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              الشعبة (اختياري)
            </label>
            <select
              {...register('class_id')}
              className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none transition-colors"
            >
              <option value="">
                {availableClasses.length > 0
                  ? 'بدون شعبة حالياً (أو اختر شعبة)'
                  : 'لا توجد شعب مفتوحة لهذا البرنامج والمستوى'}
              </option>
              {availableClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} — {cls.schedule}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-muted">
              تُعرض الشعب المتاحة للبرنامج والمستوى المحددين فقط.
            </p>
          </div>

          {/* Age & fees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">العمر <span className="text-att-absent">*</span></label>
              <input type="number" min={3} max={90} {...register('age', { valueAsNumber: true })} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">إجمالي الرسوم (₪)</label>
              <input type="number" min={0} readOnly={feesLocked && !!editingStudent} {...register('fee_total', { valueAsNumber: true })} className="w-full h-11 read-only:opacity-60 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">المدفوع (₪)</label>
              <input type="number" min={0} readOnly={feesLocked && !!editingStudent} {...register('fee_paid', { valueAsNumber: true })} className="w-full h-11 read-only:opacity-60 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
          </div>
          {(errors.age || errors.fee_paid || errors.fee_total) && (
            <p className="text-xs font-semibold text-att-absent">يرجى مراجعة العمر والرسوم</p>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              ملاحظات (اختياري)
            </label>
            <textarea
              rows={3}
              {...register('notes')}
              placeholder="أي ملاحظات إضافية حول مستوى الطالب أو مواعيده..."
              className="w-full p-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* Footer actions */}
          <div className="pt-4 border-t border-border-soft flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-xl border border-border-soft bg-surface text-sm font-bold text-ink hover:bg-canvas transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>حفظ الطالب</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
