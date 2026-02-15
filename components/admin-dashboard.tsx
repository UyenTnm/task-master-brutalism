"use client"

import { useState } from "react"
import Link from "next/link"

interface AdminDashboardProps {
  teams: any[]
  tasks: any[]
  members: any[]
  userId: string
}

export function AdminDashboard({ teams, tasks, members, userId }: AdminDashboardProps) {
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)

  const teamStats = teams.map((team) => {
    const teamTasks = tasks.filter((t) => t.team_id === team.id)
    const teamMembers = members.filter((m) => m.team_id === team.id)

    return {
      ...team,
      totalTasks: teamTasks.length,
      completedTasks: teamTasks.filter((t) => t.status === "completed").length,
      blockedTasks: teamTasks.filter((t) => t.status === "blocked").length,
      inProgressTasks: teamTasks.filter((t) => t.status === "in_progress").length,
      totalMembers: teamMembers.length + 1, // +1 for owner
      completionRate:
        teamTasks.length > 0
          ? Math.round((teamTasks.filter((t) => t.status === "completed").length / teamTasks.length) * 100)
          : 0,
    }
  })

  const totalStats = {
    teams: teams.length,
    totalTasks: tasks.length,
    completed: tasks.filter((t) => t.status === "completed").length,
    inProgress: tasks.filter((t) => t.status === "in_progress").length,
    blocked: tasks.filter((t) => t.status === "blocked").length,
    members: members.length + teams.length, // all unique members
    completionRate:
      tasks.length > 0 ? Math.round((tasks.filter((t) => t.status === "completed").length / tasks.length) * 100) : 0,
  }

  return (
    <div className="space-y-8">
      {/* Overall Stats */}
      <div className="border-4 border-foreground p-6 space-y-4">
        <h2 className="text-2xl font-black">OVERVIEW</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="border-4 border-foreground p-4 text-center">
            <div className="text-4xl font-black">{totalStats.teams}</div>
            <div className="text-xs font-mono uppercase mt-1">Teams</div>
          </div>
          <div className="border-4 border-foreground p-4 text-center">
            <div className="text-4xl font-black">{totalStats.totalTasks}</div>
            <div className="text-xs font-mono uppercase mt-1">Total Tasks</div>
          </div>
          <div className="border-4 border-green-600 p-4 text-center">
            <div className="text-4xl font-black text-green-600">{totalStats.completionRate}%</div>
            <div className="text-xs font-mono uppercase mt-1">Complete</div>
          </div>
          <div className="border-4 border-destructive p-4 text-center">
            <div className="text-4xl font-black text-destructive">{totalStats.blocked}</div>
            <div className="text-xs font-mono uppercase mt-1">Blocked</div>
          </div>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="border-4 border-foreground p-6 space-y-4">
        <h2 className="text-2xl font-black">YOUR TEAMS</h2>

        {teams.length === 0 ? (
          <div className="border-4 border-foreground p-8 text-center">
            <p className="font-mono text-muted-foreground">NO TEAMS CREATED YET</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamStats.map((team) => (
              <Link key={team.id} href={`/protected/teams/${team.id}`}>
                <div className="border-4 border-foreground p-4 space-y-3 hover:bg-muted transition-colors cursor-pointer h-full">
                  <div>
                    <h3 className="text-xl font-black">{team.name}</h3>
                    {team.description && (
                      <p className="text-xs font-mono text-muted-foreground mt-1 line-clamp-2">{team.description}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="border border-foreground p-2">
                      <div className="font-black">{team.totalTasks}</div>
                      <div className="font-mono text-xs">Tasks</div>
                    </div>
                    <div className="border border-green-600 p-2">
                      <div className="font-black text-green-600">{team.completedTasks}</div>
                      <div className="font-mono text-xs">Done</div>
                    </div>
                    <div className="border border-blue-600 p-2">
                      <div className="font-black text-blue-600">{team.inProgressTasks}</div>
                      <div className="font-mono text-xs">In Prog</div>
                    </div>
                    <div className="border border-destructive p-2">
                      <div className="font-black text-destructive">{team.blockedTasks}</div>
                      <div className="font-mono text-xs">Blocked</div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-bold">COMPLETION: {team.completionRate}%</div>
                    <div className="w-full border-2 border-foreground h-3">
                      <div className="bg-foreground h-full" style={{ width: `${team.completionRate}%` }} />
                    </div>
                  </div>

                  <div className="text-xs font-mono">
                    {team.totalMembers} MEMBER{team.totalMembers !== 1 ? "S" : ""}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Blocked Tasks Alert */}
      {totalStats.blocked > 0 && (
        <div className="border-4 border-destructive bg-destructive/10 p-6 space-y-4">
          <h2 className="text-2xl font-black text-destructive">BLOCKED TASKS ({totalStats.blocked})</h2>
          <div className="space-y-2">
            {tasks
              .filter((t) => t.status === "blocked")
              .slice(0, 5)
              .map((task) => (
                <div key={task.id} className="border-2 border-destructive p-3">
                  <p className="font-bold text-sm">{task.title}</p>
                  {task.blocker_reason && (
                    <p className="text-xs font-mono text-muted-foreground mt-1">{task.blocker_reason}</p>
                  )}
                </div>
              ))}
            {totalStats.blocked > 5 && (
              <p className="text-xs font-bold text-destructive pt-2">...and {totalStats.blocked - 5} more</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
