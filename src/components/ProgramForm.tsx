import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, BookOpen, Save } from 'lucide-react';
import { Program } from '../data/mockData';

export interface ProgramFormValues {
  name: string;
  description: string;
  icon: Program['icon'];
  levels_count: number;
}

interface ProgramFormProps {
  open: boolean;
  editingProgram: Program | null;
  onClose: () => void;
  onSubmitProgram: (values: ProgramFormValues, editingId?: string) => void;
}

const programSchema = z.object({
  name: z.string().trim().min(2, 'اسم البرنامج مطلوب'),
  description: z.string().trim().min(5, 'يرجى كتابة وصف مختصر للبرنامج'),
  icon: z.enum(['Languages', 'Award', 'Briefcase', 'Code2', 'Sparkles', 'BookOpen']),
  levels_count: z.number().min(1, 'الحد الأدنى 1').max(12, 'الحد الأقصى 12'),
});

const ICON_OPTIONS: { value: Program['icon']; label: string }[] = [
  { value: 'Languages', label: 'لغات ومحادثة' },
  { value: 'Award', label: 'شهادات دولية' },
  { value: 'Briefcase', label: 'إدارة وأعمال' },
  { value: 'Sparkles', label: 'أطفال وناشئة' },
  { value: 'Code2', label: 'تقنية وبرمجة' },
  { value: 'BookOpen', label: 'تأسيس أكاديمي' },
];

export const ProgramForm: React.FC<ProgramFormProps> = ({
  open,
  editingProgram,
  onClose,
  onSubmitProgram,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      name: '',
      description: '',
      icon: 'BookOpen',
      levels_count: 12,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingProgram) {
      reset({
        name: editingProgram.name,
        description: editingProgram.description,
        icon: editingProgram.icon,
        levels_count: editingProgram.levels_count,
      });
    } else {
      reset({
        name: '',
        description: '',
        icon: 'BookOpen',
        levels_count: 12,
      });
    }
  }, [open, editingProgram, reset]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg bg-surface rounded-t-[24px] sm:rounded-[20px] border border-border-soft shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh]">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border-soft shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-ink">
              {editingProgram ? 'تعديل البرنامج التدريبي' : 'إضافة برنامج جديد'}
            </h2>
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
          onSubmit={handleSubmit((values) =>
            onSubmitProgram(values, editingProgram?.id)
          )}
          className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 min-h-0"
          noValidate
        >
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              اسم البرنامج <span className="text-att-absent">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="مثال: اللغة الإنجليزية المكثفة"
              className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                تصنيف الأيقونة
              </label>
              <select
                {...register('icon')}
                className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                عدد المستويات
              </label>
              <input
                type="number"
                min={1}
                max={12}
                {...register('levels_count', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              وصف البرنامج ومحتواه <span className="text-att-absent">*</span>
            </label>
            <textarea
              rows={3}
              {...register('description')}
              placeholder="اكتب نبذة عن أهداف البرنامج ومهاراته..."
              className="w-full p-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none resize-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 bg-surface border-t border-border-soft flex items-center justify-end gap-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none h-11 px-5 rounded-xl border border-border-soft bg-surface text-sm font-bold text-ink hover:bg-canvas"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none justify-center h-11 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>حفظ البرنامج</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
