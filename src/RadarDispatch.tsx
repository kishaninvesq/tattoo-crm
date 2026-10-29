import { useState } from "react"
import StudioSidebar from "./StudioSidebar"

type RadarDispatchProps = {
  onNavigate?: (path: string) => void
}

type MapMode = "leads" | "artists" | "radar"

// 5 Recent Leads (Reference Specification)
interface LeadItem {
  id: string
  route: string
  style: string
  status: "In Transit" | "Picked Up" | "Assigned" | "Delivered"
  statusColor: string
  customer: string
  time: string
  vehicle: string
  artistName: string
  artistAvatar: string
  lat: number
  lng: number
  distanceKm?: number
}

// 5 Artists Listing
interface ArtistItem {
  id: string
  name: string
  handle: string
  vehicle: string
  specialty: string
  status: "Available" | "In Session" | "On Break" | "Booked"
  statusColor: string
  station: string
  revenue: string
  avatar: string
  lat: number
  lng: number
}

// Invoices / Payments Listing
interface InvoiceItem {
  id: string
  docNumber: string
  issueDate: string
  dueDate: string
  amount: string
  status: "Pending" | "Settled" | "Overdue"
  statusBadge: string
}

export default function RadarDispatch({ onNavigate }: RadarDispatchProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mapMode, setMapMode] = useState<MapMode>("radar")
  const [statusFilter, setStatusFilter] = useState<string>("All")
  const [selectedLeadId, setSelectedLeadId] = useState<string>("S-8539")
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(
    "ART-023",
  )
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [rightPanelTab, setRightPanelTab] = useState<"revenue" | "artists">(
    "revenue",
  )
  const [zoomLevel, setZoomLevel] = useState<number>(1)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3200)
  }

  // 5 Recent Leads
  const recentLeads: LeadItem[] = [
    {
      id: "S-8539",
      route: "Warsaw → Berlin",
      style: "Micro-Realism Portrait",
      status: "In Transit",
      statusColor: "bg-[#2385F4]/15 text-[#51A2FF] border-[#2385F4]/30",
      customer: "Polmlek Sp. z o.o.",
      time: "30 Apr • 08:00",
      vehicle: "V-023",
      artistName: "Elena Rostova",
      artistAvatar: "/assets/leads/16bce.png",
      lat: 52.52,
      lng: 13.405, // Berlin HQ
    },
    {
      id: "S-4920",
      route: "Lodz → Munich",
      style: "Japanese Irezumi Dragon",
      status: "In Transit",
      statusColor: "bg-[#2385F4]/15 text-[#51A2FF] border-[#2385F4]/30",
      customer: "Foodex GmbH",
      time: "29 Apr • 14:30",
      vehicle: "V-021",
      artistName: "Marcus Vance",
      artistAvatar: "/assets/leads/b476f.png",
      lat: 48.135,
      lng: 11.582, // Munich
    },
    {
      id: "S-1583",
      route: "Cracow → Vienna",
      style: "Dark Blackwork Sleeve",
      status: "Picked Up",
      statusColor: "bg-[#F5A51B]/15 text-[#F5A51B] border-[#F5A51B]/30",
      customer: "ChemPol S.A.",
      time: "29 Apr • 09:15",
      vehicle: "V-012",
      artistName: "Sven Lindqvist",
      artistAvatar: "/assets/leads/3c701.png",
      lat: 48.208,
      lng: 16.373, // Vienna
    },
    {
      id: "S-2857",
      route: "Gdansk → Hamburg",
      style: "Fine Line Floral Botanica",
      status: "Assigned",
      statusColor: "bg-[#F97316]/15 text-[#FB923C] border-[#F97316]/30",
      customer: "NordSped GmbH",
      time: "30 Apr • 16:45",
      vehicle: "V-015",
      artistName: "Maya Lin",
      artistAvatar: "/assets/leads/8d408.png",
      lat: 53.551,
      lng: 9.993, // Hamburg
    },
    {
      id: "S-3857",
      route: "Wroclaw → Prague",
      style: "Neo Traditional Panther",
      status: "Delivered",
      statusColor: "bg-[#29BA75]/15 text-[#29BA75] border-[#29BA75]/30",
      customer: "BCD Logistics",
      time: "01 May • 06:00",
      vehicle: "V-007",
      artistName: "Dario Rossi",
      artistAvatar: "/assets/leads/3eac1.png",
      lat: 50.075,
      lng: 14.437, // Prague
    },
  ]

  // 5 Artists Listing
  const recentArtists: ArtistItem[] = [
    {
      id: "ART-023",
      name: "Elena Rostova",
      handle: "@elena.realism",
      vehicle: "V-023",
      specialty: "Micro-Realism & Portraits",
      status: "Available",
      statusColor: "bg-[#29BA75]/15 text-[#29BA75] border-[#29BA75]/30",
      station: "Station S-01 (Berlin Mitte)",
      revenue: "€6,850.00",
      avatar: "/assets/leads/16bce.png",
      lat: 52.53,
      lng: 13.395,
    },
    {
      id: "ART-021",
      name: "Marcus Vance",
      handle: "@vance.blackwork",
      vehicle: "V-021",
      specialty: "Dark Ornamental & Cyber Sigil",
      status: "In Session",
      statusColor: "bg-[#2385F4]/15 text-[#51A2FF] border-[#2385F4]/30",
      station: "Station S-03 (Munich Loft)",
      revenue: "€5,400.00",
      avatar: "/assets/leads/b476f.png",
      lat: 48.14,
      lng: 11.575,
    },
    {
      id: "ART-012",
      name: "Sven Lindqvist",
      handle: "@sven.nordic",
      vehicle: "V-012",
      specialty: "Nordic Myth & Neo Blackwork",
      status: "Available",
      statusColor: "bg-[#29BA75]/15 text-[#29BA75] border-[#29BA75]/30",
      station: "Station S-02 (Vienna Atelier)",
      revenue: "€4,900.00",
      avatar: "/assets/leads/3c701.png",
      lat: 48.21,
      lng: 16.365,
    },
    {
      id: "ART-015",
      name: "Maya Lin",
      handle: "@lin.fineline",
      vehicle: "V-015",
      specialty: "Single Needle & Floral",
      status: "On Break",
      statusColor: "bg-[#F5A51B]/15 text-[#F5A51B] border-[#F5A51B]/30",
      station: "Station S-04 (Hamburg Harbor)",
      revenue: "€4,200.00",
      avatar: "/assets/leads/8d408.png",
      lat: 53.545,
      lng: 10.01,
    },
    {
      id: "ART-007",
      name: "Dario Rossi",
      handle: "@dario.irezumi",
      vehicle: "V-007",
      specialty: "Japanese Traditional",
      status: "Booked",
      statusColor: "bg-[#9333EA]/15 text-[#C084FC] border-[#9333EA]/30",
      station: "Station S-05 (Prague Vault)",
      revenue: "€3,500.00",
      avatar: "/assets/leads/3eac1.png",
      lat: 50.08,
      lng: 14.425,
    },
  ]

  // Recent Documents & Invoices
  const recentInvoices: InvoiceItem[] = [
    {
      id: "inv-1",
      docNumber: "INV-2026-04-0134",
      issueDate: "18 Apr 2026",
      dueDate: "02 May 2026",
      amount: "€3,250.00",
      status: "Pending",
      statusBadge: "bg-[#2385F4]/15 text-[#51A2FF] border-[#2385F4]/30",
    },
    {
      id: "inv-2",
      docNumber: "INV-2026-03-0098",
      issueDate: "10 Apr 2026",
      dueDate: "02 April 2026",
      amount: "€5,000.00",
      status: "Settled",
      statusBadge: "bg-[#29BA75]/15 text-[#29BA75] border-[#29BA75]/30",
    },
    {
      id: "inv-3",
      docNumber: "INV-2026-03-0098",
      issueDate: "05 Mar 2026",
      dueDate: "02 April 2026",
      amount: "€2,400.00",
      status: "Settled",
      statusBadge: "bg-[#29BA75]/15 text-[#29BA75] border-[#29BA75]/30",
    },
  ]

  // Currently selected lead
  const currentLead =
    recentLeads.find((l) => l.id === selectedLeadId) || recentLeads[0]

  // Calculate distance between selected lead and each artist
  const getDistanceKm = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371 // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return Math.round(R * c * 10) / 10
  }

  // Artists ranked by proximity to current lead
  const rankedArtists = recentArtists
    .map((artist) => {
      const dist = getDistanceKm(
        currentLead.lat,
        currentLead.lng,
        artist.lat,
        artist.lng,
      )
      return { ...artist, distanceKm: dist }
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)

  const nearestArtist = rankedArtists[0]

  const handleSidebarNavigate = (page: string) => {
    if (page === "Dashboard") {
      if (onNavigate) onNavigate("/")
      else window.location.href = "/"
      return
    }
    if (page === "Leads") {
      if (onNavigate) onNavigate("/leads")
      else window.location.href = "/leads"
      return
    }
    if (page === "Appointments") {
      if (onNavigate) onNavigate("/appointments")
      else window.location.href = "/appointments"
      return
    }
    if (page === "Tasks") {
      if (onNavigate) onNavigate("/tasks")
      else window.location.href = "/tasks"
      return
    }
    if (page === "Tattoo Artist" || page === "Artists") {
      if (onNavigate) onNavigate("/artist")
      else window.location.href = "/artist"
      return
    }
    showToast(`${page} section opened`)
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#090E12] font-sans text-[#F1F2F4]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#F3BF64]/40 bg-[#0F1418]/95 px-4 py-2.5 text-xs text-[#F3BF64] shadow-2xl shadow-black/80 backdrop-blur-md animate-in fade-in slide-in-from-top-2">
          <span className="size-2 rounded-full bg-[#29BA75] animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Studio Sidebar */}
      <StudioSidebar
        activePage="Radar"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={handleSidebarNavigate}
      />

      {/* Main Page Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header / Breadcrumb */}
        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-[#2A3034]/80 bg-[#0F1418]/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation menu"
              className="flex size-9 items-center justify-center rounded-lg border border-[#2A3034] text-[#B4B9BF] hover:bg-[#182026] hover:text-white md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              <svg
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 6h16M4 12h16M4 18h16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* Back Button */}
            <button
              className="group flex items-center gap-2 rounded-lg border border-[#2A3034] bg-[#101519] px-3 py-1.5 text-xs font-medium text-[#B4B9BF] transition-all hover:border-[#F3BF64]/40 hover:text-white"
              onClick={() =>
                onNavigate ? onNavigate("/") : (window.location.href = "/")
              }
              type="button"
            >
              <svg
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  d="M19 12H5M12 19l-7-7 7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Back to Dashboard</span>
            </button>

            <span className="text-xs text-[#888F96]">/</span>
            <span className="text-xs font-semibold tracking-wide text-[#F1F2F4]">
              Lead Radar & Artist Dispatch
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#29BA75]/30 bg-[#29BA75]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#29BA75]">
              <span className="size-1.5 rounded-full bg-[#29BA75] animate-pulse" />
              Live Fleet Synchronized
            </span>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center rounded-lg border border-[#2A3034] bg-[#101519] p-0.5 text-xs">
              <button
                className={`rounded-md px-3 py-1 font-medium transition-all ${
                  mapMode === "leads"
                    ? "bg-[#2385F4] text-white shadow-sm"
                    : "text-[#B4B9BF] hover:text-white"
                }`}
                onClick={() => {
                  setMapMode("leads")
                  showToast("Showing all 18 Active Leads")
                }}
                type="button"
              >
                Leads (18)
              </button>
              <button
                className={`rounded-md px-3 py-1 font-medium transition-all ${
                  mapMode === "artists"
                    ? "bg-[#F3BF64] text-[#172015] font-semibold shadow-sm"
                    : "text-[#B4B9BF] hover:text-white"
                }`}
                onClick={() => {
                  setMapMode("artists")
                  showToast("Showing 5 Resident Artists")
                }}
                type="button"
              >
                Artists (5)
              </button>
              <button
                className={`rounded-md px-3 py-1 font-medium transition-all ${
                  mapMode === "radar"
                    ? "bg-[#29BA75] text-white shadow-sm"
                    : "text-[#B4B9BF] hover:text-white"
                }`}
                onClick={() => {
                  setMapMode("radar")
                  showToast("Proximity Radar Activated")
                }}
                type="button"
              >
                Proximity Radar
              </button>
            </div>

            <button
              className="flex items-center gap-1.5 rounded-lg border border-[#F3BF64]/40 bg-[#F3BF64]/10 px-3 py-1.5 text-xs font-semibold text-[#F3BF64] hover:bg-[#F3BF64]/20 transition-all"
              onClick={() =>
                showToast(
                  `Auto-assigned nearest artist (${nearestArtist.name}) to lead ${currentLead.id}`,
                )
              }
              type="button"
            >
              <svg
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Auto-Dispatch</span>
            </button>
          </div>
        </header>

        {/* Page Content Container */}
        <div className="flex-1 space-y-5 p-4 sm:p-6 lg:p-7 max-w-[1600px] mx-auto w-full">
          {/* ============================================================== */}
          {/* SECTION 1: TOP MAP HERO WITH LIVE TRACKING & FLOATING CARDS    */}
          {/* ============================================================== */}
          <div className="relative rounded-2xl border border-[#2A3034] bg-[#0F1418] overflow-hidden shadow-2xl">
            {/* Lead - Artist Match Finder Bar (Simple & Easy to understand as requested) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A3034] bg-[#12191F]/90 px-4 py-3 backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F3BF64]">
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                  Match Lead with Nearby Artist:
                </span>

                {/* Lead Selector */}
                <select
                  aria-label="Select Lead to match nearby artist"
                  className="rounded-lg border border-[#2A3034] bg-[#0A0E12] px-3 py-1.5 text-xs font-medium text-white outline-none focus:border-[#F3BF64] transition-colors"
                  onChange={(e) => {
                    setSelectedLeadId(e.target.value)
                    showToast(`Radar targeted on Lead ${e.target.value}`)
                  }}
                  value={selectedLeadId}
                >
                  {recentLeads.map((lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.id} — {lead.customer} ({lead.route} • {lead.style})
                    </option>
                  ))}
                </select>

                {/* Status indicator pill */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${currentLead.statusColor}`}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {currentLead.status}
                </span>
              </div>

              {/* Nearest Artist Match Result Chip */}
              <div className="flex items-center gap-2 rounded-xl border border-[#29BA75]/30 bg-[#29BA75]/10 px-3 py-1.5 text-xs text-[#29BA75]">
                <span className="font-semibold text-white">
                  Nearest Artist:
                </span>
                <span className="font-bold text-[#F3BF64]">
                  {nearestArtist.name}
                </span>
                <span className="rounded bg-[#29BA75]/20 px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {nearestArtist.distanceKm} km away
                </span>
                <span className="text-[11px] text-[#BDE3D2] hidden md:inline">
                  ({nearestArtist.specialty})
                </span>
                <button
                  className="ml-1 rounded bg-[#29BA75] px-2 py-0.5 text-[11px] font-bold text-[#090E12] hover:bg-[#34D399] transition-colors"
                  onClick={() =>
                    showToast(
                      `Lead ${currentLead.id} assigned to ${nearestArtist.name}!`,
                    )
                  }
                  type="button"
                >
                  Assign
                </button>
              </div>
            </div>

            {/* The Cartographic Map Visual Canvas */}
            <div className="relative h-[410px] w-full bg-[#080D11] overflow-hidden select-none">
              {/* Cartographic Vector Grid & Flow Lines */}
              <svg
                className="absolute inset-0 h-full w-full opacity-85 transition-transform duration-500"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: "center center",
                }}
                viewBox="0 0 1200 450"
              >
                <defs>
                  {/* Subtle Grid pattern */}
                  <pattern
                    height="40"
                    id="mapGrid"
                    patternUnits="userSpaceOnUse"
                    width="40"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#162028"
                      strokeWidth="0.5"
                    />
                  </pattern>

                  {/* Linear gradients for flowing route curves */}
                  <linearGradient
                    id="routeGradientBlue"
                    x1="0%"
                    x2="100%"
                    y1="0%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#2385F4" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#2385F4" stopOpacity="0.4" />
                  </linearGradient>

                  <linearGradient
                    id="routeGradientGold"
                    x1="0%"
                    x2="100%"
                    y1="0%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#F3BF64" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.3" />
                  </linearGradient>

                  <linearGradient
                    id="radarPulseGlow"
                    x1="0%"
                    x2="100%"
                    y1="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#29BA75" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#29BA75" stopOpacity="0" />
                  </linearGradient>

                  {/* Pulsing glow filter */}
                  <filter
                    id="glowEffect"
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="140%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite
                      in="SourceGraphic"
                      in2="blur"
                      operator="over"
                    />
                  </filter>
                </defs>

                {/* Base grid */}
                <rect fill="url(#mapGrid)" height="100%" width="100%" />

                {/* Topographic continent contour curves (clean aesthetic European/German corridors) */}
                <path
                  d="M 50 120 Q 240 60, 480 110 T 920 80 T 1150 160"
                  fill="none"
                  stroke="#1B252E"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <path
                  d="M 120 380 Q 320 290, 620 320 T 1080 340"
                  fill="none"
                  stroke="#1B252E"
                  strokeDasharray="6 6"
                  strokeWidth="1"
                />

                {/* The Signature Flowing Route Trajectories (Exact match to reference style) */}
                {/* Route 1: Warsaw -> Berlin Corridor (S-8539) */}
                <path
                  d="M 180 240 C 320 180, 520 210, 710 140"
                  fill="none"
                  stroke="url(#routeGradientBlue)"
                  strokeLinecap="round"
                  strokeWidth="4"
                  filter="url(#glowEffect)"
                />
                {/* Dashed lead progress trail */}
                <path
                  d="M 180 240 C 320 180, 520 210, 710 140"
                  fill="none"
                  stroke="#93C5FD"
                  strokeDasharray="8 8"
                  strokeWidth="2"
                  className="animate-pulse"
                />

                {/* Route 2: Lodz -> Munich Corridor (S-4920) */}
                <path
                  d="M 280 120 C 420 160, 580 280, 890 260"
                  fill="none"
                  stroke="#2385F4"
                  strokeOpacity="0.5"
                  strokeWidth="3"
                />

                {/* Route 3: Cracow -> Vienna Corridor (S-1583) */}
                <path
                  d="M 450 340 C 620 280, 750 240, 1050 190"
                  fill="none"
                  stroke="url(#routeGradientGold)"
                  strokeWidth="3.5"
                />

                {/* Route 4: Gdansk -> Hamburg (S-2857) */}
                <path
                  d="M 140 160 Q 360 90, 680 110"
                  fill="none"
                  stroke="#F97316"
                  strokeOpacity="0.6"
                  strokeWidth="2.5"
                />

                {/* Route 5: Wroclaw -> Prague (S-3857) */}
                <path
                  d="M 480 310 Q 720 380, 960 300"
                  fill="none"
                  stroke="#29BA75"
                  strokeOpacity="0.7"
                  strokeWidth="3"
                />

                {/* Dynamic Proximity Laser Line to Nearest Artist (When Radar active) */}
                {mapMode === "radar" && (
                  <g>
                    {/* Concentric radar rings centered around Berlin HQ */}
                    <circle
                      cx="710"
                      cy="140"
                      r="45"
                      fill="url(#radarPulseGlow)"
                      stroke="#29BA75"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      className="animate-pulse"
                    />
                    <circle
                      cx="710"
                      cy="140"
                      r="95"
                      fill="none"
                      stroke="#29BA75"
                      strokeWidth="0.8"
                      strokeDasharray="3 3"
                      opacity="0.6"
                    />
                    <circle
                      cx="710"
                      cy="140"
                      r="160"
                      fill="none"
                      stroke="#29BA75"
                      strokeWidth="0.5"
                      strokeDasharray="2 4"
                      opacity="0.3"
                    />

                    {/* Proximity ray between Lead pin (710, 140) and Artist Elena (670, 115) */}
                    <line
                      x1="710"
                      y1="140"
                      x2="670"
                      y2="115"
                      stroke="#F3BF64"
                      strokeWidth="2.5"
                      strokeDasharray="4 2"
                      className="animate-pulse"
                    />
                    {/* Distance bubble tag */}
                    <rect
                      x="668"
                      y="118"
                      width="54"
                      height="18"
                      rx="4"
                      fill="#090E12"
                      stroke="#F3BF64"
                      strokeWidth="1"
                    />
                    <text
                      x="695"
                      y="131"
                      fill="#F3BF64"
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      2.8 km
                    </text>
                  </g>
                )}

                {/* Map Node Pins (Blue, Gold, Green) */}
                {/* Node 1: Warsaw Origin */}
                <circle
                  cx="180"
                  cy="240"
                  r="5"
                  fill="#2385F4"
                  stroke="#090E12"
                  strokeWidth="2"
                />
                <circle
                  cx="180"
                  cy="240"
                  r="11"
                  fill="none"
                  stroke="#2385F4"
                  strokeWidth="1"
                  opacity="0.5"
                />
                <text
                  x="180"
                  y="262"
                  fill="#888F96"
                  fontSize="10"
                  textAnchor="middle"
                >
                  Warsaw (PL)
                </text>

                {/* Node 2: Berlin HQ / Lead S-8539 Hub */}
                <g
                  className="cursor-pointer"
                  onClick={() => setSelectedLeadId("S-8539")}
                >
                  <circle
                    cx="710"
                    cy="140"
                    r="8"
                    fill="#2385F4"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="710"
                    cy="140"
                    r="18"
                    fill="none"
                    stroke="#2385F4"
                    strokeWidth="1.5"
                    className="animate-ping"
                    opacity="0.4"
                  />
                  <text
                    x="710"
                    y="172"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    Berlin Hub (S-8539)
                  </text>
                </g>

                {/* Node 3: Munich Studio / Lead S-4920 */}
                <g
                  className="cursor-pointer"
                  onClick={() => setSelectedLeadId("S-4920")}
                >
                  <circle
                    cx="890"
                    cy="260"
                    r="6"
                    fill="#60A5FA"
                    stroke="#090E12"
                    strokeWidth="2"
                  />
                  <text
                    x="890"
                    y="282"
                    fill="#888F96"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    Munich (S-4920)
                  </text>
                </g>

                {/* Node 4: Vienna Atelier / Lead S-1583 */}
                <g
                  className="cursor-pointer"
                  onClick={() => setSelectedLeadId("S-1583")}
                >
                  <circle
                    cx="1050"
                    cy="190"
                    r="6"
                    fill="#F5A51B"
                    stroke="#090E12"
                    strokeWidth="2"
                  />
                  <text
                    x="1050"
                    y="212"
                    fill="#888F96"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    Vienna (S-1583)
                  </text>
                </g>

                {/* Node 5: Hamburg Harbor / Lead S-2857 */}
                <g
                  className="cursor-pointer"
                  onClick={() => setSelectedLeadId("S-2857")}
                >
                  <circle
                    cx="680"
                    cy="110"
                    r="6"
                    fill="#F97316"
                    stroke="#090E12"
                    strokeWidth="2"
                  />
                  <text
                    x="680"
                    y="96"
                    fill="#888F96"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    Hamburg (S-2857)
                  </text>
                </g>

                {/* Artist Locations (When toggle is artists or radar) */}
                {(mapMode === "artists" || mapMode === "radar") && (
                  <g>
                    {/* Elena Rostova Station (670, 115) */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedArtistId("ART-023")}
                    >
                      <circle
                        cx="670"
                        cy="115"
                        r="7"
                        fill="#F3BF64"
                        stroke="#172015"
                        strokeWidth="2"
                      />
                      <circle
                        cx="670"
                        cy="115"
                        r="14"
                        fill="none"
                        stroke="#F3BF64"
                        strokeWidth="1"
                        className="animate-pulse"
                      />
                      <text
                        x="670"
                        y="102"
                        fill="#F3BF64"
                        fontSize="10"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        Elena (ART-023)
                      </text>
                    </g>

                    {/* Marcus Vance Station (860, 240) */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedArtistId("ART-021")}
                    >
                      <circle
                        cx="860"
                        cy="240"
                        r="6"
                        fill="#F3BF64"
                        stroke="#172015"
                        strokeWidth="2"
                      />
                      <text
                        x="860"
                        y="228"
                        fill="#F3BF64"
                        fontSize="9"
                        textAnchor="middle"
                      >
                        Marcus (ART-021)
                      </text>
                    </g>

                    {/* Sven Lindqvist Station (1020, 180) */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelectedArtistId("ART-012")}
                    >
                      <circle
                        cx="1020"
                        cy="180"
                        r="6"
                        fill="#F3BF64"
                        stroke="#172015"
                        strokeWidth="2"
                      />
                      <text
                        x="1020"
                        y="168"
                        fill="#F3BF64"
                        fontSize="9"
                        textAnchor="middle"
                      >
                        Sven (ART-012)
                      </text>
                    </g>
                  </g>
                )}
              </svg>

              {/* Floating Top Controls Overlay (Identical to reference screenshot) */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-[#2A3034]/80 bg-[#0F1418]/90 px-3 py-1.5 shadow-lg backdrop-blur-md">
                  <span className="size-2 rounded-full bg-[#29BA75] animate-ping" />
                  <span className="text-xs font-semibold text-white">
                    Live Tracking
                  </span>
                  <span className="text-[#55565D]">|</span>
                  <button
                    className="flex items-center gap-1 text-xs font-medium text-[#B4B9BF] hover:text-white"
                    onClick={() => {
                      const next = statusFilter === "All" ? "In Transit" : "All"
                      setStatusFilter(next)
                      showToast(`Filter: ${next}`)
                    }}
                    type="button"
                  >
                    <span>
                      {statusFilter === "All" ? "In Transit" : statusFilter}
                    </span>
                    <svg
                      className="size-3 text-[#888F96]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    className="rounded-md bg-[#1B2329] px-2 py-0.5 text-[11px] font-medium text-[#B4B9BF] hover:bg-[#253038] hover:text-white"
                    onClick={() =>
                      showToast("Additional satellite filters active")
                    }
                    type="button"
                  >
                    More
                  </button>
                </div>
              </div>

              {/* Top-Right Map Zoom Controls (Reference spec) */}
              <div className="absolute top-4 right-4 z-10 flex flex-col items-center rounded-xl border border-[#2A3034]/80 bg-[#0F1418]/90 p-1 shadow-lg backdrop-blur-md">
                <button
                  aria-label="Zoom In"
                  className="flex size-7 items-center justify-center rounded text-sm font-bold text-[#B4B9BF] hover:bg-[#1B2329] hover:text-white"
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 1.8))}
                  type="button"
                >
                  +
                </button>
                <div className="h-[1px] w-4 bg-[#2A3034]" />
                <button
                  aria-label="Zoom Out"
                  className="flex size-7 items-center justify-center rounded text-sm font-bold text-[#B4B9BF] hover:bg-[#1B2329] hover:text-white"
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.8))}
                  type="button"
                >
                  −
                </button>
              </div>

              {/* Top-Right Stacked Alert Cards (MOT Inspection & Driver Medical Exam - Reference spec) */}
              <div className="absolute right-4 bottom-24 z-10 hidden lg:flex flex-col gap-2.5">
                {/* Alert Card 1: MOT Inspection / Autoclave Sterilization */}
                <div className="group flex items-center justify-between gap-4 rounded-xl border border-[#2A3034] bg-[#0F1418]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md hover:border-[#2385F4]/40 transition-all w-72">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-[#2385F4]/10 text-[#2385F4] border border-[#2385F4]/20">
                      <svg
                        className="size-4.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <rect height="13" rx="2" width="16" x="2" y="6" />
                        <path d="M16 19v2M6 19v2M18 10h4l-2 5h-2" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        MOT Inspection
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-[#FF637E] font-medium">
                          Expires in 7 days
                        </span>
                        <span className="text-[#888F96]">•</span>
                        <span className="text-[#2385F4] font-semibold">
                          Vehicle V-10
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    aria-label="View Inspection Details"
                    className="flex size-6 items-center justify-center rounded text-[#888F96] group-hover:text-white transition-colors"
                    onClick={() =>
                      showToast("Vehicle V-10 Inspection Audit Log opened")
                    }
                    type="button"
                  >
                    ↗
                  </button>
                </div>

                {/* Alert Card 2: Driver Medical Exam / Artist Health Cert */}
                <div className="group flex items-center justify-between gap-4 rounded-xl border border-[#2A3034] bg-[#0F1418]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md hover:border-[#F3BF64]/40 transition-all w-72">
                  <div className="flex items-center gap-3">
                    <img
                      alt="Artist avatar"
                      className="size-9 rounded-lg object-cover border border-[#2A3034]"
                      src="/assets/leads/16bce.png"
                    />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Driver Medical Exam
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-[#FF637E] font-medium">
                          Expires in 14 days
                        </span>
                        <span className="text-[#888F96]">•</span>
                        <span className="text-[#F3BF64] font-semibold">
                          J. Smithson
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    aria-label="View Health Certification"
                    className="flex size-6 items-center justify-center rounded text-[#888F96] group-hover:text-white transition-colors"
                    onClick={() =>
                      showToast("Elena / J. Smithson Medical Cert verification")
                    }
                    type="button"
                  >
                    ↗
                  </button>
                </div>
              </div>

              {/* Bottom Overlapping 3 Metric Summary Chips (Reference spec) */}
              <div className="absolute bottom-3 left-4 right-4 z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-[850px]">
                {/* Chip 1: Vehicles in Transit */}
                <div className="flex items-center justify-between rounded-xl border border-[#2A3034] bg-[#0F1418]/95 px-4 py-3 shadow-lg backdrop-blur-md">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#888F96]">
                        <svg
                          className="size-3.5 text-[#2385F4]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <rect height="13" rx="2" width="16" x="2" y="6" />
                          <circle cx="6" cy="18" r="2" />
                          <circle cx="16" cy="18" r="2" />
                        </svg>
                        Vehicles in Transit
                      </span>
                      <span className="text-[10px] text-[#888F96]">
                        This month ▾
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-xl font-bold tracking-tight text-white">
                        13
                      </span>
                      <span className="text-xs text-[#888F96]">/20</span>
                      <span className="rounded bg-[#2385F4]/15 px-1.5 py-0.2 text-[10px] font-bold text-[#2385F4]">
                        +2
                      </span>
                    </div>
                  </div>
                  {/* Circular progress gauge */}
                  <svg className="size-9 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#1C2428]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                    <path
                      className="text-[#2385F4]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray="65, 100"
                      strokeWidth="3.5"
                    />
                  </svg>
                </div>

                {/* Chip 2: Total Shipments / Bookings */}
                <div className="flex items-center justify-between rounded-xl border border-[#2A3034] bg-[#0F1418]/95 px-4 py-3 shadow-lg backdrop-blur-md">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#888F96]">
                        <svg
                          className="size-3.5 text-[#29BA75]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <rect
                            height="18"
                            rx="2"
                            ry="2"
                            width="18"
                            x="3"
                            y="4"
                          />
                          <line x1="16" x2="16" y1="2" y2="6" />
                          <line x1="8" x2="8" y1="2" y2="6" />
                        </svg>
                        Total Shipments
                      </span>
                      <span className="text-[10px] text-[#888F96]">
                        30-days ▾
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-xl font-bold tracking-tight text-white">
                        26
                      </span>
                      <span className="rounded bg-[#29BA75]/15 px-1.5 py-0.2 text-[10px] font-bold text-[#29BA75]">
                        +12%
                      </span>
                    </div>
                  </div>
                  {/* Vertical mini sparkline bars */}
                  <div className="flex items-end gap-1 h-8">
                    <div className="w-1.5 h-3 rounded-t bg-[#2385F4]/40" />
                    <div className="w-1.5 h-5 rounded-t bg-[#2385F4]/60" />
                    <div className="w-1.5 h-4 rounded-t bg-[#2385F4]/40" />
                    <div className="w-1.5 h-7 rounded-t bg-[#2385F4]" />
                  </div>
                </div>

                {/* Chip 3: Finalized Shipments */}
                <div className="flex items-center justify-between rounded-xl border border-[#2A3034] bg-[#0F1418]/95 px-4 py-3 shadow-lg backdrop-blur-md">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#888F96]">
                        <svg
                          className="size-3.5 text-[#F3BF64]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                        Finalized Shipments
                      </span>
                      <span className="text-[10px] text-[#888F96]">
                        Annually ▾
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-xl font-bold tracking-tight text-white">
                        852
                      </span>
                      <span className="rounded bg-[#FF637E]/15 px-1.5 py-0.2 text-[10px] font-bold text-[#FF637E]">
                        -3%
                      </span>
                    </div>
                  </div>
                  {/* Circular progress gauge */}
                  <svg className="size-9 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#1C2428]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                    <path
                      className="text-[#2385F4]"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray="85, 100"
                      strokeWidth="3.5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* SECTION 2: BOTTOM 2-COLUMN GRID (NEW LEADS & TATTOO ARTIST)     */}
          {/* ============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* ------------------------------------------------------------ */}
            {/* LEFT COLUMN: NEW LEAD LISTING (5 RECENT LEADS - 62% WIDTH)    */}
            {/* ------------------------------------------------------------ */}
            <div className="lg:col-span-7 xl:col-span-8 rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#2A3034]">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-[#2385F4]/10 text-[#2385F4] border border-[#2385F4]/20">
                    <svg
                      className="size-4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                      <line x1="12" x2="12" y1="22.08" y2="12" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white tracking-tight">
                      New Lead
                    </h2>
                    <p className="text-[11px] text-[#888F96]">
                      5 active studio dispatches in transit
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    className="text-xs font-semibold text-[#2385F4] hover:underline"
                    onClick={() =>
                      onNavigate
                        ? onNavigate("/leads")
                        : (window.location.href = "/leads")
                    }
                    type="button"
                  >
                    View All
                  </button>
                  <button
                    aria-label="Options"
                    className="flex size-7 items-center justify-center rounded-lg text-[#888F96] hover:bg-[#1A2228] hover:text-white"
                    onClick={() => showToast("Dispatch options drawer opened")}
                    type="button"
                  >
                    ···
                  </button>
                </div>
              </div>

              {/* Responsive Table */}
              <div className="overflow-x-auto mt-2">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#1C2428] text-[11px] font-semibold text-[#888F96]">
                      <th className="py-3 px-3">Shipments ▾</th>
                      <th className="py-3 px-3">Route & Style</th>
                      <th className="py-3 px-3">Status ▾</th>
                      <th className="py-3 px-3">Customer</th>
                      <th className="py-3 px-3">Time ▾</th>
                      <th className="py-3 px-3">Vehicle ▾</th>
                      <th className="py-3 px-3 text-right">Artist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#182026]">
                    {recentLeads.map((lead) => {
                      const isSelected = lead.id === selectedLeadId
                      return (
                        <tr
                          className={`group transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#16222C]/70"
                              : "hover:bg-[#141B21]"
                          }`}
                          key={lead.id}
                          onClick={() => {
                            setSelectedLeadId(lead.id)
                            showToast(
                              `Focused on ${lead.id} (${lead.customer})`,
                            )
                          }}
                        >
                          {/* Shipments ID with colored bar */}
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={`h-4 w-1 rounded-full ${
                                  lead.status === "In Transit"
                                    ? "bg-[#2385F4]"
                                    : lead.status === "Picked Up"
                                      ? "bg-[#F5A51B]"
                                      : lead.status === "Assigned"
                                        ? "bg-[#F97316]"
                                        : "bg-[#29BA75]"
                                }`}
                              />
                              <span className="font-bold text-white font-mono tracking-tight">
                                {lead.id}
                              </span>
                            </div>
                          </td>

                          {/* Route & Style */}
                          <td className="py-3.5 px-3">
                            <div>
                              <p className="font-semibold text-[#F1F2F4] group-hover:text-[#F3BF64] transition-colors">
                                {lead.route}
                              </p>
                              <p className="text-[10.5px] text-[#888F96]">
                                {lead.style}
                              </p>
                            </div>
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${lead.statusColor}`}
                            >
                              {lead.status}
                            </span>
                          </td>

                          {/* Customer */}
                          <td className="py-3.5 px-3 font-medium text-[#B4B9BF]">
                            {lead.customer}
                          </td>

                          {/* Time */}
                          <td className="py-3.5 px-3 text-[#888F96] whitespace-nowrap">
                            {lead.time}
                          </td>

                          {/* Vehicle / Station */}
                          <td className="py-3.5 px-3">
                            <span className="font-semibold text-[#2385F4] hover:underline cursor-pointer">
                              {lead.vehicle}
                            </span>
                          </td>

                          {/* Driver / Artist Avatar */}
                          <td className="py-3.5 px-3 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <span className="text-[11px] text-[#B4B9BF] hidden sm:inline">
                                {lead.artistName}
                              </span>
                              <img
                                alt={lead.artistName}
                                className="size-7 rounded-full object-cover border border-[#2A3034]"
                                src={lead.artistAvatar}
                              />
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="mt-4 pt-3 flex items-center justify-between border-t border-[#1C2428] text-xs text-[#888F96]">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#29BA75]" />
                  <span>All systems nominal</span>
                </div>
                <button
                  className="flex items-center gap-1.5 hover:text-white transition-colors"
                  onClick={() => showToast("Table view toggled")}
                  type="button"
                >
                  <svg
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <line x1="3" x2="21" y1="6" y2="6" />
                    <line x1="3" x2="21" y1="12" y2="12" />
                    <line x1="3" x2="21" y1="18" y2="18" />
                  </svg>
                  <span>Collapse View</span>
                </button>
              </div>
            </div>

            {/* ------------------------------------------------------------ */}
            {/* RIGHT COLUMN: TATTOO ARTIST & RECENT INVOICES (38% WIDTH)    */}
            {/* ------------------------------------------------------------ */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-5">
              {/* Card 1: Tattoo Artist Performance & 5 Artist Listing */}
              <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 shadow-xl">
                {/* Header with Details */}
                <div className="flex items-center justify-between pb-3 border-b border-[#2A3034]">
                  <div className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-md bg-[#2385F4]/10 text-[#2385F4]">
                      <svg
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                        <polyline points="17 6 23 6 23 12" />
                      </svg>
                    </div>
                    <span className="text-sm font-bold text-white">
                      Tattoo Artist
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="text-xs font-semibold text-[#2385F4] hover:underline"
                      onClick={() =>
                        setRightPanelTab(
                          rightPanelTab === "revenue" ? "artists" : "revenue",
                        )
                      }
                      type="button"
                    >
                      {rightPanelTab === "revenue"
                        ? "View 5 Artists"
                        : "View Billing"}
                    </button>
                    <button
                      aria-label="Artist Options"
                      className="text-[#888F96] hover:text-white"
                      onClick={() => showToast("Artist options opened")}
                      type="button"
                    >
                      ···
                    </button>
                  </div>
                </div>

                {rightPanelTab === "revenue" ? (
                  <>
                    {/* Revenue Big Number */}
                    <div className="mt-3 flex items-baseline justify-between">
                      <div>
                        <p className="text-2xl font-extrabold text-white tracking-tight">
                          €24,850.00
                        </p>
                        <p className="text-xs text-[#888F96]">Billing Status</p>
                      </div>
                      <span className="text-xs font-medium text-[#888F96] cursor-pointer hover:text-white">
                        Annually ▾
                      </span>
                    </div>

                    {/* Day-of-week Profitability vs Cost Bar Chart */}
                    <div className="mt-5">
                      <div className="flex items-end justify-between gap-2 h-28 pt-2">
                        {[
                          { day: "Mon", revH: "45%", costH: "30%" },
                          { day: "Tue", revH: "60%", costH: "35%" },
                          { day: "Wed", revH: "55%", costH: "40%" },
                          { day: "Thu", revH: "75%", costH: "45%" },
                          { day: "Fri", revH: "95%", costH: "55%" },
                          { day: "Sat", revH: "50%", costH: "65%" },
                          { day: "Sun", revH: "70%", costH: "45%" },
                        ].map((b) => (
                          <div
                            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                            key={b.day}
                          >
                            <div className="flex items-end gap-1 h-full w-full justify-center">
                              {/* Profitability Bar */}
                              <div
                                className="w-2 sm:w-2.5 rounded-t bg-[#2385F4] hover:bg-[#60A5FA] transition-all"
                                style={{ height: b.revH }}
                                title={`${b.day} Profit`}
                              />
                              {/* Cost Bar */}
                              <div
                                className="w-2 sm:w-2.5 rounded-t bg-[#2385F4]/30 hover:bg-[#2385F4]/50 transition-all"
                                style={{ height: b.costH }}
                                title={`${b.day} Cost`}
                              />
                            </div>
                            <span className="text-[10px] text-[#888F96]">
                              {b.day}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Legend */}
                      <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-[#888F96]">
                        <span className="flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-[#2385F4]" />
                          Profitability
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-[#2385F4]/30" />
                          Cost
                        </span>
                        <span className="text-[10px] text-[#55565D] ml-auto">
                          This week ▾
                        </span>
                      </div>
                    </div>

                    {/* Revenue & Profit Stat Chips (Reference spec) */}
                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#1C2428] pt-3 text-center">
                      <div className="rounded-lg bg-[#141B21] p-2">
                        <p className="text-xs font-bold text-white">323K PLN</p>
                        <p className="text-[10px] text-[#888F96]">
                          Total Revenue
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#141B21] p-2">
                        <p className="text-xs font-bold text-white">216K PLN</p>
                        <p className="text-[10px] text-[#888F96]">Total Cost</p>
                      </div>
                      <div className="rounded-lg bg-[#141B21] p-2">
                        <p className="text-xs font-bold text-[#29BA75]">
                          107K PLN
                        </p>
                        <p className="text-[10px] text-[#888F96]">Net Profit</p>
                      </div>
                    </div>
                  </>
                ) : (
                  /* 5 Artist Listing View (Requested by user) */
                  <div className="mt-3 space-y-2.5">
                    <p className="text-xs font-semibold text-[#888F96]">
                      5 Resident Tattoo Artists
                    </p>
                    <div className="divide-y divide-[#1A2228]">
                      {recentArtists.map((artist) => (
                        <div
                          className={`py-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                            selectedArtistId === artist.id
                              ? "bg-[#18232C] rounded-lg px-2"
                              : "hover:bg-[#141B21] rounded-lg px-2"
                          }`}
                          key={artist.id}
                          onClick={() => {
                            setSelectedArtistId(artist.id)
                            showToast(`Selected artist: ${artist.name}`)
                          }}
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              alt={artist.name}
                              className="size-8 rounded-full object-cover border border-[#2A3034]"
                              src={artist.avatar}
                            />
                            <div>
                              <p className="text-xs font-bold text-white">
                                {artist.name}
                              </p>
                              <p className="text-[10.5px] text-[#888F96]">
                                {artist.specialty}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${artist.statusColor}`}
                            >
                              {artist.status}
                            </span>
                            <p className="text-[11px] font-mono text-[#F3BF64] mt-0.5">
                              {artist.revenue}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Card 2: Recent Documents & Payments (Invoices - Reference spec) */}
              <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-[#2A3034]">
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Recent Documents
                  </h3>
                  <span className="text-[11px] text-[#888F96]">
                    Payments Ledger
                  </span>
                </div>

                {/* 3 Recent Invoices */}
                <div className="mt-3 space-y-3">
                  {recentInvoices.map((inv) => (
                    <div
                      className="group flex items-center justify-between p-2.5 rounded-xl border border-[#1C2428] bg-[#12181E] hover:border-[#2385F4]/40 hover:bg-[#151D24] transition-all cursor-pointer"
                      key={inv.id}
                      onClick={() =>
                        showToast(`Invoice ${inv.docNumber} details opened`)
                      }
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#2385F4]/10 text-[#2385F4]">
                          <svg
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" x2="8" y1="13" y2="13" />
                            <line x1="16" x2="8" y1="17" y2="17" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-[#2385F4] transition-colors">
                            {inv.docNumber}
                          </p>
                          <p className="text-[10.5px] text-[#888F96]">
                            Issued {inv.issueDate}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-bold text-[#F1F2F4]">
                          {inv.amount}
                        </p>
                        <p className="text-[10px] text-[#888F96]">
                          Due {inv.dueDate}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* View Full Archive Footer Link */}
                <div className="mt-4 pt-3 border-t border-[#1C2428] text-center">
                  <button
                    className="text-xs font-semibold text-[#888F96] hover:text-white transition-colors"
                    onClick={() =>
                      showToast("Full financial billing archive opened")
                    }
                    type="button"
                  >
                    View full archive &gt;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
