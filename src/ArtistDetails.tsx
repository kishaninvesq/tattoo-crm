import {
  FormEvent,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

import StudioSidebar from "./StudioSidebar"

import type { TattooArtist } from "./Artists"

export type ArtistDetailsProps = {
  artist: TattooArtist

  onBack: () => void

  onEdit?: (artist: TattooArtist) => void

  onNavigate?: (path: string) => void
}

type ArtistTab = "overview" | "portfolio" | "bookings" | "leads" | "audit" | "security"

type ArtistTabConfig = {
  id: ArtistTab
  label: string
  badge?: string
}

const tabs: ArtistTabConfig[] = [
  { id: "overview", label: "Overview & Studio Details" },

  { id: "portfolio", label: "Portfolio & Designs", badge: "4" },

  { id: "bookings", label: "Upcoming Bookings", badge: "3" },

  { id: "leads", label: "Nearby Leads", badge: "4" },

  { id: "audit", label: "System & Audit Log" },

  { id: "security", label: "Password & Access" },
]

const designItems = [
  {
    title: "Nordic Mythological Blackwork Sleeve",

    category: "Blackwork",

    placement: "Full sleeve",

    sessions: "3 sessions",

    image: "/assets/designs/design_lion.jpg",
  },

  {
    title: "Japanese Dragon Composition",

    category: "Illustrative",

    placement: "Upper back",

    sessions: "2 sessions",

    image: "/assets/designs/design_dragon.jpg",
  },

  {
    title: "Botanical Peony & Serpent",

    category: "Fine line",

    placement: "Forearm",

    sessions: "1 session",

    image: "/assets/designs/design_floral.jpg",
  },

  {
    title: "Realistic Portrait Shading",

    category: "Realism",

    placement: "Outer thigh",

    sessions: "2 sessions",

    image: "/assets/designs/design_portrait.jpg",
  },
]

const leadSuggestions = [
  {
    id: "TS-084",
    name: "James Carter",
    idea: "A dark botanical sleeve with fine-line leaves and subtle stippling.",
    placement: "Full sleeve",
    style: "Blackwork",
    city: "Berlin",
    initials: "JC",
    requestedDate: "2026-10-27",
    requestedTime: "11:30",
    latitude: 52.5303,
    longitude: 13.3846,
  },
  {
    id: "TS-083",
    name: "Olivia Bennett",
    idea: "Geometric mandala with a clean, symmetrical center on the upper back.",
    placement: "Upper back",
    style: "Geometric",
    city: "Berlin",
    initials: "OB",
    requestedDate: "2026-10-28",
    requestedTime: "15:00",
    latitude: 52.5105,
    longitude: 13.4472,
  },
  {
    id: "TS-082",
    name: "Daniel Cooper",
    idea: "A realistic portrait with detailed shading on the outer forearm.",
    placement: "Outer forearm",
    style: "Realism",
    city: "Berlin",
    initials: "DC",
    requestedDate: "2026-10-30",
    requestedTime: "12:30",
    latitude: 52.5008,
    longitude: 13.4031,
  },
  {
    id: "TS-081",
    name: "Isabella Reed",
    idea: "Small fine-line floral ribcage piece inspired by wildflowers.",
    placement: "Ribcage",
    style: "Fine line",
    city: "Berlin",
    initials: "IR",
    requestedDate: "2026-11-02",
    requestedTime: "16:00",
    latitude: 52.5228,
    longitude: 13.4312,
  },
]

type LeadSuggestion = typeof leadSuggestions[number]

type NearbyLead = LeadSuggestion & {
  distanceKm: number
}

type ArtistCalendarEvent = {
  id: string
  date: string
  time: string
  title: string
  description: string
  status: string
  secondary?: string
}

function distanceInKm(start: [number, number], end: [number, number]): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180
  const [startLatitude, startLongitude] = start.map(radians)
  const [endLatitude, endLongitude] = end.map(radians)
  const latitudeDelta = endLatitude - startLatitude
  const longitudeDelta = endLongitude - startLongitude
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(startLatitude) *
      Math.cos(endLatitude) *
      Math.sin(longitudeDelta / 2) ** 2

  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
}

const cityMapCenters: Record<string, {
  name: string
  center: [number, number]
}> = {
  berlin: { name: "Berlin", center: [52.5208, 13.405] },
  hamburg: { name: "Hamburg", center: [53.5511, 9.9937] },
  munich: { name: "Munich", center: [48.1372, 11.5756] },
  münchen: { name: "Munich", center: [48.1372, 11.5756] },
  cologne: { name: "Cologne", center: [50.9375, 6.9603] },
  köln: { name: "Cologne", center: [50.9375, 6.9603] },
  frankfurt: { name: "Frankfurt", center: [50.1109, 8.6821] },
  leipzig: { name: "Leipzig", center: [51.3397, 12.3731] },
  dresden: { name: "Dresden", center: [51.0504, 13.7373] },
  stuttgart: { name: "Stuttgart", center: [48.7758, 9.1829] },
}

function createNearbyLeadIcon(lead: NearbyLead, selected: boolean) {
  return L.divIcon({
    className: "",
    html: `<div style="width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:${
      selected ? "#f3bf64" : "#123e2d"
    };border:2px solid ${selected ? "#fff" : "#75d9b3"};color:${
      selected ? "#172015" : "#f1f2f4"
    };font-size:9px;font-weight:700;box-shadow:0 2px 10px #0009">${lead.initials}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  })
}

function NearbyLeadMap({
  leads,
  city,
  center,
  selectedLeadId,
  onSelectLead,
  onGoToLead,
}: {
  leads: NearbyLead[]
  city: string
  center: [number, number]
  selectedLeadId: string
  onSelectLead: (leadId: string) => void
  onGoToLead: (lead: NearbyLead) => void
}) {
  const mapElementRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const leadMarkersRef = useRef(new Map<string, L.Marker>())
  const onSelectLeadRef = useRef(onSelectLead)
  const onGoToLeadRef = useRef(onGoToLead)
  const selectedLeadIdRef = useRef(selectedLeadId)

  useEffect(() => {
    onSelectLeadRef.current = onSelectLead
    onGoToLeadRef.current = onGoToLead
    selectedLeadIdRef.current = selectedLeadId
  }, [onSelectLead, onGoToLead, selectedLeadId])

  useEffect(() => {
    leadMarkersRef.current.forEach((marker, leadId) => {
      const lead = leads.find((item) => item.id === leadId)
      if (lead)
        marker.setIcon(createNearbyLeadIcon(lead, leadId === selectedLeadId))
    })
  }, [leads, selectedLeadId])

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return

    const map = L.map(mapElementRef.current, {
      scrollWheelZoom: false,
      zoomControl: false,
    }).setView(center, 12)
    mapRef.current = map

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    L.control.zoom({ position: "topright" }).addTo(map)

    const studioIcon = L.divIcon({
      className: "",
      html: '<div style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#f3bf64;border:3px solid #fff;color:#172015;font-size:14px;font-weight:800;box-shadow:0 2px 12px #0009">S</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })

    const points: L.LatLngExpression[] = [center]
    L.marker(center, { icon: studioIcon, title: "Artist studio area" })
      .addTo(map)
      .bindPopup(`<strong>Artist studio area</strong><br>${city}`)

    leads.forEach((lead) => {
      const location: L.LatLngExpression = [lead.latitude, lead.longitude]
      points.push(location)
      const marker = L.marker(location, {
        icon: createNearbyLeadIcon(lead, lead.id === selectedLeadIdRef.current),
        title: lead.name,
        alt: lead.name,
      })
        .addTo(map)
        .bindPopup(
          `<strong>${lead.name}</strong><br>${lead.style} · ${lead.placement}<br>About ${lead.distanceKm.toFixed(1)} km away<br>Preferred: ${new Date(`${lead.requestedDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} · ${lead.requestedTime}<br><button type="button" data-lead-id="${lead.id}" style="margin-top:6px;color:#172015;background:#f3bf64;border:0;border-radius:5px;padding:4px 8px;cursor:pointer">Go to lead</button>`,
        )
        .on("click", () => onSelectLeadRef.current(lead.id))
        .on("popupopen", (event) => {
          event.popup
            .getElement()
            ?.querySelector("button[data-lead-id]")
            ?.addEventListener("click", () => onGoToLeadRef.current(lead))
        })
      leadMarkersRef.current.set(lead.id, marker)
    })

    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points).pad(0.18))
    }

    return () => {
      map.remove()
      mapRef.current = null
      leadMarkersRef.current.clear()
    }
  }, [center, city, leads])

  return (
    <div
      aria-label={`Map of the artist studio and nearby lead suggestions in ${city}`}
      className="artist-nearby-map h-[300px] w-full overflow-hidden rounded-lg border border-[#252B2E] bg-[#11181C] sm:h-[360px]"
      ref={mapElementRef}
      role="application"
    />
  )
}

function SectionCard({
  title,

  subtitle,

  children,

  className = "",
}: {
  title: string

  subtitle?: string

  children: ReactNode

  className?: string
}) {
  return (
    <section
      className={`rounded-xl border border-[#252B2E] bg-[#0F1418] p-4 sm:p-5 ${className}`}
    >
      <div className="mb-4 border-b border-[#252B2E] pb-3">
        <h2 className="text-sm font-semibold text-[#F1F2F4]">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-[11px] text-[#888F96]">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  )
}

function DetailRow({
  label,
  value,
}: {
  label: string
  value?: string | number
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-[#20272B] bg-[#090E12] px-3 py-2.5">
      <span className="text-[11px] text-[#888F96]">{label}</span>
      <span className="min-w-0 break-all text-right text-[11px] font-medium text-[#D8DBDD]">
        {value || "—"}
      </span>
    </div>
  )
}

function ArtistCalendar({
  events,
  actionLabel,
  onAction,
}: {
  events: ArtistCalendarEvent[]
  actionLabel?: string
  onAction?: (eventId: string) => void
}) {
  const firstEventDate = [...events].sort((a, b) =>
    a.date.localeCompare(b.date),
  )[0]?.date
  const initialDate = firstEventDate
    ? new Date(`${firstEventDate}T00:00:00`)
    : new Date()
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  )
  const [selectedDate, setSelectedDate] = useState(
    () => firstEventDate ?? toDateKey(new Date()),
  )
  const year = visibleMonth.getFullYear()
  const month = visibleMonth.getMonth()
  const monthDays = new Date(year, month + 1, 0).getDate()
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7
  const dateCells: Array<number | null> = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: monthDays }, (_, index) => index + 1),
  ]
  const eventCounts = events.reduce<Record<string, number>>((counts, event) => {
    counts[event.date] = (counts[event.date] ?? 0) + 1
    return counts
  }, {})
  const selectedEvents = events.filter((event) => event.date === selectedDate)
  const moveMonth = (amount: number) => {
    const nextMonth = new Date(year, month + amount, 1)
    setVisibleMonth(nextMonth)
    setSelectedDate(toDateKey(nextMonth))
  }
  const formattedSelectedDate = new Date(
    `${selectedDate}T00:00:00`,
  ).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-xl border border-[#252B2E] bg-[#11181C] p-3 sm:p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-semibold text-[#F1F2F4]">
              {visibleMonth.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <p className="mt-1 text-[10px] text-[#888F96]">
              {events.length} scheduled {events.length === 1 ? "item" : "items"}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              aria-label="Previous month"
              className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-sm text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
              onClick={() => moveMonth(-1)}
              type="button"
            >
              ‹
            </button>
            <button
              aria-label="Next month"
              className="flex size-8 items-center justify-center rounded-lg border border-[#343A3E] text-sm text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-[#F3BF64]"
              onClick={() => moveMonth(1)}
              type="button"
            >
              ›
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span
              className="pb-2 text-[9px] font-medium uppercase tracking-wide text-[#888F96]"
              key={day}
            >
              {day}
            </span>
          ))}
          {dateCells.map((day, index) => {
            if (day === null) {
              return (
                <span
                  aria-hidden="true"
                  className="min-h-14 sm:min-h-16"
                  key={`empty-${index}`}
                />
              )
            }
            const date = toDateKey(new Date(year, month, day))
            const dayEvents = eventCounts[date] ?? 0
            const isSelected = date === selectedDate
            return (
              <button
                aria-label={`${new Date(`${date}T00:00:00`).toLocaleDateString(
                  "en-GB",
                  {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  },
                )}${dayEvents ? `, ${dayEvents} scheduled` : ""}`}
                aria-pressed={isSelected}
                className={`relative flex min-h-14 flex-col items-center rounded-lg border px-1 py-1.5 text-[10px] transition-colors sm:min-h-16 ${
                  isSelected
                    ? "border-[#90703E]/70 bg-[#302414] text-[#F3BF64]"
                    : dayEvents
                      ? "border-[#252B2E] bg-[#0D1215] text-[#F1F2F4] hover:border-[#90703E]/50"
                      : "border-transparent text-[#888F96] hover:border-[#343A3E] hover:text-[#D8DBDD]"
                }`}
                key={date}
                onClick={() => setSelectedDate(date)}
                type="button"
              >
                <span>{day}</span>
                {dayEvents > 0 && (
                  <span className="mt-1 flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-[#75D9B3]" />
                    <span className="text-[8px] text-[#BDE3D2]">
                      {dayEvents}
                    </span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-[#252B2E] pt-3 text-[9px] text-[#888F96]">
          <span className="size-2 rounded-full bg-[#75D9B3]" />
          Scheduled items · select a day to see details
        </div>
      </section>

      <section
        aria-live="polite"
        className="rounded-xl border border-[#252B2E] bg-[#11181C] p-3 sm:p-4"
      >
        <h3 className="mb-3 text-xs font-semibold text-[#F1F2F4]">
          {formattedSelectedDate}
        </h3>
        {selectedEvents.length > 0 ? (
          <div className="space-y-2">
            {selectedEvents.map((event) => (
              <article
                className="rounded-lg border border-[#252B2E] bg-[#0D1215] p-3"
                key={event.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-[#F1F2F4]">
                      {event.title}
                    </p>
                    <p className="mt-1 text-[9px] leading-4 text-[#B4B9BF]">
                      {event.description}
                    </p>
                    {event.secondary && (
                      <p className="mt-1 text-[9px] leading-4 text-[#888F96]">
                        {event.secondary}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full border border-[#90703E]/30 bg-[#302414]/60 px-2 py-1 text-[9px] text-[#F3BF64]">
                    {event.status}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#252B2E] pt-2">
                  <span className="text-[10px] font-medium text-[#75D9B3]">
                    {event.time}
                  </span>
                  {actionLabel && onAction && (
                    <button
                      className="rounded-md border border-[#343A3E] px-2.5 py-1.5 text-[9px] font-medium text-[#F3BF64] transition-colors hover:border-[#F3BF64]/50 hover:bg-[#302414]/40"
                      onClick={() => onAction(event.id)}
                      type="button"
                    >
                      {actionLabel} →
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-[#343A3E] px-4 text-center">
            <span className="text-xl text-[#888F96]">▦</span>
            <p className="mt-2 text-[10px] font-medium text-[#D8DBDD]">
              Nothing scheduled
            </p>
            <p className="mt-1 text-[9px] leading-4 text-[#888F96]">
              Choose a highlighted day to view its schedule.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function toDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export default function ArtistDetails({
  artist,
  onBack,
  onEdit,
  onNavigate,
}: ArtistDetailsProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [activeTab, setActiveTab] = useState<ArtistTab>("overview")

  const [selectedNearbyLeadId, setSelectedNearbyLeadId] = useState("")

  const [nearbyRadius, setNearbyRadius] = useState(10)

  const [nearbyLeadsView, setNearbyLeadsView] = useState<"map" | "calendar">(
    "map",
  )

  const [bookingsView, setBookingsView] = useState<"list" | "calendar">("list")

  const [newPassword, setNewPassword] = useState("")

  const [confirmPassword, setConfirmPassword] = useState("")

  const [passwordNotice, setPasswordNotice] = useState("")

  const [passwordNoticeType, setPasswordNoticeType] =
    useState<"error" | "info">("info")

  const [showNewPassword, setShowNewPassword] = useState(false)

  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const passwordRequirements = [
    { label: "At least 12 characters", met: newPassword.length >= 12 },
    { label: "One uppercase letter", met: /[A-Z]/.test(newPassword) },
    { label: "One lowercase letter", met: /[a-z]/.test(newPassword) },
    { label: "One number", met: /\d/.test(newPassword) },
    { label: "One symbol", met: /[^A-Za-z0-9]/.test(newPassword) },
  ]
  const passwordStrength = passwordRequirements.filter(
    (requirement) => requirement.met,
  ).length
  const passwordStrengthLabel =
    passwordStrength === 5
      ? "Strong"
      : passwordStrength >= 3
        ? "Good"
        : passwordStrength >= 1
          ? "Needs work"
          : "Not set"

  const statusTone =
    artist.status === "Active"
      ? "border-[#23865C]/40 bg-[#123E2D] text-[#BDE3D2]"
      : artist.status === "On Leave"
        ? "border-[#F5A51B]/30 bg-[#3D301B] text-[#F5A51B]"
        : "border-[#2A3034] bg-[#282E33] text-[#B4B9BF]"

  const mapCity =
    cityMapCenters[artist.city?.trim().toLowerCase() ?? "berlin"] ??
    cityMapCenters.berlin
  const locationLeads = useMemo(
    () =>
      leadSuggestions.map((lead) => ({
        ...lead,
        city: mapCity.name,
        latitude: mapCity.center[0] + (lead.latitude - 52.5208),
        longitude: mapCity.center[1] + (lead.longitude - 13.405),
        distanceKm: distanceInKm(mapCity.center, [
          mapCity.center[0] + (lead.latitude - 52.5208),
          mapCity.center[1] + (lead.longitude - 13.405),
        ]),
      })),
    [mapCity],
  )
  const matchingLeads = useMemo(
    () =>
      locationLeads
        .filter((lead) =>
          artist.styles.some(
            (style) => style.toLowerCase() === lead.style.toLowerCase(),
          ),
        )
        .sort((first, second) => first.distanceKm - second.distanceKm),
    [artist.styles, locationLeads],
  )
  const styleMatches = matchingLeads.length ? matchingLeads : locationLeads
  const visibleNearbyLeads = styleMatches.filter(
    (lead) => lead.distanceKm <= nearbyRadius,
  )
  const selectedNearbyLead =
    visibleNearbyLeads.find((lead) => lead.id === selectedNearbyLeadId) ??
    visibleNearbyLeads[0]
  const leadCalendarEvents: ArtistCalendarEvent[] = visibleNearbyLeads.map(
    (lead) => ({
      id: lead.id,
      date: lead.requestedDate,
      time: lead.requestedTime,
      title: `${lead.name} · ${lead.id}`,
      description: `${lead.style} · ${lead.placement} · ${lead.distanceKm.toFixed(1)} km away`,
      secondary: lead.idea,
      status: "New lead",
    }),
  )
  const bookingItems = [
    {
      id: "booking-1",
      title: `${artist.styles[0] || "Custom"} tattoo consultation`,
      client: "Mara Schneider",
      date: "2026-10-27",
      time: "11:00 – 12:00",
      status: "Confirmed",
      amount: "Deposit pending",
    },
    {
      id: "booking-2",
      title: `${artist.styles[1] || artist.styles[0] || "Custom"} design session`,
      client: "David Becker",
      date: "2026-10-30",
      time: "14:00 – 18:00",
      status: "Scheduled",
      amount: "Details pending",
    },
    {
      id: "booking-3",
      title: "New client design consultation",
      client: "Sophie Wagner",
      date: "2026-11-02",
      time: "16:30 – 17:30",
      status: "Requested",
      amount: "Not paid",
    },
  ]
  const bookingCalendarEvents: ArtistCalendarEvent[] = bookingItems.map(
    (booking) => ({
      id: booking.id,
      date: booking.date,
      time: booking.time,
      title: booking.title,
      description: `Client: ${booking.client} · ${artist.studio}`,
      secondary: booking.amount,
      status: booking.status,
    }),
  )

  const goToLead = (lead: NearbyLead) => {
    onNavigate?.(`/leads?lead=${encodeURIComponent(lead.name)}`)
  }

  const handleSidebarNavigate = (page: string) => {
    if (page === "Tattoo Artist" || page === "Artists") {
      onBack()
    } else if (page === "Dashboard") {
      onNavigate?.("/")
    } else if (page === "Leads") {
      onNavigate?.("/leads")
    } else if (page === "Appointments") {
      onNavigate?.("/appointments")
    } else if (page === "Tasks") {
      onNavigate?.("/tasks")
    }
  }

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (passwordStrength < passwordRequirements.length) {
      setPasswordNoticeType("error")
      setPasswordNotice("Meet all password requirements before continuing.")

      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordNoticeType("error")
      setPasswordNotice("The password confirmation does not match.")

      return
    }

    setPasswordNoticeType("info")
    setPasswordNotice(
      "Password meets the security policy. Connect an authentication service to apply this change.",
    )

    setNewPassword("")

    setConfirmPassword("")
  }

  return (
    <div className="flex min-h-screen w-full bg-[#090E12] text-[#F1F2F4] antialiased">
      <StudioSidebar
        activePage="Tattoo Artist"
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
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#302414] text-[10px] font-bold text-[#F3BF64]">
                SN
              </span>
              <div>
                <p className="text-[10px] font-semibold text-[#F1F2F4]">
                  Super admin New
                </p>
                <p className="text-[9px] text-[#888F96]">
                  ahemadinvesq@gmail.com
                </p>
              </div>
            </div>
            <button
              className="rounded-md border border-[#252B2E] px-3 py-1.5 text-[10px] font-medium text-[#B4B9BF] hover:text-white"
              onClick={() => onNavigate?.("/")}
              type="button"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] text-[#888F96]">
            <button
              className="rounded-lg border border-[#252B2E] bg-[#0F1418] px-3 py-1.5 text-[#D8DBDD] hover:border-[#52575B]"
              onClick={onBack}
              type="button"
            >
              ← Back to list
            </button>
            <span>/</span>
            <span>Tattoo Artists</span>
            <span>/</span>
            <span className="text-[#F1F2F4]">{artist.name}</span>
          </div>

          <section className="overflow-hidden rounded-xl border border-[#252B2E] bg-[#0F1418]">
            <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#343A3E] bg-[#1A2024] text-sm font-semibold text-[#F3BF64]">
                  {artist.avatar ? (
                    <img
                      alt={artist.name}
                      className="size-full object-cover"
                      src={artist.avatar}
                    />
                  ) : (
                    artist.initials
                  )}
                  <span className="absolute bottom-0.5 right-0.5 size-2.5 rounded-full border-2 border-[#0F1418] bg-[#29BA75]" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-lg font-semibold text-white sm:text-xl">
                      {artist.name}
                    </h1>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusTone}`}
                    >
                      {artist.status}
                    </span>
                    <span className="rounded-full border border-[#252B2E] px-2 py-0.5 font-mono text-[9px] text-[#888F96]">
                      ID {artist.id}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {artist.email && (
                      <a
                        className="rounded-md border border-[#252B2E] px-2 py-1 text-[10px] text-[#B4B9BF] hover:text-[#F3BF64]"
                        href={`mailto:${artist.email}`}
                      >
                        ✉ {artist.email}
                      </a>
                    )}
                    <a
                      className="rounded-md border border-[#252B2E] px-2 py-1 text-[10px] text-[#B4B9BF] hover:text-[#75D9B3]"
                      href={`tel:${artist.phone}`}
                    >
                      ☎ {artist.phone}
                    </a>
                    {artist.website && (
                      <a
                        className="rounded-md border border-[#252B2E] px-2 py-1 text-[10px] text-[#B4B9BF] hover:text-[#75D9B3]"
                        href={artist.website}
                        rel="noreferrer"
                        target="_blank"
                      >
                        ↗ Website
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  className="rounded-lg border border-[#343A3E] bg-[#171D21] px-3 py-2 text-[11px] font-medium text-[#D8DBDD] hover:border-[#F3BF64]/50"
                  onClick={() => onEdit?.(artist)}
                  type="button"
                >
                  Edit Artist
                </button>
                <button
                  className="rounded-lg bg-[#E5B638] px-3 py-2 text-[11px] font-semibold text-[#172015] hover:bg-[#F3BF64]"
                  onClick={() => setActiveTab("bookings")}
                  type="button"
                >
                  + Book Consultation
                </button>
              </div>
            </div>
            <div className="grid border-t border-[#252B2E] sm:grid-cols-2">
              <div className="flex items-center gap-3 border-b border-[#252B2E] px-4 py-3 sm:border-b-0 sm:border-r sm:px-5">
                <span className="flex size-8 items-center justify-center rounded-lg border border-[#23865C]/30 bg-[#123E2D] text-[#29BA75]">
                  ✓
                </span>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-[#888F96]">
                    Completed tattoos
                  </p>
                  <p className="text-xs">
                    <span className="font-semibold text-[#29BA75]">
                      {artist.completedTattoos}
                    </span>{" "}
                    <span className="text-[#888F96]">Tattoos done</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className="flex size-8 items-center justify-center rounded-lg border border-[#2385F4]/30 bg-[#10253A] text-[#2385F4]">
                  ▦
                </span>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-[#888F96]">
                    Upcoming sessions
                  </p>
                  <p className="text-xs">
                    <span className="font-semibold text-[#F1F2F4]">
                      {artist.upcomingAppointments}
                    </span>{" "}
                    <span className="text-[#888F96]">This month</span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          <nav
            aria-label="Artist profile sections"
            className="mt-4 flex gap-1 overflow-x-auto border-b border-[#252B2E]"
          >
            {tabs.map((tab) => (
              <button
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[10px] transition-colors sm:text-[11px] ${
                  activeTab === tab.id
                    ? "border-[#F3BF64] text-[#F3BF64]"
                    : "border-transparent text-[#888F96] hover:text-[#D8DBDD]"
                }`}
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)

                  setPasswordNotice("")
                }}
                type="button"
              >
                {tab.label}
                {tab.badge && (
                  <span className="rounded-full bg-[#1C2428] px-1.5 py-0.5 text-[9px] text-[#B4B9BF]">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="py-4">
            {activeTab === "overview" && (
              <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-3">
                  <SectionCard
                    title="Artist Profile & Bio"
                    subtitle="Profile summary and studio role"
                  >
                    <p className="text-xs leading-6 text-[#B4B9BF]">
                      {artist.bio || "No artist bio has been added yet."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#252B2E] pt-3">
                      <span className="rounded-md border border-[#90703E]/40 bg-[#3B2D16]/60 px-2 py-1 text-[10px] text-[#F3BF64]">
                        {artist.role}
                      </span>
                      <span className="rounded-md border border-[#252B2E] bg-[#11181C] px-2 py-1 text-[10px] text-[#B4B9BF]">
                        Joined {artist.joinedDate}
                      </span>
                      <span className="rounded-md border border-[#23865C]/30 bg-[#123E2D]/60 px-2 py-1 text-[10px] text-[#BDE3D2]">
                        {artist.experience} experience
                      </span>
                    </div>
                  </SectionCard>
                  <SectionCard
                    title="Style Specialties & Techniques"
                    subtitle="Tattoo styles recorded for this artist"
                  >
                    <div className="flex flex-wrap gap-2">
                      {artist.styles.length ? (
                        artist.styles.map((style) => (
                          <span
                            className="rounded-lg border border-[#343A3E] bg-[#11181C] px-3 py-2 text-[11px] text-[#D8DBDD]"
                            key={style}
                          >
                            <span className="mr-2 text-[#F3BF64]">●</span>
                            {style}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-[#888F96]">
                          No styles have been added.
                        </p>
                      )}
                    </div>
                  </SectionCard>
                  <SectionCard
                    title="Payment Details & Payout Accounts"
                    subtitle="Payment information saved on the artist profile"
                  >
                    <div className="grid gap-2 sm:grid-cols-2">
                      <DetailRow label="PayPal account" value={artist.paypal} />
                      <DetailRow label="IBAN" value={artist.iban} />
                      <DetailRow label="Commission" value={artist.commission} />
                      <DetailRow
                        label="Specialty rate"
                        value={artist.specialtyRate}
                      />
                    </div>
                  </SectionCard>
                </div>
                <div className="space-y-3">
                  <SectionCard
                    title="Studio Location & Address"
                    subtitle="Primary studio and physical location"
                  >
                    <div className="space-y-2">
                      <DetailRow label="Studio" value={artist.studio} />
                      <DetailRow label="Street" value={artist.street} />
                      <DetailRow
                        label="Postal code"
                        value={artist.postalCode || artist.location}
                      />
                      <DetailRow label="City" value={artist.city} />
                      <DetailRow
                        label="Country"
                        value={artist.country || "Germany"}
                      />
                      <DetailRow label="CEO name" value={artist.ceoName} />
                    </div>
                  </SectionCard>
                  <SectionCard
                    title="System Information"
                    subtitle="Profile record and account management"
                  >
                    <div className="space-y-2">
                      <DetailRow label="System ID" value={artist.id} />
                      <DetailRow label="UUID" value={artist.uuid} />
                      <DetailRow label="Created at" value={artist.createdAt} />
                      <DetailRow label="Updated at" value={artist.updatedAt} />
                      <DetailRow label="Created by" value={artist.createdBy} />
                      <DetailRow label="Updated by" value={artist.updatedBy} />
                    </div>
                    <button
                      className="mt-3 w-full rounded-lg border border-[#343A3E] px-3 py-2 text-left text-[11px] text-[#F3BF64] hover:bg-[#171D21]"
                      onClick={() => setActiveTab("security")}
                      type="button"
                    >
                      Manage artist password & access →
                    </button>
                  </SectionCard>
                </div>
              </div>
            )}

            {activeTab === "portfolio" && (
              <SectionCard
                title="Artist Portfolio & Stencil Works"
                subtitle="Showcase of completed client pieces and verified flash concepts"
              >
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {designItems.map((design) => (
                    <article
                      className="overflow-hidden rounded-xl border border-[#252B2E] bg-[#11181C]"
                      key={design.title}
                    >
                      <img
                        alt={design.title}
                        className="h-40 w-full object-cover"
                        src={design.image}
                      />
                      <div className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-semibold text-[#F1F2F4]">
                            {design.title}
                          </h3>
                          <span className="shrink-0 rounded bg-[#302414] px-1.5 py-1 text-[9px] text-[#F3BF64]">
                            {design.category}
                          </span>
                        </div>
                        <p className="mt-2 text-[10px] text-[#888F96]">
                          Placement: {design.placement}
                        </p>
                        <p className="mt-1 text-[10px] text-[#888F96]">
                          {design.sessions}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
                <button
                  className="mt-4 rounded-lg bg-[#E5B638] px-3 py-2 text-[11px] font-semibold text-[#172015] hover:bg-[#F3BF64]"
                  onClick={() =>
                    setPasswordNotice(
                      "Portfolio upload is a preview in this demo.",
                    )
                  }
                  type="button"
                >
                  + Upload Artwork
                </button>
                {passwordNotice && (
                  <p className="mt-2 text-[11px] text-[#F6D49A]">
                    {passwordNotice}
                  </p>
                )}
              </SectionCard>
            )}

            {activeTab === "bookings" && (
              <SectionCard
                title={`Scheduled Appointments for ${artist.name}`}
                subtitle="Upcoming session and consultation preview"
              >
                <div className="mb-4 rounded-lg border border-[#90703E]/30 bg-[#302414]/50 px-3 py-2 text-[10px] leading-5 text-[#D8C69F]">
                  This roster preview does not yet connect to live appointment
                  records. Example appointments are shown in the calendar for
                  October–November 2026.
                </div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[10px] text-[#888F96]">
                    {bookingItems.length} upcoming appointments
                  </p>
                  <div
                    aria-label="Booking display"
                    className="inline-flex rounded-lg border border-[#343A3E] bg-[#090E12] p-1"
                    role="group"
                  >
                    {(["list", "calendar"] as const).map((view) => (
                      <button
                        aria-pressed={bookingsView === view}
                        className={`rounded-md px-3 py-1.5 text-[10px] font-medium capitalize transition-colors ${
                          bookingsView === view
                            ? "bg-[#302414] text-[#F3BF64]"
                            : "text-[#888F96] hover:text-[#D8DBDD]"
                        }`}
                        key={view}
                        onClick={() => setBookingsView(view)}
                        type="button"
                      >
                        {view === "list" ? "List view" : "Calendar"}
                      </button>
                    ))}
                  </div>
                </div>
                {bookingsView === "calendar" ? (
                  <ArtistCalendar events={bookingCalendarEvents} />
                ) : (
                  bookingItems.map((booking) => (
                    <article
                      className="mb-2 flex flex-col gap-3 rounded-xl border border-[#252B2E] bg-[#11181C] p-3 sm:flex-row sm:items-center sm:justify-between"
                      key={booking.id}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#90703E]/40 bg-[#302414] text-[#F3BF64]">
                          ▦
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-xs font-medium text-[#F1F2F4]">
                            {booking.title}
                          </h3>
                          <p className="mt-1 text-[10px] text-[#888F96]">
                            Client: {booking.client} · {artist.studio}
                          </p>
                          <p className="mt-1 text-[10px] text-[#F3BF64]">
                            {new Date(
                              `${booking.date}T00:00:00`,
                            ).toLocaleDateString("en-GB", {
                              weekday: "short",
                              day: "2-digit",
                              month: "short",
                            })}{" "}
                            · {booking.time}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full border border-[#23865C]/30 bg-[#123E2D]/60 px-2 py-1 text-[9px] text-[#BDE3D2]">
                          {booking.status}
                        </span>
                        <span className="rounded-full border border-[#252B2E] px-2 py-1 text-[9px] text-[#B4B9BF]">
                          {booking.amount}
                        </span>
                      </div>
                    </article>
                  ))
                )}
              </SectionCard>
            )}

            {activeTab === "leads" && (
              <SectionCard
                title={`Lead ideas matching ${artist.name}`}
                subtitle="Explore style-matched opportunities by location or preferred consultation time"
              >
                <div className="mb-4 rounded-lg border border-[#90703E]/30 bg-[#302414]/50 px-3 py-2 text-[10px] leading-5 text-[#D8C69F]">
                  Preview locations only: the map pins are sample locations
                  around {mapCity.name}. Connect real lead addresses to show
                  verified distances. The distance filter and distances below
                  use approximate sample coordinates. Consultation dates and
                  times are sample lead preferences, not confirmed bookings.
                </div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-medium text-[#D8DBDD]">
                      {visibleNearbyLeads.length} matching lead
                      {visibleNearbyLeads.length === 1 ? "" : "s"}
                    </p>
                    <p className="mt-1 text-[9px] text-[#888F96]">
                      View lead locations or their preferred consultation times
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 text-[10px] text-[#888F96]">
                      Radius
                      <select
                        aria-label="Nearby lead radius"
                        className="rounded-md border border-[#343A3E] bg-[#090E12] px-2 py-1.5 text-[10px] text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                        onChange={(event) =>
                          setNearbyRadius(Number(event.target.value))
                        }
                        value={nearbyRadius}
                      >
                        <option value={2}>2 km</option>
                        <option value={5}>5 km</option>
                        <option value={10}>10 km</option>
                        <option value={25}>25 km</option>
                        <option value={50}>50 km</option>
                      </select>
                    </label>
                    <div
                      aria-label="Nearby lead view"
                      className="inline-flex rounded-lg border border-[#343A3E] bg-[#090E12] p-1"
                      role="group"
                    >
                      {(["map", "calendar"] as const).map((view) => (
                        <button
                          aria-pressed={nearbyLeadsView === view}
                          className={`rounded-md px-3 py-1.5 text-[10px] font-medium capitalize transition-colors ${
                            nearbyLeadsView === view
                              ? "bg-[#302414] text-[#F3BF64]"
                              : "text-[#888F96] hover:text-[#D8DBDD]"
                          }`}
                          key={view}
                          onClick={() => setNearbyLeadsView(view)}
                          type="button"
                        >
                          {view === "map" ? "Map & list" : "Calendar"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {nearbyLeadsView === "map" ? (
                  <>
                    <div className="grid gap-3 xl:grid-cols-[1.3fr_0.7fr]">
                      <NearbyLeadMap
                        leads={visibleNearbyLeads}
                        city={mapCity.name}
                        center={mapCity.center}
                        selectedLeadId={selectedNearbyLead?.id ?? ""}
                        onGoToLead={goToLead}
                        onSelectLead={setSelectedNearbyLeadId}
                      />
                      <div className="flex min-h-[300px] flex-col overflow-hidden rounded-lg border border-[#252B2E] bg-[#11181C] sm:min-h-[360px]">
                        <div className="flex items-center justify-between gap-3 border-b border-[#252B2E] p-3">
                          <div>
                            <h3 className="text-xs font-semibold text-[#F1F2F4]">
                              Nearby lead listing
                            </h3>
                            <p className="mt-1 text-[10px] text-[#888F96]">
                              {visibleNearbyLeads.length} of{" "}
                              {styleMatches.length} style matches
                            </p>
                          </div>
                        </div>

                        <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
                          {visibleNearbyLeads.length > 0 ? (
                            visibleNearbyLeads.map((lead) => {
                              const isSelected =
                                selectedNearbyLead?.id === lead.id
                              return (
                                <article
                                  className={`rounded-lg border p-3 transition-colors ${
                                    isSelected
                                      ? "border-[#90703E]/60 bg-[#302414]/40"
                                      : "border-[#252B2E] bg-[#0D1215] hover:border-[#3A4248]"
                                  }`}
                                  key={lead.id}
                                >
                                  <button
                                    aria-pressed={isSelected}
                                    className="flex w-full items-start justify-between gap-3 text-left"
                                    onClick={() =>
                                      setSelectedNearbyLeadId(lead.id)
                                    }
                                    type="button"
                                  >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                      <span
                                        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                                          isSelected
                                            ? "bg-[#F3BF64] text-[#172015]"
                                            : "bg-[#2B333C] text-[#F3BF64]"
                                        }`}
                                      >
                                        {lead.initials}
                                      </span>
                                      <span className="min-w-0">
                                        <span className="block truncate text-[11px] font-semibold text-[#F1F2F4]">
                                          {lead.name}
                                        </span>
                                        <span className="mt-0.5 block truncate text-[9px] text-[#888F96]">
                                          {lead.id} · {lead.city} ·{" "}
                                          {lead.placement}
                                        </span>
                                        <span className="mt-1 block text-[9px] text-[#75D9B3]">
                                          Preferred:{" "}
                                          {new Date(
                                            `${lead.requestedDate}T00:00:00`,
                                          ).toLocaleDateString("en-GB", {
                                            day: "2-digit",
                                            month: "short",
                                          })}{" "}
                                          · {lead.requestedTime}
                                        </span>
                                      </span>
                                    </span>
                                    <span className="shrink-0 rounded-full border border-[#23865C]/30 bg-[#123E2D]/50 px-2 py-1 text-[9px] text-[#BDE3D2]">
                                      {lead.distanceKm.toFixed(1)} km
                                    </span>
                                  </button>

                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="rounded-full border border-[#252B2E] px-2 py-1 text-[9px] text-[#B4B9BF]">
                                      {lead.style}
                                    </span>
                                    <button
                                      className="rounded-md border border-[#343A3E] px-2.5 py-1.5 text-[9px] font-medium text-[#F3BF64] transition-colors hover:border-[#F3BF64]/50 hover:bg-[#302414]/40"
                                      onClick={() => goToLead(lead)}
                                      type="button"
                                    >
                                      Go to lead →
                                    </button>
                                  </div>
                                  {isSelected && (
                                    <div className="mt-2 border-t border-[#343A3E] pt-2">
                                      <p className="text-[9px] uppercase tracking-wider text-[#888F96]">
                                        Tattoo idea
                                      </p>
                                      <p className="mt-1 text-[10px] leading-4 text-[#D8DBDD]">
                                        {lead.idea}
                                      </p>
                                    </div>
                                  )}
                                </article>
                              )
                            })
                          ) : (
                            <div className="flex h-full min-h-48 flex-col items-center justify-center px-4 text-center">
                              <span className="mb-2 text-xl text-[#888F96]">
                                ⌖
                              </span>
                              <p className="text-xs font-medium text-[#D8DBDD]">
                                No leads in this radius
                              </p>
                              <p className="mt-1 text-[10px] text-[#888F96]">
                                Increase the radius to see more style-matched
                                leads.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[9px] text-[#888F96]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full border-2 border-[#F3BF64] bg-[#302414]" />
                        Studio area
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full border-2 border-[#75D9B3] bg-[#123E2D]" />
                        Nearby lead
                      </span>
                      <span>Click a map pin or listing to select a lead.</span>
                    </div>
                  </>
                ) : (
                  <ArtistCalendar
                    events={leadCalendarEvents}
                    actionLabel="Go to lead"
                    onAction={(leadId) => {
                      const lead = visibleNearbyLeads.find(
                        (item) => item.id === leadId,
                      )
                      if (lead) goToLead(lead)
                    }}
                  />
                )}
              </SectionCard>
            )}

            {activeTab === "audit" && (
              <SectionCard
                title="System & Audit Log"
                subtitle="Profile identifiers and available audit metadata"
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <DetailRow label="Artist ID" value={artist.id} />
                  <DetailRow label="UUID" value={artist.uuid} />
                  <DetailRow label="Created at" value={artist.createdAt} />
                  <DetailRow label="Updated at" value={artist.updatedAt} />
                  <DetailRow label="Created by" value={artist.createdBy} />
                  <DetailRow label="Updated by" value={artist.updatedBy} />
                  <DetailRow label="Roster status" value={artist.status} />
                  <DetailRow label="Studio assignment" value={artist.studio} />
                </div>
                <div className="mt-4 rounded-lg border border-[#90703E]/30 bg-[#302414]/50 p-3 text-[10px] leading-5 text-[#D8C69F]">
                  The live audit trail requires backend event logging. This
                  screen only displays audit metadata already available on the
                  profile.
                </div>
              </SectionCard>
            )}

            {activeTab === "security" && (
              <div className="space-y-3">
                <SectionCard
                  title="Password & Access"
                  subtitle={`Security settings and workspace access for ${artist.name}`}
                >
                  <div className="mb-4 flex items-start gap-3 rounded-lg border border-[#90703E]/40 bg-[#302414]/50 p-3.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-[#90703E]/40 bg-[#3B2D16] text-[#F3BF64]">
                      <svg
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <rect height="11" rx="2" width="16" x="4" y="10" />
                        <path
                          d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold text-[#F1F2F4]">
                        Secure account management
                      </p>
                      <p className="mt-1 text-[10px] leading-5 text-[#C8B995]">
                        This workspace is a UI preview. Passwords are not saved
                        or sent anywhere until an authentication service is
                        connected.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 xl:grid-cols-[0.8fr_1.2fr]">
                    <div className="space-y-3">
                      <section className="rounded-lg border border-[#252B2E] bg-[#11181C] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-full bg-[#302414] text-xs font-bold text-[#F3BF64]">
                              {artist.initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#F1F2F4]">
                                {artist.name}
                              </p>
                              <p className="mt-1 truncate text-[10px] text-[#888F96]">
                                {artist.email || "No email address"}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-medium ${statusTone}`}
                          >
                            {artist.status}
                          </span>
                        </div>
                        <div className="mt-4 space-y-2 border-t border-[#252B2E] pt-3">
                          <DetailRow label="Artist role" value={artist.role} />
                          <DetailRow
                            label="Assigned studio"
                            value={artist.studio}
                          />
                          <DetailRow
                            label="Account email"
                            value={artist.email}
                          />
                        </div>
                      </section>

                      <section className="rounded-lg border border-[#252B2E] bg-[#11181C] p-4">
                        <h3 className="text-xs font-semibold text-[#F1F2F4]">
                          Workspace access
                        </h3>
                        <p className="mt-1 text-[10px] text-[#888F96]">
                          Access preview for this artist profile
                        </p>
                        <div className="mt-3 space-y-2">
                          {[
                            ["Artist profile", "Profile & portfolio"],
                            [
                              "Lead opportunities",
                              "Style-matched lead preview",
                            ],
                            ["Appointments", "Booking preview"],
                          ].map(([label, detail]) => (
                            <div
                              className="flex items-center justify-between gap-3 rounded-lg border border-[#20272B] bg-[#090E12] px-3 py-2"
                              key={label}
                            >
                              <div>
                                <p className="text-[10px] font-medium text-[#D8DBDD]">
                                  {label}
                                </p>
                                <p className="mt-0.5 text-[9px] text-[#888F96]">
                                  {detail}
                                </p>
                              </div>
                              <span className="rounded-full border border-[#23865C]/30 bg-[#123E2D]/50 px-2 py-1 text-[9px] text-[#BDE3D2]">
                                Preview
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <section className="rounded-lg border border-[#252B2E] bg-[#11181C] p-4 sm:p-5">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xs font-semibold text-[#F1F2F4]">
                            Set a new password
                          </h3>
                          <p className="mt-1 text-[10px] text-[#888F96]">
                            Choose a strong password for this artist account.
                          </p>
                        </div>
                        <span className="rounded-md border border-[#2385F4]/30 bg-[#10253A]/60 px-2 py-1 text-[9px] text-[#8FC5FF]">
                          Admin reset
                        </span>
                      </div>

                      <form
                        className="space-y-4"
                        onSubmit={handlePasswordSubmit}
                      >
                        <div>
                          <label
                            className="mb-1.5 block text-[10px] font-medium text-[#D8DBDD]"
                            htmlFor="artist-new-password"
                          >
                            New password
                          </label>
                          <div className="relative">
                            <input
                              autoComplete="new-password"
                              className="h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 pr-16 text-xs text-[#F1F2F4] placeholder:text-[#66717A] outline-none transition-colors focus:border-[#F3BF64]"
                              id="artist-new-password"
                              aria-describedby="artist-password-requirements"
                              aria-invalid={
                                Boolean(newPassword) &&
                                passwordStrength < passwordRequirements.length
                              }
                              onChange={(event) => {
                                setNewPassword(event.target.value)
                                setPasswordNotice("")
                              }}
                              placeholder="Enter a strong password"
                              required
                              type={showNewPassword ? "text" : "password"}
                              value={newPassword}
                            />
                            <button
                              aria-label={
                                showNewPassword
                                  ? "Hide new password"
                                  : "Show new password"
                              }
                              className="absolute inset-y-0 right-2 px-2 text-[9px] font-medium text-[#888F96] hover:text-[#F3BF64]"
                              onClick={() =>
                                setShowNewPassword((visible) => !visible)
                              }
                              type="button"
                            >
                              {showNewPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                        </div>

                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <p className="text-[10px] font-medium text-[#D8DBDD]">
                              Password strength
                            </p>
                            <p
                              aria-live="polite"
                              className={`text-[10px] font-medium ${
                                passwordStrength === 5
                                  ? "text-[#75D9B3]"
                                  : passwordStrength >= 3
                                    ? "text-[#F3BF64]"
                                    : "text-[#888F96]"
                              }`}
                            >
                              {passwordStrengthLabel}
                            </p>
                          </div>
                          <div
                            aria-label={`${passwordStrength} of ${passwordRequirements.length} password requirements met`}
                            className="grid grid-cols-5 gap-1"
                          >
                            {passwordRequirements.map((requirement, index) => (
                              <span
                                className={`h-1 rounded-full ${
                                  requirement.met
                                    ? passwordStrength >= 4
                                      ? "bg-[#29BA75]"
                                      : "bg-[#F3BF64]"
                                    : "bg-[#343A3E]"
                                }`}
                                key={index}
                              />
                            ))}
                          </div>
                        </div>

                        <div
                          className="grid gap-2 sm:grid-cols-2"
                          id="artist-password-requirements"
                        >
                          {passwordRequirements.map((requirement) => (
                            <p
                              className={`flex items-center gap-2 text-[10px] ${
                                requirement.met
                                  ? "text-[#75D9B3]"
                                  : "text-[#888F96]"
                              }`}
                              key={requirement.label}
                            >
                              <span aria-hidden="true">
                                {requirement.met ? "✓" : "○"}
                              </span>
                              {requirement.label}
                            </p>
                          ))}
                        </div>

                        <div>
                          <label
                            className="mb-1.5 block text-[10px] font-medium text-[#D8DBDD]"
                            htmlFor="artist-confirm-password"
                          >
                            Confirm new password
                          </label>
                          <div className="relative">
                            <input
                              autoComplete="new-password"
                              className={`h-10 w-full rounded-lg border bg-[#090E12] px-3 pr-16 text-xs text-[#F1F2F4] placeholder:text-[#66717A] outline-none transition-colors focus:border-[#F3BF64] ${
                                confirmPassword &&
                                newPassword !== confirmPassword
                                  ? "border-[#E6444D]/70"
                                  : confirmPassword &&
                                      newPassword === confirmPassword
                                    ? "border-[#23865C]/60"
                                    : "border-[#343A3E]"
                              }`}
                              id="artist-confirm-password"
                              aria-describedby="artist-password-match"
                              aria-invalid={
                                Boolean(confirmPassword) &&
                                newPassword !== confirmPassword
                              }
                              onChange={(event) => {
                                setConfirmPassword(event.target.value)
                                setPasswordNotice("")
                              }}
                              placeholder="Re-enter the new password"
                              required
                              type={showConfirmPassword ? "text" : "password"}
                              value={confirmPassword}
                            />
                            <button
                              aria-label={
                                showConfirmPassword
                                  ? "Hide confirmation password"
                                  : "Show confirmation password"
                              }
                              className="absolute inset-y-0 right-2 px-2 text-[9px] font-medium text-[#888F96] hover:text-[#F3BF64]"
                              onClick={() =>
                                setShowConfirmPassword((visible) => !visible)
                              }
                              type="button"
                            >
                              {showConfirmPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                          {confirmPassword && (
                            <p
                              id="artist-password-match"
                              className={`mt-1.5 text-[9px] ${
                                newPassword === confirmPassword
                                  ? "text-[#75D9B3]"
                                  : "text-[#F08C91]"
                              }`}
                            >
                              {newPassword === confirmPassword
                                ? "Passwords match"
                                : "Passwords do not match"}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-3 border-t border-[#252B2E] pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-[9px] leading-4 text-[#888F96]">
                            Password changes are not applied in this preview.
                          </p>
                          <button
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#E5B638] px-4 py-2.5 text-[10px] font-semibold text-[#172015] transition-colors hover:bg-[#F3BF64] disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={
                              passwordStrength !==
                                passwordRequirements.length ||
                              newPassword !== confirmPassword
                            }
                            type="submit"
                          >
                            <svg
                              className="size-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              viewBox="0 0 24 24"
                            >
                              <path
                                d="M5 12.5 9.5 17 19 7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            Validate password
                          </button>
                        </div>
                      </form>
                      {passwordNotice && (
                        <p
                          aria-live={
                            passwordNoticeType === "error"
                              ? "assertive"
                              : "polite"
                          }
                          className={`mt-3 rounded-lg border p-3 text-[10px] leading-5 ${
                            passwordNoticeType === "error"
                              ? "border-[#E6444D]/30 bg-[#E6444D]/10 text-[#F08C91]"
                              : "border-[#90703E]/30 bg-[#302414]/50 text-[#F6D49A]"
                          }`}
                          role={
                            passwordNoticeType === "error" ? "alert" : "status"
                          }
                        >
                          {passwordNotice}
                        </p>
                      )}
                    </section>
                  </div>
                </SectionCard>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
