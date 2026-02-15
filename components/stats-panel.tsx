"use client"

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
  completionImage?: string
  createdAt: string
  completedAt?: string
}

interface StatsPanelProps {
  tasks: Task[]
}

export function StatsPanel({ tasks }: StatsPanelProps) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress").length
  const blockedTasks = tasks.filter((t) => t.status === "blocked").length
  const todoTasks = tasks.filter((t) => t.status === "todo").length

  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)
  const avgProgress = totalTasks === 0 ? 0 : Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks)

  const criticalTasks = tasks.filter((t) => t.priority === "critical" && t.status !== "completed").length
  const highPriorityTasks = tasks.filter((t) => t.priority === "high" && t.status !== "completed").length

  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === "completed") return false
    return new Date(t.dueDate) < new Date()
  }).length

  const duesSoon = tasks.filter((t) => {
    if (!t.dueDate || t.status === "completed") return false
    const dueDate = new Date(t.dueDate)
    const today = new Date()
    const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)
    return dueDate >= today && dueDate <= threeDaysFromNow
  }).length

  return (
    <div className="border-4 border-foreground p-6 bg-card">
      <h2 className="text-2xl font-bold uppercase mb-6 tracking-tighter">STATS & METRICS</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Tasks */}
        <div className="border-2 border-foreground p-4 text-center hover:bg-muted transition-colors">
          <div className="text-3xl font-black">{totalTasks}</div>
          <div className="text-xs font-mono uppercase mt-2">Total Tasks</div>
        </div>

        {/* Completed */}
        <div className="border-2 border-green-600 p-4 text-center hover:bg-green-50 dark:hover:bg-green-950 transition-colors">
          <div className="text-3xl font-black text-green-600">{completedTasks}</div>
          <div className="text-xs font-mono uppercase mt-2">Completed</div>
        </div>

        {/* In Progress */}
        <div className="border-2 border-blue-600 p-4 text-center hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors">
          <div className="text-3xl font-black text-blue-600">{inProgressTasks}</div>
          <div className="text-xs font-mono uppercase mt-2">In Progress</div>
        </div>

        {/* To Do */}
        <div className="border-2 border-muted p-4 text-center hover:bg-muted transition-colors">
          <div className="text-3xl font-black text-muted-foreground">{todoTasks}</div>
          <div className="text-xs font-mono uppercase mt-2">To Do</div>
        </div>

        {/* Blocked */}
        <div className="border-2 border-destructive p-4 text-center hover:bg-destructive/10 transition-colors">
          <div className="text-3xl font-black text-destructive">{blockedTasks}</div>
          <div className="text-xs font-mono uppercase mt-2">Blocked</div>
        </div>

        {/* Completion Rate */}
        <div className="border-2 border-accent p-4 text-center hover:bg-muted transition-colors">
          <div className="text-3xl font-black">{completionRate}%</div>
          <div className="text-xs font-mono uppercase mt-2">Complete</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-6 space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="font-bold uppercase">OVERALL PROGRESS</span>
          <span className="font-black text-lg">{avgProgress}%</span>
        </div>
        <div className="w-full border-2 border-foreground h-4">
          <div className="bg-foreground h-full transition-all" style={{ width: `${avgProgress}%` }} />
        </div>
      </div>

      {/* Alerts */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {criticalTasks > 0 && (
          <div className="border-2 border-destructive bg-destructive/10 p-3">
            <p className="text-xs font-bold text-destructive uppercase">
              {criticalTasks} CRITICAL TASK{criticalTasks !== 1 ? "S" : ""}
            </p>
          </div>
        )}
        {highPriorityTasks > 0 && (
          <div className="border-2 border-orange-600 bg-orange-50 dark:bg-orange-950 p-3">
            <p className="text-xs font-bold text-orange-600 uppercase">
              {highPriorityTasks} HIGH PRIORITY TASK{highPriorityTasks !== 1 ? "S" : ""}
            </p>
          </div>
        )}
        {blockedTasks > 0 && (
          <div className="border-2 border-destructive bg-destructive/10 p-3">
            <p className="text-xs font-bold text-destructive uppercase">
              {blockedTasks} BLOCKED TASK{blockedTasks !== 1 ? "S" : ""}
            </p>
          </div>
        )}
        {overdueTasks > 0 && (
          <div className="border-2 border-destructive bg-destructive/10 p-3">
            <p className="text-xs font-bold text-destructive uppercase">
              {overdueTasks} OVERDUE TASK{overdueTasks !== 1 ? "S" : ""}
            </p>
          </div>
        )}
        {duesSoon > 0 && (
          <div className="border-2 border-orange-600 bg-orange-50 dark:bg-orange-950 p-3">
            <p className="text-xs font-bold text-orange-600 uppercase">{duesSoon} DUE SOON (3 DAYS)</p>
          </div>
        )}
      </div>
    </div>
  )
}
