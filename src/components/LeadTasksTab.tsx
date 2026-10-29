import { useMemo, useState } from "react"

export type TaskItem = {
  id: string
  title: string
  description?: string
  priority: "urgent" | "high" | "medium" | "low"
  status: "todo" | "in-progress" | "done" | "blocked"
  assignee: string
  dueDate: string
  category: string
  checklist?: { text: string; checked: boolean }[]
}

type LeadTasksTabProps = {
  tasks: TaskItem[]
  onAddTask: (task: TaskItem) => void
  onToggleStatus: (id: string, status: TaskItem["status"]) => void
  onToggleChecklistItem: (taskId: string, checklistIndex: number) => void
  onToast: (msg: string) => void
}

const priorityConfig = {
  urgent: { bg: "bg-[#3e1919]", border: "border-[#6b2c2c]", text: "text-[#f87171]", dot: "bg-[#f87171]", label: "🔴 Urgent" },
  high: { bg: "bg-[#3b2d16]", border: "border-[#7a5925]", text: "text-[#f3bf64]", dot: "bg-[#f3bf64]", label: "🟠 High" },
  medium: { bg: "bg-[#192b3a]", border: "border-[#264763]", text: "text-[#60a5fa]", dot: "bg-[#60a5fa]", label: "🔵 Medium" },
  low: { bg: "bg-[#1a2b24]", border: "border-[#2b4a3a]", text: "text-[#6ee7b7]", dot: "bg-[#6ee7b7]", label: "🟢 Low" },
}

const statusConfig = {
  "todo": { label: "To Do", color: "text-[#888f96]" },
  "in-progress": { label: "In Progress", color: "text-[#f3bf64]" },
  "done": { label: "Done", color: "text-[#3ccb86]" },
  "blocked": { label: "Blocked", color: "text-[#f87171]" },
}

export default function LeadTasksTab({
  tasks,
  onAddTask,
  onToggleStatus,
  onToggleChecklistItem,
  onToast,
}: LeadTasksTabProps) {
  const [filter, setFilter] = useState<"all" | "active" | "done">("all")
  const [isAdding, setIsAdding] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newPriority, setNewPriority] = useState<TaskItem["priority"]>("medium")

  const filteredTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => t.status !== "done")
    if (filter === "done") return tasks.filter((t) => t.status === "done")
    return tasks
  }, [tasks, filter])

  const activeCount = tasks.filter((t) => t.status !== "done").length
  const doneCount = tasks.filter((t) => t.status === "done").length

  const handleQuickAdd = () => {
    if (!newTitle.trim()) return
    onAddTask({
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      priority: newPriority,
      status: "todo",
      assignee: "Spencer Ink",
      dueDate: "This week",
      category: "Follow-up",
    })
    setNewTitle("")
    setIsAdding(false)
    onToast(`Task "${newTitle.trim()}" created`)
  }

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              filter === "all"
                ? "bg-[#302414] text-[#f3bf64] border border-[#7a5925]"
                : "bg-[#141b21] text-[#888f96] border border-[#232b31] hover:text-white"
            }`}
            onClick={() => setFilter("all")}
            type="button"
          >
            All ({tasks.length})
          </button>
          <button
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              filter === "active"
                ? "bg-[#302414] text-[#f3bf64] border border-[#7a5925]"
                : "bg-[#141b21] text-[#888f96] border border-[#232b31] hover:text-white"
            }`}
            onClick={() => setFilter("active")}
            type="button"
          >
            Active ({activeCount})
          </button>
          <button
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              filter === "done"
                ? "bg-[#302414] text-[#f3bf64] border border-[#7a5925]"
                : "bg-[#141b21] text-[#888f96] border border-[#232b31] hover:text-white"
            }`}
            onClick={() => setFilter("done")}
            type="button"
          >
            Completed ({doneCount})
          </button>
        </div>

        <button
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#f3bf64] px-4 py-2 text-xs font-bold text-[#172015] shadow-lg hover:brightness-105 transition-all cursor-pointer shrink-0"
          onClick={() => setIsAdding(true)}
          type="button"
        >
          <span>+</span>
          <span>New Task</span>
        </button>
      </div>

      {/* Quick Add Form */}
      {isAdding && (
        <div className="flex items-center gap-2 rounded-xl border border-[#f3bf64]/40 bg-[#161e25] p-3">
          <input
            autoFocus
            className="flex-1 h-8 rounded-lg border border-[#2a3034] bg-[#0c1115] px-3 text-xs text-white placeholder-[#666e75] outline-none focus:border-[#f3bf64]"
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleQuickAdd()
              if (e.key === "Escape") setIsAdding(false)
            }}
            placeholder="Task title... (Enter to save, Esc to cancel)"
            type="text"
            value={newTitle}
          />
          <select
            className="h-8 rounded-lg border border-[#2a3034] bg-[#0c1115] px-2 text-xs text-white outline-none"
            onChange={(e) => setNewPriority(e.target.value as TaskItem["priority"])}
            value={newPriority}
          >
            <option value="urgent">🔴 Urgent</option>
            <option value="high">🟠 High</option>
            <option value="medium">🔵 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
          <button
            className="rounded-lg bg-[#f3bf64] px-3 py-1.5 text-xs font-bold text-[#172015]"
            onClick={handleQuickAdd}
            type="button"
          >
            Add
          </button>
          <button
            className="rounded-lg px-2 py-1.5 text-xs text-[#888f96] hover:text-white"
            onClick={() => setIsAdding(false)}
            type="button"
          >
            ✕
          </button>
        </div>
      )}

      {/* Progress Bar */}
      {tasks.length > 0 && (
        <div className="rounded-xl border border-[#232b33] bg-[#12181d] p-3">
          <div className="flex items-center justify-between text-[11px] mb-2">
            <span className="text-[#888f96]">Task Completion</span>
            <span className="font-bold text-white">
              {doneCount}/{tasks.length} ({tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#1e272f] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f3bf64] to-[#3ccb86] transition-all duration-500"
              style={{ width: `${tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Task Cards */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2a3034] bg-[#0c1115]/50 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#182128] text-xl mb-3 text-[#f3bf64]">
            ✅
          </div>
          <p className="text-sm font-bold text-white">
            {filter === "done" ? "No completed tasks yet" : "No active tasks"}
          </p>
          <p className="text-xs text-[#888f96] mt-1">
            {filter === "done" ? "Complete tasks to see them here." : "Create tasks to track lead follow-ups."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredTasks.map((task) => {
            const pri = priorityConfig[task.priority]
            const stat = statusConfig[task.status]
            const isDone = task.status === "done"
            const checklistDone = task.checklist?.filter((c) => c.checked).length ?? 0
            const checklistTotal = task.checklist?.length ?? 0

            return (
              <div
                className={`group relative flex flex-col rounded-2xl border bg-[#12181d] p-4 transition-all hover:border-[#f3bf64]/40 shadow-md ${
                  isDone ? "border-[#1d262e] opacity-70" : "border-[#2a3034]"
                }`}
                key={task.id}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Checkbox + Title */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isDone
                          ? "border-[#3ccb86] bg-[#123e2d] text-[#3ccb86]"
                          : "border-[#3a4248] bg-[#182128] text-transparent hover:border-[#f3bf64]"
                      }`}
                      onClick={() => {
                        const next = isDone ? "todo" : "done"
                        onToggleStatus(task.id, next)
                        onToast(isDone ? `Task reopened` : `Task completed ✓`)
                      }}
                      type="button"
                    >
                      {isDone && "✓"}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-sm font-bold transition-colors ${
                          isDone ? "line-through text-[#666e75]" : "text-white group-hover:text-[#f3bf64]"
                        }`}
                      >
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-[11px] text-[#888f96] mt-0.5 line-clamp-2">{task.description}</p>
                      )}

                      {/* Meta tags */}
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pri.bg} ${pri.border} ${pri.text} border`}>
                          {pri.label}
                        </span>
                        <span className={`text-[10px] font-bold ${stat.color}`}>
                          {stat.label}
                        </span>
                        <span className="text-[10px] text-[#666e75]">·</span>
                        <span className="text-[10px] text-[#888f96]">
                          👤 {task.assignee}
                        </span>
                        <span className="text-[10px] text-[#666e75]">·</span>
                        <span className="text-[10px] text-[#888f96]">
                          📅 {task.dueDate}
                        </span>
                        <span className="rounded-md bg-[#1a232b] px-1.5 py-0.5 text-[9px] font-medium text-[#b4b9bf]">
                          {task.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status quick-change menu */}
                  <select
                    className="h-7 rounded-lg border border-[#2a3034] bg-[#0c1115] px-1.5 text-[10px] text-white outline-none focus:border-[#f3bf64] cursor-pointer"
                    onChange={(e) => {
                      onToggleStatus(task.id, e.target.value as TaskItem["status"])
                      onToast(`Task status → ${e.target.value}`)
                    }}
                    value={task.status}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>

                {/* Checklist sub-items */}
                {task.checklist && task.checklist.length > 0 && (
                  <div className="mt-3 ml-8 space-y-1.5 border-t border-[#1d262e] pt-2.5">
                    <div className="flex items-center justify-between text-[10px] text-[#888f96] mb-1">
                      <span>Subtasks</span>
                      <span>{checklistDone}/{checklistTotal}</span>
                    </div>
                    {task.checklist.map((item, idx) => (
                      <button
                        className="flex items-center gap-2 w-full text-left text-[11px] group/item"
                        key={idx}
                        onClick={() => onToggleChecklistItem(task.id, idx)}
                        type="button"
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded border text-[9px] ${
                            item.checked
                              ? "border-[#3ccb86] bg-[#123e2d] text-[#3ccb86]"
                              : "border-[#3a4248] bg-[#182128] group-hover/item:border-[#f3bf64]"
                          }`}
                        >
                          {item.checked && "✓"}
                        </span>
                        <span
                          className={item.checked ? "line-through text-[#666e75]" : "text-[#b4b9bf] group-hover/item:text-white"}
                        >
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
