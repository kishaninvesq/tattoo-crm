import { FormEvent, useMemo, useState } from "react"

import StudioSidebar from "./StudioSidebar"

import { initialLeads } from "./leadData"
import { artistRoster } from "./artistData"

type AppointmentStatus = "Confirmed" | "Pending" | "Completed" | "Cancelled"

type Appointment = {
  id: string

  leadId: string

  artist: string

  date: string

  time: string

  type: "Consultation" | "Tattoo session"

  status: AppointmentStatus
}
type CalendarCell = {
  date: Date
  currentMonth: boolean
}

function getCalendarCells(monthDate: Date): CalendarCell[] {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7
  const dayCount = new Date(year, month + 1, 0).getDate()

  return Array.from({ length: 42 }, (_, index) => {
    const dayNumber = index - startOffset + 1
    return {
      date: new Date(year, month, dayNumber),
      currentMonth: dayNumber > 0 && dayNumber <= dayCount,
    }
  })
}

const storageKey = "tattoo-society-appointments"

const sampleAppointments: Appointment[] = [
  {
    id: "appointment-ts-084",

    leadId: "TS-084",

    artist: "Jason Holder",

    date: "2026-10-27",

    time: "11:00",

    type: "Consultation",

    status: "Confirmed",
  },

  {
    id: "appointment-ts-083",

    leadId: "TS-083",

    artist: "Alex Rivera",

    date: "2026-10-28",

    time: "15:00",

    type: "Consultation",

    status: "Pending",
  },

  {
    id: "appointment-ts-082",

    leadId: "TS-082",

    artist: "Jemima Justice",

    date: "2026-10-30",

    time: "12:30",

    type: "Tattoo session",

    status: "Confirmed",
  },
]

function isAppointment(value: unknown): value is Appointment {
  if (typeof value !== "object" || value === null) return false
  if (
    !("id" in value) ||
    !("leadId" in value) ||
    !("artist" in value) ||
    !("date" in value) ||
    !("time" in value) ||
    !("type" in value) ||
    !("status" in value)
  ) {
    return false
  }
  return (
    typeof value.id === "string" &&
    typeof value.leadId === "string" &&
    typeof value.artist === "string" &&
    typeof value.date === "string" &&
    typeof value.time === "string" &&
    (value.type === "Consultation" || value.type === "Tattoo session") &&
    (value.status === "Confirmed" ||
      value.status === "Pending" ||
      value.status === "Completed" ||
      value.status === "Cancelled")
  )
}

function toDateKey(date: Date) {
  const year = date.getFullYear()

  const month = String(date.getMonth() + 1).padStart(2, "0")

  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function loadAppointments() {
  try {
    const stored = localStorage.getItem(storageKey)

    if (!stored) return { appointments: sampleAppointments, warning: "" }

    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed) || !parsed.every(isAppointment)) {
      return {
        appointments: sampleAppointments,

        warning:
          "Saved appointment data was invalid, so the sample schedule is shown.",
      }
    }

    return { appointments: parsed, warning: "" }
  } catch {
    return {
      appointments: sampleAppointments,

      warning:
        "Saved appointments could not be read. The sample schedule is shown.",
    }
  }
}

function statusTone(status: AppointmentStatus) {
  if (status === "Confirmed")
    return "border-[#23865C]/40 bg-[#123E2D] text-[#BDE3D2]"

  if (status === "Pending")
    return "border-[#F5A51B]/30 bg-[#3D301B]/60 text-[#F5A51B]"

  if (status === "Completed")
    return "border-[#2385F4]/30 bg-[#2385F4]/10 text-[#8FC5FF]"

  return "border-[#E6444D]/30 bg-[#E6444D]/10 text-[#F08C91]"
}

function appointmentFileStatusTone(status: AppointmentStatus) {
  if (status === "Pending")
    return "border-[#A76D2D]/50 bg-[#3B211B] text-[#F3BF64]"
  if (status === "Confirmed")
    return "border-[#23865C]/40 bg-[#123E2D] text-[#BDE3D2]"
  if (status === "Completed")
    return "border-[#2385F4]/30 bg-[#10253A] text-[#8FC5FF]"
  return "border-[#E6444D]/35 bg-[#431D22] text-[#F08C91]"
}

export default function Appointments({
  onNavigate,
}: {
  onNavigate?: (path: string) => void
}) {
  const [loadedSchedule] = useState(loadAppointments)

  const [appointments, setAppointments] = useState<Appointment[]>(
    loadedSchedule.appointments,
  )

  const [storageWarning, setStorageWarning] = useState(loadedSchedule.warning)

  const firstDate = appointments[0]?.date ?? toDateKey(new Date())

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = new Date(`${firstDate}T00:00:00`)

    return new Date(date.getFullYear(), date.getMonth(), 1)
  })

  const [monthCount, setMonthCount] = useState<1 | 2>(1)

  const [selectedDate, setSelectedDate] = useState(firstDate)

  const [artistFilter, setArtistFilter] = useState("All artists")

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [activeAppointmentId, setActiveAppointmentId] = useState<string | null>(
    null,
  )
  const [dayScheduleOpen, setDayScheduleOpen] = useState(false)

  const [availabilityOpen, setAvailabilityOpen] = useState(false)

  const [toast, setToast] = useState("")

  const [formError, setFormError] = useState("")

  const [formLeadId, setFormLeadId] = useState(initialLeads[0]?.id ?? "")

  const [formArtist, setFormArtist] = useState(artistRoster[0])

  const [formDate, setFormDate] = useState(toDateKey(new Date()))

  const [formTime, setFormTime] = useState("10:00")

  const [formType, setFormType] = useState<Appointment["type"]>("Consultation")

  const filteredAppointments = useMemo(
    () =>
      appointments

        .filter(
          (appointment) =>
            artistFilter === "All artists" ||
            appointment.artist === artistFilter,
        )

        .sort(
          (first, second) =>
            first.date.localeCompare(second.date) ||
            first.time.localeCompare(second.time),
        ),

    [appointments, artistFilter],
  )

  const dayAppointments = filteredAppointments.filter(
    (appointment) =>
      appointment.date === selectedDate && appointment.status !== "Cancelled",
  )
  const activeAppointment = appointments.find(
    (appointment) => appointment.id === activeAppointmentId,
  )
  const activeLead = activeAppointment
    ? initialLeads.find((lead) => lead.id === activeAppointment.leadId)
    : undefined

  const activeAppointments = filteredAppointments.filter(
    (appointment) =>
      appointment.status === "Confirmed" || appointment.status === "Pending",
  )

  const availabilityAppointments = appointments.filter(
    (appointment) =>
      appointment.date === selectedDate && appointment.status !== "Cancelled",
  )

  const busyArtistNames = artistRoster.filter((artist) =>
    availabilityAppointments.some(
      (appointment) => appointment.artist === artist,
    ),
  )

  const availableArtistNames = artistRoster

  const selectAvailabilityArtist = (artist: string) => {
    setArtistFilter(artist)
    setAvailabilityOpen(false)
    setToast(`Calendar filtered to ${artist}`)
  }

  const visibleMonths = Array.from(
    { length: monthCount },
    (_, index) =>
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + index, 1),
  )
  const monthTitle =
    monthCount === 1
      ? visibleMonth.toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
        })
      : `${visibleMonth.toLocaleDateString("en-GB", { month: "short" })} – ${new Date(
          visibleMonth.getFullYear(),
          visibleMonth.getMonth() + 1,
          1,
        ).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`
  const persistAppointments = (nextAppointments: Appointment[]) => {
    setAppointments(nextAppointments)

    try {
      localStorage.setItem(storageKey, JSON.stringify(nextAppointments))

      setStorageWarning("")
    } catch {
      setStorageWarning(
        "This browser could not save appointment changes. They will be lost when you leave this module.",
      )
    }
  }

  const moveMonth = (amount: number) => {
    const nextMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + amount * monthCount,
      1,
    )

    setVisibleMonth(nextMonth)

    setSelectedDate(toDateKey(nextMonth))
  }

  const goToToday = () => {
    const today = new Date()

    setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1))

    setSelectedDate(toDateKey(today))
  }

  const handleCreateAppointment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const selectedLead = initialLeads.find((lead) => lead.id === formLeadId)

    if (!selectedLead) {
      setFormError("Choose a lead from the current lead roster.")

      return
    }

    const collision = appointments.some(
      (appointment) =>
        appointment.artist === formArtist &&
        appointment.date === formDate &&
        appointment.time === formTime &&
        appointment.status !== "Cancelled",
    )

    if (collision) {
      setFormError("This artist already has an appointment at that time.")

      return
    }

    const newAppointment: Appointment = {
      id: `appointment-${Date.now()}`,

      leadId: selectedLead.id,

      artist: formArtist,

      date: formDate,

      time: formTime,

      type: formType,

      status: "Pending",
    }

    persistAppointments([...appointments, newAppointment])

    setSelectedDate(formDate)

    const date = new Date(`${formDate}T00:00:00`)

    setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1))

    setShowCreateForm(false)

    setFormError("")

    setToast(`Appointment added for ${selectedLead.name}`)
  }

  const updateAppointmentStatus = (
    appointmentId: string,

    status: AppointmentStatus,
  ) => {
    persistAppointments(
      appointments.map((appointment) =>
        appointment.id === appointmentId
          ? { ...appointment, status }
          : appointment,
      ),
    )
  }

  const handleSidebarNavigate = (page: string) => {
    if (page === "Appointments") return

    if (page === "Dashboard") {
      onNavigate?.("/")

      return
    }

    if (page === "Leads") {
      onNavigate?.("/leads")

      return
    }

    if (page === "Contracts" || page === "/contracts") {
      onNavigate?.("/contracts")

      return
    }

    if (page === "Tasks") {
      onNavigate?.("/tasks")

      return
    }

    if (page === "Tattoo Artist" || page === "Artists") {
      onNavigate?.("/artist")

      return
    }

    setToast(`${page} module selected`)
  }

  const findLead = (leadId: string) =>
    initialLeads.find((lead) => lead.id === leadId)

  return (
    <div
      className="flex w-full bg-[#090E12] text-[#F1F2F4] antialiased"
      style={{
        height: "max(100dvh, 720px)",
        minHeight: "100dvh",
        overflowX: "hidden",
      }}
    >
      <StudioSidebar
        activePage="Appointments"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={handleSidebarNavigate}
      />
      <div
        className="flex min-w-0 flex-1 flex-col"
        style={{ minHeight: 0, overflow: "hidden" }}
      >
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
              Studio schedule
            </span>
          </div>
        </header>

        <main
          className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 p-4 sm:p-6"
          style={{ minHeight: 0, flex: "1 1 0%", overflow: "hidden" }}
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#F3BF64]">
                Studio planning
              </p>
              <h1 className="mt-1 text-xl font-semibold text-[#F1F2F4] sm:text-2xl">
                Appointments
              </h1>
              <p className="mt-1 text-xs text-[#888F96]">
                One clear view of lead consultations, artist sessions, and
                studio availability.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-[#252B2E] bg-[#0F1418] p-1">
                <button
                  aria-label="Previous month"
                  className="flex size-8 items-center justify-center rounded-md text-[#B4B9BF] hover:bg-[#171D21] hover:text-[#F3BF64]"
                  onClick={() => moveMonth(-1)}
                  type="button"
                >
                  ←
                </button>
                <div className="min-w-32 px-2 text-center">
                  <p className="text-[8px] uppercase tracking-widest text-[#888F96]">
                    Month
                  </p>
                  <p className="text-xs font-semibold text-[#F1F2F4]">
                    {monthTitle}
                  </p>
                </div>
                <button
                  aria-label="Next month"
                  className="flex size-8 items-center justify-center rounded-md text-[#B4B9BF] hover:bg-[#171D21] hover:text-[#F3BF64]"
                  onClick={() => moveMonth(1)}
                  type="button"
                >
                  →
                </button>
              </div>
              <button
                className="h-10 rounded-lg border border-[#343A3E] px-3 text-[10px] font-medium text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
                onClick={goToToday}
                type="button"
              >
                This month
              </button>
              <label className="sr-only" htmlFor="appointment-artist-filter">
                Filter calendar by artist
              </label>
              <select
                className="h-10 min-w-32 rounded-lg border border-[#343A3E] bg-[#0F1418] px-3 text-[10px] text-[#D8DBDD] outline-none focus:border-[#F3BF64]"
                id="appointment-artist-filter"
                onChange={(event) => setArtistFilter(event.target.value)}
                value={artistFilter}
              >
                <option>All artists</option>
                {artistRoster.map((artist) => (
                  <option key={artist}>{artist}</option>
                ))}
              </select>
              <button
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E5B638] px-3.5 text-[10px] font-semibold text-[#172015] transition-colors hover:bg-[#F3BF64]"
                onClick={() => {
                  setFormDate(selectedDate)

                  setShowCreateForm(true)
                }}
                type="button"
              >
                <span className="text-base leading-none">+</span>
                New appointment
              </button>
            </div>
          </div>

          {(storageWarning || toast) && (
            <div
              aria-live="polite"
              className={`rounded-lg border px-3 py-2 text-[10px] ${
                storageWarning
                  ? "border-[#F5A51B]/30 bg-[#3D301B]/40 text-[#F6D49A]"
                  : "border-[#23865C]/30 bg-[#123E2D]/40 text-[#BDE3D2]"
              }`}
              role="status"
            >
              {storageWarning || toast}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label:
                  monthCount === 1
                    ? "Scheduled this month"
                    : "Scheduled in this view",

                value: filteredAppointments.filter(
                  (appointment) =>
                    visibleMonths.some((visibleDate) =>
                      appointment.date.startsWith(
                        `${visibleDate.getFullYear()}-${String(
                          visibleDate.getMonth() + 1,
                        ).padStart(2, "0")}`,
                      ),
                    ) && appointment.status !== "Cancelled",
                ).length,

                accent: "text-[#F3BF64]",

                icon: "▦",
              },

              {
                label: "Awaiting confirmation",

                value: activeAppointments.filter(
                  (appointment) => appointment.status === "Pending",
                ).length,

                accent: "text-[#F5A51B]",

                icon: "◷",
              },

              {
                label: "Leads connected",

                value: new Set(
                  filteredAppointments.map((appointment) => appointment.leadId),
                ).size,

                accent: "text-[#75D9B3]",

                icon: "↗",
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
                </div>
                <span
                  className={`flex size-9 items-center justify-center rounded-lg bg-[#171D21] text-lg ${stat.accent}`}
                >
                  {stat.icon}
                </span>
              </article>
            ))}
          </div>

          <div
            className="flex min-h-0 flex-1 flex-col"
            style={{ flex: "1 1 0%" }}
          >
            <section
              className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#252B2E] bg-[#0F1418]"
              style={{
                minHeight: 0,
                flex: "1 1 0%",
                gridTemplateColumns:
                  monthCount === 2
                    ? "repeat(auto-fit, minmax(min(100%, 450px), 1fr))"
                    : "minmax(0, 1fr)",
                gridAutoRows: "minmax(0, 1fr)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252B2E] px-4 py-4 sm:px-5">
                <div>
                  <h2 className="text-sm font-semibold text-[#F1F2F4]">
                    Studio calendar
                  </h2>
                  <p className="mt-1 text-[10px] text-[#888F96]">
                    Choose a date or appointment to view its schedule and
                    details.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    aria-label={`Artist availability for ${new Date(
                      `${selectedDate}T00:00:00`,
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}; ${busyArtistNames.length} busy`}
                    className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#343A3E] bg-[#090E12] px-2.5 text-[9px] font-medium text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
                    onClick={() => setAvailabilityOpen(true)}
                    type="button"
                  >
                    <span aria-hidden="true" className="text-sm">
                      ◉
                    </span>
                    <span className="hidden sm:inline">Artists</span>
                    <span className="rounded-full bg-[#3D301B] px-1.5 py-0.5 text-[8px] text-[#F3BF64]">
                      {busyArtistNames.length}
                    </span>
                  </button>
                  <div
                    aria-label="Calendar range"
                    className="inline-flex rounded-lg border border-[#343A3E] bg-[#090E12] p-1"
                    role="group"
                  >
                    {([1, 2] as const).map((count) => (
                      <button
                        aria-pressed={monthCount === count}
                        className={`rounded-md px-2.5 py-1.5 text-[9px] font-medium transition-colors ${
                          monthCount === count
                            ? "bg-[#302414] text-[#F3BF64]"
                            : "text-[#888F96] hover:text-[#D8DBDD]"
                        }`}
                        key={count}
                        onClick={() => setMonthCount(count)}
                        type="button"
                      >
                        {count} {count === 1 ? "month" : "months"}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-[9px] text-[#888F96]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-sm bg-[#F3BF64]" />
                      Booked
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-sm bg-[#29BA75]" />
                      Available
                    </span>
                  </div>
                </div>
              </div>
              <div
                className={`grid min-h-0 flex-1 gap-3 p-3 sm:p-4 ${
                  monthCount === 2 ? "lg:grid-cols-2" : "grid-cols-1"
                }`}
                style={{ minHeight: 0, flex: "1 1 0%" }}
              >
                {visibleMonths.map((monthDate) => (
                  <div
                    className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-[#252B2E] bg-[#0B1013]"
                    style={{
                      minHeight: 0,
                      display: "flex",
                      flexDirection: "column",
                    }}
                    key={`${monthDate.getFullYear()}-${monthDate.getMonth()}`}
                  >
                    <div className="flex items-center justify-between border-b border-[#252B2E] bg-[#11181C] px-3 py-2.5">
                      <h3 className="text-[10px] font-semibold text-[#E4E6E7]">
                        {monthDate.toLocaleDateString("en-GB", {
                          month: "long",
                          year: "numeric",
                        })}
                      </h3>
                      <span className="text-[8px] uppercase tracking-[0.14em] text-[#888F96]">
                        {monthCount === 2 ? "Month view" : "Monthly view"}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 border-b border-[#252B2E] bg-[#101519]">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                        (day) => (
                          <div
                            className="py-2 text-center text-[8px] font-semibold uppercase tracking-wider text-[#888F96]"
                            key={day}
                          >
                            {day}
                          </div>
                        ),
                      )}
                    </div>
                    <div
                      className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6"
                      style={{
                        minHeight: 0,
                        flex: "1 1 0%",
                        gridTemplateRows: "repeat(6, minmax(0, 1fr))",
                      }}
                    >
                      {getCalendarCells(monthDate).map(
                        ({ date, currentMonth }) => {
                          const dateKey = toDateKey(date)
                          const dayItems = filteredAppointments.filter(
                            (appointment) =>
                              appointment.date === dateKey &&
                              appointment.status !== "Cancelled" &&
                              (monthCount === 1 || currentMonth),
                          )
                          const selected = dateKey === selectedDate

                          return (
                            <div
                              className={`flex min-h-[72px] min-w-0 flex-col border-b border-r border-[#20272B] p-1.5 transition-colors lg:min-h-0 ${
                                selected
                                  ? "bg-[#302414]/65 ring-1 ring-inset ring-[#90703E]/70"
                                  : currentMonth
                                    ? "bg-[#0F1418] hover:bg-[#171D21]"
                                    : "bg-[#0B1013] text-[#586168] hover:bg-[#151B1F]"
                              }`}
                              key={dateKey}
                            >
                              <button
                                aria-label={`Show ${date.toLocaleDateString(
                                  "en-GB",
                                  {
                                    weekday: "long",
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                  },
                                )} schedule`}
                                aria-pressed={selected}
                                className={`ml-auto flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${
                                  selected
                                    ? "bg-[#F3BF64] text-[#172015]"
                                    : currentMonth
                                      ? "text-[#D8DBDD]"
                                      : "text-[#586168]"
                                }`}
                                onClick={() => setSelectedDate(dateKey)}
                                type="button"
                              >
                                {date.getDate()}
                              </button>
                              <div className="mt-1 flex w-full min-w-0 flex-1 flex-col items-start gap-1">
                                {dayItems.slice(0, 2).map((appointment) => {
                                  const lead = findLead(appointment.leadId)
                                  const artistInitials = appointment.artist
                                    .split(" ")
                                    .map((part) => part[0])
                                    .join("")
                                    .slice(0, 2)

                                  return (
                                    <button
                                      aria-label={`${appointment.time} ${lead?.name ?? "Lead"}, ${appointment.artist}, appointment details`}
                                      className={`w-full min-w-0 truncate rounded border px-1.5 py-1 text-left text-[7px] font-medium transition-colors hover:border-[#F3BF64]/60 sm:text-[8px] ${
                                        appointment.status === "Pending"
                                          ? "border-[#A76D2D]/25 bg-[#3D301B]/70 text-[#F6D49A]"
                                          : "border-[#90703E]/25 bg-[#302414] text-[#F3BF64]"
                                      }`}
                                      key={appointment.id}
                                      onClick={() => {
                                        setSelectedDate(dateKey)
                                        setActiveAppointmentId(appointment.id)
                                      }}
                                      title={`${appointment.time} ${lead?.name ?? "Lead"} · ${appointment.artist}`}
                                      type="button"
                                    >
                                      {appointment.time} {lead?.name ?? "Lead"}{" "}
                                      · {artistInitials}
                                    </button>
                                  )
                                })}
                                {dayItems.length > 2 && (
                                  <button
                                    aria-label={`Show ${dayItems.length - 2} more appointments on ${date.toLocaleDateString(
                                      "en-GB",
                                      {
                                        day: "numeric",
                                        month: "long",
                                      },
                                    )}`}
                                    className="px-1 text-[7px] font-medium text-[#B4B9BF] hover:text-[#F3BF64]"
                                    onClick={() => {
                                      setSelectedDate(dateKey)
                                      setDayScheduleOpen(true)
                                    }}
                                    type="button"
                                  >
                                    +{dayItems.length - 2} more
                                  </button>
                                )}
                                {currentMonth && dayItems.length === 0 && (
                                  <span className="mt-auto px-1 text-[7px] font-medium uppercase tracking-wide text-[#268961]">
                                    Available
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        },
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[9px] text-[#888F96] sm:px-5">
                <span>All times are shown in your studio’s local time.</span>
                <span>
                  Sample appointments are linked to the existing lead roster.
                </span>
              </div>
            </section>

            <aside className="hidden">
              <section className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-4">
                <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#F1F2F4]">
                      Day schedule
                    </h2>
                    <p className="mt-1 text-[10px] text-[#888F96]">
                      {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                        "en-GB",

                        {
                          weekday: "long",

                          day: "2-digit",

                          month: "short",

                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#252B2E] bg-[#11181C] px-2 py-1 text-[9px] text-[#B4B9BF]">
                    {dayAppointments.length} bookings
                  </span>
                </div>
                {dayAppointments.length ? (
                  <div className="mt-3 space-y-2">
                    {dayAppointments.map((appointment) => {
                      const lead = findLead(appointment.leadId)

                      if (!lead) return null

                      return (
                        <article
                          className="rounded-lg border border-[#343A3E] bg-[#11181C] p-3"
                          key={appointment.id}
                        >
                          <div className="flex gap-3">
                            <div className="min-w-11 border-r border-[#343A3E] pr-3">
                              <p className="text-[11px] font-semibold text-[#F3BF64]">
                                {appointment.time}
                              </p>
                              <p className="mt-1 text-[8px] text-[#888F96]">
                                {appointment.type === "Consultation"
                                  ? "30 min"
                                  : "Session"}
                              </p>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[9px] font-semibold uppercase tracking-wider text-[#888F96]">
                                  {appointment.artist}
                                </p>
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[8px] ${statusTone(appointment.status)}`}
                                >
                                  {appointment.status}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-xs font-semibold text-[#F1F2F4]">
                                {lead.name}
                              </p>
                              <p className="mt-1 text-[9px] text-[#B4B9BF]">
                                {lead.interest} · {lead.placement}
                              </p>
                              <button
                                className="mt-2 inline-flex items-center gap-1 text-[9px] font-semibold text-[#F3BF64] hover:text-[#F6D49A]"
                                onClick={() =>
                                  setActiveAppointmentId(appointment.id)
                                }
                                type="button"
                              >
                                View appointment details{" "}
                                <span aria-hidden="true">↗</span>
                              </button>
                              <a
                                className="mt-1 block truncate text-[9px] text-[#888F96] hover:text-[#F3BF64]"
                                href={`mailto:${lead.email}`}
                              >
                                {lead.email}
                              </a>
                              <a
                                className="mt-1 block text-[9px] text-[#888F96] hover:text-[#F3BF64]"
                                href={`tel:${lead.phone}`}
                              >
                                {lead.phone}
                              </a>
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#252B2E] pt-2">
                                <button
                                  className="text-[9px] font-medium text-[#8FC5FF] hover:text-white"
                                  onClick={() =>
                                    onNavigate?.(
                                      `/leads?lead=${encodeURIComponent(lead.name)}`,
                                    )
                                  }
                                  type="button"
                                >
                                  Open lead ↗
                                </button>
                                {appointment.status === "Pending" && (
                                  <button
                                    className="rounded-md border border-[#23865C]/40 px-2 py-1 text-[8px] font-medium text-[#75D9B3] hover:bg-[#123E2D]/50"
                                    onClick={() =>
                                      updateAppointmentStatus(
                                        appointment.id,

                                        "Confirmed",
                                      )
                                    }
                                    type="button"
                                  >
                                    Confirm
                                  </button>
                                )}
                                {appointment.status !== "Completed" &&
                                  appointment.status !== "Cancelled" && (
                                    <button
                                      aria-label={`Cancel appointment for ${lead.name}`}
                                      className="rounded-md border border-[#E6444D]/20 px-2 py-1 text-[8px] text-[#F08C91] hover:bg-[#E6444D]/10"
                                      onClick={() =>
                                        updateAppointmentStatus(
                                          appointment.id,

                                          "Cancelled",
                                        )
                                      }
                                      type="button"
                                    >
                                      Cancel
                                    </button>
                                  )}
                              </div>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className="mt-3 flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-[#343A3E] px-4 text-center">
                    <span className="text-xl text-[#888F96]">▦</span>
                    <p className="mt-2 text-[10px] font-medium text-[#D8DBDD]">
                      No appointments yet
                    </p>
                    <p className="mt-1 max-w-56 text-[9px] leading-4 text-[#888F96]">
                      This day is open. Schedule a consultation from any lead in
                      the roster.
                    </p>
                    <button
                      className="mt-3 text-[9px] font-semibold text-[#F3BF64] hover:text-[#F6D49A]"
                      onClick={() => {
                        setFormDate(selectedDate)

                        setShowCreateForm(true)
                      }}
                      type="button"
                    >
                      + Add appointment
                    </button>
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-4">
                <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
                  <h2 className="text-xs font-semibold text-[#F1F2F4]">
                    Artist availability
                  </h2>
                  <span className="rounded-full bg-[#3D301B] px-2 py-1 text-[9px] text-[#F5A51B]">
                    {busyArtistNames.length} busy
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {busyArtistNames.map((artist) => (
                    <div
                      className="flex items-center justify-between rounded-lg border border-[#252B2E] bg-[#11181C] px-3 py-2"
                      key={artist}
                    >
                      <span className="flex items-center gap-2 text-[10px] font-medium text-[#D8DBDD]">
                        <span className="size-2 rounded-full bg-[#F5A51B]" />
                        {artist}
                      </span>
                      <span className="rounded-full bg-[#3D301B] px-2 py-0.5 text-[8px] text-[#F5A51B]">
                        {
                          dayAppointments.filter(
                            (item) => item.artist === artist,
                          ).length
                        }
                      </span>
                    </div>
                  ))}
                  {availableArtistNames.map((artist) => (
                    <div
                      className="flex items-center justify-between rounded-lg border border-[#20272B] bg-[#11181C] px-3 py-2"
                      key={artist}
                    >
                      <span className="flex items-center gap-2 text-[10px] font-medium text-[#B4B9BF]">
                        <span className="size-2 rounded-full bg-[#29BA75]" />
                        {artist}
                      </span>
                      <span className="text-[8px] text-[#268961]">
                        Available
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </main>
      </div>

      {availabilityOpen && (
        <div
          className="fixed inset-0 z-[60] flex justify-end bg-black/65 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAvailabilityOpen(false)
          }}
        >
          <aside
            aria-labelledby="artist-availability-title"
            aria-modal="true"
            className="flex h-full w-full max-w-[390px] flex-col border-l border-[#343A3E] bg-[#0F1418] shadow-2xl shadow-black/60"
            role="dialog"
          >
            <div className="flex items-start justify-between border-b border-[#252B2E] px-5 py-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                  Studio roster
                </p>
                <h2
                  className="mt-1 text-sm font-semibold text-[#F1F2F4]"
                  id="artist-availability-title"
                >
                  Artist availability
                </h2>
                <p className="mt-1 text-[10px] text-[#888F96]">
                  {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                    "en-GB",
                    {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </p>
              </div>
              <button
                aria-label="Close artist availability"
                className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-[#B4B9BF] hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
                onClick={() => setAvailabilityOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 border-b border-[#252B2E] px-5 py-3">
              <div className="rounded-lg border border-[#A76D2D]/20 bg-[#3D301B]/30 px-3 py-2">
                <p className="text-[8px] uppercase tracking-wider text-[#AFA18B]">
                  Busy today
                </p>
                <p className="mt-1 text-sm font-semibold text-[#F3BF64]">
                  {busyArtistNames.length}
                </p>
              </div>
              <div className="rounded-lg border border-[#23865C]/20 bg-[#123E2D]/25 px-3 py-2">
                <p className="text-[8px] uppercase tracking-wider text-[#93B7A5]">
                  General roster
                </p>
                <p className="mt-1 text-sm font-semibold text-[#75D9B3]">
                  {availableArtistNames.length}
                </p>
              </div>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              <section aria-labelledby="busy-artists-heading">
                <div className="mb-2 flex items-center justify-between border-b border-[#252B2E] pb-2.5">
                  <h3
                    className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E4E6E7]"
                    id="busy-artists-heading"
                  >
                    Busy today
                  </h3>
                  <span className="rounded-full bg-[#3D301B] px-2 py-1 text-[8px] font-semibold text-[#F3BF64]">
                    {busyArtistNames.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {busyArtistNames.length > 0 ? (
                    busyArtistNames.map((artist) => {
                      const count = availabilityAppointments.filter(
                        (appointment) => appointment.artist === artist,
                      ).length
                      return (
                        <button
                          className="flex w-full items-center gap-3 rounded-lg border border-[#252B2E] bg-[#11181C] px-3 py-2.5 text-left transition-colors hover:border-[#A76D2D]/50 hover:bg-[#171D21]"
                          key={artist}
                          onClick={() => selectAvailabilityArtist(artist)}
                          type="button"
                        >
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#3D301B] text-[8px] font-semibold text-[#F3BF64]">
                            {artist
                              .split(" ")
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-[#D8DBDD]">
                            {artist}
                          </span>
                          <span className="rounded-full bg-[#3D301B] px-2 py-1 text-[8px] font-semibold text-[#F3BF64]">
                            {count} {count === 1 ? "booking" : "bookings"}
                          </span>
                        </button>
                      )
                    })
                  ) : (
                    <p className="rounded-lg border border-dashed border-[#343A3E] px-3 py-4 text-center text-[9px] text-[#777F86]">
                      No artists are booked on this day.
                    </p>
                  )}
                </div>
              </section>
              <section aria-labelledby="available-artists-heading">
                <div className="mb-2 flex items-center justify-between border-b border-[#252B2E] pb-2.5">
                  <h3
                    className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E4E6E7]"
                    id="available-artists-heading"
                  >
                    Available artists
                  </h3>
                  <span className="rounded-full bg-[#123E2D] px-2 py-1 text-[8px] font-semibold text-[#75D9B3]">
                    {availableArtistNames.length}
                  </span>
                </div>
                <p className="mb-2 text-[9px] text-[#777F86]">
                  General studio roster · not date-specific
                </p>
                <div className="max-h-[42vh] space-y-1.5 overflow-y-auto pr-1">
                  {availableArtistNames.map((artist) => (
                    <button
                      className="flex w-full items-center gap-3 rounded-lg border border-[#20272B] bg-[#11181C] px-3 py-2.5 text-left transition-colors hover:border-[#23865C]/40 hover:bg-[#151D1A]"
                      key={artist}
                      onClick={() => selectAvailabilityArtist(artist)}
                      type="button"
                    >
                      <span className="size-2 shrink-0 rounded-full bg-[#29BA75] ring-4 ring-[#123E2D]" />
                      <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-[#D8DBDD]">
                        {artist}
                      </span>
                      <span className="text-[8px] font-medium text-[#75D9B3]">
                        Available
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
            <div className="border-t border-[#252B2E] px-4 py-3">
              <p className="text-[9px] leading-relaxed text-[#777F86]">
                The available artists list is the general studio roster. “Busy
                today” only reflects bookings on the selected calendar date.
                Select anyone to filter the calendar by their schedule.
              </p>
            </div>
          </aside>
        </div>
      )}

      {dayScheduleOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDayScheduleOpen(false)
          }}
        >
          <aside
            aria-labelledby="day-appointments-title"
            aria-modal="true"
            className="flex h-full w-full max-w-md flex-col border-l border-[#343A3E] bg-[#0F1418] shadow-2xl shadow-black/60"
            role="dialog"
          >
            <div className="flex items-center justify-between border-b border-[#252B2E] px-5 py-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                  Daily lineup
                </p>
                <h2
                  className="mt-1 text-sm font-semibold text-[#F1F2F4]"
                  id="day-appointments-title"
                >
                  {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                    "en-GB",
                    {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </h2>
              </div>
              <button
                aria-label="Close day appointments"
                className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-[#B4B9BF] hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
                onClick={() => setDayScheduleOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <div className="flex items-center justify-between border-b border-[#252B2E] px-5 py-3">
              <p className="text-[10px] text-[#888F96]">
                {dayAppointments.length} appointment
                {dayAppointments.length === 1 ? "" : "s"} ·{" "}
                {new Set(dayAppointments.map((item) => item.artist)).size}{" "}
                artist
                {new Set(dayAppointments.map((item) => item.artist)).size === 1
                  ? ""
                  : "s"}
              </p>
              <span className="rounded-full border border-[#252B2E] bg-[#11181C] px-2 py-1 text-[8px] text-[#B4B9BF]">
                {artistFilter}
              </span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {dayAppointments.length > 0 ? (
                dayAppointments.map((appointment) => {
                  const lead = findLead(appointment.leadId)
                  if (!lead) return null
                  return (
                    <article
                      className="rounded-xl border border-[#252B2E] bg-[#11181C] p-3"
                      key={appointment.id}
                    >
                      <div className="flex items-start gap-3">
                        <div className="min-w-12 border-r border-[#343A3E] pr-3">
                          <p className="text-[11px] font-semibold text-[#F3BF64]">
                            {appointment.time}
                          </p>
                          <p className="mt-1 text-[8px] text-[#888F96]">
                            {appointment.type === "Consultation"
                              ? "30 min"
                              : "Session"}
                          </p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[9px] font-semibold uppercase tracking-wide text-[#888F96]">
                              {appointment.artist}
                            </p>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[8px] ${statusTone(appointment.status)}`}
                            >
                              {appointment.status}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs font-semibold text-[#F1F2F4]">
                            {lead.name}
                          </p>
                          <p className="mt-1 text-[9px] text-[#B4B9BF]">
                            {lead.interest} · {lead.placement}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#252B2E] pt-2">
                            <button
                              className="text-[9px] font-semibold text-[#F3BF64] hover:text-[#F6D49A]"
                              onClick={() => {
                                setDayScheduleOpen(false)
                                setActiveAppointmentId(appointment.id)
                              }}
                              type="button"
                            >
                              View details ↗
                            </button>
                            {appointment.status === "Pending" && (
                              <button
                                className="rounded-md border border-[#23865C]/40 px-2 py-1 text-[8px] font-medium text-[#75D9B3] hover:bg-[#123E2D]/50"
                                onClick={() =>
                                  updateAppointmentStatus(
                                    appointment.id,
                                    "Confirmed",
                                  )
                                }
                                type="button"
                              >
                                Confirm
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })
              ) : (
                <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#343A3E] px-5 text-center">
                  <span className="text-xl text-[#888F96]">▦</span>
                  <p className="mt-2 text-[10px] font-medium text-[#D8DBDD]">
                    No appointments on this day
                  </p>
                  <p className="mt-1 text-[9px] text-[#888F96]">
                    Select another date or add an appointment.
                  </p>
                  <button
                    className="mt-3 text-[9px] font-semibold text-[#F3BF64]"
                    onClick={() => {
                      setDayScheduleOpen(false)
                      setFormDate(selectedDate)
                      setShowCreateForm(true)
                    }}
                    type="button"
                  >
                    + Add appointment
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {activeAppointment && activeLead && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setActiveAppointmentId(null)
            }
          }}
        >
          <aside
            aria-labelledby="appointment-detail-title"
            aria-modal="true"
            className="flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-[#343A3E] bg-[#0F1418] shadow-2xl shadow-black/60"
            role="dialog"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#252B2E] bg-[#0F1418]/95 px-5 py-4 backdrop-blur">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#F3BF64]">
                  Appointment file
                </p>
                <h2
                  className="mt-1 text-sm font-semibold text-[#F1F2F4]"
                  id="appointment-detail-title"
                >
                  Lead & session details
                </h2>
              </div>
              <button
                aria-label="Close appointment details"
                className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
                onClick={() => setActiveAppointmentId(null)}
                type="button"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 p-5">
              <section
                className="overflow-hidden rounded-2xl border bg-[linear-gradient(145deg,#681B22_0%,#52171D_52%,#3C171B_100%)] shadow-[0_18px_45px_rgba(0,0,0,0.28)]"
                style={{
                  background:
                    "linear-gradient(145deg, #681B22 0%, #52171D 52%, #3C171B 100%)",
                  borderColor: "rgb(135 51 59 / 60%)",
                }}
              >
                <div className="border-b border-white/10 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        alt=""
                        className="size-11 shrink-0 rounded-xl border border-[#F6D49A]/40 object-cover"
                        src={activeLead.avatar}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-white">
                          {activeLead.name} · {activeLead.interest}
                        </h3>
                        <p className="mt-1 text-[9px] text-[#E7B8B8]">
                          Lead ID #{activeLead.id}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[8px] font-semibold uppercase tracking-wide ${appointmentFileStatusTone(activeAppointment.status)}`}
                    >
                      {activeAppointment.status}
                    </span>
                  </div>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-[9px]">
                      <span className="font-semibold uppercase tracking-wide text-[#E7B8B8]">
                        Appointment progress
                      </span>
                      <span className="font-bold text-white">
                        {activeAppointment.status === "Completed"
                          ? "100%"
                          : activeAppointment.status === "Confirmed"
                            ? "84%"
                            : activeAppointment.status === "Pending"
                              ? "42%"
                              : "0%"}
                      </span>
                    </div>
                    <div
                      aria-label={`Appointment progress ${
                        activeAppointment.status === "Completed"
                          ? 100
                          : activeAppointment.status === "Confirmed"
                            ? 84
                            : activeAppointment.status === "Pending"
                              ? 42
                              : 0
                      } percent`}
                      className="h-1.5 overflow-hidden rounded-full bg-black/40"
                      role="img"
                    >
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-[#F3BF64] to-[#F6D49A] transition-all"
                        style={{
                          width:
                            activeAppointment.status === "Completed"
                              ? "100%"
                              : activeAppointment.status === "Confirmed"
                                ? "84%"
                                : activeAppointment.status === "Pending"
                                  ? "42%"
                                  : "0%",
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-4">
                    {[
                      ["Client", activeLead.name],
                      ["Placement", activeLead.placement],
                      ["Budget", "Not specified"],
                      [
                        "Session",
                        new Date(
                          `${activeAppointment.date}T00:00:00`,
                        ).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        }),
                      ],
                    ].map(([label, value]) => (
                      <div
                        className="min-w-0 bg-[#43191E]/90 px-2 py-2.5 text-center"
                        key={label}
                      >
                        <p className="text-[7px] font-semibold uppercase tracking-wider text-[#D9A4A6]">
                          {label}
                        </p>
                        <p className="mt-1 truncate text-[9px] font-semibold text-white">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#F3BF64]/60 bg-[#3B211B] text-[9px] font-bold text-[#F3BF64]">
                        {activeAppointment.artist
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold text-white">
                          {activeAppointment.artist}
                        </p>
                        <p className="text-[8px] text-[#D9A4A6]">
                          Assigned artist
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <a
                        aria-label={`Email ${activeLead.name}`}
                        className="flex size-8 items-center justify-center rounded-full border border-[#D99396]/40 bg-[#2E1518]/30 text-[#F6D49A] transition-colors hover:bg-white/10"
                        href={`mailto:${activeLead.email}`}
                      >
                        <svg
                          className="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <rect height="16" rx="2" width="20" x="2" y="4" />
                          <path d="m22 7-10 6L2 7" />
                        </svg>
                      </a>
                      <a
                        aria-label={`Call ${activeLead.name}`}
                        className="flex size-8 items-center justify-center rounded-full border border-[#D99396]/40 bg-[#2E1518]/30 text-[#F6D49A] transition-colors hover:bg-white/10"
                        href={`tel:${activeLead.phone}`}
                      >
                        <svg
                          className="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D99396]/15 bg-[#321518]/35 px-4 py-2.5 text-[8px] text-[#E7B8B8]">
                  <span>{activeAppointment.type}</span>
                  <span>{activeAppointment.time} · Studio local time</span>
                </div>
              </section>

              <section className="rounded-xl border border-[#252B2E] bg-[#11181C] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#888F96]">
                      Lead request
                    </p>
                    <h3 className="mt-1 text-xs font-semibold text-[#F1F2F4]">
                      {activeLead.interest}
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#2385F4]/30 bg-[#2385F4]/10 px-2 py-1 text-[8px] font-medium text-[#8FC5FF]">
                    {activeLead.source}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    ["Placement", activeLead.placement],
                    ["Project scale", activeLead.scale],
                    ["Lead reference", activeLead.id],
                    ["Email", activeLead.email],
                    ["Phone", activeLead.phone],
                    ["Budget", "Not specified"],
                  ].map(([label, value]) => (
                    <div
                      className="min-w-0 rounded-lg border border-[#252B2E] bg-[#090E12] px-3 py-2"
                      key={label}
                    >
                      <p className="text-[8px] uppercase tracking-wide text-[#888F96]">
                        {label}
                      </p>
                      <p className="mt-1 truncate text-[9px] font-medium text-[#D8DBDD]">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 rounded-lg border border-[#90703E]/20 bg-[#302414]/30 px-3 py-2 text-[9px] leading-4 text-[#D8C69F]">
                  Budget details are not included in this lead record.
                </p>
              </section>

              <section className="rounded-xl border border-[#252B2E] bg-[#11181C] p-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#888F96]">
                  Session timeline
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#90703E]/30 bg-[#302414] text-[#F3BF64]">
                    ▦
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-[#F1F2F4]">
                      {new Date(
                        `${activeAppointment.date}T00:00:00`,
                      ).toLocaleDateString("en-GB", {
                        weekday: "long",
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                    <p className="mt-1 text-[9px] text-[#888F96]">
                      {activeAppointment.time} · {activeAppointment.type}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2 py-1 text-[8px] ${statusTone(activeAppointment.status)}`}
                  >
                    {activeAppointment.status}
                  </span>
                </div>
              </section>

              <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                <button
                  className="rounded-lg border border-[#343A3E] px-3 py-2 text-[9px] font-medium text-[#B4B9BF] transition-colors hover:text-[#F1F2F4]"
                  onClick={() => {
                    setActiveAppointmentId(null)
                    onNavigate?.(
                      `/leads?lead=${encodeURIComponent(activeLead.name)}`,
                    )
                  }}
                  type="button"
                >
                  Open full lead profile ↗
                </button>
                <div className="flex gap-2">
                  {activeAppointment.status === "Pending" && (
                    <button
                      className="rounded-lg border border-[#23865C]/40 bg-[#123E2D]/50 px-3 py-2 text-[9px] font-semibold text-[#75D9B3] hover:bg-[#123E2D]"
                      onClick={() =>
                        updateAppointmentStatus(
                          activeAppointment.id,
                          "Confirmed",
                        )
                      }
                      type="button"
                    >
                      Confirm
                    </button>
                  )}
                  {activeAppointment.status !== "Completed" &&
                    activeAppointment.status !== "Cancelled" && (
                      <button
                        className="rounded-lg border border-[#E6444D]/30 px-3 py-2 text-[9px] font-medium text-[#F08C91] hover:bg-[#E6444D]/10"
                        onClick={() =>
                          updateAppointmentStatus(
                            activeAppointment.id,
                            "Cancelled",
                          )
                        }
                        type="button"
                      >
                        Cancel appointment
                      </button>
                    )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {showCreateForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowCreateForm(false)
          }}
        >
          <section
            aria-labelledby="new-appointment-title"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl border border-[#343A3E] bg-[#0F1418] p-5 shadow-2xl"
            role="dialog"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#252B2E] pb-4">
              <div>
                <h2
                  className="text-base font-semibold text-[#F1F2F4]"
                  id="new-appointment-title"
                >
                  Schedule from a lead
                </h2>
                <p className="mt-1 text-[10px] text-[#888F96]">
                  Client details and tattoo request are pulled from the lead
                  roster.
                </p>
              </div>
              <button
                aria-label="Close appointment form"
                className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-[#B4B9BF] hover:text-[#F3BF64]"
                onClick={() => setShowCreateForm(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <form className="mt-4 space-y-3" onSubmit={handleCreateAppointment}>
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                  Lead *
                </span>
                <select
                  className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                  onChange={(event) => setFormLeadId(event.target.value)}
                  required
                  value={formLeadId}
                >
                  {initialLeads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.name} · {lead.id}
                    </option>
                  ))}
                </select>
              </label>
              {findLead(formLeadId) && (
                <div className="flex items-center gap-3 rounded-lg border border-[#252B2E] bg-[#11181C] p-3">
                  <img
                    alt=""
                    className="size-9 rounded-full object-cover"
                    src={findLead(formLeadId)?.avatar}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-[#F1F2F4]">
                      {findLead(formLeadId)?.interest}
                    </p>
                    <p className="mt-1 truncate text-[9px] text-[#888F96]">
                      {findLead(formLeadId)?.placement} ·{" "}
                      {findLead(formLeadId)?.email}
                    </p>
                  </div>
                  <span className="ml-auto shrink-0 rounded-full border border-[#2385F4]/30 bg-[#2385F4]/10 px-2 py-1 text-[8px] text-[#8FC5FF]">
                    Lead linked
                  </span>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                    Artist *
                  </span>
                  <select
                    className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                    onChange={(event) => setFormArtist(event.target.value)}
                    value={formArtist}
                  >
                    {artistRoster.map((artist) => (
                      <option key={artist}>{artist}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                    Appointment type
                  </span>
                  <select
                    className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                    onChange={(event) =>
                      setFormType(
                        event.target.value === "Tattoo session"
                          ? "Tattoo session"
                          : "Consultation",
                      )
                    }
                    value={formType}
                  >
                    <option>Consultation</option>
                    <option>Tattoo session</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                    Date *
                  </span>
                  <input
                    className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                    onChange={(event) => setFormDate(event.target.value)}
                    required
                    type="date"
                    value={formDate}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-medium text-[#B4B9BF]">
                    Start time *
                  </span>
                  <input
                    className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                    onChange={(event) => setFormTime(event.target.value)}
                    required
                    type="time"
                    value={formTime}
                  />
                </label>
              </div>
              {formError && (
                <p className="rounded-lg border border-[#E6444D]/30 bg-[#E6444D]/10 px-3 py-2 text-[10px] text-[#F08C91]">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-[#252B2E] pt-4">
                <button
                  className="rounded-lg border border-[#343A3E] px-4 py-2.5 text-[10px] font-medium text-[#B4B9BF] hover:text-[#F1F2F4]"
                  onClick={() => setShowCreateForm(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-lg bg-[#E5B638] px-4 py-2.5 text-[10px] font-semibold text-[#172015] hover:bg-[#F3BF64]"
                  type="submit"
                >
                  Add appointment
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
