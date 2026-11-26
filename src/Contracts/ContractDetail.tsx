import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FilePlus2,
  FileText,
  ImageOff,
  Info,
  Lock,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from "lucide-react"
import StudioSidebar from "../StudioSidebar"
import type { TattooContract } from "./contractData"
import ContractPdfModal from "./components/ContractPdfModal"

export type FlowPhase = "Contract" | "Artist" | "Appointment" | "Completed"

export type TabKey = "design" | "artist-request" | "payments" | "documents" | "history"

export type StateVariant =
  | "awaiting-signature"
  | "signed"
  | "artist-assigned"
  | "completed"

type ContractDetailProps = {
  contractNumber?: string
  initialTab?: string
  onNavigate: (path: string) => void
}

// REAL API DATA PAYLOAD PROVIDED BY USER
const API_DATA = {
  final_amount: "699.00",
  discount_percentage: "10.00",
  discount_value: "69.90",
  grand_total: "629.10",
  deposit_amount: "80.00",
  deposit_allocation_option: "To Studio (100%)",
  artist_share_percentage: "40.00",
  artist_total_amount: "251.64",
  appointment_timeframe_type: "range",
  from_date: "2026-11-30T23:00:00Z", // Europe/Berlin: 1 Dec 2026
  to_date: "2026-12-04T23:00:00Z",   // Europe/Berlin: 5 Dec 2026
  customer_signature: null,
  signed_at: null,
  customer_sign_screenshot: null,
  artist_accept_screenshot: null,
}

// German Currency Formatter: €629,10
const formatEurDe = (amount: number) =>
  `€${amount.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const PHASES: {
  phase: FlowPhase
  label: string
  subText: string
  subSteps: string[]
}[] = [
  {
    phase: "Contract",
    label: "Contract",
    subText: "1 of 4",
    subSteps: [
      "Contract Created · 24 Nov 2026, 11:40 (Spencer Ink)",
      "Awaiting Signature · Link sent 24 Nov 2026, 11:45 (Adrian Schneider)",
      "Contract Signed · Digitally encrypted PDF archive",
    ],
  },
  {
    phase: "Artist",
    label: "Artist",
    subText: "2 of 4",
    subSteps: [
      "Artist Requests Sent · Dispatched to 3 Berlin specialists",
      "Tattoo Artist Assigned · First acceptance secures contract",
    ],
  },
  {
    phase: "Appointment",
    label: "Appointment",
    subText: "3 of 4",
    subSteps: ["Appointment Confirmed · Studio station booked & customer notified"],
  },
  {
    phase: "Completed",
    label: "Completed",
    subText: "4 of 4",
    subSteps: ["Tattoo Completed · Final balance cleared & aftercare sent"],
  },
]

export default function ContractDetail({
  contractNumber = "CTR-2026-001",
  initialTab,
  onNavigate,
}: ContractDetailProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (initialTab && ["design", "artist-request", "payments", "documents", "history"].includes(initialTab)) {
      return initialTab as TabKey
    }
    return "payments" // Default to Payments tab as requested for inspection
  })

  // State variant: "awaiting-signature" (now) | "signed" | "artist-assigned" | "completed"
  const [currentState, setCurrentState] = useState<StateVariant>(() => {
    const params = new URLSearchParams(window.location.search)
    const st = params.get("state")
    if (st && ["awaiting-signature", "signed", "artist-assigned", "completed"].includes(st)) {
      return st as StateVariant
    }
    return "awaiting-signature"
  })

  // Toast notification for aria-live announcements
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  const showToast = (msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToastMessage(msg)
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 3600)
  }

  // Contract Metadata
  const clientName = "Adrian Schneider"
  const clientEmail = "adrian.schneider@email.de"
  const clientPhone = "+49 176 12345678"
  const clientRegion = "Berlin, Germany"
  const sentDate = "24 Nov 2026, 11:40"

  const checkoutUrl = `https://checkout.tattoosociety.com/c/${contractNumber}`

  // Financial Values from API
  const originalPrice = parseFloat(API_DATA.final_amount) // 699.00
  const discountPercent = parseFloat(API_DATA.discount_percentage) // 10.00
  const discountVal = parseFloat(API_DATA.discount_value) // 69.90
  const grandTotal = parseFloat(API_DATA.grand_total) // 629.10
  const depositAmount = parseFloat(API_DATA.deposit_amount) // 80.00
  const remainingAmount = grandTotal - depositAmount // 549.10

  const artistSharePercent = parseFloat(API_DATA.artist_share_percentage) // 40.00
  const artistTotalAmount = parseFloat(API_DATA.artist_total_amount) // 251.64
  const studioTotalAmount = grandTotal - artistTotalAmount // 377.46

  // Date range formatted in Europe/Berlin: 1–5 Dec 2026
  const appointmentTimeframeRange = "1–5 Dec 2026"

  // User permission check (Studio Admin Spencer Ink has finance permissions)
  const hasFinancePermission = true

  // State Derived Attributes
  const isSigned = currentState !== "awaiting-signature"
  const isArtistAssigned = currentState === "artist-assigned" || currentState === "completed"
  const isCompleted = currentState === "completed"

  // Payments Ledger State
  const [depositPaid, setDepositPaid] = useState<boolean>(() => isSigned)
  const [remainingPaid, setRemainingPaid] = useState<boolean>(() => isCompleted)

  // Keep paid state in sync with variant switches
  useEffect(() => {
    if (currentState === "awaiting-signature") {
      setDepositPaid(false)
      setRemainingPaid(false)
    } else if (currentState === "signed" || currentState === "artist-assigned") {
      setDepositPaid(true)
      setRemainingPaid(false)
    } else if (currentState === "completed") {
      setDepositPaid(true)
      setRemainingPaid(true)
    }
  }, [currentState])

  const currentPaidTotal = (depositPaid ? depositAmount : 0) + (remainingPaid ? remainingAmount : 0)
  const currentRemainingOwed = Math.max(0, grandTotal - currentPaidTotal)
  const paymentProgressPercent = Math.round((currentPaidTotal / grandTotal) * 100)

  const assignedArtist = isArtistAssigned ? "Cally Glover" : null

  // Motif Specs
  const motifSpecs = {
    style: "Realism",
    bodyPart: "Forearm",
    gender: "Male",
    size: "10 × 15 cm",
    duration: "2–4 hrs",
    estimateRange: "€350 – €699",
    location: "Studio Berlin",
    timeframe: "Flexible (1–5 Dec 2026)",
    sessionNote: "Half day session",
    aiDesignId: "23",
  }

  // Modals & Popups
  const [pdfModalOpen, setPdfModalOpen] = useState(false)
  const [termsModalOpen, setTermsModalOpen] = useState(false)
  const [moreActionsOpen, setMoreActionsOpen] = useState(false)
  const [milestoneMenuOpen, setMilestoneMenuOpen] = useState<string | null>(null)
  const [stepperTooltip, setStepperTooltip] = useState<FlowPhase | null>(null)

  // Internal Notes State
  const [internalNotes, setInternalNotes] = useState(
    "Created from CRM · Customer prefers early morning slots. High-contrast realism shading requested.",
  )
  const [isEditingNotes, setIsEditingNotes] = useState(false)
  const [notesDraft, setNotesDraft] = useState(internalNotes)

  // ARIA Tab navigation
  const tabList: TabKey[] = ["design", "artist-request", "payments", "documents", "history"]
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({})

  const handleTabKeyDown = (e: React.KeyboardEvent, currentKey: TabKey) => {
    const idx = tabList.indexOf(currentKey)
    if (e.key === "ArrowRight") {
      e.preventDefault()
      const nextTab = tabList[(idx + 1) % tabList.length]
      setActiveTab(nextTab)
      tabRefs.current[nextTab]?.focus()
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      const prevTab = tabList[(idx - 1 + tabList.length) % tabList.length]
      setActiveTab(prevTab)
      tabRefs.current[prevTab]?.focus()
    }
  }

  // Actions
  const handleResendLink = () => {
    showToast(`Email sent to ${clientEmail}`)
  }

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(checkoutUrl)
    showToast("Link copied")
  }

  const handleRecordPayment = (milestone: "deposit" | "remaining") => {
    if (milestone === "deposit") {
      setDepositPaid(true)
      showToast(`Payment of ${formatEurDe(depositAmount)} recorded`)
    } else {
      setRemainingPaid(true)
      showToast(`Payment of ${formatEurDe(remainingAmount)} recorded`)
    }
  }

  const handleSendReminder = (milestone: string) => {
    showToast(`Payment reminder for ${milestone} sent to ${clientEmail}`)
  }

  // Model for PDF preview
  const currentContractPdfModel: TattooContract = {
    id: "ctr-2026-001",
    contractNumber,
    customer: {
      id: "LD-2026-0142",
      name: clientName,
      email: clientEmail,
      phone: clientPhone,
      initials: "AS",
      city: "Berlin",
    },
    artist: assignedArtist || "Pending Assignment",
    style: motifSpecs.style,
    designName: `${motifSpecs.style} · ${motifSpecs.bodyPart}`,
    dimensions: { width: 10, height: 15, unit: "cm" },
    bodyArea: motifSpecs.bodyPart,
    estimatedDuration: motifSpecs.duration,
    artworkUrl: "/assets/designs/design_portrait.jpg",
    appointmentType: "flexible",
    startDate: "2026-12-01",
    endDate: "2026-12-05",
    appointmentNote: motifSpecs.sessionNote,
    originalPrice,
    discountPercent,
    finalPrice: grandTotal,
    depositOption: "custom",
    depositAmount,
    depositAllocation: "studio_100",
    depositSplitPercent: 0,
    artistSharePercent,
    artistTotalPayout: artistTotalAmount,
    studioTotalShare: studioTotalAmount,
    paymentPlan: [
      {
        id: "ms-deposit",
        name: "Deposit",
        percentage: 12.7,
        amount: depositAmount,
        dueDateTrigger: "At signing",
        isChecked: true,
        isDeposit: true,
      },
      {
        id: "ms-remaining",
        name: "Remaining",
        percentage: 87.3,
        amount: remainingAmount,
        dueDateTrigger: `On tattoo day · ${appointmentTimeframeRange}`,
        isChecked: true,
      },
    ],
    contractOptions: {
      termsAndConditions: true,
      privacyPolicy: true,
      rightOfWithdrawal: true,
      immediateStartWaiver: false,
      addIndividualClause: false,
    },
    internalNotes,
    status: isSigned ? "Signed" : "Pending Signature",
    createdAt: "2026-11-24 11:40",
    signedAt: isSigned ? "2026-11-26 14:22" : undefined,
  }

  return (
    <div
      className="flex h-screen max-h-screen w-full bg-[#090e12] text-[#f1f2f4] overflow-hidden antialiased selection:bg-[#f3bf64]/20 selection:text-[#f3bf64]"
      style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
    >
      {/* Studio Sidebar matching Leads/Hub Shell */}
      <StudioSidebar
        activePage="Contracts"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={onNavigate}
      />

      {/* Screen Reader Live Region for polite feedback */}
      <div aria-atomic="true" aria-live="polite" className="sr-only">
        {toastMessage}
      </div>

      <div className="flex min-w-0 flex-1 flex-col h-screen max-h-screen overflow-hidden">
        {/* TOP BAR (SHELL): Global search bar (⌘K) + Notification bell */}
        <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#1c2428] bg-[#090e12] px-4 sm:px-6 z-20">
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-xl">
            <button
              aria-label="Open mobile menu"
              className="flex size-9 items-center justify-center rounded-lg border border-[#2a3034] text-[#888f96] hover:bg-[#151c22] hover:text-white md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              ☰
            </button>

            {/* Global Search Bar (⌘K) */}
            <div className="relative flex items-center w-full max-w-md">
              <Search className="absolute left-3.5 size-4 text-[#888f96] pointer-events-none" />
              <input
                className="w-full h-[36px] rounded-xl border border-[#2a3034] bg-[#11181c] pl-10 pr-14 text-xs text-white placeholder-[#888f96] outline-none transition-colors focus:border-[#f3bf64]"
                placeholder="Search customers, leads, appointments..."
                type="search"
              />
              <kbd className="absolute right-2.5 rounded border border-[#2a3034] bg-[#182026] px-1.5 py-0.5 text-[10px] font-mono text-[#888f96]">
                ⌘ K
              </kbd>
            </div>
          </div>

          {/* Top Bar Actions */}
          <div className="flex items-center gap-2.5">
            <button
              aria-label="View 3 notifications"
              className="relative flex size-9 items-center justify-center rounded-xl border border-[#2a3034] bg-[#101519] text-[#888f96] transition-colors hover:border-[#52575b] hover:text-white"
              onClick={() => showToast("3 notifications pending review")}
              type="button"
            >
              <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#e6444d] text-[9px] font-bold text-white">
                3
              </span>
            </button>
          </div>
        </header>

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="absolute top-[60px] right-6 z-50 rounded-xl border border-[#f3bf64]/40 bg-[#1d170e]/95 px-4 py-2.5 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#f3bf64]">
              <Sparkles className="size-3.5" />
              <span>{toastMessage}</span>
            </p>
          </div>
        )}

        {/* MAIN WORKSPACE: NO PAGE SCROLL AT 1440×1024 */}
        <main className="flex-1 min-h-0 flex flex-col p-4 sm:p-5 gap-3.5 overflow-hidden">
          {/* 1. BREADCRUMB ROW */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] shrink-0 h-[28px]">
            <button
              className="inline-flex items-center gap-1.5 font-semibold text-[#888f96] hover:text-[#f3bf64] transition-colors"
              onClick={() => onNavigate("/contracts")}
              type="button"
            >
              <span>← Back to list</span>
            </button>
            <span className="text-[#343a3e]">/</span>
            <span className="text-[#888f96] hover:text-white cursor-pointer" onClick={() => onNavigate("/contracts")}>
              Contracts
            </span>
            <span className="text-[#343a3e]">/</span>
            <span className="font-mono font-semibold text-[#f1f2f4]">{contractNumber}</span>
          </nav>

          {/* 2. HEADER (MAX 80px): ID in white mono, status badge, payment badge. Under it one status line. Right: actions. NO separate yellow banner. */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 rounded-2xl border border-[#2a3034] bg-[#0f1418] px-5 py-3 shadow-sm min-h-[72px] max-h-[80px]">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Contract ID in white mono */}
                <h1 className="font-mono text-xl font-bold tracking-tight text-[#f1f2f4]">
                  {contractNumber}
                </h1>

                {/* Status Badge with state cycle switcher */}
                <button
                  aria-label={`Current state: ${currentState}. Click to cycle state variant`}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border transition-all ${
                    !isSigned
                      ? "border-[#f3bf64]/40 bg-[#302414] text-[#f3bf64]"
                      : isCompleted
                        ? "border-[#29ba75]/40 bg-[#123e2d] text-[#75d9b3]"
                        : isArtistAssigned
                          ? "border-[#2385f4]/40 bg-[#162938] text-[#75c5f0]"
                          : "border-[#29ba75]/40 bg-[#123e2d] text-[#75d9b3]"
                  }`}
                  onClick={() => {
                    const states: StateVariant[] = ["awaiting-signature", "signed", "artist-assigned", "completed"]
                    const next = states[(states.indexOf(currentState) + 1) % states.length]
                    setCurrentState(next)
                    showToast(`Switched state: ${next}`)
                  }}
                  title="Click to cycle state variants: Awaiting Signature → Signed → Artist Assigned → Completed"
                  type="button"
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      !isSigned ? "bg-[#f3bf64]" : isArtistAssigned && !isCompleted ? "bg-[#2385f4]" : "bg-[#29ba75]"
                    }`}
                  />
                  <span>
                    {!isSigned
                      ? "Awaiting Signature"
                      : isCompleted
                        ? "Tattoo Completed"
                        : isArtistAssigned
                          ? "Tattoo Artist Assigned"
                          : "Contract Signed"}
                  </span>
                </button>

                {/* Separate Payment Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                    depositPaid
                      ? "border-[#29ba75]/40 bg-[#123e2d] text-[#75d9b3]"
                      : "border-[#2a3034] bg-[#161e22] text-[#888f96]"
                  }`}
                >
                  <CreditCard className="size-3" />
                  <span>Payment: {depositPaid ? (remainingPaid ? "Fully paid" : "Deposit paid") : "Unpaid"}</span>
                </span>
              </div>

              {/* One Status Line directly under header */}
              <p className="text-[12px] text-[#888f96] truncate">
                {!isSigned
                  ? "Waiting for Adrian to sign · link sent 2 days ago"
                  : isCompleted
                    ? "Session completed, final balance cleared and aftercare sent"
                    : isArtistAssigned
                      ? `Tattoo artist accepted (${assignedArtist}) · schedule session slot`
                      : "Contract signed · select matching artists to dispatch request"}
              </p>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#f3bf64] px-3.5 py-1.5 text-xs font-bold text-[#172015] hover:brightness-110 active:scale-[0.98] transition-all"
                onClick={handleResendLink}
                type="button"
              >
                <Mail className="size-3.5" />
                <span>Resend checkout email</span>
              </button>

              <button
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#2a3034] bg-transparent px-3 py-1.5 text-xs font-semibold text-[#f1f2f4] hover:bg-[#161e22] hover:border-[#52575b] active:scale-[0.98] transition-all"
                onClick={handleCopyLink}
                type="button"
              >
                <Copy className="size-3.5" />
                <span>Copy link</span>
              </button>

              <button
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#2a3034] bg-transparent px-3 py-1.5 text-xs font-semibold text-[#888f96] hover:text-white hover:border-[#52575b] transition-all"
                onClick={() => setPdfModalOpen(true)}
                type="button"
              >
                <Download className="size-3.5" />
                <span className="hidden lg:inline">Download PDF</span>
              </button>

              <div className="relative">
                <button
                  aria-expanded={moreActionsOpen}
                  aria-label="More actions"
                  className="flex size-9 min-h-[38px] items-center justify-center rounded-xl border border-[#2a3034] bg-[#11181c] text-[#888f96] hover:text-white hover:border-[#52575b]"
                  onClick={() => setMoreActionsOpen((prev) => !prev)}
                  type="button"
                >
                  <MoreHorizontal className="size-4" />
                </button>

                {moreActionsOpen && (
                  <div className="absolute right-0 top-11 z-40 w-48 rounded-xl border border-[#2a3034] bg-[#11181c] p-1.5 shadow-2xl">
                    <button
                      className="flex min-h-[34px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#b4b9bf] hover:bg-[#161e22] hover:text-white"
                      onClick={() => {
                        setMoreActionsOpen(false)
                        setTermsModalOpen(true)
                      }}
                      type="button"
                    >
                      <ShieldCheck className="size-3.5 text-[#29ba75]" />
                      <span>Legal Clauses (AGB)</span>
                    </button>
                    <button
                      className="flex min-h-[34px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#e6444d] hover:bg-[#e6444d]/10"
                      onClick={() => {
                        setMoreActionsOpen(false)
                        showToast("Contract moved to trash")
                        onNavigate("/contracts")
                      }}
                      type="button"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete contract</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* 3. JOURNEY BAR (MAX 80px): Matches Lead "Current Journey" */}
          <section
            aria-label="Contract journey progress"
            className="flex items-center justify-between rounded-xl border border-[#2a3034] bg-[#0f1418] px-5 py-2.5 shadow-sm min-h-[64px] max-h-[76px] shrink-0"
          >
            {/* Left label block */}
            <div className="shrink-0 pr-6 border-r border-[#1c2428] min-w-[170px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                Current phase
              </p>
              <strong className="text-sm font-bold text-[#f1f2f4] block leading-tight">
                {!isSigned ? "Contract" : isCompleted ? "Completed" : isArtistAssigned ? "Appointment" : "Artist"}
              </strong>
              <span className="text-[11px] text-[#b4b9bf]">
                {!isSigned ? "1 of 4" : isCompleted ? "4 of 4" : isArtistAssigned ? "3 of 4" : "2 of 4"}
              </span>
            </div>

            {/* Stepper with 4 connected dots */}
            <ol className="flex flex-1 items-center justify-between pl-6 overflow-x-auto no-scrollbar gap-2">
              {PHASES.map((step, idx) => {
                const currentIdx = !isSigned ? 0 : isCompleted ? 3 : isArtistAssigned ? 2 : 1
                const isComplete = idx < currentIdx
                const isCurrent = idx === currentIdx

                return (
                  <li
                    aria-current={isCurrent ? "step" : undefined}
                    className="relative flex flex-1 items-center group cursor-pointer"
                    key={step.phase}
                    onMouseEnter={() => setStepperTooltip(step.phase)}
                    onMouseLeave={() => setStepperTooltip(null)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Numbered circle */}
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                          isComplete
                            ? "bg-[#29ba75] text-[#090e12]"
                            : isCurrent
                              ? "bg-[#f3bf64] text-[#172015] ring-4 ring-[#f3bf64]/20 scale-105"
                              : "border border-[#2a3034] bg-[#11181c] text-[#888f96]"
                        }`}
                      >
                        {isComplete ? <Check className="size-3.5 stroke-[3]" /> : idx + 1}
                      </span>

                      {/* Text block */}
                      <div className="min-w-0 pr-1">
                        <strong
                          className={`text-xs block truncate leading-tight ${
                            isCurrent
                              ? "font-bold text-[#f3bf64]"
                              : isComplete
                                ? "font-semibold text-[#bde3d2]"
                                : "font-medium text-[#888f96]"
                          }`}
                        >
                          {step.label}
                        </strong>
                        <small
                          className={`text-[10px] block leading-none mt-0.5 ${
                            isCurrent
                              ? "text-[#f3bf64]"
                              : isComplete
                                ? "text-[#29ba75]"
                                : "text-[#888f96]"
                          }`}
                        >
                          {isComplete ? "Complete" : isCurrent ? "Current" : "Upcoming"}
                        </small>
                      </div>
                    </div>

                    {/* Connecting line */}
                    {idx < PHASES.length - 1 && (
                      <div
                        className={`h-[1px] flex-1 mx-3 rounded-full ${
                          idx < currentIdx ? "bg-[#29ba75]" : "bg-[#252b2e]"
                        }`}
                      />
                    )}

                    {/* Sub-steps Tooltip */}
                    {stepperTooltip === step.phase && (
                      <div className="absolute top-full left-0 mt-2 z-50 w-64 rounded-xl border border-[#2a3034] bg-[#090e12] p-3 shadow-2xl animate-in fade-in zoom-in-95">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#f3bf64] mb-1.5">
                          {step.label} Sub-steps
                        </p>
                        <ul className="space-y-1.5 text-[11px] text-[#b4b9bf]">
                          {step.subSteps.map((s, i) => (
                            <li className="flex items-start gap-1.5" key={i}>
                              <span className="text-[#888f96]">•</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>

          {/* 4. THREE-COLUMN WORKSPACE: 3 / 6 / 3 GRID FILLING REMAINING HEIGHT (NO PAGE SCROLL AT 1440×1024) */}
          <div className="grid grid-cols-12 gap-3.5 flex-1 min-h-0 overflow-y-auto xl:overflow-hidden">
            {/* LEFT COLUMN: 3 COLS (≤1280px: becomes a 3-tile horizontal strip above center) */}
            <aside
              aria-label="Client and internal details"
              className="col-span-12 xl:col-span-3 flex flex-col md:grid md:grid-cols-3 xl:flex xl:flex-col gap-3 min-h-0 overflow-y-auto no-scrollbar"
            >
              {/* Card 1: Client Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-2.5">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Profile</p>
                    <h2 className="text-[13px] font-bold text-[#f1f2f4]">Client details</h2>
                  </div>
                </header>

                <dl className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between py-0.5">
                    <dt className="text-[#888f96]">Client</dt>
                    <dd>
                      <button
                        className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#f3bf64]"
                        onClick={() => onNavigate("/lead-details")}
                        type="button"
                      >
                        <span>{clientName}</span>
                        <ExternalLink className="size-3 text-[#888f96]" />
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <dt className="text-[#888f96]">Email</dt>
                    <dd className="text-[#b4b9bf] truncate max-w-[150px]">{clientEmail}</dd>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <dt className="text-[#888f96]">Phone</dt>
                    <dd className="text-[#b4b9bf]">{clientPhone}</dd>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <dt className="text-[#888f96]">Region</dt>
                    <dd className="text-[#b4b9bf]">{clientRegion}</dd>
                  </div>
                </dl>
              </section>

              {/* Card 2: Artist Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-2.5">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Assignment</p>
                    <h2 className="text-[13px] font-bold text-[#f1f2f4]">Artist</h2>
                  </div>
                </header>

                <div className="flex items-center justify-between text-xs py-1">
                  <div>
                    <strong className="text-white block font-semibold">
                      {assignedArtist ? assignedArtist : "Pending"}
                    </strong>
                    <span className="text-[11px] text-[#888f96]">
                      {assignedArtist ? "Resident Realism Specialist" : "No artist assigned yet"}
                    </span>
                  </div>

                  {!assignedArtist ? (
                    <button
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-2.5 text-[11px] font-semibold text-[#f3bf64] hover:border-[#f3bf64]"
                      onClick={() => setActiveTab("artist-request")}
                      type="button"
                    >
                      <span>Assign</span>
                      <ChevronRight className="size-3" />
                    </button>
                  ) : (
                    <span className="rounded-full bg-[#123e2d] px-2 py-0.5 text-[10px] font-bold text-[#75d9b3]">
                      Assigned
                    </span>
                  )}
                </div>
              </section>

              {/* Card 3: Internal Notes Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-2.5 flex-1 flex flex-col">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-2">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Internal</p>
                    <span className="rounded bg-[#161e22] px-1.5 py-0.2 text-[9px] text-[#888f96] border border-[#2a3034]">
                      Studio only
                    </span>
                  </div>
                  {!isEditingNotes && (
                    <button
                      aria-label="Edit team note"
                      className="text-[#888f96] hover:text-[#f3bf64]"
                      onClick={() => {
                        setNotesDraft(internalNotes)
                        setIsEditingNotes(true)
                      }}
                      type="button"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  )}
                </header>

                {!isEditingNotes ? (
                  <p className="text-xs text-[#b4b9bf] leading-relaxed flex-1">
                    {internalNotes}
                  </p>
                ) : (
                  <div className="space-y-2 flex-1 flex flex-col">
                    <textarea
                      autoFocus
                      className="w-full flex-1 min-h-[70px] rounded-xl border border-[#2a3034] bg-[#11181c] p-2 text-xs text-white outline-none focus:border-[#f3bf64]"
                      onChange={(e) => setNotesDraft(e.target.value)}
                      value={notesDraft}
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        className="rounded-lg px-2 py-1 text-[11px] text-[#888f96] hover:text-white"
                        onClick={() => setIsEditingNotes(false)}
                        type="button"
                      >
                        Cancel
                      </button>
                      <button
                        className="rounded-lg bg-[#f3bf64] px-2.5 py-1 text-[11px] font-bold text-[#172015]"
                        onClick={() => {
                          setInternalNotes(notesDraft.trim() || "—")
                          setIsEditingNotes(false)
                          showToast("Internal note updated")
                        }}
                        type="button"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </aside>

            {/* CENTER COLUMN: 6 COLS (≤1280px: 8 cols; ONE CARD WITH TABS, ONLY THIS PANEL MAY SCROLL INTERNALLY) */}
            <section
              aria-label="Contract workspace panel"
              className="col-span-12 md:col-span-8 xl:col-span-6 h-full flex flex-col min-h-0 rounded-2xl border border-[#2a3034] bg-[#0f1418] overflow-hidden shadow-sm"
            >
              {/* Center Tablist */}
              <div
                aria-label="Contract Sections"
                className="flex items-center gap-1 border-b border-[#2a3034] bg-[#0f1418] px-4 py-1.5 shrink-0 overflow-x-auto no-scrollbar"
                role="tablist"
              >
                {[
                  { key: "design", label: "Design", isLocked: false },
                  {
                    key: "artist-request",
                    label: "Artist Request",
                    isLocked: !isSigned,
                  },
                  { key: "payments", label: "Payments", isLocked: false },
                  { key: "documents", label: "Documents", isLocked: false },
                  { key: "history", label: "History", isLocked: false },
                ].map((t) => {
                  const isActive = activeTab === t.key
                  return (
                    <button
                      aria-controls={`center-panel-${t.key}`}
                      aria-selected={isActive}
                      className={`relative inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] ${
                        isActive
                          ? "text-white bg-[#141c22] border border-[#2a3034]"
                          : t.isLocked
                            ? "text-[#888f96]/50 cursor-not-allowed"
                            : "text-[#888f96] hover:text-white"
                      }`}
                      id={`tab-btn-${t.key}`}
                      key={t.key}
                      onClick={() => {
                        if (t.isLocked) {
                          showToast("Unlocked after customer digitally signs contract")
                          return
                        }
                        setActiveTab(t.key as TabKey)
                      }}
                      onKeyDown={(e) => handleTabKeyDown(e, t.key as TabKey)}
                      ref={(el) => {
                        tabRefs.current[t.key] = el
                      }}
                      role="tab"
                      tabIndex={isActive ? 0 : -1}
                      type="button"
                    >
                      <span>{t.label}</span>
                      {t.isLocked && <Lock className="size-3 text-[#888f96]" />}
                    </button>
                  )
                })}
              </div>

              {/* CENTER PANEL CONTENT: INTERNAL SCROLL ONLY */}
              <div
                className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 no-scrollbar"
                id={`center-panel-${activeTab}`}
                role="tabpanel"
              >
                {/* TAB 1: DESIGN TAB */}
                {activeTab === "design" && (
                  <div className="space-y-4">
                    {/* 160px motif thumbnail beside 3-column spec grid */}
                    <div className="flex flex-col sm:flex-row items-start gap-4 rounded-xl border border-[#252b2e] bg-[#11181c] p-3.5">
                      <div className="relative size-[140px] sm:size-[160px] shrink-0 overflow-hidden rounded-xl border border-[#2a3034] bg-[#090e12]">
                        <img
                          alt="AI concept design #23: Realism portrait for forearm tattoo"
                          className="size-full object-cover"
                          onError={(e) => {
                            ;(e.target as HTMLImageElement).src = "/assets/designs/design_portrait.jpg"
                          }}
                          src="/assets/designs/design_portrait.jpg"
                        />
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] text-[#f3bf64]">
                          AI #23
                        </span>
                      </div>

                      {/* Clean 3-Column Spec Grid */}
                      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-3.5 gap-y-2.5 text-xs flex-1">
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Style</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.style}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Body part</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.bodyPart}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Gender</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.gender}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Size</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.size}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Duration</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.duration}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Estimate</dt>
                          <dd className="font-semibold text-[#b4b9bf] mt-0.5">{motifSpecs.estimateRange}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Location</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.location}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Timeframe</dt>
                          <dd className="font-semibold text-white mt-0.5">{motifSpecs.timeframe}</dd>
                        </div>
                        <div>
                          <dt className="text-[#888f96] text-[11px]">Session note</dt>
                          <dd className="font-semibold text-[#bde3d2] mt-0.5">{motifSpecs.sessionNote}</dd>
                        </div>
                      </dl>
                    </div>

                    {/* Checkout Link Field with Copy Button */}
                    <div className="rounded-xl border border-[#252b2e] bg-[#11181c] p-3 space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#888f96] block" htmlFor="design-checkout-url">
                        Personalized Checkout Link (Direct Customer Access)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          className="flex-1 rounded-lg border border-[#2a3034] bg-[#090e12] px-3 py-1.5 font-mono text-xs text-[#f3bf64] outline-none select-all"
                          id="design-checkout-url"
                          readOnly
                          value={checkoutUrl}
                        />
                        <button
                          aria-label="Copy checkout link"
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f3bf64] text-[#172015] hover:brightness-110"
                          onClick={handleCopyLink}
                          type="button"
                        >
                          <Copy className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Attached Contract Documents summary rows */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                        Attached Contract Documents
                      </p>

                      <div className="divide-y divide-[#252b2e] rounded-xl border border-[#252b2e] bg-[#11181c] text-xs">
                        <div className="flex items-center justify-between p-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="size-3.5 text-[#f3bf64] shrink-0" />
                            <span className="font-semibold text-white truncate">
                              {isSigned ? "Signed contract PDF" : "Contract PDF (unsigned)"}
                            </span>
                            <span className="text-[10px] text-[#888f96]">v1.0</span>
                          </div>
                          <button
                            className="text-xs font-semibold text-[#f3bf64] hover:underline px-2 py-0.5"
                            onClick={() => setPdfModalOpen(true)}
                            type="button"
                          >
                            Preview
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileCheck className="size-3.5 text-[#29ba75] shrink-0" />
                            <span className="font-semibold text-white truncate">Terms & Conditions (AGB)</span>
                            <span className="text-[10px] text-[#888f96]">v2.4</span>
                          </div>
                          <button
                            className="text-xs font-semibold text-[#f3bf64] hover:underline px-2 py-0.5"
                            onClick={() => setTermsModalOpen(true)}
                            type="button"
                          >
                            Preview
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <ShieldCheck className="size-3.5 text-[#2385f4] shrink-0" />
                            <span className="font-semibold text-white truncate">Privacy & Health Declaration</span>
                            <span className="text-[10px] text-[#888f96]">v1.8</span>
                          </div>
                          <button
                            className="text-xs font-semibold text-[#f3bf64] hover:underline px-2 py-0.5"
                            onClick={() => setTermsModalOpen(true)}
                            type="button"
                          >
                            Preview
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: ARTIST REQUEST TAB */}
                {activeTab === "artist-request" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-[#888f96]">Candidate Berlin Specialists (First to accept wins):</p>
                      {assignedArtist && (
                        <span className="rounded-full bg-[#123e2d] px-2 py-0.5 text-[10px] font-bold text-[#75d9b3]">
                          Assigned: {assignedArtist}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {[
                        { name: "Cally Glover", initials: "CG", studio: "Berlin Mitte", fee: "€750" },
                        { name: "Marco Keller", initials: "MK", studio: "Berlin Kreuzberg", fee: "€750" },
                        { name: "Elena Rostova", initials: "ER", studio: "Berlin Mitte", fee: "€750" },
                      ].map((art) => (
                        <div
                          className="flex items-center justify-between rounded-xl border border-[#252b2e] bg-[#11181c] p-3 text-xs"
                          key={art.name}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-7 items-center justify-center rounded-full bg-[#1e262c] text-[10px] font-bold text-[#f3bf64]">
                              {art.initials}
                            </span>
                            <div>
                              <strong className="text-white block">{art.name}</strong>
                              <span className="text-[10px] text-[#888f96]">{art.studio} · Total {art.fee}</span>
                            </div>
                          </div>

                          {!assignedArtist ? (
                            <button
                              className="rounded-lg bg-[#f3bf64] px-2.5 py-1 text-[11px] font-bold text-[#172015] hover:brightness-110"
                              onClick={() => {
                                setCurrentState("artist-assigned")
                                showToast(`Artist accepted: ${art.name}`)
                              }}
                              type="button"
                            >
                              Simulate Accept
                            </button>
                          ) : assignedArtist === art.name ? (
                            <span className="text-[11px] font-bold text-[#29ba75]">✓ Assigned</span>
                          ) : (
                            <span className="text-[11px] text-[#888f96]">Closed</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 3: REDESIGNED PAYMENTS TAB (3 SECTIONS, ONE CARD, INTERNAL SCROLL ONLY) */}
                {activeTab === "payments" && (
                  <div className="space-y-4 text-xs">
                    {/* SECTION 1: PRICE SUMMARY (ONE-LINE EQUATION) */}
                    <div className="rounded-xl border border-[#252b2e] bg-[#11181c] p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#b4b9bf]">
                        <span>Original</span>
                        <span className="font-mono font-medium text-white">{formatEurDe(originalPrice)}</span>
                        <span className="text-[#888f96]">−</span>
                        <span>Discount {discountPercent.toFixed(0)}%</span>
                        <span className="font-mono text-[#888f96]">(−{formatEurDe(discountVal)})</span>
                        <span className="text-[#888f96]">=</span>
                        <span className="font-semibold text-white">Final</span>
                        {/* Final price highlighted */}
                        <span className="rounded-lg border border-[#f3bf64]/40 bg-[#302414] px-2 py-0.5 font-mono font-bold text-[#f3bf64] text-[13px]">
                          {formatEurDe(grandTotal)}
                        </span>
                      </div>
                    </div>

                    {/* SECTION 2: CUSTOMER PAYMENT SCHEDULE (TWO-LINE CSS GRID ROWS, NO TABLE, NO HORIZONTAL SCROLL) */}
                    <div
                      className="@container rounded-xl border border-[#252b2e] bg-[#11181c] p-3.5 space-y-3 shadow-sm overflow-x-hidden"
                      style={{ containerType: "inline-size" }}
                    >
                      <style>{`
                        @container (max-width: 420px) {
                          .milestone-grid-row {
                            grid-template-columns: 1fr !important;
                            gap: 0.5rem !important;
                          }
                          .milestone-grid-row .milestone-amount {
                            text-align: left !important;
                          }
                          .milestone-grid-row .milestone-actions {
                            justify-content: flex-start !important;
                          }
                        }
                      `}</style>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                            Customer Payment Schedule
                          </p>
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              currentPaidTotal > 0 ? "text-[#29ba75]" : "text-[#888f96]"
                            }`}
                          >
                            {formatEurDe(currentPaidTotal)} of {formatEurDe(grandTotal)} paid
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div
                          aria-label="Payment progress"
                          aria-valuemax={100}
                          aria-valuemin={0}
                          aria-valuenow={paymentProgressPercent}
                          className="h-1.5 w-full rounded-full bg-[#1e262c] overflow-hidden"
                          role="progressbar"
                        >
                          <div
                            className={`h-full transition-all duration-300 ${
                              currentPaidTotal > 0 ? "bg-[#29ba75]" : "bg-[#52575b]"
                            }`}
                            style={{ width: `${paymentProgressPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* List of two-line rows (CSS Grid, no table, no min-width, no nowrap) */}
                      <div className="divide-y divide-[#1e262c] rounded-xl border border-[#252b2e] bg-[#090e12] overflow-x-hidden">
                        {/* Row 1: Deposit */}
                        <div
                          className="milestone-grid-row grid gap-x-3 gap-y-1 p-3 transition-colors hover:bg-[#12191f]"
                          style={{ gridTemplateColumns: "minmax(0, 1fr) auto" }}
                        >
                          {/* Line 1 Left: Milestone Name */}
                          <div className="font-semibold text-white text-xs truncate">
                            Deposit
                          </div>

                          {/* Line 1 Right: Amount (bold, tabular numerals) */}
                          <div className="milestone-amount font-mono font-bold tabular-nums text-white text-xs text-right">
                            {formatEurDe(depositAmount)}
                          </div>

                          {/* Line 2 Left: Percentage & Trigger (secondary text ≥4.5:1 #A9B4C2) */}
                          <div className="text-[11px] text-[#A9B4C2] truncate flex items-center">
                            12.7% · At signing
                          </div>

                          {/* Line 2 Right: Status chip + ONE action button + ⋯ menu */}
                          <div className="milestone-actions flex flex-wrap items-center justify-end gap-2">
                            {depositPaid ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#29ba75]/40 bg-[#123e2d] px-2.5 py-1 text-[11px] font-semibold text-[#75d9b3]">
                                <CheckCircle2 className="size-3 text-[#29ba75]" />
                                <span>Paid</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2a3034] bg-[#161e22] px-2.5 py-1 text-[11px] font-semibold text-[#A9B4C2]">
                                <Clock className="size-3" />
                                <span>Unpaid</span>
                              </span>
                            )}

                            {!depositPaid && (
                              <>
                                {/* ONE primary action button with visible 2px focus ring */}
                                <button
                                  aria-label="Record payment of €80,00 deposit"
                                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#f3bf64] px-3 py-1.5 text-xs font-bold text-[#172015] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] transition-all"
                                  onClick={() => handleRecordPayment("deposit")}
                                  type="button"
                                >
                                  <CreditCard className="size-3.5" />
                                  <span>Record payment</span>
                                </button>

                                {/* Extra actions in ⋯ menu with 44px target */}
                                <div className="relative">
                                  <button
                                    aria-expanded={milestoneMenuOpen === "deposit"}
                                    aria-label="More actions for deposit milestone"
                                    className="flex size-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#2a3034] bg-[#141c22] text-[#A9B4C2] hover:text-white hover:border-[#52575b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] transition-all"
                                    onClick={() => setMilestoneMenuOpen((prev) => (prev === "deposit" ? null : "deposit"))}
                                    type="button"
                                  >
                                    <MoreHorizontal className="size-4" />
                                  </button>

                                  {milestoneMenuOpen === "deposit" && (
                                    <div className="absolute right-0 top-12 z-30 w-44 rounded-xl border border-[#2a3034] bg-[#11181c] p-1.5 shadow-2xl animate-in fade-in zoom-in-95">
                                      <button
                                        className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#f1f2f4] hover:bg-[#161e22] hover:text-white"
                                        onClick={() => {
                                          setMilestoneMenuOpen(null)
                                          handleSendReminder("Deposit")
                                        }}
                                        type="button"
                                      >
                                        <Send className="size-3.5 text-[#f3bf64]" />
                                        <span>Send reminder</span>
                                      </button>
                                      <button
                                        className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#A9B4C2] hover:bg-[#161e22] hover:text-white"
                                        onClick={() => {
                                          setMilestoneMenuOpen(null)
                                          showToast("Deposit receipt preview generated")
                                        }}
                                        type="button"
                                      >
                                        <FileText className="size-3.5" />
                                        <span>Preview receipt</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Row 2: Remaining */}
                        <div
                          className="milestone-grid-row grid gap-x-3 gap-y-1 p-3 transition-colors hover:bg-[#12191f]"
                          style={{ gridTemplateColumns: "minmax(0, 1fr) auto" }}
                        >
                          {/* Line 1 Left: Milestone Name */}
                          <div className="font-semibold text-white text-xs truncate">
                            Remaining
                          </div>

                          {/* Line 1 Right: Amount (bold, tabular numerals) */}
                          <div className="milestone-amount font-mono font-bold tabular-nums text-white text-xs text-right">
                            {formatEurDe(remainingAmount)}
                          </div>

                          {/* Line 2 Left: Percentage & Trigger (secondary text ≥4.5:1 #A9B4C2) */}
                          <div className="text-[11px] text-[#A9B4C2] truncate flex items-center">
                            87.3% · On tattoo day · {appointmentTimeframeRange}
                          </div>

                          {/* Line 2 Right: Status chip + optional action (Locked rows show chip only, with no button) */}
                          <div className="milestone-actions flex flex-wrap items-center justify-end gap-2">
                            {remainingPaid ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#29ba75]/40 bg-[#123e2d] px-2.5 py-1 text-[11px] font-semibold text-[#75d9b3]">
                                <CheckCircle2 className="size-3 text-[#29ba75]" />
                                <span>Paid</span>
                              </span>
                            ) : isCompleted ? (
                              <>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f3bf64]/40 bg-[#302414] px-2.5 py-1 text-[11px] font-semibold text-[#f3bf64]">
                                  <Clock className="size-3" />
                                  <span>Due</span>
                                </span>

                                {/* ONE primary action button with visible 2px focus ring */}
                                <button
                                  aria-label="Record final payment of €549,10"
                                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#f3bf64] px-3 py-1.5 text-xs font-bold text-[#172015] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] transition-all"
                                  onClick={() => handleRecordPayment("remaining")}
                                  type="button"
                                >
                                  <CreditCard className="size-3.5" />
                                  <span>Record payment</span>
                                </button>

                                {/* Extra actions in ⋯ menu with 44px target */}
                                <div className="relative">
                                  <button
                                    aria-expanded={milestoneMenuOpen === "remaining"}
                                    aria-label="More actions for remaining milestone"
                                    className="flex size-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#2a3034] bg-[#141c22] text-[#A9B4C2] hover:text-white hover:border-[#52575b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64] transition-all"
                                    onClick={() => setMilestoneMenuOpen((prev) => (prev === "remaining" ? null : "remaining"))}
                                    type="button"
                                  >
                                    <MoreHorizontal className="size-4" />
                                  </button>

                                  {milestoneMenuOpen === "remaining" && (
                                    <div className="absolute right-0 top-12 z-30 w-44 rounded-xl border border-[#2a3034] bg-[#11181c] p-1.5 shadow-2xl animate-in fade-in zoom-in-95">
                                      <button
                                        className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#f1f2f4] hover:bg-[#161e22] hover:text-white"
                                        onClick={() => {
                                          setMilestoneMenuOpen(null)
                                          handleSendReminder("Remaining Balance")
                                        }}
                                        type="button"
                                      >
                                        <Send className="size-3.5 text-[#f3bf64]" />
                                        <span>Send reminder</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </>
                            ) : (
                              /* Locked rows show the chip only, with no button */
                              <span
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#2a3034] bg-[#161e22] px-2.5 py-1 text-[11px] font-medium text-[#A9B4C2]"
                                title="Unlocks after the appointment is confirmed"
                              >
                                <Lock className="size-3" />
                                <span>Locked</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3: ALLOCATION (STUDIO ONLY, NO FORMULA PRINTED) */}
                    {hasFinancePermission && (
                      <div className="rounded-xl border border-[#252b2e] bg-[#11181c] p-3.5 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between border-b border-[#1c2428] pb-2">
                          <div className="flex items-center gap-2">
                            <Lock className="size-3.5 text-[#888f96]" />
                            <h3 className="text-xs font-bold text-white">Allocation</h3>
                            <span className="rounded bg-[#161e22] px-2 py-0.5 text-[10px] font-semibold text-[#888f96] border border-[#2a3034]">
                              Studio only
                            </span>
                          </div>

                          {/* Allocation Option Chip */}
                          <span className="rounded-full border border-[#f3bf64]/30 bg-[#302414] px-2.5 py-0.5 text-[10px] font-bold text-[#f3bf64]">
                            Deposit → Studio 100%
                          </span>
                        </div>

                        {/* Stacked Allocation Bar: Artist 40% | Studio 60% */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#f3bf64] font-medium">
                              Artist {artistSharePercent.toFixed(0)}% ({formatEurDe(artistTotalAmount)})
                            </span>
                            <span className="text-[#75d9b3] font-medium">
                              Studio 60% ({formatEurDe(studioTotalAmount)})
                            </span>
                          </div>

                          <div className="flex h-3 w-full rounded-full overflow-hidden bg-[#1e262c]">
                            <div
                              className="h-full bg-[#f3bf64]"
                              style={{ width: `${artistSharePercent}%` }}
                              title={`Artist: ${formatEurDe(artistTotalAmount)} (40%)`}
                            />
                            <div
                              className="h-full bg-[#23865c]"
                              style={{ width: `${100 - artistSharePercent}%` }}
                              title={`Studio: ${formatEurDe(studioTotalAmount)} (60%)`}
                            />
                          </div>
                        </div>

                        {/* Status row: releases after tattoo completed */}
                        <div className="flex items-center justify-between rounded-lg border border-[#252b2e] bg-[#090e12] px-3 py-2 text-xs">
                          <span className="text-[#888f96]">Artist payout status:</span>
                          <span className={`font-semibold ${isCompleted ? "text-[#29ba75]" : "text-[#b4b9bf]"}`}>
                            {isCompleted
                              ? `Released (${formatEurDe(artistTotalAmount)} settled to artist)`
                              : "Not yet due, releases after tattoo completed"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: REDESIGNED DOCUMENTS TAB (GROUPED WITH EMPTY SLOTS) */}
                {activeTab === "documents" && (
                  <div className="space-y-4 text-xs">
                    {/* GROUP 1: CONTRACT */}
                    <div className="rounded-xl border border-[#252b2e] bg-[#11181c] p-3.5 space-y-2.5 shadow-sm">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                        Contract
                      </p>

                      <div className="divide-y divide-[#252b2e] rounded-xl border border-[#252b2e] bg-[#090e12]">
                        {/* Row 1: Contract PDF (unsigned) v1.0 Draft */}
                        <div className="flex items-center justify-between p-3 gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="size-4 text-[#f3bf64] shrink-0" />
                            <div className="min-w-0">
                              <span className="font-semibold text-white block truncate">
                                Contract PDF (unsigned)
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] text-[#888f96]">v1.0</span>
                                <span className="text-[#343a3e]">·</span>
                                <span className="rounded bg-[#161e22] px-1.5 py-0.2 text-[9px] font-medium text-[#888f96] border border-[#2a3034]">
                                  Draft
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              aria-label="Preview Contract PDF (unsigned)"
                              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f3bf64] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
                              onClick={() => setPdfModalOpen(true)}
                              type="button"
                            >
                              <Eye className="size-3.5" />
                              <span>Preview</span>
                            </button>
                            <button
                              aria-label="Download Contract PDF (unsigned)"
                              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-[#b4b9bf] hover:text-white hover:border-[#52575b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
                              onClick={() => showToast("Downloading draft Contract PDF...")}
                              type="button"
                            >
                              <Download className="size-3.5" />
                              <span>Download</span>
                            </button>
                          </div>
                        </div>

                        {/* Row 2: Signed contract PDF (Locked & disabled if unsigned) */}
                        <div className="flex items-center justify-between p-3 gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileCheck className={`size-4 shrink-0 ${isSigned ? "text-[#29ba75]" : "text-[#52575b]"}`} />
                            <div className="min-w-0">
                              <span className={`font-semibold block truncate ${isSigned ? "text-white" : "text-[#888f96]"}`}>
                                Signed contract PDF
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] text-[#888f96]">
                                  {isSigned ? "v1.0" : "—"}
                                </span>
                                <span className="text-[#343a3e]">·</span>
                                {isSigned ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-[#29ba75]/40 bg-[#123e2d] px-2 py-0.2 text-[9px] font-semibold text-[#75d9b3]">
                                    <Check className="size-2.5" />
                                    <span>Signed</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded bg-[#161e22] px-1.5 py-0.2 text-[9px] text-[#888f96] border border-[#2a3034]">
                                    <Lock className="size-2.5" />
                                    <span>Available after signing</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isSigned ? (
                              <>
                                <button
                                  aria-label="Preview Signed contract PDF"
                                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f3bf64] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
                                  onClick={() => setPdfModalOpen(true)}
                                  type="button"
                                >
                                  <Eye className="size-3.5" />
                                  <span>Preview</span>
                                </button>
                                <button
                                  aria-label="Download Signed contract PDF"
                                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-[#b4b9bf] hover:text-white hover:border-[#52575b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
                                  onClick={() => showToast("Downloading signed Contract PDF...")}
                                  type="button"
                                >
                                  <Download className="size-3.5" />
                                  <span>Download</span>
                                </button>
                              </>
                            ) : (
                              <button
                                aria-disabled="true"
                                aria-label="Signed contract PDF locked until customer signs"
                                className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#1e262c] bg-[#11181c] px-3 py-1.5 text-xs font-medium text-[#888f96]/50 cursor-not-allowed"
                                disabled
                                type="button"
                              >
                                <Lock className="size-3.5" />
                                <span>Locked</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* GROUP 2: LEGAL TERMS */}
                    <div className="rounded-xl border border-[#252b2e] bg-[#11181c] p-3.5 space-y-2.5 shadow-sm">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                        Legal Terms
                      </p>

                      <div className="divide-y divide-[#252b2e] rounded-xl border border-[#252b2e] bg-[#090e12]">
                        {/* AGB v2.4 */}
                        <div className="flex items-center justify-between p-3 gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileCheck className="size-4 text-[#29ba75] shrink-0" />
                            <div className="min-w-0">
                              <span className="font-semibold text-white block truncate">
                                Terms & Conditions (AGB)
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] text-[#888f96]">v2.4</span>
                                <span className="text-[#343a3e]">·</span>
                                {isSigned ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-[#29ba75]/40 bg-[#123e2d] px-2 py-0.2 text-[9px] font-semibold text-[#75d9b3]">
                                    <Check className="size-2.5" />
                                    <span>Accepted 26 Nov 2026, 14:22</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded bg-[#161e22] px-1.5 py-0.2 text-[9px] text-[#888f96] border border-[#2a3034]">
                                    <Clock className="size-2.5" />
                                    <span>Not yet accepted</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            aria-label="Preview Terms & Conditions (AGB) v2.4"
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f3bf64] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
                            onClick={() => setTermsModalOpen(true)}
                            type="button"
                          >
                            <Eye className="size-3.5" />
                            <span>Preview</span>
                          </button>
                        </div>

                        {/* Privacy & Health Declaration v1.8 */}
                        <div className="flex items-center justify-between p-3 gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ShieldCheck className="size-4 text-[#2385f4] shrink-0" />
                            <div className="min-w-0">
                              <span className="font-semibold text-white block truncate">
                                Privacy & Health Declaration
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] text-[#888f96]">v1.8</span>
                                <span className="text-[#343a3e]">·</span>
                                {isSigned ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-[#29ba75]/40 bg-[#123e2d] px-2 py-0.2 text-[9px] font-semibold text-[#75d9b3]">
                                    <Check className="size-2.5" />
                                    <span>Accepted 26 Nov 2026, 14:22</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded bg-[#161e22] px-1.5 py-0.2 text-[9px] text-[#888f96] border border-[#2a3034]">
                                    <Clock className="size-2.5" />
                                    <span>Not yet accepted</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            aria-label="Preview Privacy & Health Declaration v1.8"
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#2a3034] bg-[#141c22] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f3bf64] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3bf64]"
                            onClick={() => setTermsModalOpen(true)}
                            type="button"
                          >
                            <Eye className="size-3.5" />
                            <span>Preview</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* GROUP 3: SIGNATURE EVIDENCE */}
                    <div className="rounded-xl border border-[#252b2e] bg-[#11181c] p-3.5 space-y-2.5 shadow-sm">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                        Signature Evidence
                      </p>

                      <div className="space-y-2">
                        {/* Customer signature evidence */}
                        <div className="rounded-xl border border-[#252b2e] bg-[#090e12] p-3">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-semibold text-white">Customer Signature Verification</span>
                            <span className="font-mono text-[10px] text-[#888f96]">
                              Signed at: {isSigned ? "26 Nov 2026, 14:22" : "—"}
                            </span>
                          </div>

                          {isSigned ? (
                            <div className="flex items-center gap-3 pt-1">
                              {/* Signature screenshot thumbnail */}
                              <div className="flex h-12 w-36 shrink-0 items-center justify-center rounded-lg border border-[#29ba75]/40 bg-[#11181c] p-1 shadow-inner">
                                <svg
                                  aria-label="Adrian Schneider verified signature"
                                  className="h-8 w-32 text-[#29ba75]"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2.5"
                                  viewBox="0 0 220 70"
                                >
                                  <path d="M18 52 C28 18, 42 14, 46 48 C50 32, 65 28, 72 44 C78 52, 88 26, 98 34 C104 40, 108 48, 122 36 C134 26, 148 44, 168 38 C180 34, 192 38, 204 36" />
                                </svg>
                              </div>
                              <div className="text-[11px] text-[#888f96] space-y-0.5">
                                <p>Signer: <strong className="text-white">{clientName}</strong></p>
                                <p>IP: <span className="font-mono">194.205.211.8</span> · Mobile Safari (iOS 17.5)</p>
                              </div>
                            </div>
                          ) : (
                            /* Empty Slot */
                            <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#2a3034] bg-[#11181c] p-3 text-[11px] text-[#888f96]">
                              <Clock className="size-4 text-[#888f96]" />
                              <span>Captured when the customer signs</span>
                            </div>
                          )}
                        </div>

                        {/* Artist acceptance evidence */}
                        <div className="rounded-xl border border-[#252b2e] bg-[#090e12] p-3">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-semibold text-white">Artist Acceptance Evidence</span>
                            <span className="font-mono text-[10px] text-[#888f96]">
                              Accepted at: {isArtistAssigned ? "26 Nov 2026, 14:35" : "—"}
                            </span>
                          </div>

                          {isArtistAssigned ? (
                            <div className="flex items-center gap-3 pt-1">
                              {/* Acceptance receipt screenshot thumbnail */}
                              <div className="flex h-12 w-36 shrink-0 items-center justify-center rounded-lg border border-[#2385f4]/40 bg-[#11181c] px-2 text-[10px] font-mono text-[#75c5f0]">
                                <CheckCircle2 className="size-3.5 mr-1 text-[#29ba75]" />
                                <span>CG-ACCEPT-OK</span>
                              </div>
                              <div className="text-[11px] text-[#888f96] space-y-0.5">
                                <p>Artist: <strong className="text-white">{assignedArtist}</strong></p>
                                <p>Studio: Berlin Mitte · Dispatch confirmed</p>
                              </div>
                            </div>
                          ) : (
                            /* Empty Slot */
                            <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#2a3034] bg-[#11181c] p-3 text-[11px] text-[#888f96]">
                              <Users className="size-4 text-[#888f96]" />
                              <span>Captured when the artist accepts</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 5: HISTORY TAB */}
                {activeTab === "history" && (
                  <div className="space-y-2 text-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                      Audit Trail
                    </p>
                    <ol className="space-y-2">
                      <li className="rounded-xl border border-[#252b2e] bg-[#11181c] p-2.5">
                        <p className="font-semibold text-white">Contract created with personalized checkout link</p>
                        <span className="text-[10px] text-[#888f96]">24 Nov 2026, 11:40 · Sales agent (Spencer Ink)</span>
                      </li>
                      <li className="rounded-xl border border-[#252b2e] bg-[#11181c] p-2.5">
                        <p className="font-semibold text-white">Checkout link dispatched via email to {clientEmail}</p>
                        <span className="text-[10px] text-[#888f96]">24 Nov 2026, 11:40 · CRM automation</span>
                      </li>
                      {depositPaid && (
                        <li className="rounded-xl border border-[#252b2e] bg-[#11181c] p-2.5">
                          <p className="font-semibold text-[#75d9b3]">Deposit of €80,00 cleared via Bank transfer (SEPA)</p>
                          <span className="text-[10px] text-[#888f96]">26 Nov 2026, 14:15 · CRM automation</span>
                        </li>
                      )}
                      {isSigned && (
                        <li className="rounded-xl border border-[#252b2e] bg-[#11181c] p-2.5">
                          <p className="font-semibold text-white">Customer digitally signed contract</p>
                          <span className="text-[10px] text-[#888f96]">26 Nov 2026, 14:22 · Customer (Adrian Schneider)</span>
                        </li>
                      )}
                      {isArtistAssigned && (
                        <li className="rounded-xl border border-[#252b2e] bg-[#11181c] p-2.5">
                          <p className="font-semibold text-white">Artist accepted assignment: {assignedArtist}</p>
                          <span className="text-[10px] text-[#888f96]">26 Nov 2026, 14:35 · Tattoo artist</span>
                        </li>
                      )}
                      {isCompleted && (
                        <li className="rounded-xl border border-[#252b2e] bg-[#11181c] p-2.5">
                          <p className="font-semibold text-[#75d9b3]">Final payment of €549,10 cleared & artist payout released</p>
                          <span className="text-[10px] text-[#888f96]">15 May 2026, 16:30 · CRM automation</span>
                        </li>
                      )}
                    </ol>
                  </div>
                )}
              </div>
            </section>

            {/* RIGHT COLUMN: 3 COLS (≤1280px: 4 cols) */}
            <aside
              aria-label="Quick actions and commercial overview"
              className="col-span-12 md:col-span-4 xl:col-span-3 flex flex-col gap-3 min-h-0 overflow-y-auto no-scrollbar"
            >
              {/* Card 1: Next Best Actions */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-2">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Recommended</p>
                  <span className="rounded bg-[#302414] px-1.5 py-0.2 text-[9px] font-bold text-[#f3bf64]">
                    Sales Flow
                  </span>
                </header>

                <div className="space-y-1.5 text-xs">
                  <button
                    className="w-full flex items-center justify-between rounded-xl border border-[#252b2e] bg-[#11181c] p-2 hover:border-[#f3bf64] text-left transition-colors"
                    onClick={handleResendLink}
                    type="button"
                  >
                    <div>
                      <strong className="text-white block font-semibold text-[11px]">Resend checkout link</strong>
                      <small className="text-[#888f96] text-[10px]">Email reminder to Adrian</small>
                    </div>
                    <span className="text-[#888f96]">›</span>
                  </button>

                  <button
                    className="w-full flex items-center justify-between rounded-xl border border-[#252b2e] bg-[#11181c] p-2 hover:border-[#f3bf64] text-left transition-colors"
                    onClick={() => setActiveTab("artist-request")}
                    type="button"
                  >
                    <div>
                      <strong className="text-white block font-semibold text-[11px]">Assign artist</strong>
                      <small className="text-[#888f96] text-[10px]">Review Berlin specialists</small>
                    </div>
                    <span className="text-[#888f96]">›</span>
                  </button>

                  <button
                    className="w-full flex items-center justify-between rounded-xl border border-[#252b2e] bg-[#11181c] p-2 hover:border-[#f3bf64] text-left transition-colors"
                    onClick={() => showToast("Opening design editor")}
                    type="button"
                  >
                    <div>
                      <strong className="text-white block font-semibold text-[11px]">Edit design specs</strong>
                      <small className="text-[#888f96] text-[10px]">Update sizing or notes</small>
                    </div>
                    <span className="text-[#888f96]">›</span>
                  </button>
                </div>
              </section>

              {/* Card 2: Customer Signature */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-2">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Verification</p>
                  <span
                    className={`rounded-full px-2 py-0.2 text-[10px] font-bold ${
                      isSigned ? "bg-[#123e2d] text-[#75d9b3]" : "bg-[#302414] text-[#f3bf64]"
                    }`}
                  >
                    {isSigned ? "Signed" : "Awaiting Signature"}
                  </span>
                </header>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#888f96]">Sent date</span>
                    <span className="text-[#b4b9bf]">{sentDate}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#888f96]">Signer email</span>
                    <span className="text-[#b4b9bf] truncate max-w-[130px]">{clientEmail}</span>
                  </div>
                </div>
              </section>

              {/* Card 3: Payment Plan with Donut Chart (Keeps only Total / Paid / Remaining) */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-2.5">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Commercial</p>
                  <span
                    className={`rounded-full px-2 py-0.2 text-[10px] font-bold ${
                      currentPaidTotal > 0 ? "bg-[#123e2d] text-[#75d9b3]" : "bg-[#161e22] text-[#888f96]"
                    }`}
                  >
                    {paymentProgressPercent}% paid
                  </span>
                </header>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#888f96] block">Total</span>
                    <strong className="text-base font-bold text-white font-mono">
                      {formatEurDe(grandTotal)}
                    </strong>
                  </div>

                  {/* SVG Donut Chart */}
                  <div className="relative size-11 shrink-0">
                    <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#252b2e"
                        strokeWidth="4"
                      />
                      {currentPaidTotal > 0 && (
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#29ba75"
                          strokeDasharray={`${paymentProgressPercent}, 100`}
                          strokeWidth="4"
                        />
                      )}
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-bold text-white">
                      {paymentProgressPercent}%
                    </span>
                  </div>
                </div>

                <ul className="space-y-1 text-xs border-t border-[#1c2428] pt-1.5">
                  <li className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[#888f96]">
                      <span className={`size-1.5 rounded-full ${currentPaidTotal > 0 ? "bg-[#29ba75]" : "bg-[#52575b]"}`} />
                      Paid
                    </span>
                    <span className={`font-mono ${currentPaidTotal > 0 ? "text-[#29ba75] font-semibold" : "text-white"}`}>
                      {formatEurDe(currentPaidTotal)}
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[#888f96]">
                      <span className="size-1.5 rounded-full bg-[#f3bf64]" />
                      Remaining
                    </span>
                    <strong className="font-mono text-[#f3bf64] font-bold">{formatEurDe(currentRemainingOwed)}</strong>
                  </li>
                </ul>
              </section>

              {/* Card 4: Appointment Compact Empty State */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-3.5 shadow-sm space-y-1.5">
                <header className="flex items-center justify-between border-b border-[#1c2428] pb-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#888f96]">Schedule</p>
                  <span className="text-[10px] text-[#888f96]">
                    {isCompleted ? "Completed" : "Requested"}
                  </span>
                </header>

                {!isCompleted ? (
                  <div className="text-xs text-[#888f96] py-1">
                    <p className="font-semibold text-white">Requested: {appointmentTimeframeRange}</p>
                    <p className="text-[11px] mt-0.5">No appointment yet. Choose slot after signing.</p>
                  </div>
                ) : (
                  <div className="text-xs space-y-0.5 py-1">
                    <p className="font-bold text-white">5 Dec 2026, 10:00 AM</p>
                    <p className="text-[11px] text-[#888f96]">Station 3 · Berlin Mitte</p>
                  </div>
                )}
              </section>
            </aside>
          </div>
        </main>

        {/* Sticky Mobile Action Bar (390px) */}
        <div className="md:hidden sticky bottom-0 z-30 flex items-center justify-between border-t border-[#1c2428] bg-[#090e12]/95 px-4 py-2.5 backdrop-blur-md">
          <div className="min-w-0 pr-3">
            <span className="text-[10px] uppercase font-bold text-[#888f96] block">Next Action</span>
            <span className="text-xs font-semibold text-white truncate block">
              {!isSigned ? "Waiting for Adrian to sign" : isCompleted ? "Contract closed" : "Confirm appointment slot"}
            </span>
          </div>
          <button
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#f3bf64] px-4 text-xs font-bold text-[#172015] hover:brightness-110 active:scale-95 transition-all shadow-md shadow-[#f3bf64]/10"
            onClick={handleResendLink}
            type="button"
          >
            <Mail className="size-3.5" />
            <span>Resend checkout email</span>
          </button>
        </div>
      </div>

      {/* MODALS */}
      {/* 1. Legal Terms Modal */}
      {termsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#2a3034] bg-[#11181c] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252b2e] pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="size-4 text-[#29ba75]" />
                <span>Legal Clauses & AGB</span>
              </h3>
              <button className="text-[#888f96] hover:text-white" onClick={() => setTermsModalOpen(false)} type="button">✕</button>
            </div>
            <div className="space-y-3 text-xs max-h-72 overflow-y-auto">
              <div className="rounded-xl border border-[#252b2e] bg-[#090e12] p-3">
                <p className="font-bold text-white mb-1">Terms & Conditions (AGB) · v2.4</p>
                <p className="text-[#888f96]">Supreme Tattoo Studio service specifications, hygiene compliance & deposit policy.</p>
              </div>
              <div className="rounded-xl border border-[#252b2e] bg-[#090e12] p-3">
                <p className="font-bold text-white mb-1">Privacy & Health Declaration · v1.8</p>
                <p className="text-[#888f96]">GDPR compliance covering medical history disclosures and photographic rights.</p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button className="rounded-xl bg-[#f3bf64] px-4 py-1.5 text-xs font-bold text-[#172015]" onClick={() => setTermsModalOpen(false)} type="button">Done</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. PDF Preview Modal */}
      <ContractPdfModal
        contract={currentContractPdfModel}
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
      />
    </div>
  )
}
