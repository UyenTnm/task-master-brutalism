"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface TeamSelectorProps {
  teams: any[]
  userId: string
}

export function TeamSelector({ teams, userId }: TeamSelectorProps) {
  const [showCreateTeam, setShowCreateTeam] = useState(false)
  const [teamName, setTeamName] = useState("")
  const [teamDescription, setTeamDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const { data: newTeam, error: err } = await supabase
        .from("teams")
        .insert({
          name: teamName,
          description: teamDescription,
          owner_id: userId,
        })
        .select()
        .single()

      if (err) throw err

      setTeamName("")
      setTeamDescription("")
      setShowCreateTeam(false)
      setSelectedTeam(newTeam.id)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create team")
    } finally {
      setIsLoading(false)
    }
  }

  if (teams.length === 0 && !showCreateTeam) {
    return (
      <div className="border-4 border-foreground p-8 mb-8 text-center space-y-4">
        <h2 className="text-2xl font-black">NO TEAMS YET</h2>
        <p className="font-mono text-muted-foreground">CREATE YOUR FIRST TEAM TO GET STARTED</p>
        <Button
          onClick={() => setShowCreateTeam(true)}
          className="border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
        >
          CREATE TEAM
        </Button>
      </div>
    )
  }

  return (
    <div className="mb-8 space-y-4">
      {showCreateTeam ? (
        <form onSubmit={handleCreateTeam} className="border-4 border-foreground p-6 space-y-4">
          <h3 className="text-2xl font-black">NEW TEAM</h3>
          <Input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            required
            placeholder="Team name"
            className="border-2 border-foreground"
          />
          <textarea
            value={teamDescription}
            onChange={(e) => setTeamDescription(e.target.value)}
            placeholder="Team description (optional)"
            className="w-full border-2 border-foreground bg-input text-foreground p-2 font-mono resize-none"
          />
          {error && (
            <div className="border-2 border-destructive bg-destructive/10 p-3">
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}
          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
            >
              {isLoading ? "CREATING..." : "CREATE"}
            </Button>
            <Button
              type="button"
              onClick={() => setShowCreateTeam(false)}
              variant="outline"
              className="border-2 border-foreground font-black uppercase"
            >
              CANCEL
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-3">
          {teams.map((team) => (
            <Link key={team.id} href={`/protected/teams/${team.id}`}>
              <Button
                variant={selectedTeam === team.id ? "default" : "outline"}
                className={`border-2 font-black uppercase ${
                  selectedTeam === team.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground bg-transparent hover:bg-foreground hover:text-background"
                }`}
              >
                {team.name}
              </Button>
            </Link>
          ))}
          <Button
            onClick={() => setShowCreateTeam(true)}
            className="border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
          >
            + NEW TEAM
          </Button>
        </div>
      )}
    </div>
  )
}
