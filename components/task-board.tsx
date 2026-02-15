"use client"
import { TaskCard } from "@/components/task-card"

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
  blocker?: {
    isBlocked: boolean
    reason: string
  }
  completionLink?: string
  completionImage?: string
  createdAt: string
  completedAt?: string
}

interface TaskBoardProps {
  tasks: Task[]
  viewMode: "board" | "list"
  onUpdateTask: (id: string, updates: Partial<Task>) => void
  onDeleteTask: (id: string) => void
  teamMembers: string[]
}

export function TaskBoard({ tasks, viewMode, onUpdateTask, onDeleteTask, teamMembers }: TaskBoardProps) {
  const statusColumns = {
    todo: "TO DO",
    "in-progress": "IN PROGRESS",
    blocked: "BLOCKED",
    completed: "COMPLETED",
  }

  if (viewMode === "list") {
    return (
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="border-4 border-foreground p-8 text-center">
            <p className="font-mono text-muted-foreground">NO TASKS</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onUpdate={onUpdateTask}
              onDelete={onDeleteTask}
              teamMembers={teamMembers}
            />
          ))
        )}
      </div>
    )
  }

  // Board view - organize by status
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Object.entries(statusColumns).map(([status, label]) => (
        <div key={status} className="border-4 border-foreground p-4 bg-card min-h-96">
          <h3 className="text-sm font-black uppercase mb-4 pb-3 border-b-2 border-foreground">{label}</h3>
          <div className="space-y-3">
            {tasks
              .filter((t) => t.status === status)
              .map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdate={onUpdateTask}
                  onDelete={onDeleteTask}
                  teamMembers={teamMembers}
                />
              ))}
            {tasks.filter((t) => t.status === status).length === 0 && (
              <div className="text-center py-8">
                <p className="text-xs font-mono text-muted-foreground">Empty</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
