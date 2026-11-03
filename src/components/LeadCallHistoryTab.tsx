import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clipboard,
  Clock3,
  Copy,
  Download,
  FileText,
  Pause,
  PhoneCall,
  Play,
  Plus,
  Search,
  X,
} from "lucide-react"

import { useEffect, useMemo, useState } from "react"

// Design tokens: canvas #090e12, panel #0f1418, text #f1f2f4/#b4b9bf/#888f96,

// accent #f3bf64, success #75d9b3, danger #f87171, radius 12/8/full, spacing 4/8/12/16/24.

export type CallHistoryItem = {
  id: string

  direction: "outbound" | "inbound" | "missed"

  fromNumber: string

  toNumber: string

  duration: number

  status: "completed" | "missed" | "failed" | "no answer"

  hasRecording: boolean

  recordingUrl?: string

  notes?: string

  agentName: string

  createdAt: string

  updatedAt: string
}

type LeadCallHistoryTabProps = {
  calls: CallHistoryItem[]

  onToast: (message: string) => void

  isLoading?: boolean

  error?: string | null

  onRetry?: () => void
}

type Filter = "all" | "inbound" | "outbound" | "missed"
type CallGroup = { label: string; calls: CallHistoryItem[] }

const filterLabels: Record<Filter, string> = {
  all: "All",

  inbound: "Inbound",

  outbound: "Outbound",

  missed: "Missed",
}

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`

  const minutes = Math.floor(seconds / 60)

  const remainder = seconds % 60

  if (minutes < 60)
    return remainder ? `${minutes}m ${remainder}s` : `${minutes}m`

  const hours = Math.floor(minutes / 60)

  const remainingMinutes = minutes % 60

  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`
}

function formatTime(value: string) {
  return value.split(" ")[1] ?? value
}

function getDayLabel(value: string, index: number) {
  const date = value.split(" ")[0]

  if (index === 0) return "Today"

  if (index === 1) return "Yesterday"

  const [year, month, day] = date.split("-")

  return `${day}.${month}.${year}`
}

function getDirectionLabel(call: CallHistoryItem) {
  if (call.direction === "missed") return "Missed call"

  return call.direction === "outbound" ? "Outbound call" : "Inbound call"
}

function getDirectionStyles(call: CallHistoryItem) {
  if (call.direction === "missed") {
    return {
      icon: "border-[#653538] bg-[#2b181b] text-[#f87171]",

      text: "text-[#f87171]",
    }
  }

  if (call.direction === "outbound") {
    return {
      icon: "border-[#72552a] bg-[#2a2114] text-[#f3bf64]",

      text: "text-[#f3bf64]",
    }
  }

  return {
    icon: "border-[#285541] bg-[#15271f] text-[#75d9b3]",

    text: "text-[#75d9b3]",
  }
}

function getStatusStyles(status: CallHistoryItem["status"]) {
  if (status === "completed") return "bg-[#123e2d] text-[#75d9b3]"

  if (status === "missed" || status === "no answer") {
    return "bg-[#2b181b] text-[#f87171]"
  }

  return "bg-[#2a2114] text-[#f3bf64]"
}

function CallSkeleton() {
  return (
    <div className="animate-pulse border-b border-white/[0.07] px-1 py-4">
      <div className="flex items-center gap-3">
        <div className="size-8 rounded-full bg-white/[0.08]" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-36 rounded bg-white/[0.08]" />
          <div className="h-2.5 w-56 rounded bg-white/[0.06]" />
        </div>
        <div className="h-3 w-12 rounded bg-white/[0.08]" />
      </div>
    </div>
  )
}

function AudioPlayer({
  call,

  onToast,
}: {
  call: CallHistoryItem

  onToast: (message: string) => void
}) {
  const [isPlaying, setIsPlaying] = useState(false)

  const [progress, setProgress] = useState(0)

  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    if (!isPlaying) return

    const timer = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 100) {
          setIsPlaying(false)

          return 100
        }

        return current + 1
      })
    }, 500 / speed)

    return () => window.clearInterval(timer)
  }, [isPlaying, speed])

  const cycleSpeed = () => {
    setSpeed((current) => (current === 1 ? 1.5 : current === 1.5 ? 2 : 1))
  }

  return (
    <div className="mt-5 border-t border-white/[0.08] pt-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#b4b9bf]">
          <PhoneCall className="text-[#f3bf64]" size={12} />
          Call recording
        </span>
        <span className="text-[10px] text-[#666e75]">
          {formatDuration(call.duration)}
        </span>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <button
          aria-label={isPlaying ? "Pause recording" : "Play recording"}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f3bf64] text-[#15171b] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
          onClick={() => setIsPlaying((current) => !current)}
          type="button"
        >
          {isPlaying ? (
            <Pause size={14} />
          ) : (
            <Play className="ml-0.5" size={14} />
          )}
        </button>
        <span className="w-9 shrink-0 text-[11px] tabular-nums text-[#b4b9bf]">
          {formatDuration(Math.round((call.duration * progress) / 100))}
        </span>
        <div className="relative order-3 h-1.5 w-full flex-1 rounded-full bg-white/[0.10] sm:order-none sm:min-w-[120px]">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[#f3bf64]"
            style={{ width: `${progress}%` }}
          />
          <input
            aria-label="Recording progress"
            className="absolute inset-[-7px_0] h-5 w-full cursor-pointer opacity-0"
            max="100"
            min="0"
            onChange={(event) => setProgress(Number(event.target.value))}
            type="range"
            value={progress}
          />
        </div>
        <span className="order-2 w-9 shrink-0 text-right text-[11px] tabular-nums text-[#888f96] sm:order-none">
          {formatDuration(call.duration)}
        </span>
        <button
          className="order-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-[#b4b9bf] transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] sm:order-none"
          onClick={cycleSpeed}
          type="button"
        >
          {speed}x
        </button>
        {call.recordingUrl && (
          <a
            aria-label="Download recording"
            className="order-1 flex size-7 items-center justify-center rounded-lg text-[#888f96] transition hover:bg-white/[0.06] hover:text-[#f3bf64] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] sm:order-none"
            href={call.recordingUrl}
            onClick={() => onToast("Opening call recording")}
            rel="noreferrer"
            target="_blank"
          >
            <Download size={14} />
          </a>
        )}
      </div>
    </div>
  )
}

export default function LeadCallHistoryTab({
  calls,

  onToast,

  isLoading = false,

  error = null,

  onRetry,
}: LeadCallHistoryTabProps) {
  const [filter, setFilter] = useState<Filter>("all")

  const [query, setQuery] = useState("")

  const [expandedId, setExpandedId] = useState<string | null>(null)

  const [copied, setCopied] = useState<string | null>(null)

  const completedCalls = calls.filter(
    (call) => call.status === "completed",
  ).length

  const missedCalls = calls.filter(
    (call) =>
      call.direction === "missed" ||
      call.status === "missed" ||
      call.status === "no answer",
  ).length

  const talkTime = calls.reduce((sum, call) => sum + call.duration, 0)

  const visibleCalls = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return calls.filter((call) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "missed"
          ? call.direction === "missed" ||
            call.status === "missed" ||
            call.status === "no answer"
          : call.direction === filter)

      const matchesQuery =
        !normalizedQuery ||
        [call.fromNumber, call.toNumber, call.agentName, call.notes ?? ""]

          .join(" ")

          .toLowerCase()

          .includes(normalizedQuery)

      return matchesFilter && matchesQuery
    })
  }, [calls, filter, query])

  const groupedCalls = useMemo(() => {
    const groups: CallGroup[] = []

    visibleCalls.forEach((call) => {
      const date = call.createdAt.split(" ")[0]

      const existing = groups.find((group) =>
        group.calls[0]?.createdAt.startsWith(date),
      )

      if (existing) existing.calls.push(call)
      else
        groups.push({
          label: getDayLabel(call.createdAt, groups.length),
          calls: [call],
        })
    })

    return groups
  }, [visibleCalls])

  const copyNumber = async (number: string) => {
    try {
      await navigator.clipboard.writeText(number)

      setCopied(number)

      onToast("Phone number copied")

      window.setTimeout(() => setCopied(null), 1500)
    } catch {
      onToast("Could not copy phone number")
    }
  }

  return (
    <div className="flex min-w-0 flex-col overflow-hidden px-3 py-4 sm:px-6 sm:py-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <PhoneCall className="text-[#f3bf64]" size={17} />
            <h3 className="text-sm font-bold text-white">Call history</h3>
          </div>
          <p className="mt-1 text-[11px] text-[#888f96]">
            Review conversations, outcomes, and recordings for this lead.
          </p>
        </div>
        <button
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/[0.10] px-3 py-2 text-[11px] font-semibold text-[#b4b9bf] transition hover:border-[#f3bf64]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
          onClick={() => onToast("Log a call")}
          type="button"
        >
          <Plus size={14} />
          Log a call
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-b border-white/[0.08] pb-5 sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
        {[
          ["Total calls", calls.length],

          ["Completed", completedCalls],

          ["Missed", missedCalls],

          ["Talk time", formatDuration(talkTime)],
        ].map(([label, value]) => (
          <div className="min-w-0 sm:min-w-[78px]" key={label}>
            <p className="text-[11px] text-[#888f96]">{label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-white">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-col gap-3 border-b border-white/[0.08] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full items-center overflow-x-auto rounded-lg bg-white/[0.05] p-0.5">
          {(Object.keys(filterLabels) as Filter[]).map((value) => (
            <button
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition ${
                filter === value
                  ? "bg-[#2a2114] text-[#f3bf64]"
                  : "text-[#888f96] hover:text-[#f1f2f4]"
              }`}
              key={value}
              onClick={() => setFilter(value)}
              type="button"
            >
              {filterLabels[value]}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-[220px]">
          <Search
            className="absolute left-2.5 top-2.5 text-[#666e75]"
            size={14}
          />
          <input
            aria-label="Search calls"
            className="h-9 w-full rounded-lg border border-white/[0.10] bg-transparent pl-8 pr-8 text-xs text-white outline-none placeholder:text-[#666e75] focus:border-[#f3bf64]/70"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search calls"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear search"
              className="absolute right-2 top-2 text-[#888f96] hover:text-white"
              onClick={() => setQuery("")}
              type="button"
            >
              <X size={14} />
            </button>
          )}
        </label>
      </div>

      {isLoading ? (
        <div
          aria-label="Loading calls"
          className="divide-y divide-white/[0.07]"
        >
          <CallSkeleton />
          <CallSkeleton />
          <CallSkeleton />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center py-14 text-center">
          <div className="flex size-9 items-center justify-center rounded-full bg-[#2b181b] text-[#f87171]">
            <X size={16} />
          </div>
          <p className="mt-3 text-sm font-semibold text-white">
            Could not load calls
          </p>
          <p className="mt-1 max-w-xs text-xs text-[#888f96]">{error}</p>
          <button
            className="mt-4 rounded-lg border border-white/[0.10] px-3 py-2 text-[11px] font-semibold text-[#b4b9bf] hover:border-[#f3bf64]/60 hover:text-white"
            onClick={onRetry}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : groupedCalls.length === 0 ? (
        <div className="flex flex-col items-center py-14 text-center">
          <div className="flex size-9 items-center justify-center rounded-full bg-white/[0.06] text-[#888f96]">
            <PhoneCall size={16} />
          </div>
          <p className="mt-3 text-sm font-semibold text-white">
            No matching calls
          </p>
          <p className="mt-1 text-xs text-[#888f96]">
            Try another filter or search term.
          </p>
        </div>
      ) : (
        <div className="mt-1">
          {groupedCalls.map((group) => (
            <section key={group.label}>
              <div className="sticky top-0 z-10 border-b border-white/[0.06] bg-[#0f1418] py-3 text-[11px] font-semibold text-[#b4b9bf]">
                {group.label}
              </div>
              <div className="divide-y divide-white/[0.07]">
                {group.calls.map((call) => {
                  const styles = getDirectionStyles(call)

                  const isExpanded = expandedId === call.id

                  return (
                    <article className="group" key={call.id}>
                      <button
                        className="flex w-full items-center gap-3 py-4 text-left transition hover:bg-white/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f3bf64]"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : call.id)
                        }
                        type="button"
                      >
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-full border ${styles.icon}`}
                        >
                          {call.direction === "outbound" ? (
                            <ArrowUpRight size={15} />
                          ) : (
                            <ArrowDownLeft size={15} />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-white">
                              {getDirectionLabel(call)}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${getStatusStyles(call.status)}`}
                            >
                              {call.status}
                            </span>
                          </span>
                          <span className="mt-1 block truncate text-[11px] text-[#888f96]">
                            {formatTime(call.createdAt)} · {call.agentName}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span
                            className={`text-xs font-semibold tabular-nums ${
                              call.status === "completed"
                                ? "text-white"
                                : styles.text
                            }`}
                          >
                            {formatDuration(call.duration)}
                          </span>
                          <ChevronDown
                            className={`text-[#666e75] transition-transform duration-150 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            size={15}
                          />
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="relative min-w-0 pb-5 pl-10 pr-1 sm:pl-11 sm:pr-8">
                          <div className="absolute bottom-5 left-[15px] top-0 w-px bg-[#f3bf64]/30" />
                          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                            <span className="text-[#666e75]">From</span>
                            <button
                              className="group/number inline-flex min-w-0 max-w-full items-center gap-1 font-mono tabular-nums text-[#b4b9bf] transition hover:text-white"
                              onClick={() => copyNumber(call.fromNumber)}
                              type="button"
                            >
                              {call.fromNumber}
                              {copied === call.fromNumber ? (
                                <Check className="text-[#75d9b3]" size={12} />
                              ) : (
                                <Copy
                                  className="text-[#666e75] transition group-hover/number:text-[#f3bf64]"
                                  size={12}
                                />
                              )}
                            </button>
                            <ArrowRight className="text-[#666e75]" size={13} />
                            <span className="text-[#666e75]">To</span>
                            <button
                              className="group/number inline-flex min-w-0 max-w-full items-center gap-1 font-mono tabular-nums text-[#b4b9bf] transition hover:text-white"
                              onClick={() => copyNumber(call.toNumber)}
                              type="button"
                            >
                              {call.toNumber}
                              {copied === call.toNumber ? (
                                <Check className="text-[#75d9b3]" size={12} />
                              ) : (
                                <Copy
                                  className="text-[#666e75] transition group-hover/number:text-[#f3bf64]"
                                  size={12}
                                />
                              )}
                            </button>
                          </div>
                          {call.notes && (
                            <div className="mt-4 max-w-2xl border-l-2 border-[#f3bf64]/50 pl-3">
                              <div className="flex items-center gap-2 text-[10px] font-medium text-[#f3bf64]">
                                <FileText size={13} />
                                Call note
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#b4b9bf]">
                                {call.notes}
                              </p>
                            </div>
                          )}
                          {call.hasRecording ? (
                            <AudioPlayer call={call} onToast={onToast} />
                          ) : (
                            <div className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3 text-[11px] text-[#666e75]">
                              <Clock3 size={13} />
                              No recording available
                            </div>
                          )}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#666e75]">
                            <span>
                              Updated {call.updatedAt.replace(" ", " · ")}
                            </span>
                            <button
                              className="inline-flex items-center gap-1.5 text-[#888f96] transition hover:text-[#f3bf64]"
                              onClick={() => onToast("Add a note to this call")}
                              type="button"
                            >
                              <Clipboard size={13} />
                              Add note
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
