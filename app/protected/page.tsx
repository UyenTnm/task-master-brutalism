import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TeamSelector } from "@/components/team-selector"
import { TaskBoard } from "@/components/task-board"

export default async function ProtectedPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  const user = data.user

  // Fetch user profile
  const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Fetch user's teams
  const { data: teamsData } = await supabase
    .from("teams")
    .select("*")
    .or(`owner_id.eq.${user.id},id.in.(SELECT team_id FROM team_members WHERE user_id = ${user.id})`)

  return (
    <div className="min-h-screen bg-background text-foreground border-t-8 border-foreground">
      <header className="border-b-4 border-foreground bg-foreground text-background p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black tracking-tight">TASK MASTER</h1>
            <p className="text-sm font-mono mt-1">MANAGE. TRACK. SHIP.</p>
          </div>
          <div className="text-right">
            <p className="font-black text-sm">{profileData?.display_name || user.email}</p>
            <form action="/auth/logout" method="POST">
              <button type="submit" className="text-xs font-bold underline underline-offset-2 mt-2 hover:no-underline">
                LOGOUT
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <TeamSelector teams={teamsData || []} userId={user.id} />
        <TaskBoard userId={user.id} profileData={profileData} />
      </main>
    </div>
  )
}
