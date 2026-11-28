import React, { useState } from 'react';
import { Plus, Search, Pencil, Phone, Layers } from 'lucide-react';
import { Teacher, TrainingClass, getInitials } from '../data/mockData';

interface TrainersPageProps {
  teachers: Teacher[];
  classes: TrainingClass[];
  onAddTrainer: () => void;
  onEditTrainer: (trainer: Teacher) => void;
}

export const TrainersPage: React.FC<TrainersPageProps> = ({
  teachers,
  classes,
  onAddTrainer,
  onEditTrainer,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'on_leave'>('all');

  const filtered = teachers
    .filter((t) => !t.deleted_at)
    .filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          t.full_name.toLowerCase().includes(q) ||
          t.specialization.toLowerCase().includes(q) ||
          t.phone.includes(q)
        );
      }
      return true;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">إدارة المدربين</h2>
          <p className="text-sm text-muted mt-1">
            طاقم التدريب والتخصصات والشعب المسندة لكل مدرب
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTrainer}
          className="h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مدرب</span>
        </button>
      </div>

      {/* Search + Status filter */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المدرب، التخصص، أو رقم الجوال..."
            className="w-full h-10 pr-10 pl-3.5 rounded-xl bg-canvas/70 border border-border-soft text-sm text-ink placeholder:text-muted focus:bg-surface focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-canvas rounded-xl border border-border-soft">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'active', label: 'نشط' },
              { id: 'on_leave', label: 'في إجازة' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-surface text-brand-primary shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-surface rounded-[20px] border border-border-soft p-12 text-center">
          <p className="text-base font-bold text-ink">
            لا يوجد مدربين مطابقين للبحث
          </p>
          <p className="text-sm text-muted mt-1">
            جرّب تعديل كلمات البحث أو إضافة مدرب جديد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((teacher) => {
            const teacherClasses = classes.filter(
              (c) => !c.deleted_at && c.teacher_id === teacher.id
            );
            const isActive = teacher.status === 'active';

            return (
              <div
                key={teacher.id}
                className="bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between gap-4 hover:border-brand-primary/30 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-brand-navy text-white font-bold text-sm flex items-center justify-center shrink-0">
                        {getInitials(teacher.full_name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-ink truncate">
                          {teacher.full_name}
                        </h3>
                        <p className="text-xs font-semibold text-brand-primary mt-0.5">
                          التخصص: {teacher.specialization}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-att-present-bg text-att-present'
                          : 'bg-att-late-bg text-att-late'
                      }`}
                    >
                      {isActive ? 'نشط' : 'في إجازة'}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border-soft space-y-2 text-xs">
                    <div className="flex items-center justify-between text-ink">
                      <span className="text-muted inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        رقم الجوال
                      </span>
                      <span dir="ltr" className="font-bold tabular-nums">
                        {teacher.phone}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2 text-ink">
                      <span className="text-muted inline-flex items-center gap-1.5 shrink-0">
                        <Layers className="w-3.5 h-3.5" />
                        الشعب ({teacherClasses.length})
                      </span>
                      <span className="font-semibold text-left">
                        {teacherClasses.length > 0
                          ? teacherClasses.map((c) => c.name).join('، ')
                          : 'لا توجد شعب مسندة'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onEditTrainer(teacher)}
                    className="h-9 px-3.5 rounded-xl border border-border-soft hover:border-brand-primary/40 hover:text-brand-primary text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>تعديل البيانات</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
