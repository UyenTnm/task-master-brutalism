-- Create users/profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'member',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create teams table for freelancer groups
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  name TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create team members table for many-to-many relationship
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(team_id, user_id)
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'todo',
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_by UUID NOT NULL REFERENCES auth.users(id),
  progress_percentage INT DEFAULT 0,
  blockers TEXT,
  blocker_reason TEXT,
  completion_link TEXT,
  completion_image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  due_date TIMESTAMP WITH TIME ZONE
);

-- Create task activity log for tracking changes
CREATE TABLE IF NOT EXISTS public.task_activities (
  id UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_activities ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Allow users to view all profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow users to update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow users to insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Teams policies
CREATE POLICY "Allow users to view their teams" ON public.teams
  FOR SELECT USING (
    owner_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM public.team_members WHERE team_members.team_id = teams.id AND team_members.user_id = auth.uid())
  );

CREATE POLICY "Allow users to create teams" ON public.teams
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Allow team owners to update teams" ON public.teams
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Allow team owners to delete teams" ON public.teams
  FOR DELETE USING (owner_id = auth.uid());

-- Team members policies
CREATE POLICY "Allow users to view team members" ON public.team_members
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_members.team_id AND (teams.owner_id = auth.uid() OR EXISTS (SELECT 1 FROM public.team_members tm WHERE tm.team_id = teams.id AND tm.user_id = auth.uid())))
  );

CREATE POLICY "Allow team owners to manage members" ON public.team_members
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_id AND teams.owner_id = auth.uid())
  );

CREATE POLICY "Allow team owners to remove members" ON public.team_members
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_members.team_id AND teams.owner_id = auth.uid())
  );

-- Tasks policies
CREATE POLICY "Allow team members to view tasks" ON public.tasks
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.team_members WHERE team_members.team_id = tasks.team_id AND team_members.user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.teams WHERE teams.id = tasks.team_id AND teams.owner_id = auth.uid())
  );

CREATE POLICY "Allow team members to create tasks" ON public.tasks
  FOR INSERT WITH CHECK (
    assigned_by = auth.uid() AND
    (EXISTS (SELECT 1 FROM public.team_members WHERE team_members.team_id = tasks.team_id AND team_members.user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.teams WHERE teams.id = tasks.team_id AND teams.owner_id = auth.uid()))
  );

CREATE POLICY "Allow assigned user and creator to update tasks" ON public.tasks
  FOR UPDATE USING (
    assigned_to = auth.uid() OR 
    assigned_by = auth.uid() OR
    EXISTS (SELECT 1 FROM public.teams WHERE teams.id = tasks.team_id AND teams.owner_id = auth.uid())
  );

CREATE POLICY "Allow creator to delete tasks" ON public.tasks
  FOR DELETE USING (assigned_by = auth.uid() OR EXISTS (SELECT 1 FROM public.teams WHERE teams.id = tasks.team_id AND teams.owner_id = auth.uid()));

-- Task activities policies
CREATE POLICY "Allow team members to view activities" ON public.task_activities
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = task_activities.task_id AND 
      (EXISTS (SELECT 1 FROM public.team_members WHERE team_members.team_id = tasks.team_id AND team_members.user_id = auth.uid()) OR
      EXISTS (SELECT 1 FROM public.teams WHERE teams.id = tasks.team_id AND teams.owner_id = auth.uid())))
  );

CREATE POLICY "Allow users to create activities" ON public.task_activities
  FOR INSERT WITH CHECK (user_id = auth.uid());
