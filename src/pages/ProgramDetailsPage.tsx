import React from 'react';
import { ArrowRight, Pencil, BookOpen, CheckCircle2, Layers } from 'lucide-react';
import {
  Program,
  LevelItem,
  TrainingClass,
  Teacher,
} from '../data/mockData';

interface ProgramDetailsPageProps {
  program: Program;
  levels: LevelItem[];
  classes: TrainingClass[];
  teachers: Teacher[];
  onBack: () => void;
  onEditProgram: (program: Program) => void;
}

export const ProgramDetailsPage: React.FC<ProgramDetailsPageProps> = ({
  program,
  levels,
  classes,
  teachers,
  onBack,
  onEditProgram,
}) => {
  const programLevels = levels
    .filter((l) => !l.deleted_at && l.program_id === program.id)
    .sort((a, b) => a.level_number - b.level_number);

  const programClasses = classes.filter(
    (c) => !c.deleted_at && c.program_id === program.id
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-surface border border-border-soft flex items-center justify-center text-ink hover:border-brand-primary/40 hover:text-brand-primary transition-colors"
            aria-label="العودة للبرامج"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-extrabold text-ink">{program.name}</h2>
            <p className="text-sm text-muted mt-0.5">
              تفاصيل البرنامج والخطة الدراسية للمستويات الاثني عشر
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEditProgram(program)}
          className="h-10 px-4 rounded-xl bg-surface border border-border-soft hover:border-brand-primary/40 text-sm font-bold text-ink inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Pencil className="w-4 h-4" />
          <span>تعديل البرنامج</span>
        </button>
      </div>

      {/* Overview Card */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-ink">وصف البرنامج</h3>
            <p className="text-sm text-muted mt-1 leading-relaxed">
              {program.description}
            </p>
          </div>
        </div>
      </div>

      {/* 12 Levels Grid */}
      <div className="space-y-3">
        <h3 className="text-lg font-extrabold text-ink">
          المستويات الدراسية (1 - {program.levels_count})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {programLevels.map((lvl) => (
            <div
              key={lvl.id}
              className="bg-surface rounded-[18px] border border-border-soft p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-white text-xs font-bold tabular-nums">
                  المستوى {lvl.level_number}
                </span>
                <CheckCircle2 className="w-4 h-4 text-brand-gold" />
              </div>
              <h4 className="text-sm font-extrabold text-ink">{lvl.title}</h4>
              <p className="text-xs text-muted leading-relaxed">
                {lvl.content}
              </p>
              <p className="text-[11px] font-semibold text-brand-navy pt-1 border-t border-border-soft">
                {lvl.objectives}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Classes in this Program */}
      <div className="bg-surface rounded-[20px] border border-border-soft p-5">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-5 h-5 text-brand-primary" />
          <h3 className="text-base font-extrabold text-ink">
            الشعب المفتوحة لهذا البرنامج ({programClasses.length})
          </h3>
        </div>
        {programClasses.length === 0 ? (
          <p className="text-sm text-muted">
            لا توجد شعب مفتوحة حالياً لهذا البرنامج.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {programClasses.map((cls) => {
              const teacher = teachers.find((t) => t.id === cls.teacher_id);
              return (
                <div
                  key={cls.id}
                  className="p-3.5 rounded-xl bg-canvas/70 border border-border-soft flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-ink">{cls.name}</p>
                    <p className="text-xs text-muted mt-0.5">
                      المدرب: {teacher?.full_name ?? '—'} · {cls.schedule}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-brand-primary shrink-0 tabular-nums">
                    المستوى {cls.level_number}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
