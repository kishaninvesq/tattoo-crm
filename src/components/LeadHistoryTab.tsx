export type HistoryEvent = {
  id: string
  timestamp: string
  type: "status" | "email" | "call" | "note" | "document" | "payment" | "appointment" | "message" | "stage" | "assignment"
  title: string
  description: string
  actor: string
  metadata?: Record<string, string>
}

type LeadHistoryTabProps = {
  events: HistoryEvent[]
  onToast: (msg: string) => void
}

const typeIcons: Record<HistoryEvent["type"], string> = {
  status: "🔄",
  email: "📧",
  call: "📞",
  note: "📝",
  document: "📄",
  payment: "💳",
  appointment: "📅",
  message: "💬",
  stage: "🎯",
  assignment: "👤",
}

const typeColors: Record<HistoryEvent["type"], { bg: string; border: string; text: string }> = {
  status: { bg: "bg-[#192b3a]", border: "border-[#264763]", text: "text-[#60a5fa]" },
  email: { bg: "bg-[#2d1a3d]", border: "border-[#523580]", text: "text-[#c084fc]" },
  call: { bg: "bg-[#123e2d]", border: "border-[#1b5e44]", text: "text-[#3ccb86]" },
  note: { bg: "bg-[#3b2d16]", border: "border-[#7a5925]", text: "text-[#f3bf64]" },
  document: { bg: "bg-[#3e1919]", border: "border-[#6b2c2c]", text: "text-[#f87171]" },
  payment: { bg: "bg-[#123e2d]", border: "border-[#1b5e44]", text: "text-[#3ccb86]" },
  appointment: { bg: "bg-[#192b3a]", border: "border-[#264763]", text: "text-[#60a5fa]" },
  message: { bg: "bg-[#1a2b24]", border: "border-[#2b4a3a]", text: "text-[#6ee7b7]" },
  stage: { bg: "bg-[#3b2d16]", border: "border-[#7a5925]", text: "text-[#f3bf64]" },
  assignment: { bg: "bg-[#2d1a3d]", border: "border-[#523580]", text: "text-[#c084fc]" },
}

export default function LeadHistoryTab({ events, onToast }: LeadHistoryTabProps) {
  // Group events by date
  const groupedEvents: { date: string; items: HistoryEvent[] }[] = []

  events.forEach((event) => {
    const date = event.timestamp.split(",")[0] || event.timestamp
    const existing = groupedEvents.find((g) => g.date === date)
    if (existing) {
      existing.items.push(event)
    } else {
      groupedEvents.push({ date, items: [event] })
    }
  })

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Activity Timeline</h3>
          <p className="text-[11px] text-[#888f96]">{events.length} events recorded for this lead</p>
        </div>
        <button
          className="flex items-center gap-1.5 rounded-xl border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-[#b4b9bf] hover:border-[#f3bf64] hover:text-white transition-colors"
          onClick={() => onToast("Exported full activity log as PDF")}
          type="button"
        >
          <span>📋</span>
          <span>Export Log</span>
        </button>
      </div>

      {/* Timeline */}
      {groupedEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2a3034] bg-[#0c1115]/50 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#182128] text-xl mb-3">
            📜
          </div>
          <p className="text-sm font-bold text-white">No activity recorded</p>
          <p className="text-xs text-[#888f96] mt-1">Activity will appear here as the lead progresses.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedEvents.map((group) => (
            <div key={group.date}>
              {/* Date Header */}
              <div className="flex items-center gap-3 mb-3">
                <span className="rounded-full bg-[#1a232c] border border-[#303840] px-3 py-0.5 text-[11px] font-bold text-white">
                  {group.date}
                </span>
                <div className="flex-1 h-px bg-[#222a32]" />
                <span className="text-[10px] text-[#888f96]">{group.items.length} events</span>
              </div>

              {/* Events */}
              <div className="relative ml-4 border-l-2 border-[#1e272f] pl-5 space-y-3.5">
                {group.items.map((event) => {
                  const colors = typeColors[event.type]

                  return (
                    <div
                      className="group relative flex flex-col rounded-xl border border-[#232b33] bg-[#12181d] p-3.5 transition-all hover:border-[#3a4550] hover:bg-[#151c22]"
                      key={event.id}
                    >
                      {/* Timeline Dot */}
                      <div
                        className={`absolute -left-[29px] top-4 size-3 rounded-full border-2 border-[#0f1418] ${colors.bg.replace("bg-", "bg-")}`}
                        style={{ backgroundColor: colors.text.replace("text-", "").replace("[", "").replace("]", "") }}
                      />

                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {/* Icon */}
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm ${colors.bg} ${colors.border} border`}
                          >
                            {typeIcons[event.type]}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-xs font-bold text-white group-hover:text-[#f3bf64] transition-colors">
                                {event.title}
                              </h4>
                              <span
                                className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase ${colors.bg} ${colors.text}`}
                              >
                                {event.type}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#a0a8b0] mt-0.5 leading-relaxed">
                              {event.description}
                            </p>

                            {/* Metadata */}
                            {event.metadata && Object.keys(event.metadata).length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {Object.entries(event.metadata).map(([key, val]) => (
                                  <span
                                    className="rounded-md bg-[#1a232c] px-1.5 py-0.5 text-[9px] text-[#b4b9bf] border border-[#262f38]"
                                    key={key}
                                  >
                                    <strong className="text-[#888f96]">{key}:</strong> {val}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Time & Actor */}
                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-[#888f96] block">{event.timestamp.split(", ").pop()}</span>
                          <span className="text-[10px] text-[#666e75] block">by {event.actor}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
