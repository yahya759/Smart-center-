import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Layers, Save } from 'lucide-react';
import { Program, Teacher, TrainingClass } from '../data/mockData';

export interface ClassFormValues {
  name: string;
  program_id: string;
  level_number: number;
  teacher_id: string;
  schedule: string;
  room: string;
  max_capacity: number;
  group_no: string;
  start_date: string;
  end_date: string;
  total_hours: number;
  completed_hours: number;
}

interface ClassFormProps {
  open: boolean;
  editingClass: TrainingClass | null;
  programs: Program[];
  teachers: Teacher[];
  onClose: () => void;
  onSubmitClass: (values: ClassFormValues, editingId?: string) => void;
}

const classSchema = z.object({
  name: z.string().trim().min(2, 'اسم الشعبة مطلوب'),
  program_id: z.string().min(1, 'يرجى اختيار البرنامج'),
  level_number: z.number().min(1).max(12),
  teacher_id: z.string().min(1, 'يرجى اختيار المدرب'),
  schedule: z.string().trim().min(3, 'الجدول والمواعيد مطلوبة'),
  room: z.string().trim().min(1, 'رقم القاعة مطلوب'),
  max_capacity: z.number().min(5).max(50),
  group_no: z.string().trim().min(1, 'رقم المجموعة مطلوب'),
  start_date: z.string().min(1, 'تاريخ البداية مطلوب'),
  end_date: z.string().min(1, 'تاريخ النهاية مطلوب'),
  total_hours: z.number().min(1),
  completed_hours: z.number().min(0),
});

export const ClassForm: React.FC<ClassFormProps> = ({
  open,
  editingClass,
  programs,
  teachers,
  onClose,
  onSubmitClass,
}) => {
  const activePrograms = programs.filter((p) => !p.deleted_at);
  const activeTeachers = teachers.filter((t) => !t.deleted_at);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      name: '',
      program_id: activePrograms[0]?.id ?? '',
      level_number: 1,
      teacher_id: activeTeachers[0]?.id ?? '',
      schedule: '',
      room: 'قاعة 101',
      max_capacity: 18,
      group_no: '',
      start_date: '',
      end_date: '',
      total_hours: 60,
      completed_hours: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingClass) {
      reset({
        name: editingClass.name,
        program_id: editingClass.program_id,
        level_number: editingClass.level_number,
        teacher_id: editingClass.teacher_id,
        schedule: editingClass.schedule,
        room: editingClass.room,
        max_capacity: editingClass.max_capacity,
        group_no: editingClass.group_no ?? '',
        start_date: editingClass.start_date ?? '',
        end_date: editingClass.end_date ?? '',
        total_hours: editingClass.total_hours ?? 60,
        completed_hours: editingClass.completed_hours ?? 0,
      });
    } else {
      reset({
        name: '',
        program_id: activePrograms[0]?.id ?? '',
        level_number: 1,
        teacher_id: activeTeachers[0]?.id ?? '',
        schedule: '',
        room: 'قاعة 101',
        max_capacity: 18,
        group_no: '',
        start_date: '',
        end_date: '',
        total_hours: 60,
        completed_hours: 0,
      });
    }
  }, [open, editingClass, reset]);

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
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-ink">
              {editingClass ? 'تعديل الشعبة التدريبية' : 'إضافة شعبة جديدة'}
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
            onSubmitClass(values, editingClass?.id)
          )}
          className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 min-h-0"
          noValidate
        >
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              اسم الشعبة <span className="text-att-absent">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="مثال: شعبة المحادثة الصباحية (ج)"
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
                البرنامج <span className="text-att-absent">*</span>
              </label>
              <select
                {...register('program_id')}
                className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              >
                {activePrograms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                المستوى <span className="text-att-absent">*</span>
              </label>
              <Controller
                name="level_number"
                control={control}
                render={({ field }) => (
                  <select
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        المستوى {lvl}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              المدرب المسؤول <span className="text-att-absent">*</span>
            </label>
            <select
              {...register('teacher_id')}
              className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
            >
              {activeTeachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} — {t.specialization}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              المواعيد والأيام <span className="text-att-absent">*</span>
            </label>
            <input
              type="text"
              {...register('schedule')}
              placeholder="السبت - الاثنين - الأربعاء | 10:00 ص - 12:00 م"
              className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
            />
            {errors.schedule && (
              <p className="mt-1 text-xs font-semibold text-att-absent">
                {errors.schedule.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                القاعة
              </label>
              <input
                type="text"
                {...register('room')}
                className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink focus:bg-surface focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                السعة القصوى
              </label>
              <input
                type="number"
                min={5}
                max={50}
                {...register('max_capacity', { valueAsNumber: true })}
                className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">رقم المجموعة</label>
              <input type="text" {...register('group_no')} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">تاريخ البداية</label>
              <input type="date" {...register('start_date')} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">تاريخ النهاية</label>
              <input type="date" {...register('end_date')} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">الساعات الكلية</label>
              <input type="number" min={1} {...register('total_hours', { valueAsNumber: true })} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">الساعات المنجزة</label>
              <input type="number" min={0} {...register('completed_hours', { valueAsNumber: true })} className="w-full h-11 px-3.5 rounded-xl border border-border-soft bg-canvas/50 text-sm text-ink tabular-nums focus:bg-surface focus:border-brand-primary focus:outline-none" />
            </div>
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
              <span>حفظ الشعبة</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
