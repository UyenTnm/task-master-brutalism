"use client";

import { useState, useEffect } from "react";
import { TaskForm } from "@/components/task-form";
import { TaskBoard } from "@/components/task-board";
import { TeamPanel } from "@/components/team-panel";
import { StatsPanel } from "@/components/stats-panel";

interface Task {
  id: string;
  title: string;
  description: string;
  category:
    | "general"
    | "design"
    | "development"
    | "testing"
    | "deployment"
    | "documentation";
  priority: "low" | "medium" | "high" | "critical";
  status: "todo" | "in-progress" | "blocked" | "completed";
  progress: number;
  assignedTo: string;
  dueDate: string;
  deliveryDate: string;
  blocker?: {
    isBlocked: boolean;
    reason: string;
  };
  completionLink?: string;
  completionImage?: string;
  createdAt: string;
  completedAt?: string;
}

interface Team {
  id: string;
  name: string;
  members: string[];
}

export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [activeTeam, setActiveTeam] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterPriority, setFilterPriority] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  // Load data from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem("brutalism-tasks");
    const savedTeams = localStorage.getItem("brutalism-teams");
    const savedActiveTeam = localStorage.getItem("brutalism-active-team");

    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTeams) {
      const parsedTeams = JSON.parse(savedTeams);
      setTeams(parsedTeams);
      if (parsedTeams.length > 0 && !savedActiveTeam) {
        setActiveTeam(parsedTeams[0].id);
      }
    }
    if (savedActiveTeam) setActiveTeam(savedActiveTeam);
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem("brutalism-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Save teams to localStorage
  useEffect(() => {
    localStorage.setItem("brutalism-teams", JSON.stringify(teams));
  }, [teams]);

  // Save active team to localStorage
  useEffect(() => {
    localStorage.setItem("brutalism-active-team", activeTeam);
  }, [activeTeam]);

  const handleAddTask = (task: Omit<Task, "id" | "createdAt">) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      deliveryDate: "", // Initialize deliveryDate as an empty string
    };
    setTasks([...tasks, newTask]);
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, ...updates } : task))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const handleAddTeam = (name: string, members: string[]) => {
    const newTeam: Team = {
      id: Date.now().toString(),
      name,
      members,
    };
    setTeams([...teams, newTeam]);
    setActiveTeam(newTeam.id);
  };

  const handleUpdateTeam = (id: string, updates: Partial<Team>) => {
    setTeams(
      teams.map((team) => (team.id === id ? { ...team, ...updates } : team))
    );
  };

  const activeTeamData = teams.find((t) => t.id === activeTeam);

  const filteredTasks = tasks.filter((task) => {
    if (filterCategory && task.category !== filterCategory) return false;
    if (filterPriority && task.priority !== filterPriority) return false;
    if (filterStatus && task.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground font-mono">
      {/* Header */}
      <header className="border-b-4 border-foreground">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tighter mb-2">
            TASK MASTER
          </h1>
          <p className="text-sm sm:text-base uppercase tracking-widest text-muted-foreground">
            Project Management for Freelancer Teams • AliceTr
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <TeamPanel
              teams={teams}
              activeTeam={activeTeam}
              onSelectTeam={setActiveTeam}
              onAddTeam={handleAddTeam}
              onUpdateTeam={handleUpdateTeam}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            <div className="border-4 border-foreground p-6 bg-card">
              <h2 className="text-2xl font-bold uppercase mb-4">
                Add New Task
              </h2>
              <TaskForm
                activeTeam={activeTeam}
                teamMembers={activeTeamData?.members || []}
                onAddTask={handleAddTask}
              />
            </div>

            <StatsPanel tasks={filteredTasks} />

            <div className="border-4 border-foreground p-6 bg-card">
              <div className="flex flex-col sm:flex-row gap-4 mb-6 flex-wrap">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="border-2 border-foreground px-4 py-2 font-bold uppercase bg-background"
                >
                  <option value="">All Categories</option>
                  <option value="general">General</option>
                  <option value="design">Design</option>
                  <option value="development">Development</option>
                  <option value="testing">Testing</option>
                  <option value="deployment">Deployment</option>
                  <option value="documentation">Documentation</option>
                </select>

                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="border-2 border-foreground px-4 py-2 font-bold uppercase bg-background"
                >
                  <option value="">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="border-2 border-foreground px-4 py-2 font-bold uppercase bg-background"
                >
                  <option value="">All Statuses</option>
                  <option value="todo">Todo</option>
                  <option value="in-progress">In Progress</option>
                  <option value="blocked">Blocked</option>
                  <option value="completed">Completed</option>
                </select>

                <button
                  onClick={() =>
                    setViewMode(viewMode === "board" ? "list" : "board")
                  }
                  className="border-2 border-foreground px-4 py-2 font-bold uppercase bg-primary text-primary-foreground hover:bg-secondary"
                >
                  {viewMode === "board" ? "List View" : "Board View"}
                </button>
              </div>

              <TaskBoard
                tasks={filteredTasks}
                viewMode={viewMode}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
                teamMembers={activeTeamData?.members || []}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
