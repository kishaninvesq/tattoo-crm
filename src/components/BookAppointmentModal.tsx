import { FormEvent, useState } from "react"
import { AppointmentItem } from "./LeadAppointmentsTab"

type BookAppointmentModalProps = {
  isOpen: boolean
  onClose: () => void
  onBook: (appt: AppointmentItem) => void
  onToast: (msg: string) => void
}

export default function BookAppointmentModal({
  isOpen,
  onClose,
  onBook,
  onToast,
}: BookAppointmentModalProps) {
  const [title, setTitle] = useState("")
  const [serviceType, setServiceType] = useState<AppointmentItem["serviceType"]>("Full Session")
  const [artist, setArtist] = useState("Spencer Ink")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("10:00")
  const [duration, setDuration] = useState("3 hours")
  const [station, setStation] = useState("Station A")
  const [notes, setNotes] = useState("")

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date) return

    const formatted = new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })

    const newAppt: AppointmentItem = {
      id: `appt-${Date.now()}`,
      title: title.trim(),
      serviceType,
      artist,
      date: formatted,
      time,
      duration,
      station,
      status: "scheduled",
      depositStatus: "Pending – €200",
      notes: notes.trim() || undefined,
    }

    onBook(newAppt)
    onToast(`Appointment "${newAppt.title}" booked for ${formatted}`)
    setTitle("")
    setDate("")
    setNotes("")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-[#303840] bg-[#0e1317] text-[#f1f2f4] shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#252d33] bg-[#141b21] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="text-base">📅</span>
            <h3 className="text-sm font-bold text-white">Book Appointment</h3>
          </div>
          <button
            aria-label="Close"
            className="flex size-7 items-center justify-center rounded-lg text-[#888f96] hover:bg-[#202932] hover:text-white"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 px-5 pt-4 overflow-x-auto no-scrollbar text-[11px]">
          <span className="text-[#888f96] shrink-0">Quick:</span>
          <button
            className="shrink-0 rounded-md border border-[#2a343e] bg-[#161f26] px-2.5 py-1 text-[#b4b9bf] hover:text-[#f3bf64] hover:border-[#f3bf64] transition-colors"
            onClick={() => {
              setTitle("Lion Forearm – Full Tattoo Session")
              setServiceType("Full Session")
              setDuration("4 hours")
            }}
            type="button"
          >
            💉 Full Session
          </button>
          <button
            className="shrink-0 rounded-md border border-[#2a343e] bg-[#161f26] px-2.5 py-1 text-[#b4b9bf] hover:text-[#f3bf64] hover:border-[#f3bf64] transition-colors"
            onClick={() => {
              setTitle("Design Consultation – Marian Schneider")
              setServiceType("Consultation")
              setDuration("1 hour")
            }}
            type="button"
          >
            🗣️ Consultation
          </button>
          <button
            className="shrink-0 rounded-md border border-[#2a343e] bg-[#161f26] px-2.5 py-1 text-[#b4b9bf] hover:text-[#f3bf64] hover:border-[#f3bf64] transition-colors"
            onClick={() => {
              setTitle("Touch-Up Session – Lion Detail Refinement")
              setServiceType("Touch-Up")
              setDuration("1.5 hours")
            }}
            type="button"
          >
            ✨ Touch-Up
          </button>
        </div>

        {/* Form */}
        <form className="p-5 space-y-4 text-xs" onSubmit={handleSubmit}>
          {/* Title */}
          <div>
            <label className="block font-bold text-white mb-1">Appointment Title *</label>
            <input
              className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white placeholder-[#666e75] outline-none focus:border-[#f3bf64]"
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lion Forearm Tattoo Session"
              required
              type="text"
              value={title}
            />
          </div>

          {/* Service Type & Artist */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white mb-1">Service Type</label>
              <select
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setServiceType(e.target.value as AppointmentItem["serviceType"])}
                value={serviceType}
              >
                <option value="Full Session">Full Session (3-6h)</option>
                <option value="Half Session">Half Session (1.5-3h)</option>
                <option value="Consultation">Consultation (30-60min)</option>
                <option value="Touch-Up">Touch-Up (1-2h)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-white mb-1">Assigned Artist</label>
              <select
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setArtist(e.target.value)}
                value={artist}
              >
                <option>Spencer Ink</option>
                <option>Max Realism</option>
                <option>Luna Fine-Line</option>
                <option>Kai Watercolor</option>
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-white mb-1">Date *</label>
              <input
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setDate(e.target.value)}
                required
                type="date"
                value={date}
              />
            </div>
            <div>
              <label className="block font-bold text-white mb-1">Time</label>
              <input
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setTime(e.target.value)}
                type="time"
                value={time}
              />
            </div>
            <div>
              <label className="block font-bold text-white mb-1">Duration</label>
              <select
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setDuration(e.target.value)}
                value={duration}
              >
                <option>30 minutes</option>
                <option>1 hour</option>
                <option>1.5 hours</option>
                <option>2 hours</option>
                <option>3 hours</option>
                <option>4 hours</option>
                <option>5 hours</option>
                <option>6 hours</option>
              </select>
            </div>
          </div>

          {/* Station */}
          <div>
            <label className="block font-bold text-white mb-1">Station</label>
            <div className="grid grid-cols-4 gap-2">
              {["Station A", "Station B", "Station C", "Private Room"].map((s) => (
                <button
                  className={`rounded-xl border py-2 text-center text-xs font-semibold transition-colors ${
                    station === s
                      ? "border-[#f3bf64] bg-[#302414] text-[#f3bf64]"
                      : "border-[#2a343e] bg-[#161f26] text-[#888f96] hover:text-white"
                  }`}
                  key={s}
                  onClick={() => setStation(s)}
                  type="button"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-white mb-1">Preparation Notes</label>
            <textarea
              className="h-16 w-full resize-none rounded-xl border border-[#2a3034] bg-[#12181d] p-3 text-xs text-white placeholder-[#666e75] outline-none focus:border-[#f3bf64]"
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Client should avoid aspirin 48h prior. Bring reference images."
              value={notes}
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#252d33]">
            <p className="text-[10px] text-[#888f96]">
              Client will receive SMS & email confirmation automatically
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                className="rounded-xl border border-[#343e48] px-4 py-2 text-xs font-semibold text-[#888f96] hover:text-white"
                onClick={onClose}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-xl bg-[#f3bf64] px-5 py-2 text-xs font-bold text-[#172015] shadow-lg hover:brightness-105 disabled:opacity-50"
                disabled={!title.trim() || !date}
                type="submit"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
