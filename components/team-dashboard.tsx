"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { TaskCard } from "@/components/task-card"
import { TeamMemberCard } from "@/components/team-member-card"
import { TaskForm } from "@/components/task-form"

interface TeamDashboardProps {
  teamId: string
  teamData: any
  members: any[]
  ownerProfile: any
  tasks: any[]
  isOwner: boolean
  currentUserId: string
}

export function TeamDashboard({
  teamId,
  teamData,
  members,
  ownerProfile,
  tasks,
  isOwner,
  currentUserId,
}: TeamDashboardProps) {
  const [showAddMember, setShowAddMember] = useState(false)
  const [memberEmail, setMemberEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [membersList, setMembersList] = useState(members)
  const [tasksList, setTasksList] = useState(tasks)
  const supabase = createClient()
  const router = useRouter()

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      // Get user by email
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("id, email, display_name")
        .eq("email", memberEmail.toLowerCase())
        .maybeSingle()

      if (userError) throw userError

      if (!userData) {
        throw new Error("User not found. Make sure they have signed up first.")
      }

      // Add member to team
      const { error: memberError } = await supabase.from("team_members").insert({
        team_id: teamId,
        user_id: userData.id,
        role: "member",
      })

      if (memberError) {
        if (memberError.message.includes("duplicate")) {
          throw new Error("User is already a member")
        }
        throw memberError
      }

      setMemberEmail("")
      setShowAddMember(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (confirm("REMOVE THIS MEMBER FROM TEAM?")) {
      try {
        await supabase.from("team_members").delete().eq("id", memberId)
        router.refresh()
      } catch (err) {
        console.error("Failed to remove member:", err)
      }
    }
  }

  const totalTasks = tasksList.length
  const completedTasks = tasksList.filter((t) => t.status === "completed").length
  const blockedTasks = tasksList.filter((t) => t.status === "blocked").length
  const inProgressTasks = tasksList.filter((t) => t.status === "in_progress").length

  return (
    <div className="space-y-8">
      {/* Stats Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border-4 border-foreground p-4 text-center">
          <div className="text-3xl font-black">{totalTasks}</div>
          <div className="text-xs font-mono uppercase mt-1">Tasks</div>
        </div>
        <div className="border-4 border-green-600 p-4 text-center">
          <div className="text-3xl font-black text-green-600">{completedTasks}</div>
          <div className="text-xs font-mono uppercase mt-1">Done</div>
        </div>
        <div className="border-4 border-blue-600 p-4 text-center">
          <div className="text-3xl font-black text-blue-600">{inProgressTasks}</div>
          <div className="text-xs font-mono uppercase mt-1">In Progress</div>
        </div>
        <div className="border-4 border-destructive p-4 text-center">
          <div className="text-3xl font-black text-destructive">{blockedTasks}</div>
          <div className="text-xs font-mono uppercase mt-1">Blocked</div>
        </div>
      </div>

      {/* Team Members Section */}
      <div className="border-4 border-foreground p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-black">TEAM ({membersList.length + 1})</h2>
          {isOwner && (
            <Button
              onClick={() => setShowAddMember(!showAddMember)}
              className="border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
            >
              {showAddMember ? "CANCEL" : "+ ADD"}
            </Button>
          )}
        </div>

        {showAddMember && (
          <form onSubmit={handleAddMember} className="border-2 border-foreground p-4 space-y-3">
            <Input
              type="email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              required
              placeholder="member@example.com"
              className="border-2 border-foreground"
            />
            {error && (
              <div className="border-2 border-destructive bg-destructive/10 p-2">
                <p className="text-xs font-bold">{error}</p>
              </div>
            )}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
            >
              {isLoading ? "ADDING..." : "ADD MEMBER"}
            </Button>
          </form>
        )}

        <div className="space-y-2">
          {/* Team Owner */}
          <div className="border-4 border-foreground p-3 flex justify-between items-center bg-muted">
            <div>
              <p className="font-black">{ownerProfile?.display_name || teamData.owner_id}</p>
              <p className="text-xs font-mono text-muted-foreground">{ownerProfile?.email}</p>
              <span className="text-xs font-black mt-1 inline-block border border-foreground px-2 py-1">OWNER</span>
            </div>
          </div>

          {/* Team Members */}
          {membersList.map((member) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              isOwner={isOwner}
              onRemove={() => handleRemoveMember(member.id)}
            />
          ))}
        </div>
      </div>

      {/* Tasks Section */}
      <div className="border-4 border-foreground p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-black">TASKS</h2>
          <Button
            onClick={() => setShowCreateTask(!showCreateTask)}
            className="border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
          >
            {showCreateTask ? "HIDE" : "+ NEW"}
          </Button>
        </div>

        {showCreateTask && <TaskForm teamId={teamId} userId={currentUserId} onClose={() => setShowCreateTask(false)} />}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasksList.length === 0 ? (
            <div className="col-span-full border-4 border-foreground p-8 text-center">
              <p className="font-mono text-muted-foreground">NO TASKS YET</p>
            </div>
          ) : (
            tasksList.map((task) => <TaskCard key={task.id} task={task} userId={currentUserId} />)
          )}
        </div>
      </div>
    </div>
  )
}
