import React from 'react';
import {
  Plus,
  Pencil,
  Eye,
  Languages,
  Award,
  Briefcase,
  Code2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Program, Student, TrainingClass } from '../data/mockData';

interface ProgramsPageProps {
  programs: Program[];
  students: Student[];
  classes: TrainingClass[];
  onAddProgram: () => void;
  onEditProgram: (program: Program) => void;
  onViewProgram: (programId: string) => void;
}

const PROGRAM_ICONS: Record<
  Program['icon'],
  React.ComponentType<{ className?: string }>
> = {
  Languages,
  Award,
  Briefcase,
  Code2,
  Sparkles,
  BookOpen,
};

export const ProgramsPage: React.FC<ProgramsPageProps> = ({
  programs,
  students,
  classes,
  onAddProgram,
  onEditProgram,
  onViewProgram,
}) => {
  const activePrograms = programs.filter((p) => !p.deleted_at);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">البرامج التدريبية</h2>
          <p className="text-sm text-muted mt-1">
            استعراض المسارات التدريبية المعتمدة ومحتوى المستويات الاثني عشر
          </p>
        </div>

        <button
          type="button"
          onClick={onAddProgram}
          className="h-11 px-5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-bold inline-flex items-center gap-2 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>برنامج جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {activePrograms.map((prog) => {
          const Icon = PROGRAM_ICONS[prog.icon] ?? BookOpen;
          const stuCount = students.filter(
            (s) => !s.deleted_at && s.status === 'active' && s.program_id === prog.id
          ).length;
          const clsCount = classes.filter(
            (c) => !c.deleted_at && c.program_id === prog.id
          ).length;

          return (
            <div
              key={prog.id}
              className="bg-surface rounded-[20px] border border-border-soft p-5 flex flex-col justify-between gap-5 hover:border-brand-primary/35 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-brand-navy bg-brand-gold/25 px-3 py-1 rounded-full tabular-nums">
                    {prog.levels_count} مستوى
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-ink mt-4">
                  {prog.name}
                </h3>
                <p className="text-sm text-muted mt-1.5 leading-relaxed line-clamp-3">
                  {prog.description}
                </p>

                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border-soft text-xs font-semibold text-muted">
                  <span className="tabular-nums">
                    الطلاب الفعّالون: <strong className="text-ink">{stuCount}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    الشعب المفتوحة: <strong className="text-ink">{clsCount}</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onViewProgram(prog.id)}
                  className="flex-1 h-10 px-4 rounded-xl bg-brand-primary/10 hover:bg-brand-primary hover:text-white text-brand-primary text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  <span>عرض المستويات (12)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditProgram(prog)}
                  className="h-10 px-3.5 rounded-xl border border-border-soft hover:border-brand-primary/40 text-ink text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
