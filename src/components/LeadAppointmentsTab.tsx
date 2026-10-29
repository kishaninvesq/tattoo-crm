import { useMemo, useState } from "react"

export type AppointmentItem = {
  id: string
  title: string
  serviceType: "Full Session" | "Half Session" | "Consultation" | "Touch-Up"
  artist: string
  artistAvatar?: string
  date: string
  time: string
  duration: string
  station: string
  status: "confirmed" | "scheduled" | "completed" | "cancelled"
  depositStatus: string
  notes?: string
}

type LeadAppointmentsTabProps = {
  appointments: AppointmentItem[]
  onOpenBookModal: () => void
  onUpdateStatus: (id: string, newStatus: AppointmentItem["status"]) => void
  onToast: (msg: string) => void
}

export default function LeadAppointmentsTab({
  appointments,
  onOpenBookModal,
  onUpdateStatus,
  onToast,
}: LeadAppointmentsTabProps) {
  const [filter, setFilter] = useState<"all" | "upcoming" | "completed">("all")

  const filteredAppointments = useMemo(() => {
    if (filter === "upcoming") {
      return appointments.filter((a) => a.status === "confirmed" || a.status === "scheduled")
    }
    if (filter === "completed") {
      return appointments.filter((a) => a.status === "completed")
    }
    return appointments
  }, [appointments, filter])

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      {/* Top Bar: Filters + Book Appointment CTA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Pills */}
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
            All Appointments ({appointments.length})
          </button>
          <button
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              filter === "upcoming"
                ? "bg-[#302414] text-[#f3bf64] border border-[#7a5925]"
                : "bg-[#141b21] text-[#888f96] border border-[#232b31] hover:text-white"
            }`}
            onClick={() => setFilter("upcoming")}
            type="button"
          >
            Upcoming ({appointments.filter((a) => a.status === "confirmed" || a.status === "scheduled").length})
          </button>
          <button
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              filter === "completed"
                ? "bg-[#302414] text-[#f3bf64] border border-[#7a5925]"
                : "bg-[#141b21] text-[#888f96] border border-[#232b31] hover:text-white"
            }`}
            onClick={() => setFilter("completed")}
            type="button"
          >
            Completed ({appointments.filter((a) => a.status === "completed").length})
          </button>
        </div>

        {/* CTA */}
        <button
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#f3bf64] px-4 py-2 text-xs font-bold text-[#172015] shadow-lg hover:brightness-105 transition-all cursor-pointer shrink-0"
          onClick={onOpenBookModal}
          type="button"
        >
          <span>📅</span>
          <span>+ Book Appointment</span>
        </button>
      </div>

      {/* Appointment Cards */}
      {filteredAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2a3034] bg-[#0c1115]/50 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#182128] text-xl mb-3 text-[#f3bf64]">
            📅
          </div>
          <p className="text-sm font-bold text-white">No appointments scheduled</p>
          <p className="text-xs text-[#888f96] mt-1 max-w-xs">
            Plan consultation sessions, tattoo appointments, or touch-ups with Marian.
          </p>
          <button
            className="mt-4 rounded-xl bg-[#f3bf64] px-4 py-2 text-xs font-bold text-[#172015]"
            onClick={onOpenBookModal}
            type="button"
          >
            Schedule First Session
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filteredAppointments.map((appt) => {
            const isConfirmed = appt.status === "confirmed"
            const isScheduled = appt.status === "scheduled"
            const isCompleted = appt.status === "completed"
            const isCancelled = appt.status === "cancelled"

            return (
              <div
                className="group relative flex flex-col rounded-2xl border border-[#2a3034] bg-[#12181d] p-4 sm:p-5 transition-all hover:border-[#f3bf64]/40 shadow-lg"
                key={appt.id}
              >
                {/* Header Row: Title, Service Tag, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#1f272e]">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1b252e] text-base border border-[#2d3a46]">
                      {appt.serviceType === "Full Session" ? "💉" : appt.serviceType === "Touch-Up" ? "✨" : "🗣️"}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-[#f3bf64] transition-colors">
                        {appt.title}
                      </h3>
                      <p className="text-[11px] text-[#888f96]">
                        Service: <strong className="text-[#b4b9bf]">{appt.serviceType}</strong> · Station:{" "}
                        <strong className="text-white">{appt.station}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`self-start sm:self-center shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold flex items-center gap-1.5 ${
                      isConfirmed
                        ? "bg-[#123e2d] border border-[#1b5e44] text-[#3ccb86]"
                        : isScheduled
                        ? "bg-[#3b2d16] border border-[#7a5925] text-[#f3bf64]"
                        : isCompleted
                        ? "bg-[#192b3a] border border-[#264763] text-[#60a5fa]"
                        : "bg-[#351a1a] border border-[#6b2c2c] text-[#f87171]"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        isConfirmed
                          ? "bg-[#3ccb86]"
                          : isScheduled
                          ? "bg-[#f3bf64]"
                          : isCompleted
                          ? "bg-[#60a5fa]"
                          : "bg-[#f87171]"
                      }`}
                    />
                    <span className="capitalize">{appt.status}</span>
                  </span>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 text-xs">
                  {/* Date & Time */}
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#161e25] p-2.5 border border-[#232c34]">
                    <span className="text-base">🕒</span>
                    <div>
                      <p className="text-[10px] text-[#888f96] uppercase font-bold">Date & Time</p>
                      <p className="font-bold text-white mt-0.5">{appt.date}</p>
                      <p className="text-[11px] text-[#f3bf64]">
                        {appt.time} ({appt.duration})
                      </p>
                    </div>
                  </div>

                  {/* Assigned Artist */}
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#161e25] p-2.5 border border-[#232c34]">
                    <span className="text-base">👨‍🎨</span>
                    <div>
                      <p className="text-[10px] text-[#888f96] uppercase font-bold">Assigned Artist</p>
                      <p className="font-bold text-white mt-0.5">{appt.artist}</p>
                      <p className="text-[11px] text-[#b4b9bf]">Tattoo Society Bielefeld</p>
                    </div>
                  </div>

                  {/* Deposit / Payment */}
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#161e25] p-2.5 border border-[#232c34]">
                    <span className="text-base">💳</span>
                    <div>
                      <p className="text-[10px] text-[#888f96] uppercase font-bold">Deposit Status</p>
                      <p className="font-bold text-[#3ccb86] mt-0.5">{appt.depositStatus}</p>
                      <p className="text-[11px] text-[#888f96]">Receipt #REC-2026-9412</p>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {appt.notes && (
                  <div className="rounded-xl bg-[#141b21] px-3 py-2 text-[11px] text-[#a0a8b0] border border-[#202830] mb-3">
                    <strong className="text-white">Prep & Studio Notes:</strong> {appt.notes}
                  </div>
                )}

                {/* Actions Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1f272e] pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {appt.status !== "completed" && (
                      <button
                        className="rounded-lg bg-[#123e2d] border border-[#1b5e44] px-3 py-1.5 text-xs font-bold text-[#3ccb86] hover:brightness-110 transition-colors"
                        onClick={() => {
                          onUpdateStatus(appt.id, "completed")
                          onToast(`Appointment marked as Completed`)
                        }}
                        type="button"
                      >
                        ✓ Mark Completed
                      </button>
                    )}

                    {appt.status !== "cancelled" && (
                      <button
                        className="rounded-lg border border-[#2a3034] bg-[#182128] px-3 py-1.5 text-xs font-semibold text-[#b4b9bf] hover:text-white hover:border-[#f3bf64] transition-colors"
                        onClick={() => onToast(`Reschedule link sent for ${appt.date}`)}
                        type="button"
                      >
                        🗓️ Reschedule
                      </button>
                    )}

                    <button
                      className="rounded-lg border border-[#2a3034] bg-[#182128] px-3 py-1.5 text-xs font-semibold text-[#888f96] hover:text-white transition-colors"
                      onClick={() => onToast(`Exported .ics calendar invite for ${appt.date}`)}
                      type="button"
                    >
                      Export to iCal / Google
                    </button>
                  </div>

                  {appt.status !== "cancelled" && appt.status !== "completed" && (
                    <button
                      className="rounded-lg px-2.5 py-1 text-xs text-[#888f96] hover:text-[#f87171] hover:bg-[#2b1818]"
                      onClick={() => {
                        onUpdateStatus(appt.id, "cancelled")
                        onToast(`Appointment cancelled`)
                      }}
                      type="button"
                    >
                      Cancel Session
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
