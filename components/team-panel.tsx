"use client"

import { useState } from "react"

interface Team {
  id: string
  name: string
  members: string[]
}

interface TeamPanelProps {
  teams: Team[]
  activeTeam: string
  onSelectTeam: (teamId: string) => void
  onAddTeam: (name: string, members: string[]) => void
  onUpdateTeam: (id: string, updates: Partial<Team>) => void
}

export function TeamPanel({ teams, activeTeam, onSelectTeam, onAddTeam, onUpdateTeam }: TeamPanelProps) {
  const [showForm, setShowForm] = useState(false)
  const [teamName, setTeamName] = useState("")
  const [newMember, setNewMember] = useState("")
  const [teamMembers, setTeamMembers] = useState<string[]>([])

  const handleAddTeam = () => {
    if (teamName.trim()) {
      onAddTeam(teamName, teamMembers)
      setTeamName("")
      setTeamMembers([])
      setShowForm(false)
    }
  }

  const handleAddMember = () => {
    if (newMember.trim() && !teamMembers.includes(newMember)) {
      setTeamMembers([...teamMembers, newMember])
      setNewMember("")
    }
  }

  const removeMember = (member: string) => {
    setTeamMembers(teamMembers.filter((m) => m !== member))
  }

  return (
    <div className="space-y-4">
      {/* Teams List */}
      <div className="border-4 border-foreground p-6 bg-card">
        <h3 className="text-xl font-bold uppercase mb-4 tracking-tighter">Teams</h3>

        {teams.length === 0 ? (
          <p className="text-xs font-mono text-muted-foreground mb-4">NO TEAMS YET</p>
        ) : (
          <div className="space-y-2 mb-4">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => onSelectTeam(team.id)}
                className={`w-full text-left border-2 px-3 py-2 font-bold uppercase text-sm transition-colors ${
                  activeTeam === team.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground bg-background hover:bg-muted"
                }`}
              >
                {team.name}
                <span className="text-xs ml-2 opacity-75">({team.members.length})</span>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full border-2 border-foreground px-3 py-2 font-bold uppercase text-sm bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
        >
          {showForm ? "CANCEL" : "+ NEW TEAM"}
        </button>
      </div>

      {/* Add Team Form */}
      {showForm && (
        <div className="border-4 border-foreground p-6 bg-card space-y-4">
          <h4 className="text-lg font-bold uppercase">NEW TEAM</h4>

          <div>
            <label className="text-xs font-bold uppercase block mb-2">TEAM NAME</label>
            <input
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g., Frontend Team"
              className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase block mb-2">ADD TEAM MEMBERS</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="john@example.com"
                className="flex-1 border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
              />
              <button
                onClick={handleAddMember}
                className="border-2 border-foreground px-3 py-2 font-bold bg-accent text-accent-foreground hover:bg-primary"
              >
                ADD
              </button>
            </div>

            {teamMembers.length > 0 && (
              <div className="space-y-1">
                {teamMembers.map((member) => (
                  <div
                    key={member}
                    className="flex justify-between items-center border border-muted px-2 py-1 text-xs font-mono"
                  >
                    <span>{member}</span>
                    <button
                      onClick={() => removeMember(member)}
                      className="text-destructive font-bold hover:bg-destructive/10"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleAddTeam}
            disabled={!teamName.trim()}
            className="w-full border-2 border-foreground px-3 py-2 font-bold uppercase bg-foreground text-background hover:bg-background hover:text-foreground disabled:opacity-50"
          >
            CREATE TEAM
          </button>
        </div>
      )}
    </div>
  )
}
