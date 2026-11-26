import { MouseEvent, useEffect, useMemo, useRef, useState } from "react"
import StudioSidebar from "./StudioSidebar"
import { initialLeads, type LeadItem } from "./leadData"

const assetPathPrefix = "/assets/leads"
const imgImageSpencerInk = `${assetPathPrefix}/16bce.png`
const imgIconSearch = `${assetPathPrefix}/954e1.svg`
const imgIconBell = `${assetPathPrefix}/7e55a.svg`
const imgIconChevron = `${assetPathPrefix}/47cd6.svg`
const imgIconFilter = `${assetPathPrefix}/96e56.svg`
const imgIconExport = `${assetPathPrefix}/75912.svg`
const imgIconPlus = `${assetPathPrefix}/2297a.svg`
const imgIconMore = `${assetPathPrefix}/70971.svg`
const imgNotes = "/assets/1e10e.svg"

type LeadStatus = "New" | "Contacted" | "Qualified" | "Converted" | "Lost"

const statusConfig: Record<LeadStatus, {
  pillClass: string
  dotClass: string
  label: string
}> = {
  New: {
    pillClass:
      "border-[#2385F4]/30 bg-[#2385F4]/10 text-[#51A2FF] hover:bg-[#2385F4]/20",
    dotClass: "bg-[#2385F4]",
    label: "New",
  },
  Contacted: {
    pillClass:
      "border-[#F5A51B]/30 bg-[#3D301B]/60 text-[#F5A51B] hover:bg-[#3D301B]",
    dotClass: "bg-[#F5A51B]",
    label: "Contacted",
  },
  Qualified: {
    pillClass:
      "border-[#C084FC]/30 bg-[#C084FC]/10 text-[#C084FC] hover:bg-[#C084FC]/20",
    dotClass: "bg-[#C084FC]",
    label: "Qualified",
  },
  Converted: {
    pillClass:
      "border-[#23865C]/40 bg-[#123E2D] text-[#BDE3D2] hover:bg-[#123E2D]/80",
    dotClass: "bg-[#29BA75]",
    label: "Converted",
  },
  Lost: {
    pillClass:
      "border-[#E6444D]/30 bg-[#E6444D]/10 text-[#FF637E] hover:bg-[#E6444D]/20",
    dotClass: "bg-[#E6444D]",
    label: "Lost",
  },
}

function StatusPillDropdown({
  leadName,
  status,
  onStatusChange,
}: {
  leadName: string
  status: LeadStatus
  onStatusChange: (name: string, status: LeadStatus) => void
}) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  const current = statusConfig[status] || statusConfig.New

  return (
    <div
      className="relative inline-block"
      ref={dropdownRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        aria-label={`Change status for ${leadName}, currently ${status}`}
        className={`h-[27px] px-3 rounded-full border inline-flex items-center gap-1.5 text-[11px] font-bold transition-all duration-150 cursor-pointer shadow-sm select-none ${current.pillClass}`}
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span className={`size-1.5 rounded-full ${current.dotClass}`} />
        <span>{status}</span>
        <svg
          className={`size-2.5 opacity-60 ml-0.5 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full mt-1.5 left-0 z-50 min-w-[136px] rounded-xl border border-[#2a343d] bg-[#10161b] shadow-2xl shadow-black/80 p-1.5 animate-in fade-in zoom-in-95 duration-100">
          {(Object.keys(statusConfig) as LeadStatus[]).map((opt) => {
            const optConfig = statusConfig[opt]
            const isSelected = opt === status
            return (
              <button
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#1d2630] text-white"
                    : "text-[#8d98a2] hover:bg-[#151c22] hover:text-white"
                }`}
                key={opt}
                onClick={() => {
                  onStatusChange(leadName, opt)
                  setOpen(false)
                }}
                type="button"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`size-1.5 rounded-full ${optConfig.dotClass}`}
                  />
                  <span className={isSelected ? "text-white" : ""}>{opt}</span>
                </div>
                {isSelected && (
                  <span className="text-[#f3bf64] text-[10px]">✓</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

type TattooStyleConfig = {
  icon: string
  label: string
}

const tattooStyleConfig: Record<string, TattooStyleConfig> = {
  "Full Sleeve Tattoo": { icon: "⚡", label: "Full Sleeve" },
  "Geometric Mandala": { icon: "◈", label: "Mandala" },
  "Realism Portrait": { icon: "✧", label: "Portrait" },
  "Floral Watercolor": { icon: "❀", label: "Watercolor" },
  "Japanese Dragon": { icon: "🐉", label: "Japanese" },
  "Fine Line Script": { icon: "✒", label: "Fine Line" },
  "Neo Traditional": { icon: "✦", label: "Neo Trad" },
  "Blackwork Arm": { icon: "⬛", label: "Blackwork" },
}

type SourceMetadata = {
  label: string
  icon: string
}

const sourceMeta: Record<string, SourceMetadata> = {
  "Website Enquiry": { label: "Website", icon: "🌐" },
  "Instagram Ad": { label: "Instagram", icon: "📷" },
  Referral: { label: "Referral", icon: "🤝" },
  "Walk-in": { label: "Walk-in", icon: "🚶" },
}

type LeadNote = {
  author: string
  createdAt: string
  text: string
}

type LeadsProps = {
  onNavigate?: (path: string) => void
}

export default function Leads({ onNavigate }: LeadsProps) {
  const [filter, setFilter] = useState("All Leads")
  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search).get("lead") ?? "",
  )
  const [selectedClient, setSelectedClient] = useState<string>("all")
  const [selectedStyle, setSelectedStyle] = useState<string>("all")
  const [selectedPlacement, setSelectedPlacement] = useState<string>("all")
  const [dateRange, setDateRange] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest")
  const [toast, setToast] = useState("")
  const [selectedLead, setSelectedLead] = useState<string | null>(null)
  const [draftNote, setDraftNote] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [viewMode, setViewMode] = useState<"table" | "cards">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("leads_view_mode")
      if (saved === "table" || saved === "cards") return saved
    }
    return "cards"
  })

  const handleSetViewMode = (mode: "table" | "cards") => {
    setViewMode(mode)
    if (typeof window !== "undefined") {
      localStorage.setItem("leads_view_mode", mode)
    }
  }

  const allClients = useMemo(() => {
    return Array.from(new Set(initialLeads.map((l) => l.name))).sort()
  }, [])

  const allStyles = useMemo(() => {
    return Array.from(new Set(initialLeads.map((l) => l.interest))).sort()
  }, [])

  const allPlacements = useMemo(() => {
    return Array.from(new Set(initialLeads.map((l) => l.placement))).sort()
  }, [])

  const [statuses, setStatuses] = useState<Record<string, LeadStatus>>({
    "James Carter": "New",
    "Olivia Bennett": "Contacted",
    "Daniel Cooper": "Qualified",
    "Isabella Reed": "New",
    "Liam Anderson": "Contacted",
    "Sophia Turner": "Qualified",
    "Noah Brown": "New",
    "Ava Mitchell": "Lost",
  })

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0,
    }
    initialLeads.forEach((lead) => {
      const s = statuses[lead.name] || "New"
      if (counts[s] !== undefined) counts[s]++
    })
    return counts
  }, [statuses])

  const hasActiveFilters =
    filter !== "All Leads" ||
    selectedClient !== "all" ||
    selectedStyle !== "all" ||
    selectedPlacement !== "all" ||
    dateRange !== "all" ||
    query.trim() !== ""

  const handleResetFilters = () => {
    setFilter("All Leads")
    setSelectedClient("all")
    setSelectedStyle("all")
    setSelectedPlacement("all")
    setDateRange("all")
    setQuery("")
    setToast("Filters reset")
  }

  const [notes, setNotes] = useState<Record<string, LeadNote[]>>({
    "James Carter": [
      {
        author: "Admin",
        createdAt: "May 15, 2025 · 10:24 AM",
        text: "Interested in a full sleeve concept with black and grey realism.",
      },
      {
        author: "Spencer Ink",
        createdAt: "May 15, 2025 · 2:10 PM",
        text: "Requested reference images and preferred appointment dates.",
      },
    ],
    "Olivia Bennett": [],
    "Daniel Cooper": [
      {
        author: "Admin",
        createdAt: "May 13, 2025 · 11:42 AM",
        text: "Portrait reference received. Waiting for artist availability.",
      },
    ],
    "Isabella Reed": [],
    "Liam Anderson": [
      {
        author: "Spencer Ink",
        createdAt: "May 11, 2025 · 9:15 AM",
        text: "Customer prefers a large back piece across two sessions.",
      },
      {
        author: "Admin",
        createdAt: "May 11, 2025 · 1:35 PM",
        text: "Budget range confirmed at €2,500–€3,000.",
      },
      {
        author: "Spencer Ink",
        createdAt: "May 12, 2025 · 4:05 PM",
        text: "Consultation follow-up scheduled for Friday afternoon.",
      },
    ],
    "Sophia Turner": [],
    "Noah Brown": [
      {
        author: "Admin",
        createdAt: "May 9, 2025 · 3:18 PM",
        text: "Asked for a geometric tribal design for the upper arm.",
      },
    ],
    "Ava Mitchell": [],
  })

  useEffect(() => {
    if (
      window.location.pathname !== "/leads" &&
      !window.location.pathname.startsWith("/lead-details")
    ) {
      window.history.replaceState({}, "", "/leads")
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(""), 2200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const filteredLeads = initialLeads
    .filter((lead) => {
      const currentStatus = statuses[lead.name] || "New"
      const matchesFilter = filter === "All Leads" || filter === currentStatus
      const matchesClient =
        selectedClient === "all" || lead.name === selectedClient
      const matchesPlacement =
        selectedPlacement === "all" ||
        lead.placement.toLowerCase() === selectedPlacement.toLowerCase()

      const matchesStyle =
        selectedStyle === "all" ||
        lead.interest.toLowerCase().includes(selectedStyle.toLowerCase())

      const q = query.trim().toLowerCase()
      const matchesQuery =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.interest.toLowerCase().includes(q) ||
        lead.id.toLowerCase().includes(q) ||
        lead.placement.toLowerCase().includes(q)

      return (
        matchesFilter &&
        matchesClient &&
        matchesPlacement &&
        matchesStyle &&
        matchesQuery
      )
    })
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name)
      if (sortBy === "oldest") return a.id.localeCompare(b.id)
      return b.id.localeCompare(a.id)
    })

  const exportLeads = () => {
    const csvRows = [
      ["Name", "Email", "Phone", "Source", "Interest", "Status", "Created On"],
      ...initialLeads.map((l) => [
        l.name,
        l.email,
        l.phone,
        l.source,
        l.interest,
        statuses[l.name] || "New",
        l.createdOn,
      ]),
    ]
    const csvContent = csvRows
      .map((r) => r.map((c) => `"${c}"`).join(","))
      .join("\n")
    const url = URL.createObjectURL(
      new Blob([csvContent], { type: "text/csv" }),
    )
    const link = document.createElement("a")
    link.href = url
    link.download = `tattoo-society-leads-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    setToast("Leads exported successfully")
  }

  const handleOpenLeadDetails = () => {
    if (onNavigate) {
      onNavigate("/lead-details")
    } else {
      window.location.href = "/lead-details"
    }
  }

  const handleNavigation = (page: string) => {
    if (page === "Dashboard") {
      if (onNavigate) {
        onNavigate("/dashboard")
      } else {
        window.location.href = "/dashboard"
      }
      return
    }
    if (page === "Leads") {
      setFilter("All Leads")
      return
    }
    if (page === "Contracts" || page === "/contracts") {
      onNavigate?.("/contracts")
      return
    }
    if (page === "Appointments") {
      onNavigate?.("/appointments")
      return
    }
    if (page === "Tasks") {
      onNavigate?.("/tasks")
      return
    }
    if (
      page === "Tattoo Artist" ||
      page === "Artists" ||
      page === "Tattoo Artists"
    ) {
      if (onNavigate) {
        onNavigate("/artist")
      } else {
        window.location.href = "/artist"
      }
      return
    }
    setToast(`${page} module selected`)
  }

  const updateStatus = (name: string, status: LeadStatus) => {
    setStatuses((current) => ({ ...current, [name]: status }))
    setToast(`${name} marked as ${status}`)
  }

  const copyToClipboard = (text: string, label: string, e: MouseEvent) => {
    e.stopPropagation()
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(() => setToast(`${label} copied`))
        .catch(() => setToast(`${label}: ${text}`))
    } else {
      setToast(`${label}: ${text}`)
    }
  }

  const saveNote = () => {
    if (!selectedLead || !draftNote.trim()) return
    setNotes((current) => ({
      ...current,
      [selectedLead]: [
        ...(current[selectedLead] || []),
        {
          author: "Spencer Ink",
          createdAt: "Just now",
          text: draftNote.trim(),
        },
      ],
    }))
    setDraftNote("")
    setSelectedLead(null)
    setToast("Note added successfully")
  }

  const filterTabs = [
    "All Leads",
    "New",
    "Contacted",
    "Qualified",
    "Converted",
    "Lost",
  ]

  return (
    <div className="flex min-h-screen w-full bg-[#090e12] text-[#f1f2f4] antialiased">
      {/* Studio Sidebar (Desktop persistent + Mobile slide-in) */}
      <StudioSidebar
        activePage="Leads"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={handleNavigation}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#2a3034]/80 bg-[#0f1418]/95 px-4 sm:px-6 backdrop-blur-md">
          {/* Mobile hamburger menu & branding */}
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation menu"
              className="flex size-9 items-center justify-center rounded-lg border border-[#2a3034] text-[#b4b9bf] hover:bg-[#182026] hover:text-white md:hidden"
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
            <div className="flex flex-col sm:hidden">
              <span className="text-sm font-bold tracking-wider text-white">
                TATTOO SOCIETY
              </span>
              <span className="text-[9px] text-[#888f96]">CRM</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative hidden sm:flex max-w-[420px] flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <img alt="" className="size-4 opacity-60" src={imgIconSearch} />
            </div>
            <input
              className="h-[38px] w-full rounded-xl border border-[#2a3034] bg-[#090e12] pl-10 pr-4 text-xs text-[#f1f2f4] placeholder-[#888f96] outline-none transition-colors focus:border-[#f3bf64]"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customers, appointments, invoices..."
              type="search"
              value={query}
            />
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3.5">
            {/* Notification Bell Button */}
            <button
              aria-label="Studio notifications"
              className="relative flex size-9 items-center justify-center rounded-full border border-[#2a3034] bg-[#090e12] text-[#b4b9bf] hover:border-[#4b5560] hover:text-white transition-all cursor-pointer"
              onClick={() => setToast("3 unread studio notifications")}
              type="button"
            >
              <img alt="" className="size-4 opacity-75" src={imgIconBell} />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#ef4444] ring-2 ring-[#0f1418]" />
            </button>

            {/* Spencer Ink User Profile */}
            <button
              aria-label="Spencer Ink studio admin account"
              className="flex items-center gap-2.5 rounded-full py-1 px-1.5 hover:bg-[#151b20] transition-colors cursor-pointer group"
              onClick={() => setToast("Account profile menu")}
              type="button"
            >
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-[13px] font-bold text-white group-hover:text-[#f3bf64] transition-colors leading-tight">
                  Spencer Ink
                </span>
                <span className="text-[11px] text-[#888f96] font-medium leading-none">
                  Admin
                </span>
              </div>
              <img
                alt="Spencer Ink"
                className="size-9 rounded-full border border-[#2a3034] object-cover shrink-0"
                src={imgImageSpencerInk}
              />
              <img
                alt=""
                className="size-3 opacity-60 group-hover:opacity-100 transition-opacity hidden sm:block"
                src={imgIconChevron}
              />
            </button>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1600px] w-full mx-auto">
          {/* Page Heading & Actions */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Leads
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#888f96]">
                Manage and track all your leads in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Export Button */}
              <button
                className="flex items-center gap-2 rounded-xl border border-[#52575b] bg-[#171d21] px-3.5 py-2 text-xs font-semibold text-[#b4b9bf] transition-colors hover:border-[#888f96] hover:text-white"
                onClick={exportLeads}
                type="button"
              >
                <img alt="" className="size-3.5" src={imgIconExport} />
                <span>Export</span>
              </button>

              {/* Add Customer Button */}
              <button
                className="flex items-center gap-2 rounded-xl bg-[#f3bf64] px-4 py-2 text-xs font-bold text-[#172015] shadow-lg shadow-[#f3bf64]/10 transition-transform hover:brightness-105 active:scale-95"
                onClick={() => setToast("Add Customer modal opened")}
                type="button"
              >
                <img alt="" className="size-3.5" src={imgIconPlus} />
                <span>Add Customer</span>
              </button>
            </div>
          </div>

          {/* ───────────────────────────────────────────────────────────── */}
          {/* REFERENCE-ALIGNED MULTI-COLUMN FILTER DECK                   */}
          {/* ───────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-4 sm:p-5 shadow-xl backdrop-blur-md space-y-4">
            {/* Row 1: Dropdown Filters with Uppercase Field Labels Above */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {/* CLIENT */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#888F96] block mb-1.5">
                  Client
                </label>
                <div className="relative">
                  <select
                    aria-label="Filter by Client"
                    className="h-10 w-full appearance-none rounded-xl border border-[#2A3034] bg-[#090E12] pl-3 pr-8 text-xs text-[#F1F2F4] font-medium outline-none transition-colors hover:border-[#3A4248] focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) => setSelectedClient(e.target.value)}
                    value={selectedClient}
                  >
                    <option className="bg-[#0F1418] text-white" value="all">
                      All Clients
                    </option>
                    {allClients.map((client) => (
                      <option
                        className="bg-[#0F1418] text-white"
                        key={client}
                        value={client}
                      >
                        {client}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#888F96]">
                    <svg
                      className="size-3.5"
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
                  </div>
                </div>
              </div>

              {/* TATTOO STYLE (ELIGIBLE CASE) */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#888F96] block mb-1.5">
                  Tattoo Style
                </label>
                <div className="relative">
                  <select
                    aria-label="Filter by Tattoo Style"
                    className="h-10 w-full appearance-none rounded-xl border border-[#2A3034] bg-[#090E12] pl-3 pr-8 text-xs text-[#F1F2F4] font-medium outline-none transition-colors hover:border-[#3A4248] focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    value={selectedStyle}
                  >
                    <option className="bg-[#0F1418] text-white" value="all">
                      All Styles
                    </option>
                    {allStyles.map((style) => (
                      <option
                        className="bg-[#0F1418] text-white"
                        key={style}
                        value={style}
                      >
                        {style}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#888F96]">
                    <svg
                      className="size-3.5"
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
                  </div>
                </div>
              </div>

              {/* PLACEMENT */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#888F96] block mb-1.5">
                  Placement
                </label>
                <div className="relative">
                  <select
                    aria-label="Filter by Placement"
                    className="h-10 w-full appearance-none rounded-xl border border-[#2A3034] bg-[#090E12] pl-3 pr-8 text-xs text-[#F1F2F4] font-medium outline-none transition-colors hover:border-[#3A4248] focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) => setSelectedPlacement(e.target.value)}
                    value={selectedPlacement}
                  >
                    <option className="bg-[#0F1418] text-white" value="all">
                      All Placements
                    </option>
                    {allPlacements.map((plc) => (
                      <option
                        className="bg-[#0F1418] text-white"
                        key={plc}
                        value={plc}
                      >
                        {plc}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#888F96]">
                    <svg
                      className="size-3.5"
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
                  </div>
                </div>
              </div>

              {/* CASE STATUS / LEAD STATUS */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#888F96] block mb-1.5">
                  Status
                </label>
                <div className="relative">
                  <select
                    aria-label="Filter by Status"
                    className="h-10 w-full appearance-none rounded-xl border border-[#2A3034] bg-[#090E12] pl-3 pr-8 text-xs text-[#F1F2F4] font-medium outline-none transition-colors hover:border-[#3A4248] focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) => setFilter(e.target.value)}
                    value={filter}
                  >
                    <option
                      className="bg-[#0F1418] text-white"
                      value="All Leads"
                    >
                      All Statuses ({initialLeads.length})
                    </option>
                    <option className="bg-[#0F1418] text-[#51A2FF]" value="New">
                      ● New ({statusCounts.New})
                    </option>
                    <option
                      className="bg-[#0F1418] text-[#F5A51B]"
                      value="Contacted"
                    >
                      ● Contacted ({statusCounts.Contacted})
                    </option>
                    <option
                      className="bg-[#0F1418] text-[#C084FC]"
                      value="Qualified"
                    >
                      ● Qualified ({statusCounts.Qualified})
                    </option>
                    <option
                      className="bg-[#0F1418] text-[#29BA75]"
                      value="Converted"
                    >
                      ● Converted ({statusCounts.Converted})
                    </option>
                    <option
                      className="bg-[#0F1418] text-[#E6444D]"
                      value="Lost"
                    >
                      ● Lost ({statusCounts.Lost})
                    </option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#888F96]">
                    <svg
                      className="size-3.5"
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
                  </div>
                </div>
              </div>

              {/* DATE RANGE */}
              <div className="col-span-2 sm:col-span-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#888F96] block mb-1.5">
                  Date Range
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#888F96]">
                    <svg
                      className="size-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect height="18" rx="2" ry="2" width="18" x="3" y="4" />
                      <line x1="16" x2="16" y1="2" y2="6" />
                      <line x1="8" x2="8" y1="2" y2="6" />
                      <line x1="3" x2="21" y1="10" y2="10" />
                    </svg>
                  </div>
                  <select
                    aria-label="Filter by Date Range"
                    className="h-10 w-full appearance-none rounded-xl border border-[#2A3034] bg-[#090E12] pl-8 pr-8 text-xs text-[#F1F2F4] font-medium outline-none transition-colors hover:border-[#3A4248] focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) => setDateRange(e.target.value)}
                    value={dateRange}
                  >
                    <option className="bg-[#0F1418] text-white" value="all">
                      Select date range
                    </option>
                    <option className="bg-[#0F1418] text-white" value="today">
                      Today
                    </option>
                    <option
                      className="bg-[#0F1418] text-white"
                      value="this-week"
                    >
                      This Week
                    </option>
                    <option
                      className="bg-[#0F1418] text-white"
                      value="this-month"
                    >
                      This Month
                    </option>
                    <option className="bg-[#0F1418] text-white" value="last-30">
                      Past 30 Days
                    </option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#888F96]">
                    <svg
                      className="size-3.5"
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
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: SEARCH with uppercase label above + Actions & View Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1 border-t border-[#1C2428]/80">
              {/* SEARCH */}
              <div className="w-full sm:max-w-xs md:max-w-sm">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#888F96] block mb-1.5">
                  Search
                </label>
                <div className="relative">
                  <input
                    aria-label="Search leads"
                    className="h-10 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3.5 pr-8 text-xs text-[#F1F2F4] placeholder-[#666e75] outline-none transition-all focus:border-[#F3BF64] focus:ring-1 focus:ring-[#F3BF64]/20 hover:border-[#3A4248]"
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search order, email, customer..."
                    type="search"
                    value={query}
                  />
                  {query && (
                    <button
                      aria-label="Clear search"
                      className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#888F96] hover:text-white"
                      onClick={() => setQuery("")}
                      type="button"
                    >
                      <svg
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <line x1="18" x2="6" y1="6" y2="18" />
                        <line x1="6" x2="18" y1="6" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Side: Showing count + Reset Filters + Sort + View Switcher */}
              <div className="flex flex-wrap items-center gap-3 self-end pb-0.5">
                {/* Sort Order Selector */}
                <div className="relative flex items-center rounded-xl border border-[#2A3034] bg-[#090E12] px-3 py-2 text-xs text-[#B4B9BF] hover:border-[#3A4248] transition-colors">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#888F96] mr-1.5">
                    Sort:
                  </span>
                  <select
                    aria-label="Sort leads"
                    className="bg-transparent text-xs text-white font-medium outline-none cursor-pointer pr-1"
                    onChange={(e) => setSortBy(e.target.value as any)}
                    value={sortBy}
                  >
                    <option className="bg-[#0F1418] text-white" value="newest">
                      Newest First
                    </option>
                    <option className="bg-[#0F1418] text-white" value="oldest">
                      Oldest First
                    </option>
                    <option className="bg-[#0F1418] text-white" value="name">
                      Client Name (A-Z)
                    </option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    className="text-xs text-[#888F96] hover:text-[#F3BF64] transition-colors underline underline-offset-2 font-medium"
                    onClick={handleResetFilters}
                    type="button"
                  >
                    Reset Filters
                  </button>
                )}

                {/* View Switcher: Table vs Cards */}
                <div className="flex items-center rounded-xl border border-[#2A3034] bg-[#090E12] p-1">
                  <button
                    aria-label="Table view"
                    className={`flex size-8 items-center justify-center rounded-lg text-xs transition-colors ${
                      viewMode === "table"
                        ? "bg-[#F3BF64] text-[#172015] font-bold shadow-md shadow-[#F3BF64]/20"
                        : "text-[#888F96] hover:text-white"
                    }`}
                    onClick={() => handleSetViewMode("table")}
                    title="Table view"
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M4 6h16M4 10h16M4 14h16M4 18h16"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    aria-label="Cards view"
                    className={`flex size-8 items-center justify-center rounded-lg text-xs transition-colors ${
                      viewMode === "cards"
                        ? "bg-[#F3BF64] text-[#172015] font-bold shadow-md shadow-[#F3BF64]/20"
                        : "text-[#888F96] hover:text-white"
                    }`}
                    onClick={() => handleSetViewMode("cards")}
                    title="Cards view"
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect height="7" rx="1" width="7" x="4" y="4" />
                      <rect height="7" rx="1" width="7" x="13" y="4" />
                      <rect height="7" rx="1" width="7" x="4" y="13" />
                      <rect height="7" rx="1" width="7" x="13" y="13" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Leads Data Display: Table View (Desktop & Tablet) or Cards View (Mobile & Toggleable) */}
          {viewMode === "table" ? (
            <div className="rounded-2xl border border-[#2a3034]/90 bg-[#0f1418] shadow-2xl shadow-black/40 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[960px]">
                  <thead>
                    <tr className="border-b border-[#2a3034] bg-[#141a20]/60 text-[11px] font-bold uppercase tracking-wider text-[#888f96]">
                      <th className="py-3.5 pl-6 pr-4">Lead Name</th>
                      <th className="py-3.5 px-4">Contact Info</th>
                      <th className="py-3.5 px-4">Tattoo Interest</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Created On</th>
                      <th className="py-3.5 px-4 text-center">Notes</th>
                      <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2a3034]/50">
                    {filteredLeads.map((lead) => {
                      const currentStatus = statuses[lead.name] || "New"
                      const leadNotes = notes[lead.name] || []

                      return (
                        <tr
                          className="group cursor-pointer transition-colors duration-150 hover:bg-[#182128]/70"
                          key={lead.name}
                          onClick={handleOpenLeadDetails}
                        >
                          {/* Name & Avatar */}
                          <td className="py-4 pl-6 pr-4">
                            <div className="flex items-center gap-3">
                              <img
                                alt={lead.name}
                                className="size-9 rounded-full border border-[#343a3e] object-cover shrink-0"
                                src={lead.avatar}
                              />
                              <div>
                                <p className="font-extrabold text-white text-[13px] group-hover:text-[#f3bf64] transition-colors">
                                  {lead.name}
                                </p>
                                <p className="text-[11px] text-[#888f96]">
                                  {lead.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Contact Info */}
                          <td className="py-4 px-4">
                            <p className="text-[#b4b9bf] font-medium">
                              {lead.phone}
                            </p>
                            <span className="text-[10px] text-[#666e75]">
                              Verified
                            </span>
                          </td>

                          {/* Interest */}
                          <td className="py-4 px-4">
                            <p className="font-semibold text-[#f1f2f4]">
                              {lead.interest}
                            </p>
                          </td>

                          {/* Status Selector */}
                          <td
                            className="py-4 px-4"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <StatusPillDropdown
                              leadName={lead.name}
                              onStatusChange={updateStatus}
                              status={currentStatus}
                            />
                          </td>

                          {/* Created On */}
                          <td className="py-4 px-4 text-[#888f96] whitespace-nowrap">
                            {lead.createdOn}
                          </td>

                          {/* Notes Button */}
                          <td
                            className="py-4 px-4 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              aria-label={`Notes for ${lead.name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a3e] bg-[#12181d] px-2.5 py-1 text-[11px] text-[#b4b9bf] hover:border-[#f3bf64] hover:text-[#f3bf64]"
                              onClick={() => setSelectedLead(lead.name)}
                              type="button"
                            >
                              <img
                                alt=""
                                className="size-3.5 opacity-80"
                                src={imgNotes}
                              />
                              <span className="font-bold">
                                {leadNotes.length}
                              </span>
                            </button>
                          </td>

                          {/* Actions Menu */}
                          <td
                            className="py-4 pl-4 pr-6 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              aria-label="Actions"
                              className="inline-flex size-8 items-center justify-center rounded-lg text-[#888f96] hover:bg-[#252e35] hover:text-white"
                              onClick={() =>
                                setToast(`Actions for ${lead.name}`)
                              }
                              type="button"
                            >
                              <img
                                alt=""
                                className="size-4"
                                src={imgIconMore}
                              />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {filteredLeads.length === 0 && (
                <div className="py-12 text-center text-[#888f96]">
                  <p className="text-sm">
                    No leads match your filter or search query.
                  </p>
                  <button
                    className="mt-3 text-xs text-[#f3bf64] underline hover:text-[#f3bf64]/80"
                    onClick={handleResetFilters}
                    type="button"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Cards View: Clean 3-Column Dossier */
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLeads.map((lead) => {
                  const currentStatus = statuses[lead.name] || "New"
                  const leadNotes = notes[lead.name] || []
                  const styleCfg = tattooStyleConfig[lead.interest] || {
                    icon: "✦",
                    label: lead.interest,
                  }
                  const currentStatusCfg =
                    statusConfig[currentStatus] || statusConfig.New

                  return (
                    <div
                      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 transition-all duration-150 hover:border-[#F3BF64]/40 hover:bg-[#12181C] cursor-pointer"
                      key={lead.name}
                      onClick={handleOpenLeadDetails}
                    >
                      {/* Left Gold Needle Accent Rule */}
                      <div className="absolute top-0 bottom-0 left-0 w-[3px] bg-gradient-to-b from-[#F3BF64] via-[#F3BF64]/30 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />

                      <div>
                        {/* Header: Serial ID & Status */}
                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1C2428]">
                          <span className="font-mono text-[11px] tracking-wider text-[#F3BF64] font-bold uppercase px-2 py-0.5 rounded-md bg-[#161D21] border border-[#2A3034]">
                            {lead.id}
                          </span>

                          <div
                            className="shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <StatusPillDropdown
                              leadName={lead.name}
                              onStatusChange={updateStatus}
                              status={currentStatus}
                            />
                          </div>
                        </div>

                        {/* Client Identity: Avatar & Name/Email */}
                        <div className="flex items-start gap-3">
                          <img
                            alt={lead.name}
                            className="size-11 rounded-lg border border-[#2A3034] object-cover shrink-0 shadow-sm"
                            src={lead.avatar}
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-[#F1F2F4] text-sm leading-snug truncate group-hover:text-[#F3BF64] transition-colors">
                              {lead.name}
                            </h3>
                            <p
                              className="text-[11px] text-[#888F96] truncate mt-0.5"
                              title={lead.email}
                            >
                              {lead.email}
                            </p>
                          </div>
                        </div>

                        {/* Mid Row: Tattoo Style (Left) + Phone Contact (Right - filling blank space) */}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#343A3E] bg-[#161E22] px-2.5 py-1 text-xs font-medium text-[#F1F2F4] min-w-0">
                            <span className="text-xs text-[#F3BF64] shrink-0">
                              {styleCfg.icon}
                            </span>
                            <span className="truncate">{lead.interest}</span>
                          </div>

                          <button
                            className="inline-flex items-center gap-1 text-[11px] text-[#888F96] hover:text-[#F3BF64] transition-colors font-mono whitespace-nowrap shrink-0"
                            onClick={(e) =>
                              copyToClipboard(lead.phone, "Phone number", e)
                            }
                            title="Click to copy phone number"
                            type="button"
                          >
                            <svg
                              className="size-3 text-[#52575B] shrink-0"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z" />
                            </svg>
                            <span>{lead.phone}</span>
                          </button>
                        </div>
                      </div>

                      {/* Footer: Date (Left), Notes & Open (Right) */}
                      <div
                        className="mt-3.5 flex items-center justify-between pt-3 border-t border-[#1C2428] gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Creation Date */}
                        <div className="flex items-center gap-1.5 text-[11px] text-[#888F96] font-medium">
                          <svg
                            className="size-3 text-[#52575B]"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path
                              d="M12 6v6l4 2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>{lead.createdOn}</span>
                        </div>

                        {/* Actions: Notes & Open button */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            aria-label={`Notes for ${lead.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#2A3034] bg-[#11181C] px-2 py-1 text-xs text-[#B4B9BF] hover:border-[#52575B] hover:text-[#F1F2F4] transition-colors"
                            onClick={() => setSelectedLead(lead.name)}
                            type="button"
                          >
                            <img
                              alt=""
                              className="size-3 opacity-70"
                              src={imgNotes}
                            />
                            <span className="font-semibold text-[11px]">
                              {leadNotes.length}
                            </span>
                          </button>

                          <button
                            className="inline-flex items-center gap-1 rounded-lg border border-[#52575B] bg-[#171D21] px-2.5 py-1 text-xs font-semibold text-[#F1F2F4] hover:bg-[#F3BF64] hover:border-[#F3BF64] hover:text-[#172015] transition-all duration-150"
                            onClick={handleOpenLeadDetails}
                            type="button"
                          >
                            <span>Open</span>
                            <span className="text-xs">→</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {filteredLeads.length === 0 && (
                <div className="py-14 text-center rounded-2xl border border-[#202830] bg-[#0d1216]">
                  <p className="text-sm text-[#888f96]">
                    No leads match your filter or search query.
                  </p>
                  <button
                    className="mt-3 text-xs font-semibold text-[#f3bf64] hover:underline"
                    onClick={handleResetFilters}
                    type="button"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Pagination & Summary */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 text-xs text-[#888f96]">
            <p>
              Showing 1 to {filteredLeads.length} of {initialLeads.length} total
              leads
            </p>
            <div className="flex items-center gap-2">
              <button
                className="rounded-lg border border-[#2a3034] bg-[#0f1418] px-3 py-1.5 font-medium text-[#b4b9bf] hover:bg-[#182026] disabled:opacity-40"
                disabled
                type="button"
              >
                Previous
              </button>
              <button
                className="size-8 rounded-lg bg-[#f3bf64] font-bold text-[#172015] shadow"
                type="button"
              >
                1
              </button>
              <button
                className="rounded-lg border border-[#2a3034] bg-[#0f1418] px-3 py-1.5 font-medium text-[#b4b9bf] hover:bg-[#182026] disabled:opacity-40"
                disabled
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Notes Drawer (Responsive: full width on mobile, 400px on desktop) */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedLead(null)}
          />

          <aside
            aria-label={`Notes for ${selectedLead}`}
            className="fixed inset-y-0 right-0 flex w-full max-w-[420px] flex-col border-l border-[#2a3034] bg-[#0f1418] shadow-2xl z-10 animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#2a3034] px-5">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-[#302414] text-[#f3bf64]">
                  <img alt="" className="size-4" src={imgNotes} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Lead Notes</h2>
                  <p className="text-xs text-[#888f96]">{selectedLead}</p>
                </div>
              </div>
              <button
                aria-label="Close notes"
                className="flex size-8 items-center justify-center rounded-lg text-[#888f96] hover:bg-[#1e262c] hover:text-white"
                onClick={() => setSelectedLead(null)}
                type="button"
              >
                ✕
              </button>
            </header>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
              <div className="rounded-xl border border-[#f3bf64]/30 bg-[#f3bf64]/10 p-3.5 text-xs text-[#e7d8bd] leading-relaxed">
                {notes[selectedLead].length
                  ? `${selectedLead} currently has ${notes[selectedLead].length} saved team note${
                      notes[selectedLead].length === 1 ? "" : "s"
                    }.`
                  : `No team notes yet for ${selectedLead}. Add the first one below.`}
              </div>

              {notes[selectedLead].length > 0 && (
                <section>
                  <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-[#888f96]">
                    <span>History</span>
                    <span className="rounded-full bg-[#1e262c] px-2 py-0.5 text-[10px] text-white">
                      {notes[selectedLead].length}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {notes[selectedLead].map((note, index) => (
                      <article
                        className="rounded-xl border border-[#2a3034] bg-[#12181d] p-3.5"
                        key={`${note.createdAt}-${index}`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex size-5 items-center justify-center rounded-full bg-[#2b333c] text-[9px] font-bold text-[#f3bf64]">
                              {note.author.charAt(0)}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {note.author}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#666e75]">
                            {note.createdAt}
                          </span>
                        </div>
                        <p className="text-xs text-[#b4b9bf] leading-relaxed">
                          {note.text}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Add Note Form */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-[#b4b9bf]">
                  Add a new note
                </label>
                <textarea
                  autoFocus
                  className="h-32 w-full resize-none rounded-xl border border-[#343a3e] bg-[#12181d] p-3 text-xs text-[#f1f2f4] placeholder-[#666e75] outline-none focus:border-[#f3bf64]"
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Record customer preferences, tattoo style discussions, budget alignment..."
                  value={draftNote}
                />
                <p className="text-[10px] text-[#666e75]">
                  Notes are private and only visible to studio artists and
                  admins.
                </p>
              </div>
            </div>

            {/* Drawer Footer */}
            <footer className="flex h-16 shrink-0 items-center justify-end gap-3 border-t border-[#2a3034] bg-[#0b1014] px-5">
              <button
                className="rounded-lg border border-[#343a3e] px-4 py-2 text-xs font-semibold text-[#b4b9bf] hover:text-white"
                onClick={() => {
                  setDraftNote("")
                  setSelectedLead(null)
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-lg bg-[#f3bf64] px-4 py-2 text-xs font-bold text-[#172015] hover:brightness-105 disabled:opacity-50"
                disabled={!draftNote.trim()}
                onClick={saveNote}
                type="button"
              >
                Save Note
              </button>
            </footer>
          </aside>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#3a4248] bg-[#172126] px-5 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
