"use client"

import type React from "react"

import { useState } from "react"

interface TaskFormProps {
  activeTeam: string
  teamMembers: string[]
  onAddTask: (task: any) => void
}

export function TaskForm({ activeTeam, teamMembers, onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("general")
  const [priority, setPriority] = useState("medium")
  const [assignedTo, setAssignedTo] = useState(teamMembers[0] || "unassigned")
  const [dueDate, setDueDate] = useState("")
  const [deliveryDate, setDeliveryDate] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) return

    onAddTask({
      title,
      description,
      category,
      priority,
      status: "todo",
      progress: 0,
      assignedTo,
      dueDate,
      deliveryDate,
    })

    setTitle("")
    setDescription("")
    setCategory("general")
    setPriority("medium")
    setAssignedTo(teamMembers[0] || "unassigned")
    setDueDate("")
    setDeliveryDate("")
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-bold uppercase block mb-2">TITLE</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Task title"
          className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
        />
      </div>

      <div>
        <label className="text-xs font-bold uppercase block mb-2">DESCRIPTION</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task details (optional)"
          className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm resize-none h-24"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold uppercase block mb-2">CATEGORY</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
          >
            <option value="general">General</option>
            <option value="design">Design</option>
            <option value="development">Development</option>
            <option value="testing">Testing</option>
            <option value="deployment">Deployment</option>
            <option value="documentation">Documentation</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold uppercase block mb-2">PRIORITY</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold uppercase block mb-2">ASSIGN TO</label>
          <select
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
          >
            <option value="unassigned">Unassigned</option>
            {teamMembers.map((member) => (
              <option key={member} value={member}>
                {member}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold uppercase block mb-2">DUE DATE</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold uppercase block mb-2">DELIVERY DATE (GIAO)</label>
        <input
          type="date"
          value={deliveryDate}
          onChange={(e) => setDeliveryDate(e.target.value)}
          className="w-full border-2 border-foreground px-3 py-2 bg-background font-mono text-sm"
        />
      </div>

      <button
        type="submit"
        className="w-full border-2 border-foreground px-3 py-2 font-bold uppercase bg-foreground text-background hover:bg-background hover:text-foreground"
      >
        CREATE TASK
      </button>
    </form>
  )
}
