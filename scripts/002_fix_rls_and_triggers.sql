-- Drop problematic RLS policies that cause infinite recursion
DROP POLICY IF EXISTS "Allow users to view team members" ON public.team_members;
DROP POLICY IF EXISTS "Allow team owners to manage members" ON public.team_members;
DROP POLICY IF EXISTS "Allow team owners to remove members" ON public.team_members;

-- Create simplified team_members policies without recursion
CREATE POLICY "Allow viewing team members" ON public.team_members
  FOR SELECT USING (
    -- User is viewing members of their own team
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
    OR
    -- User is a member of this team
    user_id = auth.uid()
  );

CREATE POLICY "Allow team owner to add members" ON public.team_members
  FOR INSERT WITH CHECK (
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

CREATE POLICY "Allow team owner to remove members" ON public.team_members
  FOR DELETE USING (
    team_id IN (SELECT id FROM public.teams WHERE owner_id = auth.uid())
  );

-- Create trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', new.email)
  )
  ON CONFLICT (id) DO UPDATE
  SET display_name = COALESCE(new.raw_user_meta_data->>'display_name', new.email),
      updated_at = TIMEZONE('utc', NOW());
  RETURN new;
END;
$$;

-- Drop old trigger if exists and create new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
