-- ============================================================================
-- مركز سمارت الدولي التدريبي - نظام إدارة المركز
-- Supabase / PostgreSQL Initial Schema Migration
-- Features: Soft deletes for historical integrity, immutable student records,
--           Row Level Security (RLS) restricted to authenticated admins.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admin access verification table & helper
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_authenticated_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = TRUE
  );
$$;

-- 2. Programs
CREATE TABLE IF NOT EXISTS public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'BookOpen',
  levels_count SMALLINT NOT NULL DEFAULT 12 CHECK (levels_count BETWEEN 1 AND 12),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL
);

-- 3. Levels (1 to 12 per program)
CREATE TABLE IF NOT EXISTS public.levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE RESTRICT,
  level_number SMALLINT NOT NULL CHECK (level_number BETWEEN 1 AND 12),
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  objectives TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL,
  UNIQUE (program_id, level_number)
);

-- 4. Teachers / Trainers
CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL CHECK (phone ~ '^05[0-9]{8}$'),
  specialization TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL
);

-- 5. Classes (الشعب)
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE RESTRICT,
  level_id UUID NOT NULL REFERENCES public.levels(id) ON DELETE RESTRICT,
  teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE RESTRICT,
  schedule TEXT NOT NULL,
  room TEXT NOT NULL DEFAULT '',
  max_capacity SMALLINT NOT NULL DEFAULT 20,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL
);

-- 6. Students (NEVER deleted - soft archive or status = graduated)
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  father_name TEXT NOT NULL,
  grandfather_name TEXT NOT NULL,
  phone TEXT NOT NULL CHECK (phone ~ '^05[0-9]{8}$'),
  national_id TEXT NOT NULL UNIQUE CHECK (national_id ~ '^[0-9]{9}$'),
  level_id UUID NOT NULL REFERENCES public.levels(id) ON DELETE RESTRICT,
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE RESTRICT,
  class_id UUID NULL REFERENCES public.classes(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'graduated')),
  notes TEXT NOT NULL DEFAULT '',
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  graduated_at TIMESTAMPTZ NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL
);

-- Enforce immutability: students cannot be physically deleted
CREATE OR REPLACE FUNCTION public.prevent_student_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Students are never deleted; update status or archive via deleted_at instead.';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_student_delete ON public.students;
CREATE TRIGGER trg_prevent_student_delete
  BEFORE DELETE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_student_delete();

-- 7. Enrollments (historical tracking of level progression)
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE RESTRICT,
  level_id UUID NOT NULL REFERENCES public.levels(id) ON DELETE RESTRICT,
  class_id UUID NULL REFERENCES public.classes(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'transferred')),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ NULL,
  deleted_at TIMESTAMPTZ NULL
);

-- 8. Attendance
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  note TEXT NOT NULL DEFAULT '',
  recorded_by UUID NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL,
  UNIQUE (student_id, class_id, date)
);

-- Indexes for fast filtering & historical queries
CREATE INDEX IF NOT EXISTS idx_students_program_level ON public.students(program_id, level_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_students_status ON public.students(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_classes_program_level ON public.classes(program_id, level_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_attendance_class_date ON public.attendance(class_id, date) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance(student_id, date) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON public.enrollments(student_id) WHERE deleted_at IS NULL;

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_programs_updated BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_teachers_updated BEFORE UPDATE ON public.teachers FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_classes_updated BEFORE UPDATE ON public.classes FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_students_updated BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_attendance_updated BEFORE UPDATE ON public.attendance FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================================
-- Row Level Security (RLS) - Enabled on ALL tables, Authenticated Admins Only
-- ============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY admin_select_admin_users ON public.admin_users FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_authenticated_admin());
CREATE POLICY admin_all_programs ON public.programs FOR ALL TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_all_levels ON public.levels FOR ALL TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_all_teachers ON public.teachers FOR ALL TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_all_classes ON public.classes FOR ALL TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_select_students ON public.students FOR SELECT TO authenticated USING (public.is_authenticated_admin());
CREATE POLICY admin_insert_students ON public.students FOR INSERT TO authenticated WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_update_students ON public.students FOR UPDATE TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_all_enrollments ON public.enrollments FOR ALL TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
CREATE POLICY admin_all_attendance ON public.attendance FOR ALL TO authenticated USING (public.is_authenticated_admin()) WITH CHECK (public.is_authenticated_admin());
