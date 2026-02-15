import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TeamDashboard } from "@/components/team-dashboard"

export default async function TeamPage({ params }: { params: { teamId: string } }) {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  const { teamId } = params

  // Fetch team
  const { data: teamData } = await supabase.from("teams").select("*").eq("id", teamId).single()

  if (!teamData) {
    redirect("/protected")
  }

  // Check if user is team member or owner
  const { data: memberData } = await supabase
    .from("team_members")
    .select("*")
    .eq("team_id", teamId)
    .eq("user_id", data.user.id)
    .single()

  const isOwner = teamData.owner_id === data.user.id
  const isMember = !!memberData || isOwner

  if (!isMember) {
    redirect("/protected")
  }

  // Fetch team members with proper join to profiles
  const { data: membersData } = await supabase
    .from("team_members")
    .select("id, team_id, user_id, role, profiles:user_id(id, email, display_name)")
    .eq("team_id", teamId)

  // Fetch owner profile
  const { data: ownerProfile } = await supabase.from("profiles").select("*").eq("id", teamData.owner_id).single()

  // Fetch tasks for team
  const { data: tasksData } = await supabase
    .from("tasks")
    .select("*")
    .eq("team_id", teamId)
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background text-foreground border-t-8 border-foreground">
      <header className="border-b-4 border-foreground bg-foreground text-background p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-black tracking-tight">{teamData.name}</h1>
              {teamData.description && <p className="text-sm font-mono mt-2">{teamData.description}</p>}
            </div>
            <a href="/protected" className="font-bold underline underline-offset-2 hover:no-underline">
              ← BACK
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <TeamDashboard
          teamId={teamId}
          teamData={teamData}
          members={membersData || []}
          ownerProfile={ownerProfile}
          tasks={tasksData || []}
          isOwner={isOwner}
          currentUserId={data.user.id}
        />
      </main>
    </div>
  )
}
