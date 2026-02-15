import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminDashboard } from "@/components/admin-dashboard"

export default async function AdminPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch all teams owned by user
  const { data: teamsData } = await supabase.from("teams").select("*, task:tasks(count)").eq("owner_id", data.user.id)

  // Fetch all tasks for owned teams
  const { data: allTasksData } = await supabase
    .from("tasks")
    .select("*")
    .in("team_id", teamsData?.map((t) => t.id) || [])

  // Fetch team members for all teams
  const { data: allMembersData } = await supabase
    .from("team_members")
    .select("*, profiles:user_id(*)")
    .in("team_id", teamsData?.map((t) => t.id) || [])

  return (
    <div className="min-h-screen bg-background text-foreground border-t-8 border-foreground">
      <header className="border-b-4 border-foreground bg-foreground text-background p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-black tracking-tight">ADMIN PANEL</h1>
          <p className="text-sm font-mono mt-2">TEAM MANAGEMENT & INSIGHTS</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <AdminDashboard
          teams={teamsData || []}
          tasks={allTasksData || []}
          members={allMembersData || []}
          userId={data.user.id}
        />
      </main>
    </div>
  )
}
