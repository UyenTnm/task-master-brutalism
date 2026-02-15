"use client"

import { useState } from "react"

interface Task {
  id: string
  title: string
  description: string
  category: string
  priority: string
  status: string
  progress: number
  assignedTo: string
  dueDate: string
  deliveryDate: string
  blocker?: {
    isBlocked: boolean
    reason: string
  }
  completionLink?: string
  createdAt: string
}

interface TaskCardProps {
  task: Task
  onUpdate: (id: string, updates: Partial<Task>) => void
  onDelete: (id: string) => void
  teamMembers: string[]
}

export function TaskCard({ task, onUpdate, onDelete, teamMembers }: TaskCardProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [blockerReason, setBlockerReason] = useState(task.blocker?.reason || "")
  const [completionLink, setCompletionLink] = useState(task.completionLink || "")
  const [progress, setProgress] = useState(task.progress)

  const priorityColor: Record<string, string> = {
    low: "border-blue-600 text-blue-600",
    medium: "border-yellow-600 text-yellow-600",
    high: "border-orange-600 text-orange-600",
    critical: "border-destructive text-destructive",
  }

  const statusColor: Record<string, string> = {
    todo: "border-muted-foreground",
    "in-progress": "border-blue-600",
    blocked: "border-destructive",
    completed: "border-green-600",
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return date.toLocaleDateString("vi-VN", { month: "short", day: "numeric" })
  }

  const isOverdue = (dateString: string) => {
    if (!dateString) return false
    const dueDate = new Date(dateString)
    return dueDate < new Date() && task.status !== "completed"
  }

  const handleCompleteTask = () => {
    onUpdate(task.id, {
      status: "completed",
      progress: 100,
      completionLink,
      completedAt: new Date().toISOString(),
    })
    setShowDetails(false)
  }

  const handleBlockTask = () => {
    if (blockerReason.trim()) {
      onUpdate(task.id, {
        status: "blocked",
        blocker: {
          isBlocked: true,
          reason: blockerReason,
        },
      })
      setShowDetails(false)
    }
  }

  const handleUnblock = () => {
    onUpdate(task.id, {
      status: "in-progress",
      blocker: {
        isBlocked: false,
        reason: "",
      },
    })
  }

  const handleProgressUpdate = () => {
    onUpdate(task.id, { progress })
  }

  return (
    <>
      <div
        onClick={() => setShowDetails(true)}
        className={`border-2 ${statusColor[task.status]} p-3 space-y-2 cursor-pointer hover:bg-muted transition-colors bg-card`}
      >
        <div className="flex justify-between items-start gap-2">
          <h4 className="font-black text-sm leading-tight flex-1">{task.title}</h4>
          <span className={`text-xs font-black border px-1 py-0.5 whitespace-nowrap ${priorityColor[task.priority]}`}>
            {task.priority.toUpperCase()}
          </span>
        </div>

        {task.description && <p className="text-xs font-mono text-muted-foreground line-clamp-2">{task.description}</p>}

        <div className="flex flex-wrap gap-1">
          <span className="text-xs border border-foreground px-1 py-0.5 font-bold">{task.category.toUpperCase()}</span>
          <span className="text-xs border border-muted px-1 py-0.5">{task.status.replace("-", " ").toUpperCase()}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {task.dueDate && (
            <div
              className={`border px-1 py-0.5 ${isOverdue(task.dueDate) ? "border-destructive text-destructive font-bold" : "border-orange-600 text-orange-600"}`}
            >
              DEADLINE: {formatDate(task.dueDate)}
            </div>
          )}
          {task.deliveryDate && (
            <div className="border border-green-600 text-green-600 px-1 py-0.5">
              GIAO: {formatDate(task.deliveryDate)}
            </div>
          )}
        </div>

        {task.progress > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-bold">{task.progress}%</div>
            <div className="w-full border border-foreground h-2">
              <div className="bg-foreground h-full" style={{ width: `${task.progress}%` }} />
            </div>
          </div>
        )}

        {task.blocker?.isBlocked && (
          <div className="border-l-2 border-destructive pl-2 text-xs font-bold text-destructive">
            BLOCKED: {task.blocker.reason}
          </div>
        )}

        {task.status === "completed" && task.completionLink && (
          <a
            href={task.completionLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs font-bold underline text-blue-600"
          >
            VIEW RESULT →
          </a>
        )}
      </div>

      {/* Detail Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border-4 border-foreground max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="border-b-4 border-foreground p-6 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-black">{task.title}</h2>
                <p className="text-xs font-mono text-muted-foreground mt-1">{task.id}</p>
              </div>
              <button onClick={() => setShowDetails(false)} className="text-2xl font-black hover:opacity-50">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {task.description && (
                <div>
                  <p className="text-xs font-bold uppercase mb-2">DESCRIPTION</p>
                  <p className="font-mono text-sm">{task.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {task.dueDate && (
                  <div className="border-2 border-orange-600 p-4">
                    <p className="text-xs font-bold uppercase text-orange-600 mb-2">DEADLINE</p>
                    <p className="text-sm font-black">{new Date(task.dueDate).toLocaleDateString("vi-VN")}</p>
                    <p className="text-xs font-mono mt-1">
                      {new Date(task.dueDate).toLocaleDateString("en-US", { weekday: "long" })}
                    </p>
                  </div>
                )}
                {task.deliveryDate && (
                  <div className="border-2 border-green-600 p-4">
                    <p className="text-xs font-bold uppercase text-green-600 mb-2">DELIVERY (GIAO)</p>
                    <p className="text-sm font-black text-green-600">
                      {new Date(task.deliveryDate).toLocaleDateString("vi-VN")}
                    </p>
                    <p className="text-xs font-mono mt-1">
                      {new Date(task.deliveryDate).toLocaleDateString("en-US", { weekday: "long" })}
                    </p>
                  </div>
                )}
              </div>

              {/* Progress */}
              <div className="border-4 border-foreground p-4 space-y-3">
                <h3 className="font-black uppercase">PROGRESS</h3>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase">{progress}%</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="w-full border-2 border-foreground h-3">
                    <div className="bg-foreground h-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <button
                  onClick={handleProgressUpdate}
                  className="w-full border-2 border-foreground px-3 py-2 font-bold uppercase text-sm bg-foreground text-background hover:bg-background hover:text-foreground"
                >
                  UPDATE PROGRESS
                </button>
              </div>

              {/* Status Management */}
              <div className="space-y-2">
                <h3 className="font-black uppercase text-sm">STATUS</h3>
                <div className="grid grid-cols-2 gap-2">
                  {task.status !== "todo" && (
                    <button
                      onClick={() => {
                        onUpdate(task.id, { status: "todo" })
                        setShowDetails(false)
                      }}
                      className="border-2 border-foreground px-2 py-2 font-bold uppercase text-xs hover:bg-foreground hover:text-background"
                    >
                      TO DO
                    </button>
                  )}
                  {task.status !== "in-progress" && (
                    <button
                      onClick={() => {
                        onUpdate(task.id, { status: "in-progress" })
                        setShowDetails(false)
                      }}
                      className="border-2 border-blue-600 px-2 py-2 font-bold uppercase text-xs text-blue-600 hover:bg-blue-600 hover:text-background"
                    >
                      IN PROGRESS
                    </button>
                  )}
                  {!task.blocker?.isBlocked && task.status !== "completed" && (
                    <button
                      onClick={() => setShowDetails(false)}
                      className="border-2 border-destructive px-2 py-2 font-bold uppercase text-xs text-destructive hover:bg-destructive hover:text-background col-span-2"
                    >
                      MARK BLOCKED
                    </button>
                  )}
                  {task.status !== "completed" && (
                    <button
                      onClick={() => setShowDetails(false)}
                      className="border-2 border-green-600 px-2 py-2 font-bold uppercase text-xs text-green-600 hover:bg-green-600 hover:text-background col-span-2"
                    >
                      COMPLETE TASK
                    </button>
                  )}
                </div>
              </div>

              {/* Blocker Management */}
              {!task.blocker?.isBlocked ? (
                <div className="border-4 border-destructive p-4 space-y-3">
                  <h3 className="font-black uppercase text-destructive">ADD BLOCKER</h3>
                  <textarea
                    value={blockerReason}
                    onChange={(e) => setBlockerReason(e.target.value)}
                    placeholder="What is blocking this task?"
                    className="w-full border-2 border-destructive px-3 py-2 bg-background font-mono text-sm resize-none h-20"
                  />
                  <button
                    onClick={handleBlockTask}
                    disabled={!blockerReason.trim()}
                    className="w-full border-2 border-destructive px-3 py-2 font-bold uppercase text-sm bg-destructive text-background hover:bg-background hover:text-destructive disabled:opacity-50"
                  >
                    MARK BLOCKED
                  </button>
                </div>
              ) : (
                <div className="border-4 border-destructive bg-destructive/10 p-4 space-y-3">
                  <h3 className="font-black uppercase text-destructive">BLOCKED</h3>
                  <p className="font-mono text-sm">{task.blocker.reason}</p>
                  <button
                    onClick={handleUnblock}
                    className="w-full border-2 border-destructive px-3 py-2 font-bold uppercase text-sm bg-background hover:bg-destructive hover:text-background"
                  >
                    UNBLOCK
                  </button>
                </div>
              )}

              {/* Completion */}
              {task.status !== "completed" && (
                <div className="border-4 border-green-600 bg-green-50/10 dark:bg-green-950/20 p-4 space-y-3">
                  <h3 className="font-black uppercase text-green-600">COMPLETE TASK</h3>
                  <div>
                    <label className="text-xs font-bold uppercase block mb-2">COMPLETION LINK (OPTIONAL)</label>
                    <input
                      type="url"
                      value={completionLink}
                      onChange={(e) => setCompletionLink(e.target.value)}
                      placeholder="https://example.com/result"
                      className="w-full border-2 border-green-600 px-3 py-2 bg-background font-mono text-sm"
                    />
                  </div>
                  <button
                    onClick={handleCompleteTask}
                    className="w-full border-2 border-green-600 px-3 py-2 font-bold uppercase text-sm bg-green-600 text-background hover:bg-background hover:text-green-600"
                  >
                    MARK COMPLETE
                  </button>
                </div>
              )}

              {/* Delete */}
              <button
                onClick={() => {
                  onDelete(task.id)
                  setShowDetails(false)
                }}
                className="w-full border-2 border-destructive px-3 py-2 font-bold uppercase text-sm bg-transparent text-destructive hover:bg-destructive hover:text-background"
              >
                DELETE TASK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
