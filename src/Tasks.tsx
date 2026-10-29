import { ChangeEvent, FormEvent, useMemo, useRef, useState } from "react"
import { Trash2 } from "lucide-react"

import StudioSidebar from "./StudioSidebar"

import { initialLeads } from "./leadData"
import { artistRoster } from "./artistData"

type TaskStatus = "To do" | "In progress" | "Done"

type TaskPriority = "Low" | "Medium" | "High"

type TaskCategory = "Client follow-up" | "Artwork" | "Studio" | "Admin"

type TaskScope = "All tasks" | "My tasks" | "Due today" | "Completed"
type TaskArea = "All areas" | "Lead" | "Artist" | "Studio"

type TaskAttachment = {
  id: string
  name: string
  type: string
  size: number
  dataUrl: string
}

type StudioTask = {
  id: string

  title: string

  description: string

  category: TaskCategory

  status: TaskStatus

  priority: TaskPriority

  dueDate: string

  assignee: string

  leadId: string

  relatedType: "Lead" | "Artist" | "Studio"

  relatedId: string

  attachments: TaskAttachment[]
}

type TaskDraft = Omit<StudioTask, "id" | "status">
type LoadedTasks = {
  tasks: StudioTask[]
  warning: string
}

const artists = ["Spencer Ink", ...artistRoster]

const taskStorageKey = "tattoo-society-tasks"
const studioAreas = [
  "Supplies & inventory",
  "Equipment maintenance",
  "Hygiene & safety",
  "Studio operations",
  "Marketing & admin",
]
const acceptedFileTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
]
const maxFileSize = 1024 * 1024
const maxTaskAttachmentSize = 2 * 1024 * 1024
const maxAttachments = 4

const scopes: TaskScope[] = ["All tasks", "My tasks", "Due today", "Completed"]

function dateKey(date: Date) {
  const year = date.getFullYear()

  const month = String(date.getMonth() + 1).padStart(2, "0")

  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function dateOffset(days: number) {
  const date = new Date()

  date.setDate(date.getDate() + days)

  return dateKey(date)
}

function createSampleTasks(): StudioTask[] {
  const leads = initialLeads

  return [
    {
      id: "task-stencil-james",

      title: "Prepare sleeve concept sketch",

      description:
        "Pull together the reference and draft the first composition.",

      category: "Artwork",

      status: "In progress",

      priority: "High",

      dueDate: dateOffset(0),

      assignee: "Jason Holder",

      leadId: leads[0]?.id ?? "",

      relatedType: "Lead",

      relatedId: leads[0]?.id ?? "",

      attachments: [],
    },

    {
      id: "task-deposit-olivia",

      title: "Confirm consultation deposit",

      description: "Check in after the consultation and send the deposit link.",

      category: "Client follow-up",

      status: "To do",

      priority: "Medium",

      dueDate: dateOffset(0),

      assignee: "Spencer Ink",

      leadId: leads[1]?.id ?? "",

      relatedType: "Lead",

      relatedId: leads[1]?.id ?? "",

      attachments: [],
    },

    {
      id: "task-reference-daniel",

      title: "Review portrait references",

      description:
        "Select the clearest reference photo before the next session.",

      category: "Client follow-up",

      status: "To do",

      priority: "High",

      dueDate: dateOffset(1),

      assignee: "Ahemad InvesQ",

      leadId: leads[2]?.id ?? "",

      relatedType: "Artist",

      relatedId: "Ahemad InvesQ",

      attachments: [],
    },

    {
      id: "task-ink-order",

      title: "Restock black lining ink",

      description: "Check the supply shelf and update the studio order list.",

      category: "Studio",

      status: "To do",

      priority: "Low",

      dueDate: dateOffset(2),

      assignee: "Spencer Ink",

      leadId: "",

      relatedType: "Studio",

      relatedId: "Supplies & inventory",

      attachments: [],
    },

    {
      id: "task-aftercare-isabella",

      title: "Send aftercare guide",

      description: "Share the studio aftercare instructions after the session.",

      category: "Client follow-up",

      status: "Done",

      priority: "Low",

      dueDate: dateOffset(-1),

      assignee: "Jemima Justice",

      leadId: leads[3]?.id ?? "",

      relatedType: "Lead",

      relatedId: leads[3]?.id ?? "",

      attachments: [],
    },
  ]
}

function isStudioTask(value: unknown): value is StudioTask {
  if (!value || typeof value !== "object") return false

  const task = value as Record<string, unknown>

  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    typeof task.description === "string" &&
    (task.category === "Client follow-up" ||
      task.category === "Artwork" ||
      task.category === "Studio" ||
      task.category === "Admin") &&
    (task.status === "To do" ||
      task.status === "In progress" ||
      task.status === "Done") &&
    (task.priority === "Low" ||
      task.priority === "Medium" ||
      task.priority === "High") &&
    typeof task.dueDate === "string" &&
    typeof task.assignee === "string" &&
    typeof task.leadId === "string" &&
    (task.relatedType === undefined ||
      task.relatedType === "Lead" ||
      task.relatedType === "Artist" ||
      task.relatedType === "Studio") &&
    (task.relatedId === undefined || typeof task.relatedId === "string") &&
    (task.attachments === undefined ||
      (Array.isArray(task.attachments) &&
        task.attachments.every(
          (attachment) =>
            typeof attachment.id === "string" &&
            typeof attachment.name === "string" &&
            typeof attachment.type === "string" &&
            typeof attachment.size === "number" &&
            typeof attachment.dataUrl === "string",
        )))
  )
}

function normalizeTask(task: StudioTask): StudioTask {
  const taskValue = task as StudioTask & {
    relatedType?: StudioTask["relatedType"]
    relatedId?: string
    attachments?: TaskAttachment[]
  }
  const relatedType = taskValue.relatedType ?? (task.leadId ? "Lead" : "Studio")

  return {
    ...task,
    relatedType,
    relatedId:
      taskValue.relatedId ??
      (relatedType === "Lead"
        ? task.leadId
        : relatedType === "Artist"
          ? task.assignee
          : "Studio operations"),
    attachments: taskValue.attachments ?? [],
  }
}

function loadTasks(): LoadedTasks {
  try {
    const stored = localStorage.getItem(taskStorageKey)

    if (!stored) return { tasks: createSampleTasks(), warning: "" }

    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed) || !parsed.every(isStudioTask)) {
      return {
        tasks: createSampleTasks(),

        warning: "Saved task data was invalid. Showing the sample task list.",
      }
    }

    return { tasks: parsed.map(normalizeTask), warning: "" }
  } catch {
    return {
      tasks: createSampleTasks(),

      warning:
        "Tasks could not be loaded from this browser. Showing sample tasks.",
    }
  }
}

function formatDueDate(value: string) {
  const date = new Date(`${value}T00:00:00`)

  return date.toLocaleDateString("en-GB", {
    day: "numeric",

    month: "short",
  })
}

function getDueLabel(value: string) {
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  const due = new Date(`${value}T00:00:00`)

  const difference = Math.round((due.getTime() - today.getTime()) / 86400000)

  if (difference < 0) return "Overdue"

  if (difference === 0) return "Today"

  if (difference === 1) return "Tomorrow"

  return formatDueDate(value)
}

const statusStyles: Record<TaskStatus, string> = {
  "To do": "border-[#343A3E] bg-[#171D21] text-[#B4B9BF]",

  "In progress": "border-[#F3BF64]/25 bg-[#3B2D16]/55 text-[#F3BF64]",

  Done: "border-[#23865C]/30 bg-[#123E2D]/60 text-[#BDE3D2]",
}

const priorityStyles: Record<TaskPriority, string> = {
  Low: "bg-[#171D21] text-[#888F96]",

  Medium: "bg-[#3D301B]/70 text-[#F5A51B]",

  High: "bg-[#4A2022]/65 text-[#FF858A]",
}

const categoryStyles: Record<TaskCategory, string> = {
  "Client follow-up": "text-[#75D9B3]",

  Artwork: "text-[#F3BF64]",

  Studio: "text-[#7CBAFF]",

  Admin: "text-[#C4A5F5]",
}

function initials(name: string) {
  return name

    .split(" ")

    .map((part) => part[0])

    .join("")

    .slice(0, 2)

    .toUpperCase()
}

function formatFileSize(size: number) {
  return size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function taskRelationName(task: StudioTask) {
  if (task.relatedType === "Lead") {
    return (
      initialLeads.find((lead) => lead.id === task.relatedId)?.name ??
      "Lead unavailable"
    )
  }
  if (task.relatedType === "Artist") return task.relatedId
  return task.relatedId
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("The selected file could not be read."))
    }
    reader.onerror = () =>
      reject(new Error("The selected file could not be read."))
    reader.readAsDataURL(file)
  })
}

export default function Tasks({
  onNavigate,
}: {
  onNavigate?: (path: string) => void
}) {
  const [initialState] = useState(loadTasks)

  const [tasks, setTasks] = useState(initialState.tasks)

  const [warning, setWarning] = useState(initialState.warning)

  const [scope, setScope] = useState<TaskScope>("All tasks")

  const [search, setSearch] = useState("")

  const [assigneeFilter, setAssigneeFilter] = useState("Everyone")

  const [areaFilter, setAreaFilter] = useState<TaskArea>("All areas")

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [showCreateForm, setShowCreateForm] = useState(false)

  const [activeTask, setActiveTask] = useState<StudioTask | null>(null)

  const [taskToDelete, setTaskToDelete] = useState<StudioTask | null>(null)

  const [formError, setFormError] = useState("")

  const [fileError, setFileError] = useState("")

  const [uploadingFile, setUploadingFile] = useState(false)

  const detailFileInput = useRef<HTMLInputElement>(null)

  const [draft, setDraft] = useState<TaskDraft>(() => ({
    title: "",

    description: "",

    category: "Client follow-up",

    priority: "Medium",

    dueDate: dateOffset(0),

    assignee: "Spencer Ink",

    leadId: "",

    relatedType: "Lead",

    relatedId: initialLeads[0]?.id ?? "",

    attachments: [],
  }))

  const todayKey = dateKey(new Date())

  const openTasks = tasks.filter((task) => task.status !== "Done")

  const todayTasks = openTasks.filter((task) => task.dueDate === todayKey)

  const overdueTasks = openTasks.filter((task) => task.dueDate < todayKey)

  const completedTasks = tasks.filter((task) => task.status === "Done")

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()

    return tasks

      .filter((task) => {
        if (scope === "My tasks" && task.assignee !== "Spencer Ink")
          return false

        if (scope === "Due today" && task.dueDate !== todayKey) return false

        if (scope === "Completed" && task.status !== "Done") return false
        if (areaFilter !== "All areas" && task.relatedType !== areaFilter)
          return false

        if (
          scope !== "Completed" &&
          task.status === "Done" &&
          scope !== "All tasks"
        )
          return false

        if (assigneeFilter !== "Everyone" && task.assignee !== assigneeFilter)
          return false

        if (query) {
          const leadName =
            initialLeads.find((lead) => lead.id === task.leadId)?.name ?? ""

          const relationName = taskRelationName(task)

          const haystack =
            `${task.title} ${task.description} ${task.category} ${task.assignee} ${leadName} ${relationName} ${task.relatedType} ${task.attachments.map((file) => file.name).join(" ")}`.toLowerCase()

          if (!haystack.includes(query)) return false
        }

        return true
      })

      .sort((a, b) => {
        if (a.status === "Done" && b.status !== "Done") return 1

        if (b.status === "Done" && a.status !== "Done") return -1

        return a.dueDate.localeCompare(b.dueDate)
      })
  }, [tasks, scope, todayKey, assigneeFilter, areaFilter, search])

  const saveTasks = (nextTasks: StudioTask[]) => {
    setTasks(nextTasks)

    try {
      localStorage.setItem(taskStorageKey, JSON.stringify(nextTasks))

      setWarning("")
    } catch {
      setWarning(
        "Changes are visible now but could not be saved in this browser.",
      )
    }
  }

  const updateTaskStatus = (task: StudioTask, nextStatus: TaskStatus) => {
    const updated = { ...task, status: nextStatus }
    saveTasks(tasks.map((item) => (item.id === task.id ? updated : item)))
    if (activeTask?.id === task.id) setActiveTask(updated)
  }

  const cycleStatus = (task: StudioTask) => {
    const nextStatus: TaskStatus =
      task.status === "To do"
        ? "In progress"
        : task.status === "In progress"
          ? "Done"
          : "To do"
    updateTaskStatus(task, nextStatus)
  }

  const deleteTask = () => {
    if (!taskToDelete) return
    saveTasks(tasks.filter((task) => task.id !== taskToDelete.id))
    if (activeTask?.id === taskToDelete.id) setActiveTask(null)
    setTaskToDelete(null)
  }

  const addFilesToCollection = async (
    fileList: FileList | null,
    currentFiles: TaskAttachment[],
    onSuccess: (files: TaskAttachment[]) => void,
  ) => {
    const files = Array.from(fileList ?? [])
    if (!files.length) return
    setFileError("")

    if (currentFiles.length + files.length > maxAttachments) {
      setFileError(`A task can have up to ${maxAttachments} attachments.`)
      return
    }

    if (files.some((file) => !acceptedFileTypes.includes(file.type))) {
      setFileError("Choose a PDF, PNG, JPG, WEBP, or plain-text file.")
      return
    }

    if (files.some((file) => file.size > maxFileSize)) {
      setFileError("Each attachment must be 1 MB or smaller.")
      return
    }

    const nextSize =
      currentFiles.reduce((total, file) => total + file.size, 0) +
      files.reduce((total, file) => total + file.size, 0)
    if (nextSize > maxTaskAttachmentSize) {
      setFileError("Attachments for one task cannot exceed 2 MB.")
      return
    }

    setUploadingFile(true)
    try {
      const newAttachments = await Promise.all(
        files.map(async (file) => ({
          id: `attachment-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl: await readFileAsDataUrl(file),
        })),
      )
      onSuccess([...currentFiles, ...newAttachments])
    } catch (error) {
      setFileError(
        error instanceof Error
          ? error.message
          : "The selected file could not be uploaded.",
      )
    } finally {
      setUploadingFile(false)
    }
  }

  const handleDraftFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    void addFilesToCollection(input.files, draft.attachments, (attachments) =>
      setDraft((current) => ({ ...current, attachments })),
    )
    input.value = ""
  }

  const handleDetailFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const task = activeTask
    if (!task) return
    void addFilesToCollection(input.files, task.attachments, (attachments) => {
      const updated = { ...task, attachments }
      saveTasks(tasks.map((item) => (item.id === task.id ? updated : item)))
      setActiveTask(updated)
    })
    input.value = ""
  }

  const removeDraftAttachment = (attachmentId: string) => {
    setDraft((current) => ({
      ...current,
      attachments: current.attachments.filter(
        (file) => file.id !== attachmentId,
      ),
    }))
    setFileError("")
  }

  const removeDetailAttachment = (attachmentId: string) => {
    if (!activeTask) return
    const updated = {
      ...activeTask,
      attachments: activeTask.attachments.filter(
        (file) => file.id !== attachmentId,
      ),
    }
    saveTasks(tasks.map((item) => (item.id === activeTask.id ? updated : item)))
    setActiveTask(updated)
    setFileError("")
  }

  const handleCreateTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!draft.title.trim()) {
      setFormError("Add a short task title to continue.")

      return
    }

    if (!draft.relatedId) {
      setFormError("Choose the lead, artist, or studio area this task is for.")
      return
    }

    const task: StudioTask = {
      ...draft,

      id: `task-${Date.now()}`,

      title: draft.title.trim(),

      description: draft.description.trim(),

      status: "To do",
    }

    saveTasks([task, ...tasks])

    setShowCreateForm(false)

    setFormError("")

    setDraft({
      title: "",

      description: "",

      category: "Client follow-up",

      priority: "Medium",

      dueDate: dateOffset(0),

      assignee: "Spencer Ink",

      leadId: initialLeads[0]?.id ?? "",

      relatedType: "Lead",

      relatedId: initialLeads[0]?.id ?? "",

      attachments: [],
    })
    setFileError("")
  }

  const goToLead = (leadId: string) => {
    if (!leadId) return
    if (onNavigate) onNavigate("/leads")
    else window.location.href = "/leads"
  }

  const handleSidebarNavigate = (page: string) => {
    const routes: Record<string, string> = {
      Dashboard: "/",

      Leads: "/leads",

      Appointments: "/appointments",

      Tasks: "/tasks",

      "Tattoo Artist": "/artist",

      Artists: "/artist",

      Radar: "/radar",
    }
    const route = routes[page]
    if (route && route !== "/tasks") {
      if (onNavigate) onNavigate(route)
      else window.location.href = route
    }
  }

  const dueProgress = tasks.length
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0

  return (
    <div
      className="flex min-h-screen w-full bg-[#090E12] text-[#F1F2F4] antialiased"
      style={{ minHeight: "100dvh" }}
    >
      <StudioSidebar
        activePage="Tasks"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={handleSidebarNavigate}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between border-b border-[#1C2428] bg-[#090E12]/95 px-4 backdrop-blur sm:px-6">
          <button
            aria-label="Open navigation menu"
            className="flex size-8 items-center justify-center rounded-lg border border-[#252B2E] text-[#B4B9BF] md:hidden"
            onClick={() => setMobileMenuOpen(true)}
            type="button"
          >
            ☰
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#302414] text-[10px] font-bold text-[#F3BF64]">
              SN
            </span>
            <span className="hidden text-[10px] font-semibold text-[#F1F2F4] sm:inline">
              Studio workspace
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#F3BF64]">
                Studio workflow
              </p>
              <h1 className="mt-1 text-xl font-semibold text-[#F1F2F4] sm:text-2xl">
                Tasks
              </h1>
              <p className="mt-1 text-xs text-[#888F96]">
                Keep every client follow-up, artwork step, and studio detail
                moving.
              </p>
            </div>
            <button
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#E5B638] px-4 text-[10px] font-semibold text-[#172015] transition-colors hover:bg-[#F3BF64]"
              onClick={() => {
                setFormError("")
                setFileError("")
                setShowCreateForm(true)
              }}
              type="button"
            >
              <span className="text-base leading-none">+</span>
              New task
            </button>
          </div>

          {warning && (
            <div
              aria-live="polite"
              className="rounded-lg border border-[#F5A51B]/30 bg-[#3D301B]/40 px-3 py-2 text-[10px] text-[#F6D49A]"
              role="status"
            >
              {warning}
            </div>
          )}

          <section
            aria-label="Task overview"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              {
                label: "Open tasks",
                value: openTasks.length,
                note: "Across the studio",
                color: "text-[#F3BF64]",
                icon: "◷",
              },

              {
                label: "Due today",
                value: todayTasks.length,
                note: "Needs attention today",
                color: "text-[#F5A51B]",
                icon: "◎",
              },

              {
                label: "Overdue",
                value: overdueTasks.length,
                note: "Ready for a quick check-in",
                color: "text-[#FF858A]",
                icon: "!",
              },

              {
                label: "Completed",
                value: completedTasks.length,
                note: `${dueProgress}% of all tasks`,
                color: "text-[#75D9B3]",
                icon: "✓",
              },
            ].map((stat) => (
              <article
                className="flex items-center justify-between rounded-xl border border-[#252B2E] bg-[#0F1418] px-4 py-3"
                key={stat.label}
              >
                <div>
                  <p className="text-[10px] text-[#888F96]">{stat.label}</p>
                  <p className="mt-1 text-lg font-semibold text-[#F1F2F4]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[9px] text-[#6F777E]">
                    {stat.note}
                  </p>
                </div>
                <span
                  className={`flex size-9 items-center justify-center rounded-lg bg-[#171D21] text-lg ${stat.color}`}
                >
                  {stat.icon}
                </span>
              </article>
            ))}
          </section>

          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
            <section className="min-w-0 overflow-hidden rounded-xl border border-[#252B2E] bg-[#0F1418]">
              <div className="flex flex-col gap-3 border-b border-[#252B2E] p-4 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#F1F2F4]">
                      Work queue
                    </h2>
                    <p className="mt-1 text-[10px] text-[#888F96]">
                      {filteredTasks.length}{" "}
                      {filteredTasks.length === 1 ? "task" : "tasks"} in view
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="relative">
                      <span className="sr-only">Search tasks</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#707880]"
                      >
                        ⌕
                      </span>
                      <input
                        className="h-9 w-40 rounded-lg border border-[#343A3E] bg-[#090E12] pl-8 pr-3 text-[10px] text-[#D8DBDD] outline-none placeholder:text-[#6F777E] focus:border-[#F3BF64] sm:w-48"
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search tasks or leads"
                        value={search}
                      />
                    </label>
                    <label>
                      <span className="sr-only">Filter by artist</span>
                      <select
                        className="h-9 max-w-36 rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#B4B9BF] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setAssigneeFilter(event.target.value)
                        }
                        value={assigneeFilter}
                      >
                        <option>Everyone</option>
                        {artists.map((artist) => (
                          <option key={artist}>{artist}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
                <div
                  aria-label="Filter tasks"
                  className="flex gap-1 overflow-x-auto"
                  role="tablist"
                >
                  {scopes.map((item) => (
                    <button
                      aria-selected={scope === item}
                      className={`whitespace-nowrap rounded-md px-3 py-2 text-[10px] font-medium transition-colors ${
                        scope === item
                          ? "bg-[#302414] text-[#F3BF64]"
                          : "text-[#888F96] hover:bg-[#171D21] hover:text-[#D8DBDD]"
                      }`}
                      key={item}
                      onClick={() => setScope(item)}
                      role="tab"
                      type="button"
                    >
                      {item}
                      {item === "Due today" && todayTasks.length > 0 && (
                        <span className="ml-1.5 rounded-full bg-[#3D301B] px-1.5 py-0.5 text-[8px] text-[#F5A51B]">
                          {todayTasks.length}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-[#20272B] px-4 py-2.5 sm:px-5">
                <span className="shrink-0 text-[9px] text-[#777F86]">
                  Work area
                </span>
                <div className="flex gap-1 overflow-x-auto">
                  {([
                    "All areas",
                    "Lead",
                    "Artist",
                    "Studio",
                  ] as TaskArea[]).map((area) => (
                    <button
                      aria-pressed={areaFilter === area}
                      className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[9px] transition-colors ${
                        areaFilter === area
                          ? "border-[#90703E]/70 bg-[#302414] text-[#F3BF64]"
                          : "border-transparent text-[#888F96] hover:border-[#343A3E] hover:text-[#D8DBDD]"
                      }`}
                      key={area}
                      onClick={() => setAreaFilter(area)}
                      type="button"
                    >
                      {area === "All areas" ? area : `${area} related`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#20272B]">
                {filteredTasks.map((task) => {
                  const linkedLead = initialLeads.find(
                    (lead) => lead.id === task.leadId,
                  )

                  const dueLabel = getDueLabel(task.dueDate)

                  return (
                    <article
                      className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-[#11181C] sm:flex-row sm:items-center sm:px-5"
                      key={task.id}
                    >
                      <button
                        aria-label={`${
                          task.status === "Done" ? "Reopen" : "Mark"
                        } task: ${task.title}`}
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          task.status === "Done"
                            ? "border-[#23865C] bg-[#123E2D] text-[#BDE3D2]"
                            : "border-[#52575B] text-transparent hover:border-[#F3BF64] hover:text-[#F3BF64]"
                        }`}
                        onClick={() =>
                          updateTaskStatus(
                            task,
                            task.status === "Done" ? "To do" : "Done",
                          )
                        }
                        type="button"
                      >
                        ✓
                      </button>
                      <button
                        className="min-w-0 flex-1 text-left"
                        onClick={() => setActiveTask(task)}
                        type="button"
                      >
                        <span
                          className={`block truncate text-xs font-medium ${
                            task.status === "Done"
                              ? "text-[#888F96] line-through"
                              : "text-[#E4E6E7]"
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="mt-1 block truncate text-[10px] text-[#777F86]">
                          {task.description || task.category}
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-2 text-[9px]">
                          <span className={categoryStyles[task.category]}>
                            {task.category}
                          </span>
                          <span className="text-[#41474C]">·</span>
                          <span
                            className={
                              task.relatedType === "Lead"
                                ? "text-[#75D9B3]"
                                : task.relatedType === "Artist"
                                  ? "text-[#C4A5F5]"
                                  : "text-[#7CBAFF]"
                            }
                          >
                            {task.relatedType}: {taskRelationName(task)}
                          </span>
                          {linkedLead && task.relatedType !== "Lead" && (
                            <>
                              <span className="text-[#41474C]">·</span>
                              <span className="text-[#B4B9BF]">
                                {linkedLead.name}
                              </span>
                            </>
                          )}
                          {task.attachments.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[#888F96]">
                              <span aria-hidden="true">⌁</span>
                              {task.attachments.length}
                            </span>
                          )}
                        </span>
                      </button>
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <span
                          className={`rounded-full px-2 py-1 text-[8px] font-semibold ${priorityStyles[task.priority]}`}
                        >
                          {task.priority}
                        </span>
                        <button
                          aria-label={`Change ${task.title} status, currently ${task.status}`}
                          className={`rounded-full border px-2.5 py-1 text-[9px] font-medium ${statusStyles[task.status]}`}
                          onClick={() => cycleStatus(task)}
                          type="button"
                        >
                          {task.status}
                        </button>
                        <span
                          className={`min-w-[58px] text-right text-[9px] ${
                            dueLabel === "Overdue"
                              ? "font-semibold text-[#FF858A]"
                              : dueLabel === "Today"
                                ? "text-[#F5A51B]"
                                : "text-[#888F96]"
                          }`}
                        >
                          {dueLabel === "Overdue" && (
                            <span className="mr-1">!</span>
                          )}
                          {dueLabel === "Overdue"
                            ? formatDueDate(task.dueDate)
                            : dueLabel}
                        </span>
                        <span
                          aria-label={`Assigned to ${task.assignee}`}
                          className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#3A4248] bg-[#1A2024] text-[8px] font-semibold text-[#D8DBDD]"
                          title={task.assignee}
                        >
                          {initials(task.assignee)}
                        </span>
                        <button
                          aria-label={`Delete task: ${task.title}`}
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#777F86] transition-colors hover:border-[#E6444D]/30 hover:bg-[#E6444D]/10 hover:text-[#FF858A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6444D]"
                          onClick={() => setTaskToDelete(task)}
                          title="Delete task"
                          type="button"
                        >
                          <Trash2
                            aria-hidden="true"
                            size={15}
                            strokeWidth={1.8}
                          />
                        </button>
                      </div>
                    </article>
                  )
                })}
                {filteredTasks.length === 0 && (
                  <div className="px-5 py-12 text-center">
                    <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-[#171D21] text-lg text-[#F3BF64]">
                      ✓
                    </span>
                    <p className="mt-3 text-xs font-medium text-[#D8DBDD]">
                      Nothing in this view
                    </p>
                    <p className="mt-1 text-[10px] text-[#777F86]">
                      Try another filter or create a new task.
                    </p>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252B2E] px-4 py-3 text-[9px] text-[#777F86] sm:px-5">
                <span>Tasks are saved in this browser.</span>
                <span>Click a task to view details.</span>
              </div>
            </section>

            <aside className="space-y-4">
              <section className="overflow-hidden rounded-xl border border-[#252B2E] bg-[#0F1418]">
                <div className="flex items-center justify-between border-b border-[#252B2E] px-4 py-3.5">
                  <div>
                    <h2 className="text-xs font-semibold text-[#F1F2F4]">
                      Today at the studio
                    </h2>
                    <p className="mt-1 text-[9px] text-[#888F96]">
                      {new Date().toLocaleDateString("en-GB", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </p>
                  </div>
                  <span className="rounded-md bg-[#3D301B]/70 px-2 py-1 text-[9px] font-semibold text-[#F5A51B]">
                    {todayTasks.length} due
                  </span>
                </div>
                <div className="space-y-1 p-2">
                  {todayTasks.length > 0 ? (
                    todayTasks.map((task) => (
                      <button
                        className="flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-[#171D21]"
                        key={task.id}
                        onClick={() => setActiveTask(task)}
                        type="button"
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#F3BF64]" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[10px] font-medium text-[#D8DBDD]">
                            {task.title}
                          </span>
                          <span className="mt-1 block text-[9px] text-[#777F86]">
                            {task.assignee}
                          </span>
                        </span>
                        <span className="text-[9px] text-[#888F96]">Today</span>
                      </button>
                    ))
                  ) : (
                    <p className="px-2.5 py-5 text-center text-[10px] text-[#777F86]">
                      You’re clear for today. Nice work.
                    </p>
                  )}
                </div>
              </section>

              <section className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#888F96]">
                      Studio momentum
                    </p>
                    <p className="mt-2 text-xl font-semibold text-[#F1F2F4]">
                      {dueProgress}
                      <span className="ml-0.5 text-xs text-[#888F96]">%</span>
                    </p>
                    <p className="mt-1 text-[9px] text-[#888F96]">
                      of your tasks are complete
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-lg bg-[#123E2D] text-[#75D9B3]">
                    ↗
                  </span>
                </div>
                <div
                  aria-label={`${dueProgress}% complete`}
                  className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#252B2E]"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#23865C] to-[#75D9B3] transition-all"
                    style={{ width: `${dueProgress}%` }}
                  />
                </div>
                <p className="mt-2 text-[9px] text-[#6F777E]">
                  {completedTasks.length} completed · {openTasks.length} still
                  open
                </p>
              </section>

              <section className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-[#302414] text-sm text-[#F3BF64]">
                    ✦
                  </span>
                  <h2 className="text-xs font-semibold text-[#F1F2F4]">
                    A smooth handoff
                  </h2>
                </div>
                <p className="mt-3 text-[10px] leading-relaxed text-[#888F96]">
                  Link a task to a lead so the next studio touchpoint stays
                  connected to the client journey.
                </p>
                <button
                  className="mt-3 text-[10px] font-medium text-[#F3BF64] transition-colors hover:text-[#F6D49A]"
                  onClick={() => onNavigate?.("/leads")}
                  type="button"
                >
                  Browse leads <span aria-hidden="true">↗</span>
                </button>
              </section>
            </aside>
          </div>
        </main>
      </div>

      {(showCreateForm || activeTask) && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <button
            aria-label="Close task panel"
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => {
              setShowCreateForm(false)

              setActiveTask(null)

              setFormError("")
            }}
            type="button"
          />
          <section
            aria-label={showCreateForm ? "Create task" : "Task details"}
            aria-modal="true"
            className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-[#2A3034] bg-[#0F1418] shadow-2xl"
            role="dialog"
          >
            <header className="flex items-start justify-between border-b border-[#252B2E] px-5 py-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                  {showCreateForm ? "Studio workflow" : activeTask?.category}
                </p>
                <h2 className="mt-1 text-sm font-semibold text-[#F1F2F4]">
                  {showCreateForm ? "Create a task" : "Task details"}
                </h2>
              </div>
              <button
                aria-label="Close task panel"
                className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-[#B4B9BF] hover:text-white"
                onClick={() => {
                  setShowCreateForm(false)

                  setActiveTask(null)

                  setFormError("")
                }}
                type="button"
              >
                ×
              </button>
            </header>

            {showCreateForm ? (
              <form
                className="flex flex-1 flex-col overflow-y-auto"
                onSubmit={handleCreateTask}
              >
                <div className="flex-1 space-y-4 p-5">
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                      Task title <span className="text-[#F3BF64]">*</span>
                    </span>
                    <input
                      autoFocus
                      className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none placeholder:text-[#626A71] focus:border-[#F3BF64]"
                      onChange={(event) =>
                        setDraft({ ...draft, title: event.target.value })
                      }
                      placeholder="What needs to get done?"
                      value={draft.title}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                      Notes
                    </span>
                    <textarea
                      className="min-h-24 w-full resize-y rounded-lg border border-[#343A3E] bg-[#090E12] px-3 py-2.5 text-xs text-[#F1F2F4] outline-none placeholder:text-[#626A71] focus:border-[#F3BF64]"
                      onChange={(event) =>
                        setDraft({ ...draft, description: event.target.value })
                      }
                      placeholder="Add context for the person picking this up"
                      value={draft.description}
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Category
                      </span>
                      <select
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            category: event.target.value as TaskCategory,
                          })
                        }
                        value={draft.category}
                      >
                        {([
                          "Client follow-up",
                          "Artwork",
                          "Studio",
                          "Admin",
                        ] as TaskCategory[]).map((category) => (
                          <option key={category}>{category}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Priority
                      </span>
                      <select
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            priority: event.target.value as TaskPriority,
                          })
                        }
                        value={draft.priority}
                      >
                        {(["Low", "Medium", "High"] as TaskPriority[]).map(
                          (priority) => (
                            <option key={priority}>{priority}</option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Related area
                      </span>
                      <select
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) => {
                          const relatedType = event.target
                            .value as StudioTask["relatedType"]
                          const relatedId =
                            relatedType === "Lead"
                              ? (initialLeads[0]?.id ?? "")
                              : relatedType === "Artist"
                                ? draft.assignee
                                : studioAreas[0]
                          setDraft((current) => ({
                            ...current,
                            relatedType,
                            relatedId,
                            category:
                              relatedType === "Studio"
                                ? "Studio"
                                : relatedType === "Lead"
                                  ? "Client follow-up"
                                  : "Artwork",
                            leadId:
                              relatedType === "Lead"
                                ? relatedId
                                : current.leadId,
                          }))
                        }}
                        value={draft.relatedType}
                      >
                        <option value="Lead">Lead</option>
                        <option value="Artist">Artist</option>
                        <option value="Studio">Studio operations</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Related record
                      </span>
                      <select
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) => {
                          const relatedId = event.target.value
                          setDraft((current) => ({
                            ...current,
                            relatedId,
                            leadId:
                              current.relatedType === "Lead"
                                ? relatedId
                                : current.leadId,
                            assignee:
                              current.relatedType === "Artist"
                                ? relatedId
                                : current.assignee,
                          }))
                        }}
                        required
                        value={draft.relatedId}
                      >
                        {draft.relatedType === "Lead" &&
                          initialLeads.map((lead) => (
                            <option key={lead.id} value={lead.id}>
                              {lead.name} · {lead.id}
                            </option>
                          ))}
                        {draft.relatedType === "Artist" &&
                          artists.map((artist) => (
                            <option key={artist} value={artist}>
                              {artist}
                            </option>
                          ))}
                        {draft.relatedType === "Studio" &&
                          studioAreas.map((area) => (
                            <option key={area} value={area}>
                              {area}
                            </option>
                          ))}
                      </select>
                    </label>
                  </div>
                  {draft.relatedType !== "Lead" && (
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Related lead{" "}
                        <span className="text-[#6F777E]">(optional)</span>
                      </span>
                      <select
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            leadId: event.target.value,
                          }))
                        }
                        value={draft.leadId}
                      >
                        <option value="">No linked lead</option>
                        {initialLeads.map((lead) => (
                          <option key={lead.id} value={lead.id}>
                            {lead.name} · {lead.interest}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Due date
                      </span>
                      <input
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setDraft({ ...draft, dueDate: event.target.value })
                        }
                        type="date"
                        value={draft.dueDate}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                        Assign to
                      </span>
                      <select
                        className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setDraft({ ...draft, assignee: event.target.value })
                        }
                        value={draft.assignee}
                      >
                        {artists.map((artist) => (
                          <option key={artist}>{artist}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <section className="rounded-xl border border-[#252B2E] bg-[#0B1013] p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-medium text-[#D8DBDD]">
                          Task files
                        </p>
                        <p className="mt-1 text-[9px] leading-relaxed text-[#777F86]">
                          Add a design reference, consent PDF, or studio
                          document.
                        </p>
                      </div>
                      <label className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border border-[#343A3E] px-2.5 text-[9px] font-medium text-[#F3BF64] transition-colors hover:border-[#F3BF64]/60">
                        {uploadingFile ? "Adding…" : "＋ Attach"}
                        <input
                          accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain"
                          className="sr-only"
                          disabled={uploadingFile}
                          multiple
                          onChange={handleDraftFiles}
                          type="file"
                        />
                      </label>
                    </div>
                    <p className="mt-2 text-[8px] text-[#626A71]">
                      PDF, JPG, PNG, WEBP, TXT · max 1 MB per file, 2 MB total
                    </p>
                    {draft.attachments.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {draft.attachments.map((file) => (
                          <div
                            className="flex items-center gap-2 rounded-lg border border-[#252B2E] bg-[#0F1418] p-2"
                            key={file.id}
                          >
                            {file.type.startsWith("image/") ? (
                              <img
                                alt=""
                                className="size-8 rounded object-cover"
                                src={file.dataUrl}
                              />
                            ) : (
                              <span className="flex size-8 items-center justify-center rounded bg-[#3D301B]/70 text-[8px] font-bold text-[#F3BF64]">
                                {file.type === "application/pdf"
                                  ? "PDF"
                                  : "TXT"}
                              </span>
                            )}
                            <span className="min-w-0 flex-1 truncate text-[9px] text-[#D8DBDD]">
                              {file.name}
                              <span className="ml-1.5 text-[#777F86]">
                                {formatFileSize(file.size)}
                              </span>
                            </span>
                            <button
                              aria-label={`Remove ${file.name}`}
                              className="flex size-6 items-center justify-center rounded text-[#888F96] hover:bg-[#252B2E] hover:text-[#FF858A]"
                              onClick={() => removeDraftAttachment(file.id)}
                              type="button"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                  {fileError && (
                    <p className="text-[10px] text-[#FF858A]" role="alert">
                      {fileError}
                    </p>
                  )}
                  {formError && (
                    <p className="text-[10px] text-[#FF858A]" role="alert">
                      {formError}
                    </p>
                  )}
                </div>
                <footer className="flex gap-2 border-t border-[#252B2E] p-4">
                  <button
                    className="h-10 flex-1 rounded-lg border border-[#343A3E] text-[10px] font-medium text-[#B4B9BF] hover:bg-[#171D21]"
                    onClick={() => setShowCreateForm(false)}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button
                    className="h-10 flex-1 rounded-lg bg-[#E5B638] text-[10px] font-semibold text-[#172015] hover:bg-[#F3BF64]"
                    disabled={uploadingFile}
                    type="submit"
                  >
                    Save task
                  </button>
                </footer>
              </form>
            ) : activeTask ? (
              <>
                <div className="flex-1 space-y-5 overflow-y-auto p-5">
                  <input
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain"
                    className="sr-only"
                    multiple
                    onChange={handleDetailFiles}
                    ref={detailFileInput}
                    type="file"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[9px] font-medium ${statusStyles[activeTask.status]}`}
                      >
                        {activeTask.status}
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-[8px] font-semibold ${priorityStyles[activeTask.priority]}`}
                      >
                        {activeTask.priority} priority
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-[#F1F2F4]">
                      {activeTask.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#888F96]">
                      {activeTask.description ||
                        "No additional notes for this task."}
                    </p>
                  </div>
                  <div className="space-y-3 rounded-xl border border-[#252B2E] bg-[#0B1013] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] text-[#888F96]">
                        Due date
                      </span>
                      <span className="text-[10px] font-medium text-[#E4E6E7]">
                        {formatDueDate(activeTask.dueDate)} ·{" "}
                        {getDueLabel(activeTask.dueDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] text-[#888F96]">
                        Assigned to
                      </span>
                      <span className="inline-flex items-center gap-2 text-[10px] font-medium text-[#E4E6E7]">
                        <span className="flex size-6 items-center justify-center rounded-full bg-[#1A2024] text-[8px]">
                          {initials(activeTask.assignee)}
                        </span>
                        {activeTask.assignee}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] text-[#888F96]">
                        Category
                      </span>
                      <span
                        className={`text-[10px] font-medium ${categoryStyles[activeTask.category]}`}
                      >
                        {activeTask.category}
                      </span>
                    </div>
                  </div>
                  <section className="rounded-xl border border-[#252B2E] bg-[#0B1013] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#888F96]">
                          Related {activeTask.relatedType.toLowerCase()}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#E4E6E7]">
                          {taskRelationName(activeTask)}
                        </p>
                      </div>
                      {activeTask.relatedType === "Lead" ? (
                        <span className="rounded-full bg-[#123E2D] px-2 py-1 text-[8px] text-[#BDE3D2]">
                          {activeTask.relatedId}
                        </span>
                      ) : activeTask.relatedType === "Artist" ? (
                        <span className="flex size-8 items-center justify-center rounded-full bg-[#302414] text-[9px] font-semibold text-[#F3BF64]">
                          {initials(activeTask.relatedId)}
                        </span>
                      ) : (
                        <span className="flex size-8 items-center justify-center rounded-lg bg-[#101D29] text-sm text-[#7CBAFF]">
                          ◈
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[9px] leading-relaxed text-[#777F86]">
                      {activeTask.relatedType === "Lead"
                        ? "Client enquiry and project follow-up"
                        : activeTask.relatedType === "Artist"
                          ? "Artist profile and studio responsibilities"
                          : "Shared studio operations and resources"}
                    </p>
                    {activeTask.relatedType === "Lead" && (
                      <button
                        className="mt-3 text-[10px] font-medium text-[#F3BF64] hover:text-[#F6D49A]"
                        onClick={() => goToLead(activeTask.relatedId)}
                        type="button"
                      >
                        Open lead list <span aria-hidden="true">↗</span>
                      </button>
                    )}
                    {activeTask.relatedType === "Artist" && (
                      <button
                        className="mt-3 text-[10px] font-medium text-[#F3BF64] hover:text-[#F6D49A]"
                        onClick={() => {
                          if (onNavigate) onNavigate("/artist")
                          else window.location.href = "/artist"
                        }}
                        type="button"
                      >
                        Open artist workspace <span aria-hidden="true">↗</span>
                      </button>
                    )}
                  </section>
                  {activeTask.leadId &&
                    activeTask.relatedType !== "Lead" &&
                    (() => {
                      const lead = initialLeads.find(
                        (item) => item.id === activeTask.leadId,
                      )

                      return lead ? (
                        <div className="rounded-xl border border-[#252B2E] bg-[#0B1013] p-4">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#888F96]">
                            Linked lead
                          </p>
                          <div className="mt-3 flex items-center gap-3">
                            <img
                              alt=""
                              className="size-9 rounded-full object-cover"
                              src={lead.avatar}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-[#F1F2F4]">
                                {lead.name}
                              </p>
                              <p className="mt-1 truncate text-[9px] text-[#888F96]">
                                {lead.interest} · {lead.id}
                              </p>
                            </div>
                          </div>
                          <button
                            className="mt-4 text-[10px] font-medium text-[#F3BF64] hover:text-[#F6D49A]"
                            onClick={() => goToLead(lead.id)}
                            type="button"
                          >
                            Open lead list <span aria-hidden="true">↗</span>
                          </button>
                        </div>
                      ) : null
                    })()}
                  <section className="rounded-xl border border-[#252B2E] bg-[#0B1013] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-[10px] font-semibold text-[#D8DBDD]">
                          Files & references
                        </h3>
                        <p className="mt-1 text-[9px] text-[#777F86]">
                          Attach sketches, consent forms, or studio documents.
                        </p>
                      </div>
                      <button
                        className="shrink-0 rounded-lg border border-[#343A3E] px-2.5 py-1.5 text-[9px] font-medium text-[#F3BF64] transition-colors hover:border-[#F3BF64]/60 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={
                          uploadingFile ||
                          activeTask.attachments.length >= maxAttachments
                        }
                        onClick={() => detailFileInput.current?.click()}
                        type="button"
                      >
                        {uploadingFile ? "Adding…" : "＋ Attach file"}
                      </button>
                    </div>
                    {activeTask.attachments.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        {activeTask.attachments.map((file) => (
                          <div
                            className="flex items-center gap-2 rounded-lg border border-[#252B2E] bg-[#0F1418] p-2"
                            key={file.id}
                          >
                            {file.type.startsWith("image/") ? (
                              <img
                                alt=""
                                className="size-9 rounded object-cover"
                                src={file.dataUrl}
                              />
                            ) : (
                              <span className="flex size-9 items-center justify-center rounded bg-[#3D301B]/70 text-[8px] font-bold text-[#F3BF64]">
                                {file.type === "application/pdf"
                                  ? "PDF"
                                  : "TXT"}
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[9px] font-medium text-[#D8DBDD]">
                                {file.name}
                              </span>
                              <span className="mt-0.5 block text-[8px] text-[#777F86]">
                                {formatFileSize(file.size)}
                              </span>
                            </span>
                            <a
                              className="rounded px-1.5 py-1 text-[9px] text-[#75D9B3] hover:bg-[#123E2D]/50"
                              download={file.name}
                              href={file.dataUrl}
                              title={`Download ${file.name}`}
                            >
                              Download
                            </a>
                            <button
                              aria-label={`Remove ${file.name}`}
                              className="flex size-6 items-center justify-center rounded text-[#888F96] hover:bg-[#252B2E] hover:text-[#FF858A]"
                              onClick={() => removeDetailAttachment(file.id)}
                              type="button"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-lg border border-dashed border-[#343A3E] px-3 py-5 text-center text-[9px] text-[#777F86]">
                        No files attached yet
                      </div>
                    )}
                    {fileError && (
                      <p
                        className="mt-2 text-[9px] text-[#FF858A]"
                        role="alert"
                      >
                        {fileError}
                      </p>
                    )}
                    <p className="mt-2 text-[8px] text-[#626A71]">
                      PDF, JPG, PNG, WEBP, TXT · max 1 MB per file, 2 MB total.
                      Files stay in this browser.
                    </p>
                  </section>
                </div>
                <footer className="flex gap-2 border-t border-[#252B2E] p-4">
                  <button
                    aria-label={`Delete task: ${activeTask.title}`}
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#E6444D]/25 text-[#FF858A] transition-colors hover:border-[#E6444D]/50 hover:bg-[#E6444D]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6444D]"
                    onClick={() => setTaskToDelete(activeTask)}
                    title="Delete task"
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={16} strokeWidth={1.8} />
                  </button>
                  <button
                    className="h-10 flex-1 rounded-lg border border-[#343A3E] text-[10px] font-medium text-[#B4B9BF] hover:bg-[#171D21]"
                    onClick={() => setActiveTask(null)}
                    type="button"
                  >
                    Close
                  </button>
                  <button
                    className="h-10 flex-1 rounded-lg bg-[#E5B638] text-[10px] font-semibold text-[#172015] hover:bg-[#F3BF64]"
                    onClick={() => cycleStatus(activeTask)}
                    type="button"
                  >
                    {activeTask.status === "Done"
                      ? "Reopen task"
                      : activeTask.status === "To do"
                        ? "Start task"
                        : "Mark complete"}
                  </button>
                </footer>
              </>
            ) : null}
          </section>
        </div>
      )}
      {taskToDelete && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setTaskToDelete(null)
          }}
        >
          <section
            aria-labelledby="delete-task-title"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl border border-[#E6444D]/25 bg-[#0F1418] p-5 shadow-2xl"
            role="alertdialog"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E6444D]/25 bg-[#E6444D]/10 text-[#FF858A]">
                <Trash2 aria-hidden="true" size={18} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <h2
                  className="text-sm font-semibold text-[#F1F2F4]"
                  id="delete-task-title"
                >
                  Delete this task?
                </h2>
                <p className="mt-1 break-words text-xs font-medium text-[#D8DBDD]">
                  {taskToDelete.title}
                </p>
                <p className="mt-2 text-[10px] leading-relaxed text-[#888F96]">
                  This permanently removes the task and its attached files from
                  this browser.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="h-9 rounded-lg border border-[#343A3E] px-3 text-[10px] font-medium text-[#B4B9BF] transition-colors hover:bg-[#171D21]"
                onClick={() => setTaskToDelete(null)}
                type="button"
              >
                Keep task
              </button>
              <button
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#8F2931] px-3 text-[10px] font-semibold text-white transition-colors hover:bg-[#A8333D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF858A]"
                onClick={deleteTask}
                type="button"
              >
                <Trash2 aria-hidden="true" size={13} strokeWidth={2} />
                Delete task
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
