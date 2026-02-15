-- Drop all existing policies to prevent recursion
DROP POLICY IF EXISTS "Allow users to view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.profiles;

DROP POLICY IF EXISTS "Allow users to view their teams" ON public.teams;
DROP POLICY IF EXISTS "Allow users to create teams" ON public.teams;
DROP POLICY IF EXISTS "Allow team owners to update teams" ON public.teams;
DROP POLICY IF EXISTS "Allow team owners to delete teams" ON public.teams;

DROP POLICY IF EXISTS "Allow users to view team members" ON public.team_members;
DROP POLICY IF EXISTS "Allow team owners to manage members" ON public.team_members;
DROP POLICY IF EXISTS "Allow team owners to remove members" ON public.team_members;
DROP POLICY IF EXISTS "Allow viewing team members" ON public.team_members;
DROP POLICY IF EXISTS "Allow team owner to add members" ON public.team_members;
DROP POLICY IF EXISTS "Allow team owner to remove members" ON public.team_members;

DROP POLICY IF EXISTS "Allow team members to view tasks" ON public.tasks;
DROP POLICY IF EXISTS "Allow team members to create tasks" ON public.tasks;
DROP POLICY IF EXISTS "Allow assigned user and creator to update tasks" ON public.tasks;
DROP POLICY IF EXISTS "Allow creator to delete tasks" ON public.tasks;

DROP POLICY IF EXISTS "Allow team members to view activities" ON public.task_activities;
DROP POLICY IF EXISTS "Allow users to create activities" ON public.task_activities;

-- Simplified non-recursive RLS policies

-- Profiles: Simple policies
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Teams: Non-recursive policies - only check direct ownership
CREATE POLICY "teams_select" ON public.teams
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "teams_select_as_member" ON public.teams
  FOR SELECT USING (
    id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "teams_insert" ON public.teams
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "teams_update" ON public.teams
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "teams_delete" ON public.teams
  FOR DELETE USING (owner_id = auth.uid());

-- Team members: Simple direct checks without referencing team policies
CREATE POLICY "team_members_select_owner" ON public.team_members
  FOR SELECT USING (
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

CREATE POLICY "team_members_select_member" ON public.team_members
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "team_members_insert" ON public.team_members
  FOR INSERT WITH CHECK (
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

CREATE POLICY "team_members_delete" ON public.team_members
  FOR DELETE USING (
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

-- Tasks: Check team ownership/membership directly without recursion
CREATE POLICY "tasks_select" ON public.tasks
  FOR SELECT USING (
    -- User is the owner of the task's team
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
    OR
    -- User is a member of the task's team
    team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "tasks_insert" ON public.tasks
  FOR INSERT WITH CHECK (
    assigned_by = auth.uid()
    AND (
      team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
      OR
      team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "tasks_update" ON public.tasks
  FOR UPDATE USING (
    assigned_to = auth.uid()
    OR assigned_by = auth.uid()
    OR team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

CREATE POLICY "tasks_delete" ON public.tasks
  FOR DELETE USING (
    assigned_by = auth.uid()
    OR team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

-- Task activities: Check team membership directly
CREATE POLICY "task_activities_select" ON public.task_activities
  FOR SELECT USING (
    task_id IN (
      SELECT id FROM public.tasks WHERE
        (team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
        OR
        team_id IN (SELECT team_id FROM public.team_members WHERE user_id = auth.uid()))
    )
  );

CREATE POLICY "task_activities_insert" ON public.task_activities
  FOR INSERT WITH CHECK (user_id = auth.uid());
