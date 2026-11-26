import { useId, useMemo, useState } from "react"
import StudioSidebar from "../StudioSidebar"
import {
  BODY_AREAS,
  computeArtistAndStudioPayout,
  computeFinalPrice,
  CustomerProfile,
  DURATION_OPTIONS,
  generateDefaultPaymentPlan,
  INITIAL_CUSTOMERS,
  saveContractToStorage,
  TATTOO_STYLES,
  TattooArtworkOption,
  TattooContract,
} from "./contractData"
import ArtworkPickerModal from "./components/ArtworkPickerModal"
import ContractPdfModal from "./components/ContractPdfModal"
import NewCustomerModal from "./components/NewCustomerModal"
import {
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  FileCheck,
  FileText,
  Info,
  Layers,
  Lock,
  Mail,
  Pencil,
  Phone,
  Plus,
  Save,
  Search,
  Send,
  Sparkles,
  Upload,
  User,
} from "lucide-react"

type CreateContractProps = {
  onNavigate: (path: string) => void
}

export default function CreateContract({ onNavigate }: CreateContractProps) {
  const customerSelectId = useId()
  const customerEmailId = useId()
  const customerPhoneId = useId()
  const tattooStyleId = useId()
  const tattooDesignId = useId()
  const tattooWidthId = useId()
  const tattooHeightId = useId()
  const tattooBodyAreaId = useId()
  const tattooDurationId = useId()
  const originalPriceId = useId()
  const discountSelectId = useId()
  const customDepositId = useId()
  const customClauseId = useId()
  const internalNotesId = useId()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [customers, setCustomers] = useState<CustomerProfile[]>(INITIAL_CUSTOMERS)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("cust-1")

  // Modals
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false)
  const [isArtworkModalOpen, setIsArtworkModalOpen] = useState(false)
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false)

  // Feedback Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Form States - Customer
  const selectedCustomer = useMemo(() => {
    return (
      customers.find((c) => c.id === selectedCustomerId) ||
      customers[0] || {
        id: "cust-1",
        name: "Max Müller",
        email: "max.mueller@email.de",
        phone: "+49 171 1234567",
        initials: "MM",
      }
    )
  }, [customers, selectedCustomerId])

  const [clientEmail, setClientEmail] = useState("max.mueller@email.de")
  const [clientPhone, setClientPhone] = useState("+49 171 1234567")

  // Form States - Tattoo Details
  const [artworkUrl, setArtworkUrl] = useState("/assets/designs/design_lion.jpg")
  const [style, setStyle] = useState("Realistic")
  const [designName, setDesignName] = useState("Lion with Crown")
  const [dimensionWidth, setDimensionWidth] = useState(35)
  const [dimensionHeight, setDimensionHeight] = useState(20)
  const [dimensionUnit, setDimensionUnit] = useState<"cm" | "in">("cm")
  const [bodyArea, setBodyArea] = useState("Upper Arm")
  const [estimatedDuration, setEstimatedDuration] = useState("4 – 5 Hours")
  const [assignedArtist, setAssignedArtist] = useState("Spencer Ink")

  // Validation States for Tattoo Details
  const [touchedDesign, setTouchedDesign] = useState(false)
  const [touchedSizeW, setTouchedSizeW] = useState(false)
  const [touchedSizeH, setTouchedSizeH] = useState(false)

  const isDesignError = touchedDesign && !designName.trim()
  const isWidthError = touchedSizeW && (dimensionWidth < 1 || dimensionWidth > 300 || isNaN(dimensionWidth))
  const isHeightError = touchedSizeH && (dimensionHeight < 1 || dimensionHeight > 300 || isNaN(dimensionHeight))

  // Form States - Appointment & Timeframe
  const [appointmentType, setAppointmentType] = useState<"fixed" | "flexible">("flexible")
  const [startDate, setStartDate] = useState("2026-05-15")
  const [endDate, setEndDate] = useState("2026-05-30")
  const [appointmentNote, setAppointmentNote] = useState(
    "Exact date to be scheduled in final coordination with the customer."
  )

  // Form States - Pricing & Split
  const [originalPrice, setOriginalPrice] = useState<number>(1785.71)
  const [discountPercent, setDiscountPercent] = useState<number>(30)

  // Final Price calculated dynamically
  const finalPrice = useMemo(() => {
    return computeFinalPrice(originalPrice, discountPercent)
  }, [originalPrice, discountPercent])

  // Deposit States
  const [depositOption, setDepositOption] = useState<"50" | "100" | "custom">("100")
  const [customDepositInput, setCustomDepositInput] = useState<number>(0)

  const effectiveDeposit = useMemo(() => {
    if (depositOption === "50") return 50
    if (depositOption === "100") return 100
    return customDepositInput > 0 ? customDepositInput : 0
  }, [depositOption, customDepositInput])

  // Split States
  const [depositAllocation, setDepositAllocation] = useState<"artist_100" | "split" | "studio_100">(
    "split"
  )
  const [depositSplitPercent, setDepositSplitPercent] = useState<number>(50)
  const [artistSharePercent, setArtistSharePercent] = useState<number>(60)

  // Calculated Payout
  const payoutBreakdown = useMemo(() => {
    return computeArtistAndStudioPayout(
      finalPrice,
      effectiveDeposit,
      depositAllocation,
      depositSplitPercent,
      artistSharePercent
    )
  }, [
    finalPrice,
    effectiveDeposit,
    depositAllocation,
    depositSplitPercent,
    artistSharePercent,
  ])

  // Payment Plan / Installments - sync dynamically when finalPrice or effectiveDeposit updates
  const updatedPaymentPlan = useMemo(() => {
    return generateDefaultPaymentPlan(finalPrice, effectiveDeposit, startDate)
  }, [finalPrice, effectiveDeposit, startDate])

  // Form States - Contract Options
  const [termsAndConditions, setTermsAndConditions] = useState(true)
  const [privacyPolicy, setPrivacyPolicy] = useState(true)
  const [rightOfWithdrawal, setRightOfWithdrawal] = useState(true)
  const [immediateStartWaiver, setImmediateStartWaiver] = useState(false)
  const [addIndividualClause, setAddIndividualClause] = useState(false)
  const [customClauseText, setCustomClauseText] = useState("")

  // Form States - Internal Notes
  const [internalNotes, setInternalNotes] = useState("")

  // Quick Notification Helper
  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3200)
  }

  // Handle Customer Selection
  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId)
    const cust = customers.find((c) => c.id === customerId)
    if (cust) {
      setClientEmail(cust.email)
      setClientPhone(cust.phone)
    }
  }

  // Handle New Customer Added
  const handleAddNewCustomer = (newCust: CustomerProfile) => {
    setCustomers((prev) => [newCust, ...prev])
    setSelectedCustomerId(newCust.id)
    setClientEmail(newCust.email)
    setClientPhone(newCust.phone)
    showToast(`Added client "${newCust.name}" and auto-filled details.`)
  }

  // Handle Artwork Selection
  const handleSelectArtwork = (art: TattooArtworkOption) => {
    setArtworkUrl(art.imageUrl)
    setDesignName(art.title)
    setStyle(art.style)
    setBodyArea(art.suggestedArea)
    setEstimatedDuration(art.suggestedDuration)
    if (art.suggestedDimensions) {
      const parts = art.suggestedDimensions.split("×").map((s) => s.trim().replace("cm", ""))
      if (parts[0] && parts[1]) {
        setDimensionWidth(parseInt(parts[0]) || 35)
        setDimensionHeight(parseInt(parts[1]) || 20)
      }
    }
    setOriginalPrice(art.basePrice)
    showToast(`Design motif updated to "${art.title}".`)
  }

  // Construct current contract object
  const currentContractObj: TattooContract = useMemo(() => {
    return {
      id: `ctr-${Date.now()}`,
      contractNumber: `CTR-2026-${Math.floor(100 + Math.random() * 900)}`,
      customer: {
        ...selectedCustomer,
        email: clientEmail,
        phone: clientPhone,
      },
      artist: assignedArtist,
      style,
      designName,
      dimensions: {
        width: dimensionWidth,
        height: dimensionHeight,
        unit: dimensionUnit,
      },
      bodyArea,
      estimatedDuration,
      artworkUrl,
      appointmentType,
      startDate,
      endDate,
      appointmentNote,
      originalPrice,
      discountPercent,
      finalPrice,
      depositOption,
      depositAmount: effectiveDeposit,
      depositAllocation,
      depositSplitPercent,
      artistSharePercent,
      artistTotalPayout: payoutBreakdown.totalArtist,
      studioTotalShare: payoutBreakdown.totalStudio,
      paymentPlan: updatedPaymentPlan,
      contractOptions: {
        termsAndConditions,
        privacyPolicy,
        rightOfWithdrawal,
        immediateStartWaiver,
        addIndividualClause,
        customClauseText,
      },
      internalNotes,
      status: "Pending Signature",
      createdAt: new Date().toISOString().slice(0, 10),
    }
  }, [
    selectedCustomer,
    clientEmail,
    clientPhone,
    assignedArtist,
    style,
    designName,
    dimensionWidth,
    dimensionHeight,
    dimensionUnit,
    bodyArea,
    estimatedDuration,
    artworkUrl,
    appointmentType,
    startDate,
    endDate,
    appointmentNote,
    originalPrice,
    discountPercent,
    finalPrice,
    depositOption,
    effectiveDeposit,
    depositAllocation,
    depositSplitPercent,
    artistSharePercent,
    payoutBreakdown,
    updatedPaymentPlan,
    termsAndConditions,
    privacyPolicy,
    rightOfWithdrawal,
    immediateStartWaiver,
    addIndividualClause,
    customClauseText,
    internalNotes,
  ])

  // Actions
  const handleSaveDraft = () => {
    const draft = { ...currentContractObj, status: "Draft" as const }
    saveContractToStorage(draft)
    showToast("Contract draft saved successfully to database!")
    setTimeout(() => onNavigate("/contracts"), 900)
  }

  const handleSendForSignature = () => {
    const active = { ...currentContractObj, status: "Pending Signature" as const }
    saveContractToStorage(active)
    showToast(`Official contract sent for signature to ${selectedCustomer.email}!`)
    setTimeout(() => onNavigate("/contracts"), 1200)
  }

  return (
    <div
      className="flex min-h-screen w-full bg-[#090E12] text-[#F1F2F4] antialiased selection:bg-[#F3BF64]/20 selection:text-[#F3BF64]"
      style={{ fontFamily: "'DM Sans:Regular', 'DM Sans', -apple-system, sans-serif" }}
    >
      {/* Studio Sidebar */}
      <StudioSidebar
        activePage="Contracts"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={onNavigate}
      />

      {/* Main Single-Screen Command Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-[64px] shrink-0 items-center justify-between border-b border-[#2A3034]/70 bg-[#090E12]/95 px-4 sm:px-6 backdrop-blur-md">
          {/* Back Navigation & Atelier Title */}
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation menu"
              className="flex size-8 items-center justify-center rounded-lg border border-[#2A3034] text-[#B4B9BF] hover:bg-[#182026] hover:text-white md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              ☰
            </button>

            <button
              className="flex items-center gap-1.5 rounded-lg border border-[#2A3034] bg-[#101519] px-2.5 py-1 text-xs font-medium text-[#B4B9BF] hover:border-[#52575B] hover:text-white transition-colors"
              onClick={() => onNavigate("/contracts")}
              type="button"
            >
              <ArrowLeft className="size-3.5 text-[#F3BF64]" />
              Contracts
            </button>

            <div className="hidden sm:block h-4 w-px bg-[#2A3034]" />

            <div>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
                Create Tattoo Contract
                <span className="hidden lg:inline-flex rounded-full bg-[#F3BF64]/10 border border-[#F3BF64]/25 px-2 py-0.2 text-[10px] font-semibold text-[#F3BF64]">
                  High Density Engine
                </span>
              </h1>
              <p className="hidden md:block text-[11px] text-[#888F96]">
                Create a new customer contract, define details, pricing, payments and commission split.
              </p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            {/* Quick Search */}
            <div className="hidden lg:flex items-center gap-2 rounded-xl border border-[#2A3034] bg-[#101519] px-3 py-1.5 w-56">
              <Search className="size-3.5 text-[#888F96]" />
              <input
                className="w-full bg-transparent text-xs text-white placeholder-[#888F96] outline-none"
                placeholder="Search contracts..."
                type="text"
              />
            </div>

            {/* Notification Bell */}
            <button
              aria-label="Notifications"
              className="relative flex size-8 items-center justify-center rounded-lg border border-[#2A3034] bg-[#101519] text-[#B4B9BF] hover:text-white hover:border-[#52575B] transition-colors"
              type="button"
            >
              <Bell className="size-4" />
              <span className="absolute -top-0.5 -right-0.5 flex size-2 rounded-full bg-[#E6444D]" />
            </button>

            {/* User Profile Pill */}
            <div className="flex items-center gap-2 rounded-lg border border-[#2A3034] bg-[#101519] py-1 px-2">
              <div className="flex size-6 items-center justify-center rounded-full bg-[#302414] text-[10px] font-bold text-[#F3BF64]">
                DM
              </div>
              <ChevronDown className="size-3 text-[#888F96]" />
            </div>
          </div>
        </header>

        {/* Global Toast Message */}
        {toastMessage && (
          <div className="sticky top-[64px] z-40 flex items-center justify-center px-4 py-2 bg-[#F3BF64]/15 border-b border-[#F3BF64]/30 backdrop-blur-md">
            <p className="text-xs font-medium text-[#F3BF64] flex items-center gap-2 animate-in fade-in">
              <Sparkles className="size-3.5" />
              {toastMessage}
            </p>
          </div>
        )}

        {/* Workspace Body: 2 Columns (Left: 68% Dense Input Forms, Right: 32% Live Sticky Contract Preview) */}
        <main className="p-3.5 sm:p-5 lg:p-6 max-w-[1720px] mx-auto w-full">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* ============================================================== */}
            {/* LEFT ENGINE: Configuration Cards (7 / 12 on XL)               */}
            {/* ============================================================== */}
            <div className="xl:col-span-8 flex flex-col gap-4">
              {/* TOP ROW: Customer (Card 1) + Tattoo Details (Card 2) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 1. Customer Section */}
                <div className="lg:col-span-5 rounded-xl border border-[var(--border-card)] bg-[var(--card)] p-4 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                        <User className="size-3.5 text-[var(--accent)]" />
                        Customer
                      </span>
                      <button
                        className="flex items-center gap-1 rounded border border-[var(--border-card)] bg-[#171D21] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)] hover:border-[var(--accent)]/40 transition-colors"
                        onClick={() => setIsNewCustomerModalOpen(true)}
                        type="button"
                      >
                        <Plus className="size-3" />
                        New Customer
                      </button>
                    </div>

                    {/* Customer Dropdown */}
                    <div className="space-y-3">
                      <div>
                        <label htmlFor={customerSelectId} className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5">
                          Customer <span className="text-[var(--accent)] font-bold">*</span>
                        </label>
                        <div className="relative">
                          <User className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />
                          <select
                            id={customerSelectId}
                            className="h-[38px] w-full appearance-none rounded-lg border border-[var(--border-strong)] bg-[var(--field)] pl-8 pr-7 text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] transition-colors cursor-pointer"
                            value={selectedCustomerId}
                            onChange={(e) => handleSelectCustomer(e.target.value)}
                          >
                            {customers.map((c) => (
                              <option key={c.id} value={c.id} className="bg-[var(--card)] text-[var(--text)]">
                                {c.name} {c.city ? `(${c.city})` : ""}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)] pointer-events-none" />
                        </div>
                      </div>

                      {/* Email Input */}
                      <div>
                        <label htmlFor={customerEmailId} className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5">
                          Email
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />
                          <input
                            id={customerEmailId}
                            className="h-[38px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--field)] pl-8 pr-3 text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]"
                            type="email"
                            value={clientEmail}
                            onChange={(e) => setClientEmail(e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Phone Input */}
                      <div>
                        <label htmlFor={customerPhoneId} className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5">
                          Phone
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />
                          <input
                            id={customerPhoneId}
                            className="h-[38px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--field)] pl-8 pr-3 text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]"
                            type="tel"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Assigned Artist:</span>
                    <span className="font-semibold text-[var(--accent)]">{assignedArtist}</span>
                  </div>
                </div>

                {/* 2. Tattoo Details Section */}
                <div className="lg:col-span-7 rounded-xl border border-[var(--border-card)] bg-[var(--card)] p-4 shadow-sm flex flex-col justify-between">
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                      <Pencil className="size-3.5 text-[var(--accent)]" />
                      TATTOO DETAILS
                    </span>

                    {/* Proper 32px Ghost Button */}
                    <button
                      type="button"
                      onClick={() => setIsArtworkModalOpen(true)}
                      className="h-8 px-3 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)]/50 bg-[#101519] hover:bg-[var(--accent-tint)] text-xs font-semibold text-[var(--accent)] flex items-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] active:scale-[0.98]"
                    >
                      <Sparkles className="size-3.5 text-[var(--accent)]" />
                      <span>Browse Stencil Gallery</span>
                    </button>
                  </div>

                  {/* Card Body: 2 Columns (Left: Artwork Column, Right: Form Grid) */}
                  <div className="mt-3.5 flex flex-col sm:flex-row gap-3.5 items-stretch flex-1">
                    {/* Left Column: Artwork Showcase (fills full height of form fields) */}
                    <div className="w-full sm:w-[155px] shrink-0 self-stretch flex flex-col">
                      {artworkUrl ? (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => setIsArtworkModalOpen(true)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault()
                              setIsArtworkModalOpen(true)
                            }
                          }}
                          className="group relative w-full flex-1 min-h-[192px] rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[var(--field)] transition-all hover:border-[var(--accent)]/60 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          title="Click to change artwork motif"
                        >
                          <img
                            src={artworkUrl}
                            alt={designName || "Tattoo design stencil preview"}
                            className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />

                          {/* Top subtle stencil indicator pill */}
                          <div className="absolute top-2 left-2 rounded bg-black/70 backdrop-blur-md px-1.5 py-0.5 text-[9px] font-semibold text-[var(--text-secondary)] border border-white/10 uppercase tracking-wider select-none pointer-events-none">
                            Stencil
                          </div>

                          {/* Bottom-left badge: 35 × 20 cm */}
                          <div className="absolute bottom-2 left-2 rounded-md bg-black/80 backdrop-blur-md px-2 py-0.5 text-[10px] font-semibold text-white shadow-md border border-white/10 select-none pointer-events-none">
                            {dimensionWidth} × {dimensionHeight} cm
                          </div>

                          {/* Bottom-right circular gold edit button matching the reference design */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setIsArtworkModalOpen(true)
                            }}
                            aria-label="Change artwork motif"
                            className="absolute bottom-2 right-2 flex size-7 items-center justify-center rounded-full bg-[#101519]/90 border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-black transition-all shadow-md active:scale-95 group-hover:scale-110"
                          >
                            <Pencil className="size-3" />
                          </button>

                          {/* Subtle hover overlay hint */}
                          <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <span className="text-[10px] font-medium text-white/95 bg-black/70 backdrop-blur-xs px-2 py-1 rounded-md border border-white/10">
                              Change Motif
                            </span>
                          </div>
                        </div>
                      ) : (
                        /* Empty State */
                        <button
                          type="button"
                          onClick={() => setIsArtworkModalOpen(true)}
                          aria-label="Add reference image"
                          className="size-full min-h-[192px] flex flex-col items-center justify-center p-3 text-center rounded-xl border-2 border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] bg-[var(--field)]/40 hover:bg-[var(--field)]/80 transition-all cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]"
                        >
                          <div className="flex size-9 items-center justify-center rounded-full bg-[var(--accent-tint)] text-[var(--accent)] mb-2 group-hover:scale-110 transition-transform">
                            <Upload className="size-4" />
                          </div>
                          <span className="text-[11px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text)]">
                            Add reference image
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Right Column: Form Grid (2 equal columns, 12px column gap, 12px row gap) */}
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3">
                      {/* Row 1: Style * */}
                      <div className="relative">
                        <label
                          htmlFor={tattooStyleId}
                          className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5"
                        >
                          Style <span className="text-[var(--accent)] font-bold">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id={tattooStyleId}
                            aria-required="true"
                            className="h-[38px] w-full appearance-none rounded-lg border border-[var(--border-strong)] bg-[var(--field)] pl-3 pr-8 text-xs text-[var(--text)] outline-none transition-colors hover:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] cursor-pointer"
                            value={style}
                            onChange={(e) => setStyle(e.target.value)}
                          >
                            {TATTOO_STYLES.map((s) => (
                              <option key={s} value={s} className="bg-[var(--card)] text-[var(--text)]">
                                {s}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />
                        </div>
                      </div>

                      {/* Row 1: Design / Description * */}
                      <div className="relative">
                        <label
                          htmlFor={tattooDesignId}
                          className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5"
                        >
                          Design / Description <span className="text-[var(--accent)] font-bold">*</span>
                        </label>
                        <input
                          id={tattooDesignId}
                          type="text"
                          aria-required="true"
                          value={designName}
                          onChange={(e) => setDesignName(e.target.value)}
                          onBlur={() => setTouchedDesign(true)}
                          placeholder="e.g. Japanese Ryū Dragon"
                          className={`h-[38px] w-full rounded-lg border bg-[var(--field)] px-3 text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none transition-colors hover:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] ${
                            isDesignError
                              ? "border-[var(--danger)] focus-visible:ring-[var(--danger)]"
                              : "border-[var(--border-strong)] focus-visible:ring-[var(--accent)]"
                          }`}
                        />
                        {isDesignError && (
                          <span className="absolute -bottom-4 left-0 text-[10px] text-[var(--danger)] whitespace-nowrap pointer-events-none">
                            Description is required
                          </span>
                        )}
                      </div>

                      {/* Row 2: Size (W × H) * - Unified Precision Input Control */}
                      <div className="relative">
                        <label
                          id="size-label"
                          className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5"
                        >
                          Size (W × H) <span className="text-[var(--accent)] font-bold">*</span>
                        </label>
                        <div
                          role="group"
                          aria-labelledby="size-label"
                          className={`flex items-center h-[38px] rounded-lg border bg-[var(--field)] px-2 transition-all ${
                            isWidthError || isHeightError
                              ? "border-[var(--danger)] ring-1 ring-[var(--danger)]"
                              : "border-[var(--border-strong)] hover:border-[var(--text-muted)] focus-within:ring-2 focus-within:ring-[var(--accent)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--card)]"
                          }`}
                        >
                          {/* Width input */}
                          <input
                            id={tattooWidthId}
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={300}
                            step={1}
                            aria-label="Width in centimeters"
                            aria-required="true"
                            placeholder="W"
                            value={dimensionWidth || ""}
                            onChange={(e) => setDimensionWidth(parseInt(e.target.value) || 0)}
                            onBlur={() => setTouchedSizeW(true)}
                            className="w-12 bg-transparent text-center text-xs font-semibold text-[var(--text)] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />

                          {/* Multiplier symbol */}
                          <span className="select-none text-xs font-bold text-[var(--text-muted)] px-1">
                            ×
                          </span>

                          {/* Height input */}
                          <input
                            id={tattooHeightId}
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={300}
                            step={1}
                            aria-label="Height in centimeters"
                            aria-required="true"
                            placeholder="H"
                            value={dimensionHeight || ""}
                            onChange={(e) => setDimensionHeight(parseInt(e.target.value) || 0)}
                            onBlur={() => setTouchedSizeH(true)}
                            className="w-12 bg-transparent text-center text-xs font-semibold text-[var(--text)] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />

                          {/* Unit badge pill */}
                          <span className="ml-auto select-none rounded bg-[#101519] border border-[var(--border-card)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                            cm
                          </span>
                        </div>
                        {(isWidthError || isHeightError) && (
                          <span className="absolute -bottom-4 left-0 text-[10px] text-[var(--danger)] whitespace-nowrap pointer-events-none">
                            Size must be 1 to 300 cm
                          </span>
                        )}
                      </div>

                      {/* Row 2: Body Area * */}
                      <div className="relative">
                        <label
                          htmlFor={tattooBodyAreaId}
                          className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5"
                        >
                          Body Area <span className="text-[var(--accent)] font-bold">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id={tattooBodyAreaId}
                            aria-required="true"
                            className="h-[38px] w-full appearance-none rounded-lg border border-[var(--border-strong)] bg-[var(--field)] pl-3 pr-8 text-xs text-[var(--text)] outline-none transition-colors hover:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] cursor-pointer"
                            value={bodyArea}
                            onChange={(e) => setBodyArea(e.target.value)}
                          >
                            {BODY_AREAS.map((a) => (
                              <option key={a} value={a} className="bg-[var(--card)] text-[var(--text)]">
                                {a}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />
                        </div>
                      </div>

                      {/* Row 3: Estimated Duration * (spanning both columns) */}
                      <div className="col-span-1 sm:col-span-2 relative">
                        <label
                          htmlFor={tattooDurationId}
                          className="block text-[10px] uppercase font-semibold text-[var(--text-muted)] tracking-wider mb-1.5"
                        >
                          Estimated Duration <span className="text-[var(--accent)] font-bold">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id={tattooDurationId}
                            aria-required="true"
                            className="h-[38px] w-full appearance-none rounded-lg border border-[var(--border-strong)] bg-[var(--field)] pl-3 pr-8 text-xs text-[var(--text)] outline-none transition-colors hover:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] cursor-pointer"
                            value={estimatedDuration}
                            onChange={(e) => setEstimatedDuration(e.target.value)}
                          >
                            {DURATION_OPTIONS.map((d) => (
                              <option key={d} value={d} className="bg-[var(--card)] text-[var(--text)]">
                                {d}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-[var(--text-muted)]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Matching Bottom Status Ribbon (aligns with Customer card's Assigned Artist footer) */}
                  <div className="pt-3 mt-3 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-[#29BA75]" />
                      <span>Stencil Blueprint:</span>
                    </span>
                    <span className="font-semibold text-[var(--accent)] flex items-center gap-1">
                      <span>High-Res Stencil Verified</span>
                      <Check className="size-3 text-[#29BA75]" />
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Appointment & Timeframe (Middle Card) */}
              <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
                    <Calendar className="size-3.5 text-[#F3BF64]" />
                    Appointment & Timeframe
                  </span>
                  {/* Segmented Radio Toggle */}
                  <div className="flex items-center gap-4 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer text-[#B4B9BF] hover:text-white">
                      <input
                        type="radio"
                        name="appointmentType"
                        checked={appointmentType === "fixed"}
                        onChange={() => setAppointmentType("fixed")}
                        className="accent-[#F3BF64] cursor-pointer"
                      />
                      <span>Fixed Date</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-white font-medium">
                      <input
                        type="radio"
                        name="appointmentType"
                        checked={appointmentType === "flexible"}
                        onChange={() => setAppointmentType("flexible")}
                        className="accent-[#F3BF64] cursor-pointer"
                      />
                      <span className="text-[#F3BF64]">Timeframe (Flexible)</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Date Pickers */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <span className="block text-[10px] uppercase font-semibold text-[#888F96] mb-1">
                        From <span className="text-[#F3BF64]">*</span>
                      </span>
                      <div className="relative">
                        <Calendar className="absolute left-2.5 top-2.5 size-3.5 text-[#888F96]" />
                        <input
                          className="w-full rounded-lg border border-[#343A3E] bg-[#11181C] pl-8 pr-2 py-1.5 text-xs text-white outline-none focus:border-[#F3BF64]"
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <span className="block text-[10px] uppercase font-semibold text-[#888F96] mb-1">
                        To <span className="text-[#F3BF64]">*</span>
                      </span>
                      <div className="relative">
                        <Calendar className="absolute left-2.5 top-2.5 size-3.5 text-[#888F96]" />
                        <input
                          className="w-full rounded-lg border border-[#343A3E] bg-[#11181C] pl-8 pr-2 py-1.5 text-xs text-white outline-none focus:border-[#F3BF64]"
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Note */}
                  <div>
                    <span className="block text-[10px] uppercase font-semibold text-[#888F96] mb-1">
                      Note (optional)
                    </span>
                    <input
                      className="w-full rounded-lg border border-[#343A3E] bg-[#11181C] px-3 py-1.5 text-xs text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64]"
                      placeholder="Coordination details with customer..."
                      type="text"
                      value={appointmentNote}
                      onChange={(e) => setAppointmentNote(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* 4. Pricing, Discount & Payment Terms (The Power Calculation Engine) */}
              <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-[#1C2428] pb-2.5">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider">
                    <Sparkles className="size-3.5 text-[#F3BF64]" />
                    Pricing, Discount & Payment Terms
                  </span>
                  <span className="text-[11px] text-[#29BA75] font-medium flex items-center gap-1">
                    <Check className="size-3 stroke-[3]" />
                    Auto-balanced 100%
                  </span>
                </div>

                {/* Top Pricing Formula Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-lg bg-[#11181C] p-3 border border-[#252B2E]">
                  {/* Original Price */}
                  <div className="sm:col-span-4">
                    <label htmlFor={originalPriceId} className="block text-[10px] uppercase font-semibold text-[#888F96] mb-1">
                      Original Price (Display) <span className="text-[#F3BF64]">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs text-[#888F96]">€</span>
                      <input
                        id={originalPriceId}
                        className="w-full rounded-lg border border-[#343A3E] bg-[#0A0E12] pl-6 pr-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-[#F3BF64]"
                        type="number"
                        step="0.01"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  </div>

                  {/* Discount */}
                  <div className="sm:col-span-3">
                    <label htmlFor={discountSelectId} className="block text-[10px] uppercase font-semibold text-[#888F96] mb-1">
                      Discount <span className="text-[#F3BF64]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id={discountSelectId}
                        className="w-full appearance-none rounded-lg border border-[#343A3E] bg-[#0A0E12] px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-[#F3BF64] cursor-pointer"
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                      >
                        {[0, 5, 10, 15, 20, 25, 30, 35, 40, 50].map((d) => (
                          <option key={d} value={d} className="bg-[#0F1418]">
                            {d} %
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2.5 top-2.5 size-3 text-[#888F96] pointer-events-none" />
                    </div>
                  </div>

                  {/* Equal sign */}
                  <div className="hidden sm:flex sm:col-span-1 items-center justify-center text-[#888F96] text-lg font-bold">
                    =
                  </div>

                  {/* Final Price Result Badge */}
                  <div className="sm:col-span-4">
                    <span className="block text-[10px] uppercase font-semibold text-[#F3BF64] mb-1">
                      Final Price (Your Price) <span className="text-[#F3BF64]">*</span>
                    </span>
                    <div className="flex items-center justify-center rounded-lg bg-gradient-to-r from-[#F3BF64] to-[#E5AC48] px-3 py-1.5 text-sm font-extrabold text-[#172015] shadow-md shadow-[#F3BF64]/20 tracking-tight">
                      € {finalPrice.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>

                {/* Deposit Option Selector */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Lock className="size-3 text-[#F3BF64]" />
                    <span className="text-xs font-semibold text-white">
                      Deposit (before contract finalization)
                    </span>
                    <Info className="size-3 text-[#888F96]" />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 rounded-lg border border-[#2A3034] bg-[#11181C] px-3 py-1.5 cursor-pointer hover:border-[#52575B]">
                      <input
                        type="radio"
                        name="depositOption"
                        checked={depositOption === "50"}
                        onChange={() => setDepositOption("50")}
                        className="accent-[#F3BF64]"
                      />
                      <span className="font-semibold text-white">€50.00</span>
                    </label>

                    <label
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 cursor-pointer ${
                        depositOption === "100"
                          ? "border-[#F3BF64] bg-[#302414] text-white"
                          : "border-[#2A3034] bg-[#11181C] text-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="depositOption"
                        checked={depositOption === "100"}
                        onChange={() => setDepositOption("100")}
                        className="accent-[#F3BF64]"
                      />
                      <span className="font-semibold text-[#F3BF64]">€100.00</span>
                    </label>

                    <label className="flex items-center gap-1.5 rounded-lg border border-[#2A3034] bg-[#11181C] px-3 py-1.5 cursor-pointer hover:border-[#52575B]">
                      <input
                        type="radio"
                        name="depositOption"
                        checked={depositOption === "custom"}
                        onChange={() => setDepositOption("custom")}
                        className="accent-[#F3BF64]"
                      />
                      <span className="text-[#B4B9BF]">Custom Amount</span>
                    </label>

                    {depositOption === "custom" && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-[#888F96]">€</span>
                        <input
                          id={customDepositId}
                          aria-label="Custom deposit amount in euros"
                          className="w-24 rounded border border-[#F3BF64] bg-[#0A0E12] px-2 py-1 text-xs text-white outline-none"
                          type="number"
                          placeholder="0.00"
                          value={customDepositInput || ""}
                          onChange={(e) => setCustomDepositInput(parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Two Split Columns: Deposit Allocation + Artist Commission Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                  {/* Column A: Deposit Allocation */}
                  <div className="rounded-lg border border-[#252B2E] bg-[#11161A] p-3 space-y-2">
                    <span className="text-[11px] font-semibold text-white flex items-center gap-1">
                      Deposit Allocation <Info className="size-3 text-[#888F96]" />
                    </span>
                    <div className="space-y-1.5 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                        <input
                          type="radio"
                          name="depositAlloc"
                          checked={depositAllocation === "artist_100"}
                          onChange={() => setDepositAllocation("artist_100")}
                          className="accent-[#F3BF64]"
                        />
                        <span>To Tattoo Artist (100%)</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 cursor-pointer text-white">
                          <input
                            type="radio"
                            name="depositAlloc"
                            checked={depositAllocation === "split"}
                            onChange={() => setDepositAllocation("split")}
                            className="accent-[#F3BF64]"
                          />
                          <span>Partially to Artist</span>
                        </label>
                        <select
                          className="rounded border border-[#343A3E] bg-[#0A0E12] px-1.5 py-0.5 text-[11px] text-[#F3BF64] outline-none"
                          value={depositSplitPercent}
                          onChange={(e) => setDepositSplitPercent(Number(e.target.value))}
                        >
                          <option value={25}>25 %</option>
                          <option value={50}>50 %</option>
                          <option value={75}>75 %</option>
                        </select>
                        <span className="text-[10px] text-[#888F96]">
                          (= €{payoutBreakdown.artistDepositShare.toFixed(2)})
                        </span>
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                        <input
                          type="radio"
                          name="depositAlloc"
                          checked={depositAllocation === "studio_100"}
                          onChange={() => setDepositAllocation("studio_100")}
                          className="accent-[#F3BF64]"
                        />
                        <span>To Studio (100%)</span>
                      </label>
                    </div>
                  </div>

                  {/* Column B: Artist Payout / Commission Split */}
                  <div className="rounded-lg border border-[#252B2E] bg-[#11161A] p-3 space-y-2">
                    <span className="text-[11px] font-semibold text-white flex items-center gap-1">
                      Artist Payout / Commission Split <Info className="size-3 text-[#888F96]" />
                    </span>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[#888F96]">
                          Artist Share (Final Payment) <span className="text-[#F3BF64]">*</span>
                        </span>
                        <select
                          className="rounded border border-[#343A3E] bg-[#0A0E12] px-2 py-0.5 text-xs font-bold text-[#F3BF64] outline-none"
                          value={artistSharePercent}
                          onChange={(e) => setArtistSharePercent(Number(e.target.value))}
                        >
                          <option value={50}>50 %</option>
                          <option value={55}>55 %</option>
                          <option value={60}>60 %</option>
                          <option value={65}>65 %</option>
                          <option value={70}>70 %</option>
                          <option value={80}>80 %</option>
                        </select>
                      </div>

                      {/* Formula feedback */}
                      <div className="rounded bg-[#0A0E12] p-2 text-[10px] text-[#B4B9BF] leading-relaxed border border-[#1A2228]">
                        <p className="text-[#888F96]">
                          Calculation: €{finalPrice.toFixed(2)} - €{effectiveDeposit.toFixed(2)} = €
                          {payoutBreakdown.remainderToSplit.toFixed(2)}
                        </p>
                        <p className="text-[#F3BF64] font-semibold mt-0.5">
                          → {artistSharePercent}% = €{payoutBreakdown.artistSessionShare.toFixed(2)} to artist
                          {depositAllocation === "split"
                            ? ` + €${payoutBreakdown.artistDepositShare.toFixed(2)} deposit portion`
                            : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Payment Plan Table */}
                <div>
                  <span className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                    Payment Plan (for the Customer)
                  </span>

                  <div className="overflow-hidden rounded-lg border border-[#252B2E] bg-[#0A0E12]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#12181C] text-[#888F96] text-[10px] uppercase font-semibold border-b border-[#252B2E]">
                        <tr>
                          <th className="px-3 py-2 w-8 text-center">✓</th>
                          <th className="px-3 py-2">Payment</th>
                          <th className="px-3 py-2">Percentage</th>
                          <th className="px-3 py-2">Amount</th>
                          <th className="px-3 py-2">Due Date / Trigger</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1A2228]">
                        {updatedPaymentPlan.map((milestone) => (
                          <tr
                            key={milestone.id}
                            className={milestone.isDeposit ? "bg-[#F3BF64]/5" : "hover:bg-[#12181C]/50"}
                          >
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={milestone.isChecked}
                                readOnly
                                className="accent-[#F3BF64] rounded cursor-pointer"
                              />
                            </td>
                            <td className="px-3 py-2 font-medium text-white flex items-center gap-1.5">
                              {milestone.name}
                            </td>
                            <td className="px-3 py-2 text-[#888F96]">
                              {milestone.isDeposit ? "—" : `${milestone.percentage}%`}
                            </td>
                            <td className="px-3 py-2 font-mono font-bold text-white">
                              €{milestone.amount.toFixed(2)}
                            </td>
                            <td className="px-3 py-2 text-[#B4B9BF]">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="size-3 text-[#F3BF64]" />
                                {milestone.dueDateTrigger}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Summary Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#11181C] px-4 py-2.5 border-t border-[#252B2E] text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-[#888F96]">Total (Customer):</span>
                        <strong className="text-sm font-extrabold text-[#F3BF64]">
                          €{finalPrice.toFixed(2)}
                        </strong>
                      </div>
                      <div className="h-3 w-px bg-[#2A3034] hidden sm:block" />
                      <div className="flex items-center gap-2">
                        <span className="text-[#888F96]">Total to Artist:</span>
                        <strong className="text-sm font-extrabold text-[#29BA75]">
                          €{payoutBreakdown.totalArtist.toFixed(2)}
                        </strong>
                        <Info className="size-3 text-[#888F96]" />
                      </div>
                      <div className="h-3 w-px bg-[#2A3034] hidden sm:block" />
                      <div className="flex items-center gap-2">
                        <span className="text-[#888F96]">Studio Retained:</span>
                        <strong className="text-xs font-bold text-white">
                          €{payoutBreakdown.totalStudio.toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* BOTTOM ROW: Contract Options (Card 5) + Internal Notes (Card 6) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 5. Contract Options */}
                <div className="lg:col-span-6 rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-sm space-y-2.5">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider mb-2">
                    <FileText className="size-3.5 text-[#F3BF64]" />
                    Contract Options
                  </span>

                  <div className="space-y-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                      <input
                        type="checkbox"
                        checked={termsAndConditions}
                        onChange={(e) => setTermsAndConditions(e.target.checked)}
                        className="accent-[#F3BF64] size-3.5 rounded"
                      />
                      <span>Attach Terms & Conditions (T&C)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                      <input
                        type="checkbox"
                        checked={privacyPolicy}
                        onChange={(e) => setPrivacyPolicy(e.target.checked)}
                        className="accent-[#F3BF64] size-3.5 rounded"
                      />
                      <span>Attach Privacy Policy</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                      <input
                        type="checkbox"
                        checked={rightOfWithdrawal}
                        onChange={(e) => setRightOfWithdrawal(e.target.checked)}
                        className="accent-[#F3BF64] size-3.5 rounded"
                      />
                      <span>Attach Right of Withdrawal</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                      <input
                        type="checkbox"
                        checked={immediateStartWaiver}
                        onChange={(e) => setImmediateStartWaiver(e.target.checked)}
                        className="accent-[#F3BF64] size-3.5 rounded"
                      />
                      <span className="flex items-center gap-1">
                        Immediate Start of Service (Waiver of Withdrawal)
                        <Info className="size-3 text-[#888F96]" />
                      </span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-[#B4B9BF] hover:text-white">
                      <input
                        type="checkbox"
                        checked={addIndividualClause}
                        onChange={(e) => setAddIndividualClause(e.target.checked)}
                        className="accent-[#F3BF64] size-3.5 rounded"
                      />
                      <span>Add Individual Contract Clause</span>
                    </label>

                    {addIndividualClause && (
                      <div className="pt-1 animate-in fade-in">
                        <label htmlFor={customClauseId} className="sr-only">
                          Custom Individual Clause
                        </label>
                        <input
                          id={customClauseId}
                          className="w-full rounded-lg border border-[#F3BF64]/40 bg-[#11181C] px-3 py-1.5 text-xs text-white placeholder-[#888F96] outline-none"
                          placeholder="e.g. Free touch-up session included within 60 days."
                          type="text"
                          value={customClauseText}
                          onChange={(e) => setCustomClauseText(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 6. Internal Notes */}
                <div className="lg:col-span-6 rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <label htmlFor={internalNotesId} className="flex items-center gap-1.5 text-xs font-bold text-white uppercase tracking-wider mb-2">
                      <Layers className="size-3.5 text-[#F3BF64]" />
                      Internal Notes <span className="text-[10px] text-[#888F96] font-normal">(Internal Use Only)</span>
                    </label>
                    <textarea
                      id={internalNotesId}
                      className="w-full h-24 rounded-lg border border-[#343A3E] bg-[#11181C] p-2.5 text-xs text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64] resize-none"
                      placeholder="e.g. special requests, customizations, customer agreements, skin allergies, needle preferences..."
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                    />
                  </div>
                  <p className="text-[10px] text-[#888F96] mt-2">
                    🔒 These notes are encrypted and never shown to the customer on signature documents.
                  </p>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* RIGHT COLUMN: Live Reactive Contract Preview & Actions (32%)   */}
            {/* ============================================================== */}
            <div className="xl:col-span-4 sticky top-[80px]">
              <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-4 sm:p-5 shadow-2xl relative overflow-hidden">
                {/* Subtle Luxury Gold Background Sheen */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 size-48 rounded-full bg-[#F3BF64]/5 blur-3xl pointer-events-none" />

                {/* Preview Header */}
                <div className="flex items-center justify-between border-b border-[#1F262B] pb-3 mb-4">
                  <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
                    <FileCheck className="size-4 text-[#F3BF64]" />
                    Contract Preview
                  </h3>
                  <span className="flex items-center gap-1 text-[10px] font-mono text-[#F3BF64] bg-[#302414] px-2 py-0.5 rounded-full border border-[#F3BF64]/30">
                    LIVE SYNC
                  </span>
                </div>

                {/* Motif Artwork Card */}
                <div className="flex items-center gap-3.5 rounded-xl border border-[#252B2E] bg-[#12181D] p-3 mb-4">
                  <div className="size-16 rounded-lg overflow-hidden border border-[#2A3034] shrink-0 bg-black">
                    <img
                      src={artworkUrl}
                      alt={designName}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm text-white truncate">{designName}</h4>
                    <p className="text-[11px] text-[#B4B9BF] mt-0.5">
                      {style} · {dimensionWidth} × {dimensionHeight} {dimensionUnit}
                    </p>
                    <p className="text-[11px] text-[#888F96] mt-0.5">
                      {bodyArea} · {estimatedDuration}
                    </p>
                  </div>
                </div>

                {/* Meta details list */}
                <div className="space-y-2 text-xs border-b border-[#1F262B] pb-3.5 mb-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#888F96] flex items-center gap-1.5">
                      <User className="size-3 text-[#B4B9BF]" />
                      Customer
                    </span>
                    <span className="font-semibold text-white">{selectedCustomer.name}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#888F96] flex items-center gap-1.5">
                      <Calendar className="size-3 text-[#B4B9BF]" />
                      Timeframe
                    </span>
                    <span className="font-medium text-white text-right">
                      {appointmentType === "fixed" ? (
                        startDate
                      ) : (
                        <span>
                          {startDate} – {endDate} <span className="text-[#888F96] text-[10px]">(by appt.)</span>
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Price Breakdown recap */}
                <div className="space-y-2 text-xs border-b border-[#1F262B] pb-4 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[#888F96]">Original Price</span>
                    <span className="font-mono text-[#B4B9BF]">€{originalPrice.toFixed(2)}</span>
                  </div>

                  {discountPercent > 0 && (
                    <div className="flex items-center justify-between text-[#29BA75]">
                      <span>Discount ({discountPercent}%)</span>
                      <span className="font-mono">
                        - €{((originalPrice * discountPercent) / 100).toFixed(2)}
                      </span>
                    </div>
                  )}

                  {/* Golden Final Highlight Box */}
                  <div className="flex items-center justify-between rounded-lg bg-[#F3BF64] px-3.5 py-2 mt-2">
                    <span className="font-bold text-xs text-[#172015] uppercase tracking-wide">
                      Your Price
                    </span>
                    <span className="font-extrabold text-base text-[#172015] font-mono">
                      € {finalPrice.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Milestones schedule summary */}
                <div className="space-y-1.5 text-xs border-b border-[#1F262B] pb-4 mb-5">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#888F96] mb-2">
                    Payment Schedule
                  </span>
                  {updatedPaymentPlan.map((plan) => (
                    <div key={plan.id} className="flex items-center justify-between py-0.5">
                      <span className="text-[#B4B9BF] flex items-center gap-1.5">
                        {plan.name} {plan.percentage > 0 ? `(${plan.percentage}%)` : ""}:
                      </span>
                      <span className="font-mono font-semibold text-white flex items-center gap-1">
                        €{plan.amount.toFixed(2)}
                        {plan.isDeposit && <Check className="size-3 text-[#29BA75] stroke-[3]" />}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action CTA Buttons */}
                <div className="space-y-2.5">
                  {/* Primary CTA: Send Contract for Signature */}
                  <button
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F3BF64] to-[#E5AC48] py-2.5 px-4 text-xs font-bold text-[#172015] hover:brightness-110 active:translate-y-0.5 transition-all shadow-lg shadow-[#F3BF64]/20"
                    onClick={handleSendForSignature}
                    type="button"
                  >
                    <Send className="size-4" />
                    Send Contract for Signature
                  </button>

                  {/* Secondary CTA: Preview Contract (PDF) */}
                  <button
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#343A3E] bg-[#161E22] py-2 px-4 text-xs font-semibold text-white hover:bg-[#1E272D] hover:border-[#52575B] transition-colors"
                    onClick={() => setIsPdfModalOpen(true)}
                    type="button"
                  >
                    <FileText className="size-3.5 text-[#F3BF64]" />
                    Preview Contract (PDF)
                  </button>

                  {/* Tertiary CTA: Save as Draft */}
                  <button
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#2A3034] bg-transparent py-2 px-4 text-xs font-medium text-[#B4B9BF] hover:text-white hover:bg-[#12181D] transition-colors"
                    onClick={handleSaveDraft}
                    type="button"
                  >
                    <Save className="size-3.5" />
                    Save as Draft
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ============================================================== */}
      {/* MODALS: Inline Customer Add, Stencil Picker, Full PDF Viewer   */}
      {/* ============================================================== */}
      <NewCustomerModal
        isOpen={isNewCustomerModalOpen}
        onClose={() => setIsNewCustomerModalOpen(false)}
        onAddCustomer={handleAddNewCustomer}
      />

      <ArtworkPickerModal
        isOpen={isArtworkModalOpen}
        onClose={() => setIsArtworkModalOpen(false)}
        currentArtworkUrl={artworkUrl}
        onSelectArtwork={handleSelectArtwork}
      />

      <ContractPdfModal
        contract={currentContractObj}
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
      />
    </div>
  )
}
