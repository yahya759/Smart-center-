import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, UserCheck, Save } from 'lucide-react';
import {
  Teacher,
  TrainerStatus,
  PHONE_REGEX,
  PHONE_HINT,
  TRAINER_SPECIALIZATION_SUGGESTIONS,
} from '../data/mockData';

export interface TrainerFormValues {
  full_name: string;
  phone: string;
  specialization: string;
  status: TrainerStatus;
  monthly_salary: number;
}

interface TrainerFormProps {
  open: boolean;
  editingTrainer: Teacher | null;
  onClose: () => void;
  onSubmitTrainer: (values: TrainerFormValues, editingId?: string) => void;
  showSalary?: boolean;
}

const trainerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'اسم المدرب مطلوب')
    .min(3, 'يرجى كتابة الاسم الكامل للمدرب'),
  phone: z
    .string()
    .trim()
    .min(1, 'رقم الجوال مطلوب')
    .regex(PHONE_REGEX, 'رقم الجوال يجب أن يكون 10 أرقام ويبدأ بـ 05'),
  specialization: z
    .string()
    .trim()
    .min(1, 'التخصص مطلوب'),
  status: z.enum(['active', 'on_leave']),
  monthly_salary: z.number({ error: 'الراتب مطلوب' }).min(0),
});

export const TrainerForm: React.FC<TrainerFormProps> = ({
  open,
  editingTrainer,
  onClose,
  onSubmitTrainer,
  showSalary = true,
}) => {
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TrainerFormValues>({
    resolver: zodResolver(trainerSchema),
    defaultValues: {
      full_name: '',
      phone: '',
      specialization: '',
      status: 'active',
      monthly_salary: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingTrainer) {
      reset({
        full_name: editingTrainer.full_name,
        phone: editingTrainer.phone,
        specialization: editingTrainer.specialization,
        status: editingTrainer.status,
        monthly_salary: editingTrainer.monthly_salary ?? 0,
      });
    } else {
      reset({
        full_name: '',
        phone: '',
        specialization: '',
        status: 'active',
        monthly_salary: 0,
      });
    }
  }, [open, editingTrainer, reset]);

  const currentSpec = watch('specialization');

  if (!open) return null;

  const onSubmit = (values: TrainerFormValues) => {
    onSubmitTrainer(values, editingTrainer?.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trainer-form-title"
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg bg-surface rounded-t-[24px] sm:rounded-[20px] border border-border-soft shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border-soft shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-gold/20 text-brand-navy flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="trainer-form-title"
                className="text-lg font-extrabold text-ink"
              >
                {editingTrainer ? 'تعديل بيانات المدرب' : 'إضافة مدرب جديد'}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                أدخل بيانات المدرب والتخصص التدريبي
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

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 min-h-0"
          noValidate
        >
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              الاسم <span className="text-att-absent">*</span>
            </label>
            <input
              type="text"
              {...register('full_name')}
              placeholder="مثال: أ. أحمد محمود الخطيب"
              className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                errors.full_name
                  ? 'border-att-absent'
                  : 'border-border-soft focus:border-brand-primary'
              }`}
            />
            {errors.full_name && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.full_name.message}
              </p>
            )}
          </div>

          {/* Phone */}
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
                  placeholder="0599112233"
                  className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink text-right tabular-nums focus:bg-surface focus:outline-none transition-colors ${
                    errors.phone
                      ? 'border-att-absent'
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

          {/* Specialization with clickable suggestions + free input */}
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              التخصص <span className="text-att-absent">*</span>
            </label>
            <input
              type="text"
              {...register('specialization')}
              placeholder="اكتب التخصص أو اختر من الاقتراحات أدناه..."
              className={`w-full h-11 px-3.5 rounded-xl border bg-canvas/50 text-sm text-ink focus:bg-surface focus:outline-none transition-colors ${
                errors.specialization
                  ? 'border-att-absent'
                  : 'border-border-soft focus:border-brand-primary'
              }`}
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {TRAINER_SPECIALIZATION_SUGGESTIONS.map((spec) => {
                const selected = currentSpec === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() =>
                      setValue('specialization', spec, { shouldValidate: true })
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-brand-primary text-white border-brand-primary'
                        : 'bg-canvas text-ink border-border-soft hover:border-brand-primary/50'
                    }`}
                  >
                    {spec}
                  </button>
                );
              })}
            </div>
            {errors.specialization && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.specialization.message}
              </p>
            )}
          </div>

{showSalary && (<div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">الراتب الشهري (₪) — المستحقات</label>
              <input type="number" min={0} {...register('monthly_salary', { valueAsNumber: true })} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
          </div>)}

          {/* Status (optional, default active) */}
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              الحالة
            </label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => field.onChange('active')}
                    className={`h-10 rounded-xl border text-sm font-bold transition-colors ${
                      field.value === 'active'
                        ? 'bg-att-present-bg text-att-present border-att-present/40'
                        : 'bg-canvas/60 text-muted border-border-soft hover:text-ink'
                    }`}
                  >
                    نشط
                  </button>
                  <button
                    type="button"
                    onClick={() => field.onChange('on_leave')}
                    className={`h-10 rounded-xl border text-sm font-bold transition-colors ${
                      field.value === 'on_leave'
                        ? 'bg-att-late-bg text-att-late border-att-late/40'
                        : 'bg-canvas/60 text-muted border-border-soft hover:text-ink'
                    }`}
                  >
                    في إجازة
                  </button>
                </div>
              )}
            />
          </div>

          <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 bg-surface border-t border-border-soft flex items-center justify-end gap-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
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
              <span>حفظ المدرب</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
