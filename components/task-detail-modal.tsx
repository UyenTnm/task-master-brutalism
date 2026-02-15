"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface TaskDetailModalProps {
  task: any
  userId: string
  onClose: () => void
}

export function TaskDetailModal({ task, userId, onClose }: TaskDetailModalProps) {
  const [progressPercentage, setProgressPercentage] = useState(task.progress_percentage)
  const [blockerReason, setBlockerReason] = useState(task.blocker_reason || "")
  const [completionLink, setCompletionLink] = useState(task.completion_link || "")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleUpdateProgress = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: err } = await supabase
        .from("tasks")
        .update({ progress_percentage: progressPercentage })
        .eq("id", task.id)

      if (err) throw err
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update progress")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddBlocker = async () => {
    if (!blockerReason.trim()) {
      setError("Please enter a blocker reason")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error: err } = await supabase
        .from("tasks")
        .update({
          status: "blocked",
          blockers: "yes",
          blocker_reason: blockerReason,
        })
        .eq("id", task.id)

      if (err) throw err
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add blocker")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCompleteTask = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { error: err } = await supabase
        .from("tasks")
        .update({
          status: "completed",
          progress_percentage: 100,
          completion_link: completionLink || null,
        })
        .eq("id", task.id)

      if (err) throw err
      router.refresh()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete task")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background border-4 border-foreground max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b-4 border-foreground p-6 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-black">{task.title}</h2>
            <p className="text-sm font-mono text-muted-foreground mt-1">{task.id}</p>
          </div>
          <button onClick={onClose} className="text-2xl font-black">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {task.description && (
            <div>
              <Label className="text-sm font-bold uppercase tracking-wider">DESCRIPTION</Label>
              <p className="mt-2 font-mono text-sm leading-relaxed">{task.description}</p>
            </div>
          )}

          {/* Progress Tracking */}
          <div className="border-4 border-foreground p-4 space-y-3">
            <h3 className="font-black text-lg">PROGRESS TRACKING</h3>
            <div>
              <Label className="text-sm font-bold uppercase tracking-wider">COMPLETION: {progressPercentage}%</Label>
              <input
                type="range"
                min="0"
                max="100"
                value={progressPercentage}
                onChange={(e) => setProgressPercentage(Number(e.target.value))}
                className="w-full mt-2 border-2 border-foreground"
              />
              <div className="w-full border-2 border-foreground h-6 mt-2">
                <div className="bg-foreground h-full transition-all" style={{ width: `${progressPercentage}%` }} />
              </div>
            </div>
            <Button
              onClick={handleUpdateProgress}
              disabled={isLoading}
              className="w-full border-2 border-foreground bg-foreground text-background hover:bg-background hover:text-foreground font-black uppercase"
            >
              UPDATE PROGRESS
            </Button>
          </div>

          {/* Blocker Status */}
          {task.status === "blocked" ? (
            <div className="border-4 border-destructive bg-destructive/10 p-4 space-y-3">
              <h3 className="font-black text-lg text-destructive">BLOCKED</h3>
              <div className="font-mono text-sm">{task.blocker_reason}</div>
              <Button
                onClick={() =>
                  supabase
                    .from("tasks")
                    .update({ status: "in_progress", blockers: null, blocker_reason: null })
                    .eq("id", task.id)
                    .then(() => router.refresh())
                }
                className="w-full border-2 border-destructive bg-transparent hover:bg-destructive hover:text-background font-black uppercase"
                variant="outline"
              >
                UNBLOCK TASK
              </Button>
            </div>
          ) : (
            <div className="border-4 border-foreground p-4 space-y-3">
              <h3 className="font-black text-lg">ADD BLOCKER</h3>
              <Textarea
                value={blockerReason}
                onChange={(e) => setBlockerReason(e.target.value)}
                placeholder="What is blocking this task?"
                className="border-2 border-foreground resize-none"
              />
              <Button
                onClick={handleAddBlocker}
                disabled={isLoading}
                className="w-full border-2 border-destructive bg-transparent hover:bg-destructive hover:text-background font-black uppercase"
                variant="outline"
              >
                MARK BLOCKED
              </Button>
            </div>
          )}

          {/* Completion Link */}
          {task.status !== "completed" && (
            <div className="border-4 border-green-600 bg-green-50/10 p-4 space-y-3">
              <h3 className="font-black text-lg">COMPLETE TASK</h3>
              <div>
                <Label className="text-sm font-bold uppercase tracking-wider">COMPLETION LINK (OPTIONAL)</Label>
                <Input
                  type="url"
                  value={completionLink}
                  onChange={(e) => setCompletionLink(e.target.value)}
                  placeholder="https://example.com/completed-work"
                  className="mt-2 border-2 border-green-600"
                />
              </div>
              <Button
                onClick={handleCompleteTask}
                disabled={isLoading}
                className="w-full border-2 border-green-600 bg-green-600 hover:bg-background text-background hover:text-green-600 font-black uppercase"
              >
                MARK COMPLETE
              </Button>
            </div>
          )}

          {error && (
            <div className="border-2 border-destructive bg-destructive/10 p-3">
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
