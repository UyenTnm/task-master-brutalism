"use client"

import { Button } from "@/components/ui/button"

interface TeamMemberCardProps {
  member: any
  isOwner: boolean
  onRemove: () => void
}

export function TeamMemberCard({ member, isOwner, onRemove }: TeamMemberCardProps) {
  const profile = member.profiles

  return (
    <div className="border-4 border-foreground p-3 flex justify-between items-center">
      <div>
        <p className="font-black">{profile?.display_name || member.user_id}</p>
        <p className="text-xs font-mono text-muted-foreground">{profile?.email}</p>
        <span className="text-xs font-black mt-1 inline-block border border-foreground px-2 py-1">
          {member.role?.toUpperCase() || "MEMBER"}
        </span>
      </div>
      {isOwner && (
        <Button
          onClick={onRemove}
          variant="outline"
          className="border-2 border-destructive bg-transparent hover:bg-destructive hover:text-background font-black uppercase text-xs"
        >
          REMOVE
        </Button>
      )}
    </div>
  )
}
