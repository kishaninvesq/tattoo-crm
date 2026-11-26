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

// THE OFFICIAL CONTRACT & TATTOO ARTIST ASSIGNMENT FLOW (7 STOPS)
export type OfficialFlowStatus =
  | "Contract Created"
  | "Awaiting Signature"
  | "Contract Signed"
  | "Artist Requests Sent"
  | "Tattoo Artist Assigned"
  | "Appointment Confirmed"
  | "Tattoo Completed (Contract Closed)"

export type PaymentStatus =
  | "Unpaid"
  | "Deposit paid"
  | "Partly paid"
  | "Fully paid"
  | "Overdue"

export type TabKey =
  | "design"
  | "artist-request"
  | "payment-plan"
  | "payments"
  | "payout"
  | "history"

type ArtistRequestItem = {
  id: string
  artistName: string
  avatarInitials: string
  studioLocation: string
  sentDate: string
  status: "Accepted" | "Pending" | "Declined" | "Closed"
  closedReason?: string
  acceptedAt?: string
  hasScreenshot?: boolean
  remuneration: {
    total: number
    advance: number
    onTattooDay: number
  }
}

type MilestoneItem = {
  id: string
  label: string
  amount: number
  dueDate: string
  note: string
  status: "paid" | "unpaid" | "overdue" | "partly-paid"
}

type PaymentRecord = {
  id: string
  label: string
  amount: number
  paidAt: string
  method: "Bank transfer" | "Credit Card" | "Cash" | "PayPal"
  reference?: string
  milestoneCovered: string
}

type PayoutRecord = {
  id: string
  amount: number
  sharePercent: number
  note: string
  date: string
  status: "Recorded" | "Paid"
}

type TimelineEvent = {
  id: string
  category: "all" | "status" | "payments" | "artist" | "documents"
  description: string
  actor: "Sales agent" | "Customer" | "CRM automation" | "Tattoo artist" | string
  timestamp: string
  diff?: {
    field: string
    oldVal: string
    newVal: string
  }
}

type ContractDetailProps = {
  contractNumber?: string
  initialTab?: string
  onNavigate: (path: string) => void
}

// 7-STOP FLOW METADATA
const FLOW_STOPS: {
  key: OfficialFlowStatus
  label: string
  role: "Sales agent" | "Customer" | "CRM automation" | "Tattoo artist" | "Artist & Sales agent"
  dateCompleted: string
  tooltip: string
}[] = [
  {
    key: "Contract Created",
    label: "Contract Created",
    role: "Sales agent",
    dateCompleted: "26 Nov 11:45",
    tooltip: "Sales agent created contract details, pricing & personalized checkout link",
  },
  {
    key: "Awaiting Signature",
    label: "Awaiting Signature",
    role: "Customer",
    dateCompleted: "26 Nov 12:00",
    tooltip: "Customer reviews design specs, agrees to AGB & provides digital signature",
  },
  {
    key: "Contract Signed",
    label: "Contract Signed",
    role: "CRM automation",
    dateCompleted: "26 Nov 14:22",
    tooltip: "Signed PDF generated, archived immutably & emailed to customer",
  },
  {
    key: "Artist Requests Sent",
    label: "Artist Requests Sent",
    role: "Tattoo artist",
    dateCompleted: "26 Nov 14:30",
    tooltip: "Job offer dispatched to selected artists. First acceptance wins",
  },
  {
    key: "Tattoo Artist Assigned",
    label: "Tattoo Artist Assigned",
    role: "CRM automation",
    dateCompleted: "26 Nov 14:35",
    tooltip: "Artist accepted. All other open requests closed automatically",
  },
  {
    key: "Appointment Confirmed",
    label: "Appointment Confirmed",
    role: "Artist & Sales agent",
    dateCompleted: "26 Nov 16:00",
    tooltip: "Date, time and studio station scheduled and confirmed with customer",
  },
  {
    key: "Tattoo Completed (Contract Closed)",
    label: "Tattoo Completed (Contract Closed)",
    role: "CRM automation",
    dateCompleted: "15 May 16:30",
    tooltip: "Session completed, final payment collected & aftercare guide sent",
  },
]

export default function ContractDetail({
  contractNumber = "CTR-25000-20261126114554",
  initialTab,
  onNavigate,
}: ContractDetailProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [viewState, setViewState] = useState<"ready" | "loading" | "error">("ready")

  // Target Screens for testing & switching:
  // screen1 = Screen 1: Status "Awaiting Signature" (Overview of the checkout link)
  // screen2 = Screen 2: Status "Artist Requests Sent" (Artist Request tab active)
  // screen3 = Screen 3: Status "Tattoo Completed (Contract Closed)"
  const [demoPreset, setDemoPreset] = useState<"screen1" | "screen2" | "screen3">("screen1")

  // Contract core flow status
  const [flowStatus, setFlowStatus] = useState<OfficialFlowStatus>("Awaiting Signature")

  // Separate payment status
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Unpaid")

  const [createdAt] = useState("26 Nov 2026, 11:45")
  const [updatedAt, setUpdatedAt] = useState("Updated 12:06")
  const [studio] = useState("Berlin")
  const [leadName] = useState("Adrian")
  const [leadId] = useState("LD-2026-0142")
  const [contractUuid] = useState("7f9c2d10-4b8a-4e2f-9a1d-3c6b8e5f2500")
  const [contractIdNumeric] = useState("25000")
  const [artistId, setArtistId] = useState<string | null>(null)
  const [createdBy] = useState("Spencer Ink")
  const [updatedBy, setUpdatedBy] = useState("Spencer Ink")

  // Checkout link
  const checkoutUrl = `https://checkout.tattoosociety.com/c/${contractNumber}`

  // Active tab state
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (initialTab && ["design", "artist-request", "payment-plan", "payments", "payout", "history"].includes(initialTab)) {
      return initialTab as TabKey
    }
    return "design"
  })

  // Motif & specs
  const [motifImg] = useState("/assets/49569.png")
  const [motifImgFailed, setMotifImgFailed] = useState(false)
  const motifSpecs = {
    style: "Realism",
    bodyPart: "Forearm",
    gender: "Male",
    size: "10 × 15 cm",
    duration: "2–4 hrs",
    estimateRange: "€350 – €699",
    timeframeType: "Flexible timeframe",
    timeframeRange: "1 Dec 2026 – 5 Dec 2026",
    sessionNote: "Half day session",
    aiDesignId: "23",
  }

  // Appointment details
  const [appointmentData, setAppointmentData] = useState<{
    isConfirmed: boolean
    date: string
    time: string
    studioLocation: string
    confirmedBy: string
  }>({
    isConfirmed: false,
    date: "15 May 2026",
    time: "10:00 AM",
    studioLocation: "Studio Berlin Mitte",
    confirmedBy: "Spencer Ink & Cally Glover",
  })

  // Financials (Customer price)
  const regularPrice = 699.0
  const originalPrice = 699.0
  const discountPercent = 10
  const discountAmount = 69.9
  const totalPrice = 629.1

  // Milestones (agreed payment schedule)
  const [milestones, setMilestones] = useState<MilestoneItem[]>([
    {
      id: "ms-deposit",
      label: "Deposit",
      amount: 80.0,
      dueDate: "25 Nov 2026",
      note: "Due 5 days before session",
      status: "unpaid",
    },
    {
      id: "ms-remaining",
      label: "Remaining",
      amount: 549.1,
      dueDate: "1 Dec 2026",
      note: "Due on session day",
      status: "unpaid",
    },
  ])

  // Payments received
  const [paymentsReceived, setPaymentsReceived] = useState<PaymentRecord[]>([])

  // Artist requests (Separate remuneration: Total €750 · Advance €100 · Payment on tattoo day €650)
  const [artistRequests, setArtistRequests] = useState<ArtistRequestItem[]>([
    {
      id: "req-1",
      artistName: "Cally Glover",
      avatarInitials: "CG",
      studioLocation: "Berlin Mitte",
      sentDate: "26 Nov, 14:30",
      status: "Pending",
      remuneration: {
        total: 750,
        advance: 100,
        onTattooDay: 650,
      },
    },
    {
      id: "req-2",
      artistName: "Marco Keller",
      avatarInitials: "MK",
      studioLocation: "Berlin Kreuzberg",
      sentDate: "26 Nov, 14:30",
      status: "Pending",
      remuneration: {
        total: 750,
        advance: 100,
        onTattooDay: 650,
      },
    },
    {
      id: "req-3",
      artistName: "Elena Rostova",
      avatarInitials: "ER",
      studioLocation: "Berlin Mitte",
      sentDate: "26 Nov, 14:30",
      status: "Pending",
      remuneration: {
        total: 750,
        advance: 100,
        onTattooDay: 650,
      },
    },
  ])

  // Studio only payout data
  const artistSharePercent = 40
  const artistEarns = 251.64
  const depositAllocation = "To Studio (100%)"
  const artistDepositAmount = 80.0
  const studioRetained = 377.46
  const [payouts, setPayouts] = useState<PayoutRecord[]>([
    {
      id: "payout-1",
      amount: 80.0,
      sharePercent: 40,
      note: "To Studio (100%) · Advance",
      date: "26 Nov, 12:06",
      status: "Recorded",
    },
  ])

  // Internal notes
  const [internalNotes, setInternalNotes] = useState("Created from CRM · Customer prefers early morning slots")
  const [isEditingNotes, setIsEditingNotes] = useState(false)
  const [notesDraft, setNotesDraft] = useState(internalNotes)

  // Signatures
  const [customerSigned, setCustomerSigned] = useState(false)
  const [customerSignedAt, setCustomerSignedAt] = useState<string | null>(null)
  const [customerIp, setCustomerIp] = useState<string | null>(null)
  const [customerDevice, setCustomerDevice] = useState<string | null>(null)
  const [sentForApproval, setSentForApproval] = useState(false)

  // History timeline
  const [historyEvents, setHistoryEvents] = useState<TimelineEvent[]>([
    {
      id: "ev-init",
      category: "all",
      description: "Contract created with pricing specs & personalized checkout link generated",
      actor: "Sales agent",
      timestamp: "26 Nov 2026, 11:45",
    },
    {
      id: "ev-link-sent",
      category: "documents",
      description: "Automated email with checkout link dispatched to adrian.schneider@email.de",
      actor: "CRM automation",
      timestamp: "26 Nov 2026, 11:46",
    },
  ])
  const [historyFilter, setHistoryFilter] = useState<"all" | "status" | "payments" | "artist" | "documents">("all")

  // Modals & popups
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false)
  const [showArtistPickerModal, setShowArtistPickerModal] = useState(false)
  const [showTermsModal, setShowTermsModal] = useState(false)
  const [showRecordPayoutModal, setShowRecordPayoutModal] = useState(false)
  const [pdfModalOpen, setPdfModalOpen] = useState(false)
  const [showSystemInfo, setShowSystemInfo] = useState(false)
  const [showMoreActions, setShowMoreActions] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  // Form states for Record Payment
  const [paymentFormAmount, setPaymentFormAmount] = useState("80.00")
  const [paymentFormMethod, setPaymentFormMethod] = useState<"Bank transfer" | "Credit Card" | "Cash" | "PayPal">("Bank transfer")
  const [paymentFormMilestone, setPaymentFormMilestone] = useState("Deposit")
  const [paymentFormRef, setPaymentFormRef] = useState("SEPA-948102")

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3200)
  }

  // Deep link sync on initialTab prop changes
  useEffect(() => {
    if (initialTab && ["design", "artist-request", "payment-plan", "payments", "payout", "history"].includes(initialTab)) {
      setActiveTab(initialTab as TabKey)
    }
  }, [initialTab])

  // Sync tab to URL without full reload
  const handleSelectTab = (tab: TabKey) => {
    setActiveTab(tab)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", tab)
    window.history.replaceState({}, "", url.pathname + url.search)
  }

  // Keyboard navigation: Left/right arrow keys switch tabs
  useEffect(() => {
    const tabList: TabKey[] = [
      "design",
      "artist-request",
      "payment-plan",
      "payments",
      "payout",
      "history",
    ]
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return
      }

      if (e.key === "ArrowRight") {
        e.preventDefault()
        const currentIdx = tabList.indexOf(activeTab)
        const nextIdx = (currentIdx + 1) % tabList.length
        handleSelectTab(tabList[nextIdx])
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        const currentIdx = tabList.indexOf(activeTab)
        const prevIdx = (currentIdx - 1 + tabList.length) % tabList.length
        handleSelectTab(tabList[prevIdx])
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeTab])

  // Calculate current stop index in the 7-stop flow
  const currentStopIndex = useMemo(() => {
    return FLOW_STOPS.findIndex((s) => s.key === flowStatus)
  }, [flowStatus])

  // Calculated totals
  const totalPaid = paymentsReceived.reduce((acc, p) => acc + p.amount, 0)
  const totalRemaining = Math.max(0, totalPrice - totalPaid)
  const isDepositOverdue = paymentStatus === "Overdue" || milestones.some((m) => m.label === "Deposit" && m.status === "overdue")
  const isDepositPaid = totalPaid >= 80 || paymentStatus === "Deposit paid" || paymentStatus === "Partly paid" || paymentStatus === "Fully paid"

  // Auto-balance calculation in Payment Plan tab
  const milestoneSum = milestones.reduce((acc, m) => acc + (Number(m.amount) || 0), 0)
  const balanceDiff = Number((milestoneSum - totalPrice).toFixed(2))

  // Accepted artist name
  const acceptedArtist = artistRequests.find((r) => r.status === "Accepted")?.artistName || null

  // Is whole contract closed & read-only?
  const isContractClosed = flowStatus === "Tattoo Completed (Contract Closed)"

  // Flow & State Preset Switcher: 3 exact requested screens
  const applyPreset = (preset: "screen1" | "screen2" | "screen3") => {
    setDemoPreset(preset)

    if (preset === "screen1") {
      // SCREEN 1: Status "Awaiting Signature" (Overview of the checkout link)
      setFlowStatus("Awaiting Signature")
      setPaymentStatus("Unpaid")
      setCustomerSigned(false)
      setCustomerSignedAt(null)
      setCustomerIp(null)
      setCustomerDevice(null)
      setSentForApproval(true)
      setArtistId(null)
      setAppointmentData((prev) => ({ ...prev, isConfirmed: false }))
      setMilestones([
        {
          id: "ms-deposit",
          label: "Deposit",
          amount: 80.0,
          dueDate: "25 Nov 2026",
          note: "Due 5 days before session",
          status: "unpaid",
        },
        {
          id: "ms-remaining",
          label: "Remaining",
          amount: 549.1,
          dueDate: "1 Dec 2026",
          note: "Due on session day",
          status: "unpaid",
        },
      ])
      setPaymentsReceived([])
      setArtistRequests([
        {
          id: "req-1",
          artistName: "Cally Glover",
          avatarInitials: "CG",
          studioLocation: "Berlin Mitte",
          sentDate: "Not sent yet",
          status: "Pending",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
        {
          id: "req-2",
          artistName: "Marco Keller",
          avatarInitials: "MK",
          studioLocation: "Berlin Kreuzberg",
          sentDate: "Not sent yet",
          status: "Pending",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
        {
          id: "req-3",
          artistName: "Elena Rostova",
          avatarInitials: "ER",
          studioLocation: "Berlin Mitte",
          sentDate: "Not sent yet",
          status: "Pending",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
      ])
      handleSelectTab("design")
      notify("Screen 1: Status Awaiting Signature (Overview of checkout link)")
    } else if (preset === "screen2") {
      // SCREEN 2: Status "Artist Requests Sent" (Artist Request tab active)
      setFlowStatus("Artist Requests Sent")
      setPaymentStatus("Deposit paid")
      setCustomerSigned(true)
      setCustomerSignedAt("26 Nov 2026, 14:22")
      setCustomerIp("194.205.211.8")
      setCustomerDevice("Mobile Safari (iOS 17.5)")
      setSentForApproval(true)
      setArtistId(null)
      setAppointmentData((prev) => ({ ...prev, isConfirmed: false }))
      setMilestones([
        {
          id: "ms-deposit",
          label: "Deposit",
          amount: 80.0,
          dueDate: "25 Nov 2026",
          note: "Due 5 days before session",
          status: "paid",
        },
        {
          id: "ms-remaining",
          label: "Remaining",
          amount: 549.1,
          dueDate: "1 Dec 2026",
          note: "Due on session day",
          status: "unpaid",
        },
      ])
      setPaymentsReceived([
        {
          id: "pay-dep",
          label: "Deposit",
          amount: 80.0,
          paidAt: "26 Nov 2026, 14:15",
          method: "Bank transfer",
          reference: "SEPA-948102",
          milestoneCovered: "Deposit",
        },
      ])
      setArtistRequests([
        {
          id: "req-1",
          artistName: "Cally Glover",
          avatarInitials: "CG",
          studioLocation: "Berlin Mitte",
          sentDate: "26 Nov, 14:30",
          status: "Pending",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
        {
          id: "req-2",
          artistName: "Marco Keller",
          avatarInitials: "MK",
          studioLocation: "Berlin Kreuzberg",
          sentDate: "26 Nov, 14:30",
          status: "Pending",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
        {
          id: "req-3",
          artistName: "Elena Rostova",
          avatarInitials: "ER",
          studioLocation: "Berlin Mitte",
          sentDate: "26 Nov, 14:30",
          status: "Pending",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
      ])
      handleSelectTab("artist-request")
      notify("Screen 2: Status Artist Requests Sent (Artist Request tab active)")
    } else if (preset === "screen3") {
      // SCREEN 3: Status "Tattoo Completed (Contract Closed)"
      setFlowStatus("Tattoo Completed (Contract Closed)")
      setPaymentStatus("Fully paid")
      setCustomerSigned(true)
      setCustomerSignedAt("26 Nov 2026, 14:22")
      setCustomerIp("194.205.211.8")
      setCustomerDevice("Mobile Safari (iOS 17.5)")
      setSentForApproval(true)
      setArtistId("ART-008")
      setAppointmentData({
        isConfirmed: true,
        date: "15 May 2026",
        time: "10:00 AM",
        studioLocation: "Studio Berlin Mitte",
        confirmedBy: "Spencer Ink & Cally Glover",
      })
      setMilestones([
        {
          id: "ms-deposit",
          label: "Deposit",
          amount: 80.0,
          dueDate: "25 Nov 2026",
          note: "Due 5 days before session",
          status: "paid",
        },
        {
          id: "ms-remaining",
          label: "Remaining",
          amount: 549.1,
          dueDate: "15 May 2026",
          note: "Cleared on session completion",
          status: "paid",
        },
      ])
      setPaymentsReceived([
        {
          id: "pay-1",
          label: "Deposit",
          amount: 80.0,
          paidAt: "26 Nov 2026, 14:15",
          method: "Bank transfer",
          reference: "SEPA-948102",
          milestoneCovered: "Deposit",
        },
        {
          id: "pay-2",
          label: "Remaining",
          amount: 549.1,
          paidAt: "15 May 2026, 15:45",
          method: "Credit Card",
          reference: "STRIPE-CC-98214",
          milestoneCovered: "Remaining",
        },
      ])
      setArtistRequests([
        {
          id: "req-1",
          artistName: "Cally Glover",
          avatarInitials: "CG",
          studioLocation: "Berlin Mitte",
          sentDate: "26 Nov, 14:30",
          status: "Accepted",
          acceptedAt: "26 Nov, 14:35",
          hasScreenshot: true,
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
        {
          id: "req-2",
          artistName: "Marco Keller",
          avatarInitials: "MK",
          studioLocation: "Berlin Kreuzberg",
          sentDate: "26 Nov, 14:30",
          status: "Closed",
          closedReason: "Another artist accepted",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
        {
          id: "req-3",
          artistName: "Elena Rostova",
          avatarInitials: "ER",
          studioLocation: "Berlin Mitte",
          sentDate: "26 Nov, 14:30",
          status: "Closed",
          closedReason: "Another artist accepted",
          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
        },
      ])
      // Add aftercare event at top of history
      setHistoryEvents((prev) => [
        {
          id: "ev-aftercare",
          category: "documents",
          description: "Aftercare guide sent automatically to customer · Contract successfully closed",
          actor: "CRM automation",
          timestamp: "15 May 2026, 16:30",
        },
        {
          id: "ev-final-pay",
          category: "payments",
          description: "Final payment recorded · €549.10 (Credit Card) · Balance 100% cleared",
          actor: "CRM automation",
          timestamp: "15 May 2026, 15:45",
        },
        {
          id: "ev-session-complete",
          category: "status",
          description: "Artist confirmed tattoo execution complete (Forearm, 10 × 15 cm)",
          actor: "Tattoo artist",
          timestamp: "15 May 2026, 15:30",
        },
        ...prev.filter((e) => e.id !== "ev-aftercare" && e.id !== "ev-final-pay" && e.id !== "ev-session-complete"),
      ])
      handleSelectTab("history")
      notify("Screen 3: Status Tattoo Completed (Contract Closed · All read-only)")
    }
  }

  // First Acceptance Wins Action:
  const handleSimulateArtistAcceptance = (artistName: string) => {
    setArtistRequests((prev) =>
      prev.map((req) => {
        if (req.artistName === artistName) {
          return {
            ...req,
            status: "Accepted",
            acceptedAt: "Just now",
            hasScreenshot: true,
          }
        }
        return {
          ...req,
          status: "Closed",
          closedReason: "Another artist accepted",
        }
      }),
    )
    setFlowStatus("Tattoo Artist Assigned")
    setArtistId("ART-008")
    setUpdatedAt("Updated just now")
    setUpdatedBy("CRM automation")
    setHistoryEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        category: "artist",
        description: `Artist accepted (${artistName}) · 2 other open requests closed automatically`,
        actor: "CRM automation",
        timestamp: "26 Nov, 14:35",
        diff: {
          field: "status",
          oldVal: "Artist Requests Sent",
          newVal: "Tattoo Artist Assigned",
        },
      },
      ...prev,
    ])
    notify(`First acceptance wins: ${artistName} assigned! Other requests closed.`)
  }

  // Next-Action Handlers
  const handleActionSendLink = () => {
    notify(`Checkout link sent to ${leadName} (adrian.schneider@email.de)`)
  }

  const handleActionCopyLink = () => {
    navigator.clipboard?.writeText(checkoutUrl)
    notify("Personalized checkout link copied to clipboard!")
  }

  const handleActionConfirmAppointment = () => {
    setAppointmentData({
      isConfirmed: true,
      date: "15 May 2026",
      time: "10:00 AM",
      studioLocation: "Studio Berlin Mitte",
      confirmedBy: "Spencer Ink & Cally Glover",
    })
    setFlowStatus("Appointment Confirmed")
    setHistoryEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        category: "status",
        description: "Appointment confirmed for 15 May 2026, 10:00 AM at Studio Berlin Mitte",
        actor: "Artist & Sales agent",
        timestamp: "Just now",
        diff: {
          field: "status",
          oldVal: "Tattoo Artist Assigned",
          newVal: "Appointment Confirmed",
        },
      },
      ...prev,
    ])
    notify("Appointment confirmed with customer and artist!")
  }

  const handleActionMarkCompleted = () => {
    applyPreset("screen3")
  }

  const handleRecordPaymentSubmit = () => {
    const amt = parseFloat(paymentFormAmount) || 80.0
    const newRecord: PaymentRecord = {
      id: `pay-${Date.now()}`,
      label: paymentFormMilestone,
      amount: amt,
      paidAt: "26 Nov 2026, 17:42",
      method: paymentFormMethod,
      reference: paymentFormRef,
      milestoneCovered: paymentFormMilestone,
    }
    setPaymentsReceived((prev) => [newRecord, ...prev])
    setMilestones((prev) =>
      prev.map((m) =>
        m.label.toLowerCase() === paymentFormMilestone.toLowerCase()
          ? { ...m, status: "paid" }
          : m,
      ),
    )
    if (paymentFormMilestone === "Deposit") {
      setPaymentStatus("Deposit paid")
    } else if (amt + totalPaid >= totalPrice) {
      setPaymentStatus("Fully paid")
    } else {
      setPaymentStatus("Partly paid")
    }
    setShowRecordPaymentModal(false)
    setHistoryEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        category: "payments",
        description: `Payment recorded · €${amt.toFixed(2)} (${paymentFormMethod}) · ${paymentFormMilestone}`,
        actor: "Sales agent",
        timestamp: "Just now",
      },
      ...prev,
    ])
    notify(`Payment of €${amt.toFixed(2)} recorded successfully`)
  }

  const handleSaveInternalNotes = () => {
    setInternalNotes(notesDraft.trim() || "—")
    setIsEditingNotes(false)
    notify("Studio internal notes updated")
  }

  const handleCopyUuid = () => {
    navigator.clipboard?.writeText(contractUuid)
    notify("Contract UUID copied to clipboard")
  }

  // Status Badge Styling Helper
  const getStatusBadge = () => {
    switch (flowStatus) {
      case "Tattoo Completed (Contract Closed)":
        return {
          pill: "bg-[#123E2D] text-[#29BA75] border border-[#29BA75]/60",
          dot: "bg-[#29BA75]",
        }
      case "Appointment Confirmed":
        return {
          pill: "bg-[#2A233A] text-[#D8B4FE] border border-[#A855F7]/40",
          dot: "bg-[#A855F7]",
        }
      case "Tattoo Artist Assigned":
        return {
          pill: "bg-[#123E2D] text-[#75D9B3] border border-[#268961]/60",
          dot: "bg-[#29BA75]",
        }
      case "Artist Requests Sent":
        return {
          pill: "bg-[#162938] text-[#75C5F0] border border-[#2385F4]/40",
          dot: "bg-[#2385F4]",
        }
      case "Contract Signed":
        return {
          pill: "bg-[#123E2D]/80 text-[#BDE3D2] border border-[#268961]/50",
          dot: "bg-[#29BA75]",
        }
      case "Awaiting Signature":
        return {
          pill: "bg-[#302414] text-[#E9B64F] border border-[#E9B64F]/40",
          dot: "bg-[#E9B64F]",
        }
      case "Contract Created":
      default:
        return {
          pill: "bg-[#1A2024] text-[#B4B9BF] border border-[#343A3E]",
          dot: "bg-[#888F96]",
        }
    }
  }

  // Separate Payment Status Badge Styling
  const getPaymentBadge = () => {
    switch (paymentStatus) {
      case "Fully paid":
        return "bg-[#123E2D] text-[#29BA75] border border-[#29BA75]/50"
      case "Deposit paid":
        return "bg-[#123E2D] text-[#75D9B3] border border-[#268961]/40"
      case "Partly paid":
        return "bg-[#302414] text-[#E9B64F] border border-[#E9B64F]/40"
      case "Overdue":
        return "bg-[#E6444D]/20 text-[#FFA4A8] border border-[#E6444D]/50"
      case "Unpaid":
      default:
        return "bg-[#1A2024] text-[#888F96] border border-[#343A3E]"
    }
  }

  // Model for ContractPdfModal
  const currentContractPdfModel: TattooContract = {
    id: "ctr-25000",
    contractNumber,
    customer: {
      id: leadId,
      name: leadName,
      email: "adrian.schneider@email.de",
      phone: "+49 176 12345678",
      initials: "AS",
      city: studio,
    },
    artist: acceptedArtist || "Pending Assignment",
    style: motifSpecs.style,
    designName: `${motifSpecs.style} · ${motifSpecs.bodyPart}`,
    dimensions: { width: 10, height: 15, unit: "cm" },
    bodyArea: motifSpecs.bodyPart,
    estimatedDuration: motifSpecs.duration,
    artworkUrl: motifImg,
    appointmentType: "flexible",
    startDate: "2026-12-01",
    endDate: "2026-12-05",
    appointmentNote: motifSpecs.sessionNote,
    originalPrice,
    discountPercent,
    finalPrice: totalPrice,
    depositOption: "custom",
    depositAmount: 80.0,
    depositAllocation: "studio_100",
    depositSplitPercent: 0,
    artistSharePercent,
    artistTotalPayout: artistEarns,
    studioTotalShare: studioRetained,
    paymentPlan: milestones.map((m, idx) => ({
      id: m.id,
      name: m.label,
      percentage: 0,
      amount: m.amount,
      dueDateTrigger: m.dueDate,
      isChecked: true,
      isDeposit: idx === 0,
    })),
    contractOptions: {
      termsAndConditions: true,
      privacyPolicy: true,
      rightOfWithdrawal: true,
      immediateStartWaiver: false,
      addIndividualClause: false,
    },
    internalNotes,
    status: customerSigned ? "Signed" : "Pending Signature",
    createdAt: "2026-11-26 11:45",
    signedAt: customerSignedAt || undefined,
  }

  const formatEur = (v: number) => `€${v.toFixed(2)}`

  const filteredEvents = historyEvents.filter(
    (ev) => historyFilter === "all" || ev.category === historyFilter || (historyFilter === "status" && ev.category === "all"),
  )

  const statusBadge = getStatusBadge()

  return (
    <div
      className="flex min-h-screen w-full bg-[#0B0D10] text-[#F1F2F4] antialiased selection:bg-[#E9B64F]/20 selection:text-[#E9B64F]"
      style={{ fontFamily: "'DM Sans:Regular', 'DM Sans', -apple-system, sans-serif" }}
    >
      <StudioSidebar
        activePage="Contracts"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={onNavigate}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-[64px] shrink-0 items-center justify-between border-b border-[#2A3034]/80 bg-[#0B0D10]/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              aria-label="Open navigation menu"
              className="flex size-9 min-h-[36px] items-center justify-center rounded-lg border border-[#2A3034] text-[#B4B9BF] hover:bg-[#182026] hover:text-white md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              ☰
            </button>

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] min-w-0">
              <button
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-[#B4B9BF] transition-colors hover:bg-[#121920] hover:text-[#E9B64F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B64F]"
                onClick={() => onNavigate("/contracts")}
                type="button"
              >
                <ArrowLeft className="size-4" />
                <span>Contracts</span>
              </button>
              <span className="text-[#52575B]">/</span>
              <span className="truncate font-mono font-semibold text-[#F1F2F4]">
                {contractNumber}
              </span>
            </nav>
          </div>

          {/* 3 Screen Switchers for demo & evaluation */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#2A3034] bg-[#121920] p-1 text-[12px]">
            <span className="hidden sm:inline px-2 text-[11px] font-bold uppercase tracking-wider text-[#888F96]">
              Flow Screens:
            </span>
            <button
              className={`min-h-[30px] rounded-lg px-2.5 py-1 font-semibold transition-all ${
                demoPreset === "screen1"
                  ? "bg-[#302414] text-[#E9B64F] border border-[#E9B64F]/40 shadow-sm"
                  : "text-[#B4B9BF] hover:text-white"
              }`}
              onClick={() => applyPreset("screen1")}
              title="Screen 1: Status Awaiting Signature (Checkout link overview)"
              type="button"
            >
              1. Awaiting Signature
            </button>
            <button
              className={`min-h-[30px] rounded-lg px-2.5 py-1 font-semibold transition-all ${
                demoPreset === "screen2"
                  ? "bg-[#162938] text-[#75C5F0] border border-[#2385F4]/40 shadow-sm"
                  : "text-[#B4B9BF] hover:text-white"
              }`}
              onClick={() => applyPreset("screen2")}
              title="Screen 2: Status Artist Requests Sent (Artist Request tab)"
              type="button"
            >
              2. Artist Requests Sent
            </button>
            <button
              className={`min-h-[30px] rounded-lg px-2.5 py-1 font-semibold transition-all ${
                demoPreset === "screen3"
                  ? "bg-[#123E2D] text-[#75D9B3] border border-[#268961]/40 shadow-sm"
                  : "text-[#B4B9BF] hover:text-white"
              }`}
              onClick={() => applyPreset("screen3")}
              title="Screen 3: Status Tattoo Completed (Contract Closed)"
              type="button"
            >
              3. Tattoo Completed
            </button>
          </div>
        </header>

        {/* Floating Toast Notification */}
        {toast && (
          <div className="sticky top-[64px] z-40 flex items-center justify-center border-b border-[#E9B64F]/30 bg-[#E9B64F]/15 px-4 py-2 backdrop-blur-md animate-in fade-in">
            <p className="flex items-center gap-2 text-[13px] font-medium text-[#E9B64F]">
              <Sparkles className="size-4" />
              {toast}
            </p>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-5 p-4 sm:p-6">
          {viewState === "loading" && (
            <div className="space-y-5 animate-pulse">
              <div className="h-44 rounded-2xl border border-[#2A3034] bg-[#121920]" />
              <div className="h-96 rounded-2xl border border-[#2A3034] bg-[#121920]" />
            </div>
          )}

          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#2A3034] bg-[#121920] p-12 text-center">
              <ShieldAlert className="size-8 text-[#E6444D]" />
              <p className="text-base font-bold text-[#F1F2F4]">Couldn't load this contract</p>
              <p className="text-[13px] text-[#888F96]">The contract record could not be retrieved from the studio database.</p>
              <button
                className="inline-flex min-h-[36px] items-center gap-2 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015]"
                onClick={() => setViewState("ready")}
                type="button"
              >
                <RefreshCw className="size-4" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {viewState === "ready" && (
            <>
              {/* PERSISTENT HEADER (VISIBLE ON EVERY TAB) */}
              <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6 shadow-sm space-y-5">
                {/* Row 1: Contract number in gold, Status pill, SEPARATE Payment Badge, Subtitle & Actions */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="font-mono text-xl sm:text-2xl font-extrabold tracking-tight text-[#E9B64F]">
                        {contractNumber}
                      </h1>

                      {/* CONTRACT STATUS PILL */}
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-semibold ${statusBadge.pill}`}
                      >
                        <span className={`size-2 rounded-full ${statusBadge.dot}`} />
                        {flowStatus}
                      </span>

                      {/* SEPARATE PAYMENT STATUS BADGE (Never merged) */}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${getPaymentBadge()}`}
                        title="Payment reconciliation status"
                      >
                        <CreditCard className="size-3" />
                        <span>Payment: {paymentStatus}</span>
                      </span>
                    </div>

                    <p className="text-[13px] text-[#888F96]">
                      Created {createdAt} · {updatedAt} · Studio {studio}
                    </p>
                  </div>

                  {/* Page Actions */}
                  <div className="relative flex flex-wrap items-center gap-2">
                    <button
                      className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-[#52575B] bg-transparent px-4 py-2 text-[13px] font-semibold text-[#F1F2F4] transition-colors hover:border-[#E9B64F] hover:text-[#E9B64F] active:scale-[0.98]"
                      onClick={() => setPdfModalOpen(true)}
                      type="button"
                    >
                      <Download className="size-4" />
                      <span>{customerSigned ? "Download signed PDF" : "Download PDF"}</span>
                    </button>

                    <button
                      className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-[#2A3034] bg-[#0F1418] px-3.5 py-2 text-[13px] font-semibold text-[#B4B9BF] transition-colors hover:border-[#52575B] hover:text-[#F1F2F4]"
                      onClick={() => {
                        notify("Draft duplicate created")
                        onNavigate("/contracts/new")
                      }}
                      type="button"
                    >
                      <FilePlus2 className="size-4" />
                      <span>Duplicate</span>
                    </button>

                    <button
                      aria-label="More contract actions"
                      className="inline-flex size-9 min-h-[36px] items-center justify-center rounded-full border border-[#2A3034] bg-[#0F1418] text-[#B4B9BF] transition-colors hover:border-[#52575B] hover:text-[#F1F2F4]"
                      onClick={() => setShowMoreActions((prev) => !prev)}
                      type="button"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>

                    {showMoreActions && (
                      <div className="absolute right-0 top-11 z-30 w-48 rounded-xl border border-[#343A3E] bg-[#0F1418] p-1.5 shadow-2xl">
                        <button
                          className="flex min-h-[36px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-[#E6444D] hover:bg-[#E6444D]/10"
                          onClick={() => {
                            setShowMoreActions(false)
                            notify("Contract moved to trash")
                            onNavigate("/contracts")
                          }}
                          type="button"
                        >
                          <Trash2 className="size-4" />
                          <span>Delete contract</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* THE STATUS FLOW: 7-STOP HORIZONTAL STEPPER */}
                <div className="border-t border-[#252B2E] pt-4">
                  <div className="flex items-center justify-between pb-2 text-[11px] font-bold uppercase tracking-wider text-[#888F96]">
                    <span>Contract & Tattoo Artist Assignment Flow</span>
                    <span className="text-[#E9B64F]">
                      Step {currentStopIndex + 1} of 7: {flowStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {FLOW_STOPS.map((step, idx) => {
                      const isCompleted = isContractClosed ? true : idx < currentStopIndex
                      const isCurrent = !isContractClosed && idx === currentStopIndex
                      const isUpcoming = !isContractClosed && idx > currentStopIndex

                      return (
                        <div
                          className="group relative flex flex-col gap-1.5 cursor-pointer"
                          key={step.key}
                          onClick={() => {
                            setFlowStatus(step.key)
                            notify(`Viewing flow step: ${step.label}`)
                          }}
                          title={step.tooltip}
                        >
                          {/* Circle & Line */}
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-all ${
                                isCurrent
                                  ? "border-[#E9B64F] bg-[#E9B64F] text-[#172015] ring-4 ring-[#E9B64F]/25 scale-110 shadow-lg shadow-[#E9B64F]/20"
                                  : isCompleted
                                    ? "border-[#29BA75] bg-[#29BA75] text-[#090E12]"
                                    : "border-[#343A3E] bg-[#0F1418] text-[#888F96]"
                              }`}
                            >
                              {isCompleted ? <Check className="size-3.5 stroke-[3]" /> : idx + 1}
                            </span>
                            <div
                              className={`h-[2px] flex-1 rounded-full ${
                                idx === 6
                                  ? "bg-transparent"
                                  : isCompleted
                                    ? "bg-[#29BA75]"
                                    : "bg-[#252B2E]"
                              }`}
                            />
                          </div>

                          {/* Stop Label */}
                          <div className="min-w-0 pr-1">
                            <p
                              className={`text-[12px] truncate leading-tight ${
                                isCurrent
                                  ? "font-extrabold text-[#E9B64F]"
                                  : isCompleted
                                    ? "font-semibold text-[#BDE3D2]"
                                    : "text-[#888F96]"
                              }`}
                            >
                              {step.label}
                            </p>
                            <div className="flex items-center justify-between text-[10px] text-[#888F96] mt-0.5">
                              <span className="truncate">{step.role}</span>
                              <span className="font-mono text-[9px] text-[#52575B] hidden xl:inline">
                                {isCompleted || isCurrent ? step.dateCompleted : "—"}
                              </span>
                            </div>
                          </div>

                          {/* Hover Tooltip */}
                          <div className="pointer-events-none absolute bottom-full left-0 z-40 mb-2 hidden w-48 rounded-lg border border-[#343A3E] bg-[#0B0D10] p-2 text-[11px] text-[#B4B9BF] shadow-2xl group-hover:block">
                            <p className="font-bold text-white mb-0.5">{step.label}</p>
                            <p className="text-[10px] text-[#E9B64F] mb-1">Actor: {step.role}</p>
                            <p className="leading-snug text-[#888F96]">{step.tooltip}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Key Facts Row (One Row) */}
                <div className="flex flex-wrap items-center justify-between gap-y-2 rounded-xl border border-[#252B2E] bg-[#0F1418] px-4 py-2.5 text-[13px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888F96]">Client</span>
                    <button
                      className="font-bold text-[#F1F2F4] hover:text-[#E9B64F] inline-flex items-center gap-1 min-h-[30px]"
                      onClick={() => onNavigate("/lead-details")}
                      type="button"
                    >
                      {leadName}
                      <ExternalLink className="size-3 text-[#888F96]" />
                    </button>
                  </div>
                  <span className="text-[#343A3E] hidden sm:inline">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888F96]">Artist</span>
                    <strong className="text-[#F1F2F4]">
                      {acceptedArtist ? acceptedArtist : <span className="text-[#888F96] italic">No artist yet</span>}
                    </strong>
                  </div>
                  <span className="text-[#343A3E] hidden sm:inline">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888F96]">Appointment</span>
                    <span className="font-medium text-[#F1F2F4]">
                      {appointmentData.isConfirmed ? `${appointmentData.date}, ${appointmentData.time}` : "Not confirmed"}
                    </span>
                  </div>
                  <span className="text-[#343A3E] hidden sm:inline">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888F96]">Total</span>
                    <span className="font-extrabold font-mono text-[#E9B64F]">{formatEur(totalPrice)}</span>
                  </div>
                  <span className="text-[#343A3E] hidden sm:inline">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888F96]">Paid</span>
                    <span className="font-mono text-[#29BA75] font-semibold">{formatEur(totalPaid)}</span>
                  </div>
                  <span className="text-[#343A3E] hidden sm:inline">·</span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#888F96]">Remaining</span>
                    <span className="font-mono text-[#F1F2F4] font-semibold">{formatEur(totalRemaining)}</span>
                  </div>
                </div>

                {/* NEXT-ACTION BANNER (Status-Based Guidance & Direct Primary Action) */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 border ${
                    flowStatus === "Awaiting Signature"
                      ? "bg-[#302414]/60 border-[#E9B64F]/50 text-[#E9B64F]"
                      : flowStatus === "Artist Requests Sent"
                        ? "bg-[#162938]/60 border-[#2385F4]/50 text-[#75C5F0]"
                        : flowStatus === "Tattoo Completed (Contract Closed)"
                          ? "bg-[#123E2D]/60 border-[#29BA75]/50 text-[#BDE3D2]"
                          : isDepositOverdue
                            ? "bg-[#E6444D]/15 border-[#E6444D]/50 text-[#FFA4A8]"
                            : "bg-[#162026] border-[#2A3034] text-[#F1F2F4]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {flowStatus === "Awaiting Signature" && (
                      <Clock className="size-5 shrink-0 text-[#E9B64F]" />
                    )}
                    {flowStatus === "Artist Requests Sent" && (
                      <Users className="size-5 shrink-0 text-[#75C5F0]" />
                    )}
                    {flowStatus === "Tattoo Completed (Contract Closed)" && (
                      <CheckCircle2 className="size-5 shrink-0 text-[#29BA75]" />
                    )}
                    {flowStatus === "Contract Created" && (
                      <Send className="size-5 shrink-0 text-[#E9B64F]" />
                    )}
                    {flowStatus === "Contract Signed" && (
                      <Users className="size-5 shrink-0 text-[#29BA75]" />
                    )}
                    {flowStatus === "Tattoo Artist Assigned" && (
                      <Calendar className="size-5 shrink-0 text-[#E9B64F]" />
                    )}
                    {flowStatus === "Appointment Confirmed" && (
                      <Calendar className="size-5 shrink-0 text-[#A855F7]" />
                    )}

                    <div>
                      {flowStatus === "Contract Created" && (
                        <p className="text-[13px] font-semibold text-white">
                          Send the checkout link to the customer <span className="text-[#888F96] font-normal">· Sales agent</span>
                        </p>
                      )}
                      {flowStatus === "Awaiting Signature" && (
                        <div>
                          <p className="text-[13px] font-semibold text-white">
                            Waiting for Adrian to review and sign (sent 2 days ago) <span className="text-[#E9B64F] font-normal">· Customer</span>
                          </p>
                          <p className="text-[11px] text-[#B4B9BF]">
                            Checkout URL active. Customer can sign on phone or desktop.
                          </p>
                        </div>
                      )}
                      {flowStatus === "Contract Signed" && (
                        <p className="text-[13px] font-semibold text-white">
                          Choose artists to send the job request <span className="text-[#888F96] font-normal">· Sales agent</span>
                        </p>
                      )}
                      {flowStatus === "Artist Requests Sent" && (
                        <div>
                          <p className="text-[13px] font-semibold text-white">
                            Waiting for an artist to accept (0 of 3 answered) <span className="text-[#75C5F0] font-normal">· Tattoo artist</span>
                          </p>
                          <p className="text-[11px] text-[#B4B9BF]">
                            Rule: First artist who accepts wins assignment. Other requests close automatically.
                          </p>
                        </div>
                      )}
                      {flowStatus === "Tattoo Artist Assigned" && (
                        <div>
                          <p className="text-[13px] font-semibold text-white">
                            Confirm the appointment <span className="text-[#888F96] font-normal">· Artist & Sales agent</span>
                          </p>
                          {!isDepositPaid && (
                            <p className="text-[11px] text-[#FFA4A8] font-medium flex items-center gap-1 mt-0.5">
                              <AlertCircle className="size-3 text-[#E6444D]" />
                              Artist payout is on hold until the deposit arrives.
                            </p>
                          )}
                        </div>
                      )}
                      {flowStatus === "Appointment Confirmed" && (
                        <p className="text-[13px] font-semibold text-white">
                          Tattoo scheduled for 15 May 2026, 10:00 <span className="text-[#888F96] font-normal">· Artist</span>
                        </p>
                      )}
                      {flowStatus === "Tattoo Completed (Contract Closed)" && (
                        <p className="text-[13px] font-semibold text-[#BDE3D2]">
                          Contract closed. Aftercare guide was sent. <span className="text-[#888F96] font-normal">· CRM automation</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Contextual Action Buttons */}
                  <div className="flex items-center gap-2">
                    {flowStatus === "Contract Created" && (
                      <>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-3.5 py-1.5 text-[13px] font-bold text-[#172015] hover:brightness-110"
                          onClick={handleActionSendLink}
                          type="button"
                        >
                          <Send className="size-3.5" />
                          <span>Send link</span>
                        </button>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343A3E] bg-[#0F1418] px-3 py-1.5 text-[13px] font-medium text-[#F1F2F4] hover:border-[#E9B64F]"
                          onClick={handleActionCopyLink}
                          type="button"
                        >
                          <Copy className="size-3.5" />
                          <span>Copy link for WhatsApp</span>
                        </button>
                      </>
                    )}

                    {flowStatus === "Awaiting Signature" && (
                      <>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-3.5 py-1.5 text-[13px] font-bold text-[#172015] hover:brightness-110"
                          onClick={handleActionSendLink}
                          type="button"
                        >
                          <Mail className="size-3.5" />
                          <span>Resend link</span>
                        </button>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343A3E] bg-[#0F1418] px-3 py-1.5 text-[13px] font-medium text-[#F1F2F4] hover:border-[#E9B64F]"
                          onClick={handleActionCopyLink}
                          type="button"
                        >
                          <Copy className="size-3.5" />
                          <span>Copy link</span>
                        </button>
                      </>
                    )}

                    {flowStatus === "Contract Signed" && (
                      <button
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-4 py-1.5 text-[13px] font-bold text-[#172015] hover:brightness-110"
                        onClick={() => {
                          setShowArtistPickerModal(true)
                          handleSelectTab("artist-request")
                        }}
                        type="button"
                      >
                        <Users className="size-3.5" />
                        <span>Select artists</span>
                      </button>
                    )}

                    {flowStatus === "Artist Requests Sent" && (
                      <>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343A3E] bg-[#0F1418] px-3 py-1.5 text-[13px] font-medium text-[#F1F2F4] hover:border-[#E9B64F]"
                          onClick={() => notify("Reminders sent to all 3 pending artists")}
                          type="button"
                        >
                          <RefreshCw className="size-3.5" />
                          <span>Resend</span>
                        </button>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-3.5 py-1.5 text-[13px] font-bold text-[#172015] hover:brightness-110"
                          onClick={() => setShowArtistPickerModal(true)}
                          type="button"
                        >
                          <Plus className="size-3.5" />
                          <span>Add artists</span>
                        </button>
                      </>
                    )}

                    {flowStatus === "Tattoo Artist Assigned" && (
                      <button
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-4 py-1.5 text-[13px] font-bold text-[#172015] hover:brightness-110"
                        onClick={handleActionConfirmAppointment}
                        type="button"
                      >
                        <Calendar className="size-3.5" />
                        <span>Confirm appointment</span>
                      </button>
                    )}

                    {flowStatus === "Appointment Confirmed" && (
                      <>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#29BA75] px-3.5 py-1.5 text-[13px] font-bold text-[#090E12] hover:brightness-110"
                          onClick={handleActionMarkCompleted}
                          type="button"
                        >
                          <CheckCircle2 className="size-3.5" />
                          <span>Mark as completed</span>
                        </button>
                        <button
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#343A3E] bg-[#0F1418] px-3 py-1.5 text-[13px] font-medium text-[#F1F2F4] hover:border-[#E9B64F]"
                          onClick={() => {
                            setPaymentFormAmount("549.10")
                            setPaymentFormMilestone("Remaining")
                            setShowRecordPaymentModal(true)
                          }}
                          type="button"
                        >
                          <CreditCard className="size-3.5" />
                          <span>Record final payment</span>
                        </button>
                      </>
                    )}

                    {flowStatus === "Tattoo Completed (Contract Closed)" && (
                      <button
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#29BA75] px-4 py-1.5 text-[13px] font-bold text-[#090E12] hover:brightness-110"
                        onClick={() => setPdfModalOpen(true)}
                        type="button"
                      >
                        <Download className="size-3.5" />
                        <span>Download documents</span>
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* TABS (In exact flow order, with badges & attention dots) */}
              <div
                aria-label="Contract sections"
                className="flex items-center gap-2 overflow-x-auto border-b border-[#2A3034] pb-1 no-scrollbar"
                role="tablist"
              >
                {[
                  { key: "design", label: "Design", badge: "", needsAttention: false },
                  {
                    key: "artist-request",
                    label: "Artist Request",
                    badge: flowStatus === "Awaiting Signature" ? "Locked" : String(artistRequests.length),
                    needsAttention: flowStatus === "Artist Requests Sent",
                  },
                  {
                    key: "payment-plan",
                    label: "Payment Plan",
                    badge: String(milestones.length),
                    needsAttention: false,
                  },
                  {
                    key: "payments",
                    label: "Deposit & Payments",
                    badge: `${formatEur(totalPaid)} of ${formatEur(totalPrice)}`,
                    needsAttention: isDepositOverdue || (!isDepositPaid && flowStatus === "Tattoo Artist Assigned"),
                  },
                  {
                    key: "payout",
                    label: "Artist Payout",
                    badge: "Studio",
                    needsAttention: payouts.some((p) => p.status === "Recorded"),
                  },
                  {
                    key: "history",
                    label: "History",
                    badge: String(historyEvents.length),
                    needsAttention: false,
                  },
                ].map((tab) => {
                  const isActive = activeTab === tab.key
                  return (
                    <button
                      aria-selected={isActive}
                      className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B64F] ${
                        isActive
                          ? "bg-[#121920] text-[#E9B64F] border border-[#2A3034] shadow-sm"
                          : "text-[#888F96] hover:bg-[#121920]/60 hover:text-[#F1F2F4]"
                      }`}
                      key={tab.key}
                      onClick={() => handleSelectTab(tab.key as TabKey)}
                      role="tab"
                      tabIndex={0}
                      type="button"
                    >
                      {tab.needsAttention && (
                        <span
                          className={`size-2 rounded-full ${
                            tab.key === "payments" && isDepositOverdue ? "bg-[#E6444D]" : "bg-[#E9B64F]"
                          } ring-2 ring-[#0B0D10] animate-pulse`}
                          title="Needs attention"
                        />
                      )}

                      <span>{tab.label}</span>

                      {tab.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-mono ${
                            isActive
                              ? "bg-[#302414] text-[#E9B64F] border border-[#E9B64F]/30"
                              : "bg-[#1A2024] text-[#888F96]"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}

                      {isActive && (
                        <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#E9B64F]" />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* TWO-COLUMN WORKSPACE: LEFT TAB AREA (~70%) & STICKY RIGHT COLUMN (~30%) */}
              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                {/* LEFT COLUMN: ACTIVE TAB CONTENT */}
                <div className="space-y-5 lg:col-span-8">
                  {/* TAB 1: DESIGN */}
                  {activeTab === "design" && (
                    <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252B2E] pb-4">
                        <div>
                          <h2 className="text-base font-bold text-[#F1F2F4]">Tattoo Motif & Specifications</h2>
                          <p className="text-[13px] text-[#888F96]">Visual references, placement details, and estimated tattooing duration</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-semibold text-[#E9B64F] hover:bg-[#302414]"
                            onClick={() => onNavigate("/lead-details")}
                            type="button"
                          >
                            <Sparkles className="size-3.5" />
                            <span>View AI design #{motifSpecs.aiDesignId}</span>
                            <ExternalLink className="size-3.5" />
                          </button>
                          {!isContractClosed && (
                            <button
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2A3034] bg-[#0F1418] px-3 py-1.5 text-[13px] font-medium text-[#B4B9BF] hover:border-[#E9B64F]"
                              onClick={() => notify("Upload dialog ready to replace artwork image")}
                              type="button"
                            >
                              <Upload className="size-3.5" />
                              <span>Replace image</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-6 sm:flex-row">
                        <div className="group relative h-56 w-full shrink-0 overflow-hidden rounded-xl border border-[#2A3034] bg-[#0B0D10] sm:w-56 shadow-inner">
                          {!motifImgFailed ? (
                            <img
                              alt={`${motifSpecs.style} ${motifSpecs.bodyPart}`}
                              className="size-full object-cover transition-transform group-hover:scale-105"
                              onError={() => setMotifImgFailed(true)}
                              src={motifImg}
                            />
                          ) : (
                            <div className="flex size-full flex-col items-center justify-center gap-2 text-[#888F96]">
                              <ImageOff className="size-8" />
                              <span className="text-[13px]">No image preview</span>
                            </div>
                          )}
                          <div className="absolute bottom-2 left-2 rounded-md bg-[#090E12]/80 px-2 py-0.5 text-[11px] font-mono text-[#E9B64F] backdrop-blur-sm">
                            High-Res Concept
                          </div>
                        </div>

                        <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 text-[13px]">
                          <div>
                            <dt className="text-[#888F96]">Style</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{motifSpecs.style}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Body part</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{motifSpecs.bodyPart}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Gender</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{motifSpecs.gender}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Size</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{motifSpecs.size}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Duration</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{motifSpecs.duration}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Estimate range</dt>
                            <dd className="font-semibold text-[#B4B9BF] text-[14px] mt-0.5">{motifSpecs.estimateRange}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Studio location</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{studio}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Timeframe type</dt>
                            <dd className="font-semibold text-[#F1F2F4] text-[14px] mt-0.5">{motifSpecs.timeframeType}</dd>
                          </div>
                          <div>
                            <dt className="text-[#888F96]">Session note</dt>
                            <dd className="font-semibold text-[#BDE3D2] text-[14px] mt-0.5">{motifSpecs.sessionNote}</dd>
                          </div>
                        </dl>
                      </div>

                      {/* Checkout Link Overview Banner if Awaiting Signature */}
                      {flowStatus === "Awaiting Signature" && (
                        <div className="rounded-xl border border-[#E9B64F]/40 bg-[#302414]/30 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] font-bold uppercase tracking-wider text-[#E9B64F] flex items-center gap-1.5">
                              <Sparkles className="size-3.5" />
                              Checkout Link Overview (Awaiting Customer Signature)
                            </span>
                            <span className="rounded bg-[#E9B64F]/20 px-2 py-0.5 text-[11px] font-bold text-[#E9B64F]">
                              Link Active
                            </span>
                          </div>
                          <p className="text-[13px] text-[#B4B9BF]">
                            The customer reviews this design, price, payment plan and legal terms through their secure checkout page.
                          </p>
                          <div className="flex flex-col sm:flex-row items-center gap-2">
                            <div className="flex-1 w-full rounded-lg border border-[#343A3E] bg-[#0B0D10] px-3 py-2 font-mono text-[12px] text-[#E9B64F] truncate">
                              {checkoutUrl}
                            </div>
                            <button
                              className="inline-flex min-h-[36px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg bg-[#E9B64F] px-4 text-[13px] font-bold text-[#172015] hover:brightness-110"
                              onClick={handleActionCopyLink}
                              type="button"
                            >
                              <Copy className="size-3.5" />
                              <span>Copy link</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                  )}

                  {/* TAB 2: ARTIST REQUEST (SCREEN 2) */}
                  {activeTab === "artist-request" && (
                    <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252B2E] pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold text-[#F1F2F4]">Artist Requests & Assignment</h2>
                            {acceptedArtist && (
                              <span className="rounded-full border border-[#268961]/50 bg-[#123E2D] px-2.5 py-0.5 text-[11px] font-bold text-[#75D9B3]">
                                Locked: {acceptedArtist} accepted
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[13px] text-[#888F96]">
                            The first artist who accepts gets the contract. The other requests close automatically.
                          </p>
                        </div>

                        {!acceptedArtist && flowStatus !== "Awaiting Signature" && flowStatus !== "Contract Created" && (
                          <button
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015] hover:brightness-110 active:scale-95"
                            onClick={() => setShowArtistPickerModal(true)}
                            type="button"
                          >
                            <Plus className="size-4" />
                            <span>Send request to more artists</span>
                          </button>
                        )}
                      </div>

                      {/* Locked State if before Contract Signed */}
                      {(flowStatus === "Awaiting Signature" || flowStatus === "Contract Created") ? (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#343A3E] bg-[#0F1418] p-10 text-center">
                          <div className="flex size-12 items-center justify-center rounded-2xl border border-[#343A3E] bg-[#162026]">
                            <Lock className="size-6 text-[#E9B64F]" />
                          </div>
                          <div>
                            <p className="text-[14px] font-bold text-[#F1F2F4]">Available after the contract is signed</p>
                            <p className="text-[13px] text-[#888F96] mt-1 max-w-[420px]">
                              In accordance with the workflow, artist requests are dispatched only after the customer reviews and digitally signs the contract.
                            </p>
                          </div>
                          <button
                            className="mt-2 inline-flex min-h-[36px] items-center gap-2 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015]"
                            onClick={handleActionSendLink}
                            type="button"
                          >
                            <Mail className="size-4" />
                            <span>Remind customer to sign</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Offer Spec Notice: Strict separation of artist remuneration */}
                          <div className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-3.5 flex flex-wrap items-center justify-between gap-3 text-[12px]">
                            <span className="text-[#888F96] flex items-center gap-1.5">
                              <Info className="size-4 text-[#75C5F0]" />
                              Artist Offer Standard (Strict customer privacy · No discount or company revenue visible to artist):
                            </span>
                            <span className="font-mono font-bold text-[#E9B64F]">
                              Total €750 · Advance €100 · Payment on tattoo day €650
                            </span>
                          </div>

                          {/* List of Requests */}
                          <div className="space-y-3">
                            {artistRequests
                              .slice()
                              .sort((a, b) => (a.status === "Accepted" ? -1 : 1))
                              .map((req) => {
                                const isAccepted = req.status === "Accepted"
                                const isPending = req.status === "Pending"
                                const isClosed = req.status === "Closed"

                                return (
                                  <article
                                    className={`rounded-xl border p-4 transition-all ${
                                      isAccepted
                                        ? "border-[#268961]/50 bg-[#123E2D]/20 shadow-sm"
                                        : isPending
                                          ? "border-[#2385F4]/30 bg-[#0F1418]"
                                          : "border-[#252B2E] bg-[#0F1418]/50 opacity-70"
                                    }`}
                                    key={req.id}
                                  >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                      <div className="flex items-center gap-3.5">
                                        <div
                                          className={`flex size-11 items-center justify-center rounded-full border text-[13px] font-bold ${
                                            isAccepted
                                              ? "border-[#29BA75] bg-[#123E2D] text-[#75D9B3]"
                                              : "border-[#2A3034] bg-[#1A2024] text-[#F1F2F4]"
                                          }`}
                                        >
                                          {req.avatarInitials}
                                        </div>

                                        <div>
                                          <div className="flex items-center gap-2.5">
                                            <h3 className="font-bold text-[14px] text-[#F1F2F4]">{req.artistName}</h3>
                                            {isAccepted && (
                                              <span className="inline-flex items-center gap-1 rounded-full border border-[#268961]/50 bg-[#123E2D] px-2.5 py-0.5 text-[11px] font-bold text-[#75D9B3]">
                                                <Check className="size-3 stroke-[3]" />
                                                Assigned Artist (First to Accept)
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-[13px] text-[#888F96]">
                                            {req.studioLocation} · Request sent {req.sentDate}
                                          </p>
                                          {/* Individual Offer Pill */}
                                          <p className="text-[11px] font-mono text-[#E9B64F] mt-0.5">
                                            Offered: €{req.remuneration.total} (Advance: €{req.remuneration.advance} · Day of tattoo: €{req.remuneration.onTattooDay})
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-3 self-end sm:self-center">
                                        {isAccepted && (
                                          <div className="text-right">
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#29BA75]/40 bg-[#29BA75]/15 px-3 py-1 text-[12px] font-semibold text-[#29BA75]">
                                              <CheckCircle2 className="size-3.5" />
                                              Accepted {req.acceptedAt || "26 Nov, 14:35"}
                                            </span>
                                            <p className="mt-1 text-[11px] text-[#888F96]">Screenshot: Confirmed</p>
                                          </div>
                                        )}

                                        {isPending && (
                                          <div className="flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E9B64F]/40 bg-[#E9B64F]/15 px-3 py-1 text-[12px] font-semibold text-[#E9B64F]">
                                              <Clock className="size-3.5" />
                                              Pending
                                            </span>
                                            {/* Button to simulate first acceptance wins */}
                                            <button
                                              className="min-h-[36px] rounded-lg bg-[#29BA75] px-3 py-1 text-[12px] font-bold text-[#090E12] hover:brightness-110"
                                              onClick={() => handleSimulateArtistAcceptance(req.artistName)}
                                              title="Simulate this artist being first to accept"
                                              type="button"
                                            >
                                              Accept
                                            </button>
                                            <button
                                              className="min-h-[36px] rounded-lg border border-[#2A3034] bg-[#141C22] px-3 py-1 text-[13px] font-medium text-[#F1F2F4] hover:border-[#E9B64F]"
                                              onClick={() => notify(`Reminder resent to ${req.artistName}`)}
                                              type="button"
                                            >
                                              Resend
                                            </button>
                                            <button
                                              className="min-h-[36px] rounded-lg px-2.5 py-1 text-[13px] text-[#888F96] hover:text-[#E6444D]"
                                              onClick={() => {
                                                setArtistRequests((prev) => prev.filter((r) => r.id !== req.id))
                                                notify(`Request to ${req.artistName} cancelled`)
                                              }}
                                              type="button"
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        )}

                                        {isClosed && (
                                          <span className="inline-flex items-center rounded-full border border-[#343A3E] bg-[#1A2024] px-3 py-1 text-[12px] text-[#888F96]">
                                            Closed ({req.closedReason || "Another artist accepted"})
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </article>
                                )
                              })}
                          </div>
                        </div>
                      )}
                    </section>
                  )}

                  {/* TAB 3: PAYMENT PLAN */}
                  {activeTab === "payment-plan" && (
                    <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252B2E] pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold text-[#F1F2F4]">Agreed Payment Plan & Milestones</h2>
                            {customerSigned && (
                              <span className="rounded-full border border-[#90703E]/50 bg-[#3B2D16] px-2.5 py-0.5 text-[11px] font-semibold text-[#E9B64F] flex items-center gap-1">
                                <Lock className="size-3" />
                                Locked after contract signature
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] text-[#888F96]">Contracted customer price breakdown and scheduled milestone dates</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${
                              balanceDiff === 0
                                ? "border border-[#268961]/50 bg-[#123E2D] text-[#75D9B3]"
                                : "border border-[#E6444D]/50 bg-[#E6444D]/15 text-[#FFA4A8]"
                            }`}
                          >
                            {balanceDiff === 0 ? (
                              <>
                                <Check className="size-3.5 stroke-[3]" />
                                <span>Auto-balance: Adds up to total</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="size-3.5" />
                                <span>{balanceDiff > 0 ? `€${balanceDiff.toFixed(2)} over total` : `€${Math.abs(balanceDiff).toFixed(2)} under total`}</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Financial Price Block */}
                      <div className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-4 space-y-3">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="text-[#888F96]">Regular price</span>
                          <span className="font-medium text-[#B4B9BF]">{formatEur(regularPrice)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="text-[#888F96]">Discount {discountPercent}%</span>
                          <span className="font-medium text-[#75D9B3]">−{formatEur(discountAmount)}</span>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-[#252B2E] pt-3">
                          <div>
                            <span className="text-[15px] font-bold text-[#F1F2F4]">Total Customer Price</span>
                            <p className="text-[12px] text-[#888F96]">Binding legal service amount</p>
                          </div>
                          <span className="font-mono text-3xl font-extrabold text-[#E9B64F]">{formatEur(totalPrice)}</span>
                        </div>
                      </div>

                      {/* Slim Proportional Bar */}
                      <div>
                        <div className="mb-2 flex items-center justify-between text-[12px] text-[#888F96]">
                          <span>Deposit ({formatEur(milestones[0]?.amount || 80)})</span>
                          <span>Remaining balance ({formatEur(milestones[1]?.amount || 549.1)})</span>
                        </div>
                        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#1C2428]">
                          <div
                            className="h-full bg-[#E9B64F] transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(10, ((milestones[0]?.amount || 80) / totalPrice) * 100))}%`,
                            }}
                          />
                          <div className="h-full flex-1 bg-[#343A3E]" />
                        </div>
                      </div>

                      {/* Milestones List */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-[14px] font-bold text-[#F1F2F4]">Milestone Schedule</h3>
                          {!customerSigned && !isContractClosed && (
                            <button
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-[13px] font-semibold text-[#E9B64F] hover:bg-[#302414]"
                              onClick={() => {
                                const newId = `ms-${Date.now()}`
                                setMilestones((prev) => [
                                  ...prev,
                                  {
                                    id: newId,
                                    label: "Session 2",
                                    amount: 0,
                                    dueDate: "5 Dec 2026",
                                    note: "Secondary appointment touchup",
                                    status: "unpaid",
                                  },
                                ])
                                notify("Milestone added")
                              }}
                              type="button"
                            >
                              <Plus className="size-4" />
                              <span>Add milestone</span>
                            </button>
                          )}
                        </div>

                        <div className="divide-y divide-[#252B2E] rounded-xl border border-[#252B2E] bg-[#0F1418]">
                          {milestones.map((ms, idx) => (
                            <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between" key={ms.id}>
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  {customerSigned ? (
                                    <span className="font-bold text-[14px] text-[#F1F2F4]">{ms.label}</span>
                                  ) : (
                                    <input
                                      className="font-bold text-[14px] text-[#F1F2F4] bg-transparent border-b border-transparent hover:border-[#343A3E] focus:border-[#E9B64F] outline-none"
                                      onChange={(e) => {
                                        const val = e.target.value
                                        setMilestones((prev) => prev.map((m) => (m.id === ms.id ? { ...m, label: val } : m)))
                                      }}
                                      value={ms.label}
                                    />
                                  )}
                                  <span className="text-[12px] text-[#888F96]">· Due {ms.dueDate}</span>
                                </div>
                                <p className="text-[12px] text-[#888F96]">{ms.note}</p>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1 font-mono">
                                  <span className="text-[#888F96]">€</span>
                                  {customerSigned ? (
                                    <span className="font-mono text-[16px] font-bold text-[#F1F2F4]">
                                      {ms.amount.toFixed(2)}
                                    </span>
                                  ) : (
                                    <input
                                      className="w-24 rounded-lg border border-[#343A3E] bg-[#11181C] px-2 py-1 text-right text-[14px] font-bold text-[#F1F2F4] outline-none focus:border-[#E9B64F]"
                                      onChange={(e) => {
                                        const val = parseFloat(e.target.value) || 0
                                        setMilestones((prev) => prev.map((m) => (m.id === ms.id ? { ...m, amount: val } : m)))
                                      }}
                                      type="number"
                                      value={ms.amount}
                                    />
                                  )}
                                </div>

                                {!customerSigned && idx > 1 && (
                                  <button
                                    className="p-1 text-[#888F96] hover:text-[#E6444D]"
                                    onClick={() => setMilestones((prev) => prev.filter((m) => m.id !== ms.id))}
                                    title="Remove milestone"
                                    type="button"
                                  >
                                    <Trash2 className="size-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  )}

                  {/* TAB 4: DEPOSIT & PAYMENTS */}
                  {activeTab === "payments" && (
                    <section className="space-y-5">
                      {/* Payout Rule Callout: Deposit Received vs Outstanding */}
                      <div
                        className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                          isDepositPaid
                            ? "border-[#268961]/50 bg-[#123E2D]/20 text-[#75D9B3]"
                            : "border-[#E6444D]/50 bg-[#E6444D]/15 text-[#FFA4A8]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {isDepositPaid ? (
                            <CheckCircle2 className="size-5 shrink-0 text-[#29BA75]" />
                          ) : (
                            <AlertCircle className="size-5 shrink-0 text-[#E6444D]" />
                          )}
                          <div>
                            <p className="text-[13px] font-bold">
                              {isDepositPaid
                                ? "Deposit received → artist advance released"
                                : "Deposit outstanding → artist payout on hold"}
                            </p>
                            <p className="text-[12px] opacity-80">
                              {isDepositPaid
                                ? "€80.00 deposit has cleared. Artist advance task generated in accounting."
                                : "Awaiting customer transfer. Artist payout task is withheld until payment clears."}
                            </p>
                          </div>
                        </div>

                        {!isDepositPaid && !isContractClosed && (
                          <button
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-3.5 py-1.5 text-[12px] font-bold text-[#172015] hover:brightness-110"
                            onClick={() => {
                              setPaymentFormAmount("80.00")
                              setPaymentFormMilestone("Deposit")
                              setShowRecordPaymentModal(true)
                            }}
                            type="button"
                          >
                            <CreditCard className="size-3.5" />
                            <span>Record deposit now</span>
                          </button>
                        )}
                      </div>

                      {/* Summary Hero */}
                      <div className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                          <div>
                            <h2 className="text-[15px] font-bold text-[#F1F2F4]">Payment Reconciliation</h2>
                            <p className="text-[13px] text-[#888F96] mt-0.5">Collect deposits, reconcile receipts, and release artist advances</p>
                          </div>

                          {!isContractClosed && (
                            <button
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015] hover:brightness-110 active:scale-[0.97] transition-all shadow-md shadow-[#E9B64F]/10"
                              onClick={() => {
                                setPaymentFormAmount("80.00")
                                setPaymentFormMilestone("Deposit")
                                setShowRecordPaymentModal(true)
                              }}
                              type="button"
                            >
                              <CreditCard className="size-4" />
                              <span>Record payment</span>
                            </button>
                          )}
                        </div>

                        {/* 3 KPI Cards */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="rounded-xl border border-[#268961]/30 bg-[#0B1A14] p-4">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75D9B3]">Paid</span>
                            <p className="font-mono text-[22px] font-extrabold text-[#29BA75] mt-1">{formatEur(totalPaid)}</p>
                            <p className="text-[11px] text-[#888F96] mt-1">{paymentsReceived.length} transaction(s) recorded</p>
                          </div>

                          <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#888F96]">Remaining</span>
                            <p className="font-mono text-[22px] font-extrabold text-[#F1F2F4] mt-1">{formatEur(totalRemaining)}</p>
                            <p className="text-[11px] text-[#888F96] mt-1">Due before or on session day</p>
                          </div>

                          <div
                            className={`rounded-xl border p-4 ${
                              isDepositOverdue ? "border-[#E6444D]/40 bg-[#1C0D0E]" : "border-[#2A3034] bg-[#0F1418]"
                            }`}
                          >
                            <span className={`text-[11px] font-bold uppercase tracking-wider ${isDepositOverdue ? "text-[#E6444D]" : "text-[#888F96]"}`}>
                              Next Due
                            </span>
                            <p className={`font-mono text-[22px] font-extrabold mt-1 ${isDepositOverdue ? "text-[#FFA4A8]" : "text-[#F1F2F4]"}`}>
                              {totalRemaining === 0 ? "€0.00" : isDepositPaid ? formatEur(totalRemaining) : "€80.00"}
                            </p>
                            <p className="text-[11px] text-[#888F96] mt-1">
                              {totalRemaining === 0 ? "Contract fully settled" : isDepositPaid ? "Remaining · On session day" : "Deposit · 25 Nov 2026"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Payments Received Table */}
                      <div className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-[15px] font-bold text-[#F1F2F4]">Payments Received</h3>
                          <span className="text-[12px] text-[#888F96]">
                            Total cleared: <span className="font-mono font-bold text-[#29BA75]">{formatEur(totalPaid)}</span>
                          </span>
                        </div>

                        {paymentsReceived.length === 0 ? (
                          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#2A3034] bg-[#0B0D10]/50 p-8 text-center text-[#888F96]">
                            <CreditCard className="size-8 text-[#343A3E]" />
                            <p className="text-[13px] font-semibold text-[#F1F2F4]">No payments recorded yet</p>
                            <p className="text-[12px]">When the client transfers the deposit or pays at the desk, record it here.</p>
                          </div>
                        ) : (
                          <div className="overflow-hidden rounded-xl border border-[#2A3034]">
                            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center bg-[#0B0D10] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#888F96] border-b border-[#2A3034]">
                              <span>Payment Milestone</span>
                              <span>Method</span>
                              <span>Date</span>
                              <span className="text-right">Amount</span>
                            </div>
                            <div className="divide-y divide-[#1A2024] bg-[#0F1418]">
                              {paymentsReceived.map((p) => (
                                <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-4 py-3.5" key={p.id}>
                                  <div>
                                    <p className="text-[13px] font-semibold text-[#F1F2F4]">{p.label}</p>
                                    {p.reference && <p className="text-[11px] text-[#888F96]">Ref: {p.reference}</p>}
                                  </div>
                                  <span className="rounded-md border border-[#2A3034] bg-[#141C22] px-2 py-0.5 text-[11px] text-[#B4B9BF]">
                                    {p.method}
                                  </span>
                                  <span className="text-[12px] text-[#888F96]">{p.paidAt}</span>
                                  <span className="font-mono text-[15px] font-bold text-[#29BA75] text-right">{formatEur(p.amount)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {/* TAB 5: ARTIST PAYOUT (STUDIO ONLY) */}
                  {activeTab === "payout" && (
                    <section className="rounded-2xl border border-dashed border-[#90703E]/80 bg-[#14120E] p-5 sm:p-6 space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A3034]/70 pb-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-9 items-center justify-center rounded-xl border border-[#90703E]/50 bg-[#3B2D16] text-[#E9B64F]">
                            <Lock className="size-4" />
                          </span>
                          <div>
                            <h2 className="text-base font-bold text-[#E7D8BD]">Artist Payout & Studio Commission</h2>
                            <p className="text-[12px] text-[#888F96]">Studio only · Confidential financial calculations</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-[#90703E]/50 bg-[#3B2D16]/70 px-3 py-1 text-[12px] font-semibold text-[#E7D8BD]">
                            Not shown to the customer
                          </span>
                          {!isContractClosed && (
                            <button
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015] hover:brightness-110 active:scale-95"
                              onClick={() => setShowRecordPayoutModal(true)}
                              type="button"
                            >
                              <Plus className="size-4" />
                              <span>Record payout</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Calculation Callout (Step-by-step formula) */}
                      <div className="rounded-xl border border-[#90703E]/40 bg-[#0B0D10]/80 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[12px] font-bold uppercase tracking-wider text-[#E9B64F]">
                            Payout Calculation Formula
                          </span>
                          <span className="font-mono text-base font-bold text-[#E9B64F]">
                            €629.10 × 40% = €251.64
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-1 text-[13px]">
                          <div className="rounded-lg border border-[#2A3034] bg-[#121920] p-3">
                            <span className="text-[11px] text-[#888F96] block">Contract Total</span>
                            <strong className="text-[#F1F2F4] text-[14px]">{formatEur(totalPrice)}</strong>
                          </div>
                          <div className="rounded-lg border border-[#2A3034] bg-[#121920] p-3">
                            <span className="text-[11px] text-[#888F96] block">Artist Share</span>
                            <strong className="text-[#E9B64F] text-[14px]">{artistSharePercent}%</strong>
                          </div>
                          <div className="rounded-lg border border-[#2A3034] bg-[#121920] p-3">
                            <span className="text-[11px] text-[#888F96] block">Artist Total</span>
                            <strong className="text-[#E9B64F] text-[14px]">{formatEur(artistEarns)}</strong>
                          </div>
                          <div className="rounded-lg border border-[#2A3034] bg-[#121920] p-3">
                            <span className="text-[11px] text-[#888F96] block">Advance State</span>
                            <strong className={`text-[14px] ${isDepositPaid ? "text-[#29BA75]" : "text-[#E6444D]"}`}>
                              {isDepositPaid ? "Released (€80.00)" : "On Hold"}
                            </strong>
                          </div>
                        </div>
                      </div>

                      {/* Payouts Table */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-[14px] font-bold text-[#E7D8BD]">Artist Payouts Ledger</h3>
                          <span className="text-[12px] text-[#888F96]">Assigned: {acceptedArtist || "Pending"}</span>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-[#2A3034] bg-[#0F1418]">
                          <table className="w-full text-left text-[13px]">
                            <thead className="border-b border-[#2A3034] bg-[#090E12] text-[11px] uppercase font-semibold text-[#888F96]">
                              <tr>
                                <th className="px-4 py-3">Amount</th>
                                <th className="px-4 py-3">Share</th>
                                <th className="px-4 py-3">Allocation Note</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#252B2E]">
                              {payouts.map((po) => (
                                <tr className="hover:bg-[#121920]" key={po.id}>
                                  <td className="px-4 py-3.5 font-mono font-bold text-[#E9B64F]">{formatEur(po.amount)}</td>
                                  <td className="px-4 py-3.5 text-[#F1F2F4]">{po.sharePercent}%</td>
                                  <td className="px-4 py-3.5 text-[#B4B9BF]">{po.note}</td>
                                  <td className="px-4 py-3.5 text-[#888F96]">{po.date}</td>
                                  <td className="px-4 py-3.5">
                                    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-[#123E2D] text-[#75D9B3] border border-[#268961]/40">
                                      {po.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* TAB 6: HISTORY */}
                  {activeTab === "history" && (
                    <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252B2E] pb-4">
                        <div>
                          <h2 className="text-base font-bold text-[#F1F2F4]">Contract Activity & Audit Trail</h2>
                          <p className="text-[13px] text-[#888F96]">Complete chronological flow with actor attribution</p>
                        </div>

                        {/* Filter Chips */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                          {[
                            { key: "all", label: "All" },
                            { key: "status", label: "Status" },
                            { key: "payments", label: "Payments" },
                            { key: "artist", label: "Artist" },
                            { key: "documents", label: "Documents" },
                          ].map((chip) => (
                            <button
                              className={`min-h-[32px] rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors ${
                                historyFilter === chip.key
                                  ? "bg-[#E9B64F] text-[#172015]"
                                  : "bg-[#0F1418] text-[#888F96] hover:text-[#F1F2F4] border border-[#2A3034]"
                              }`}
                              key={chip.key}
                              onClick={() => setHistoryFilter(chip.key as any)}
                              type="button"
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Timeline List */}
                      <ol className="space-y-3.5">
                        {filteredEvents.map((ev) => (
                          <li
                            className="flex items-start gap-3.5 rounded-xl border border-[#252B2E] bg-[#0F1418] p-4 text-[13px]"
                            key={ev.id}
                          >
                            <span className="mt-1 size-2.5 shrink-0 rounded-full bg-[#E9B64F] ring-4 ring-[#E9B64F]/10" />

                            <div className="flex-1 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold text-[#F1F2F4]">{ev.description}</p>
                                <span className="font-mono text-[12px] text-[#888F96]">{ev.timestamp}</span>
                              </div>

                              <div className="flex items-center gap-2 text-[12px]">
                                <span className="text-[#888F96]">Actor:</span>
                                <span className="rounded bg-[#1A2024] px-2 py-0.5 font-bold text-[#E9B64F] border border-[#2A3034]">
                                  {ev.actor}
                                </span>
                              </div>

                              {ev.diff && (
                                <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[#2A3034] bg-[#11181C] px-3 py-1 text-[12px] font-mono">
                                  <span className="text-[#E6444D] line-through">{ev.diff.oldVal}</span>
                                  <span className="text-[#888F96]">→</span>
                                  <span className="text-[#29BA75] font-bold">{ev.diff.newVal}</span>
                                </div>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}
                </div>

                {/* RIGHT COLUMN (STICKY, ~30%, VISIBLE ON EVERY TAB) */}
                <aside className="space-y-5 lg:sticky lg:top-[84px] lg:col-span-4">
                  {/* 1. Customer Signature & Checkout Card */}
                  <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
                      <h2 className="text-[15px] font-bold text-[#F1F2F4]">Customer Signature</h2>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${customerSigned ? "bg-[#123E2D] text-[#75D9B3]" : "bg-[#302414] text-[#E9B64F]"}`}>
                        {customerSigned ? "Signed" : "Pending"}
                      </span>
                    </div>

                    {!customerSigned ? (
                      /* Overview of Checkout Link */
                      <div className="space-y-3">
                        <div className="rounded-xl border border-dashed border-[#343A3E] bg-[#0B0D10] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-semibold text-[#888F96]">Status</span>
                            <span className="font-bold text-[#FFA4A8]">Not signed yet</span>
                          </div>
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-semibold text-[#888F96]">Sent time</span>
                            <span className="text-[#B4B9BF]">24 Nov 2026, 11:45 (2 days ago)</span>
                          </div>

                          <div className="pt-1">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[#888F96] block mb-1">
                              Checkout Link
                            </label>
                            <div className="flex items-center gap-1.5">
                              <input
                                className="flex-1 rounded-lg border border-[#343A3E] bg-[#141C22] px-2.5 py-1.5 font-mono text-[11px] text-[#E9B64F] outline-none"
                                readOnly
                                value={checkoutUrl}
                              />
                              <button
                                className="inline-flex size-8 min-h-[32px] items-center justify-center rounded-lg bg-[#E9B64F] text-[#172015] hover:brightness-110"
                                onClick={handleActionCopyLink}
                                title="Copy checkout link"
                                type="button"
                              >
                                <Copy className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <button
                          className="w-full inline-flex min-h-[36px] items-center justify-center gap-2 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015] hover:brightness-110"
                          onClick={handleActionSendLink}
                          type="button"
                        >
                          <Mail className="size-4" />
                          <span>Resend checkout email</span>
                        </button>
                      </div>
                    ) : (
                      /* Signed Digital Signature Preview */
                      <div className="space-y-3">
                        <div className="rounded-xl border border-[#268961]/50 bg-[#123E2D]/20 p-3.5 space-y-2">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-bold text-[#75D9B3] flex items-center gap-1">
                              <CheckCircle2 className="size-3.5" />
                              Verified digital signature
                            </span>
                            <span className="font-mono text-[11px] text-[#888F96]">
                              {customerSignedAt || "26 Nov 2026, 14:22"}
                            </span>
                          </div>

                          <div className="flex h-20 items-center justify-center rounded-lg border border-[#268961]/30 bg-[#0B1A14]">
                            <svg
                              aria-label="Adrian's signature"
                              className="h-12 w-44 text-[#F1F2F4]"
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

                          <div className="text-[11px] text-[#888F96] space-y-0.5">
                            <p>Signer: <strong className="text-white">Adrian Schneider</strong></p>
                            <p>IP: <span className="font-mono">{customerIp || "194.205.211.8"}</span> · {customerDevice || "Mobile Safari (iOS 17.5)"}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Documents List Under Signature (Versioned & Read-only after signing) */}
                    <div className="border-t border-[#252B2E] pt-3 space-y-2">
                      <span className="text-[12px] font-bold uppercase tracking-wider text-[#888F96] block">
                        Contract Documents
                      </span>

                      <div className="space-y-1.5 text-[12px]">
                        <div
                          className="flex items-center justify-between rounded-lg border border-[#252B2E] bg-[#0F1418] p-2 hover:border-[#E9B64F] transition-colors cursor-pointer"
                          onClick={() => setPdfModalOpen(true)}
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="size-4 text-[#E9B64F]" />
                            <div>
                              <p className="font-semibold text-white">Signed Contract PDF</p>
                              <p className="text-[10px] text-[#888F96]">v1.0 · Generated 26 Nov</p>
                            </div>
                          </div>
                          <Eye className="size-3.5 text-[#888F96]" />
                        </div>

                        <div
                          className="flex items-center justify-between rounded-lg border border-[#252B2E] bg-[#0F1418] p-2 hover:border-[#E9B64F] transition-colors cursor-pointer"
                          onClick={() => setShowTermsModal(true)}
                        >
                          <div className="flex items-center gap-2">
                            <FileCheck className="size-4 text-[#29BA75]" />
                            <div>
                              <p className="font-semibold text-white">Terms & Conditions (AGB)</p>
                              <p className="text-[10px] text-[#888F96]">v2.4 · Binding clause</p>
                            </div>
                          </div>
                          <Eye className="size-3.5 text-[#888F96]" />
                        </div>

                        <div
                          className="flex items-center justify-between rounded-lg border border-[#252B2E] bg-[#0F1418] p-2 hover:border-[#E9B64F] transition-colors cursor-pointer"
                          onClick={() => setShowTermsModal(true)}
                        >
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="size-4 text-[#75C5F0]" />
                            <div>
                              <p className="font-semibold text-white">Privacy & Health Declaration</p>
                              <p className="text-[10px] text-[#888F96]">v1.8 · GDPR compliant</p>
                            </div>
                          </div>
                          <Eye className="size-3.5 text-[#888F96]" />
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 2. Appointment Card */}
                  <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 text-[#E9B64F]" />
                        <h2 className="text-[14px] font-bold text-[#F1F2F4]">Tattoo Appointment</h2>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          appointmentData.isConfirmed
                            ? "bg-[#123E2D] text-[#75D9B3]"
                            : "bg-[#1A2024] text-[#888F96]"
                        }`}
                      >
                        {appointmentData.isConfirmed ? "Confirmed" : "Unconfirmed"}
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-3 space-y-2 text-[13px]">
                      {appointmentData.isConfirmed ? (
                        <>
                          <div>
                            <span className="text-[#888F96] text-[11px] block">Scheduled Slot</span>
                            <strong className="text-white text-[14px]">
                              {appointmentData.date} · {appointmentData.time}
                            </strong>
                          </div>
                          <div>
                            <span className="text-[#888F96] text-[11px] block">Location</span>
                            <span className="text-[#B4B9BF]">{appointmentData.studioLocation}</span>
                          </div>
                          <div className="pt-1 border-t border-[#252B2E] text-[11px] text-[#888F96]">
                            Confirmed by: <strong className="text-white">{appointmentData.confirmedBy}</strong>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-2 text-[#888F96]">
                          <p className="text-[13px] font-semibold text-[#F1F2F4]">Not confirmed yet</p>
                          <p className="text-[11px] mt-0.5">Timeframe requested: {motifSpecs.timeframeRange}</p>
                          {flowStatus === "Tattoo Artist Assigned" && (
                            <button
                              className="mt-2 inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#E9B64F] px-3 text-[12px] font-bold text-[#172015]"
                              onClick={handleActionConfirmAppointment}
                              type="button"
                            >
                              <Calendar className="size-3.5" />
                              <span>Confirm slot</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* 3. Internal Notes (Studio only) */}
                  <section className="rounded-2xl border border-dashed border-[#90703E]/70 bg-[#14120E] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Lock className="size-4 text-[#E9B64F]" />
                        <h2 className="text-[14px] font-bold text-[#E7D8BD]">Internal Notes</h2>
                      </div>
                      <span className="rounded-full border border-[#90703E]/50 bg-[#3B2D16]/70 px-2 py-0.5 text-[11px] font-semibold text-[#E7D8BD]">
                        Studio only
                      </span>
                    </div>

                    {!isEditingNotes ? (
                      <div className="space-y-2">
                        <p className="rounded-xl border border-[#2A3034]/60 bg-[#0B0D10]/80 p-3 text-[13px] text-[#F1F2F4] leading-relaxed">
                          {internalNotes}
                        </p>
                        {!isContractClosed && (
                          <button
                            className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] font-medium text-[#E9B64F] hover:underline"
                            onClick={() => {
                              setNotesDraft(internalNotes)
                              setIsEditingNotes(true)
                            }}
                            type="button"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit note</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <textarea
                          autoFocus
                          className="min-h-[80px] w-full rounded-xl border border-[#343A3E] bg-[#0B0D10] p-2.5 text-[13px] text-white outline-none focus:border-[#E9B64F]"
                          onChange={(e) => setNotesDraft(e.target.value)}
                          value={notesDraft}
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            className="min-h-[32px] rounded-lg px-2.5 text-[12px] text-[#888F96] hover:text-white"
                            onClick={() => setIsEditingNotes(false)}
                            type="button"
                          >
                            Cancel
                          </button>
                          <button
                            className="min-h-[32px] rounded-lg bg-[#E9B64F] px-3 text-[12px] font-bold text-[#172015]"
                            onClick={handleSaveInternalNotes}
                            type="button"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* 4. Collapsed System Information */}
                  <section className="rounded-2xl border border-[#2A3034] bg-[#121920] overflow-hidden">
                    <button
                      aria-expanded={showSystemInfo}
                      className="flex min-h-[44px] w-full items-center justify-between px-5 py-3 text-left text-[13px] font-semibold text-[#B4B9BF] hover:text-[#F1F2F4]"
                      onClick={() => setShowSystemInfo((prev) => !prev)}
                      type="button"
                    >
                      <span>System information</span>
                      {showSystemInfo ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                    </button>

                    {showSystemInfo && (
                      <div className="border-t border-[#252B2E] px-5 py-4 space-y-2.5 text-[13px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#888F96]">Contract UUID</span>
                          <div className="flex items-center gap-1.5 font-mono text-[#F1F2F4]">
                            <span className="max-w-[130px] truncate">{contractUuid}</span>
                            <button
                              aria-label="Copy UUID"
                              className="text-[#888F96] hover:text-[#E9B64F]"
                              onClick={handleCopyUuid}
                              type="button"
                            >
                              <Copy className="size-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#888F96]">Contract ID</span>
                          <span className="font-mono text-[#F1F2F4]">{contractIdNumeric}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#888F96]">Lead ID</span>
                          <span className="font-mono text-[#F1F2F4]">{leadId}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#888F96]">Assigned Artist ID</span>
                          <span className="font-mono text-[#F1F2F4]">{artistId || "—"}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#888F96]">Created by</span>
                          <span className="text-[#F1F2F4]">{createdBy}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[#888F96]">Updated by</span>
                          <span className="text-[#F1F2F4]">{updatedBy}</span>
                        </div>
                      </div>
                    )}
                  </section>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>

      {/* MODALS */}
      {/* 1. Record Customer Payment Modal */}
      {showRecordPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080A]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[460px] rounded-2xl border border-[#343A3E] bg-[#121920] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="size-4 text-[#E9B64F]" />
                <span>Record Customer Payment</span>
              </h3>
              <button
                className="size-8 inline-flex items-center justify-center rounded-lg text-[#888F96] hover:text-white"
                onClick={() => setShowRecordPaymentModal(false)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px]">
              <div>
                <label className="text-[#888F96] block mb-1">Amount (€)</label>
                <input
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white font-mono text-[15px] font-bold outline-none focus:border-[#E9B64F]"
                  onChange={(e) => setPaymentFormAmount(e.target.value)}
                  type="number"
                  value={paymentFormAmount}
                />
              </div>

              <div>
                <label className="text-[#888F96] block mb-1">Milestone covered</label>
                <select
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white outline-none focus:border-[#E9B64F]"
                  onChange={(e) => setPaymentFormMilestone(e.target.value)}
                  value={paymentFormMilestone}
                >
                  <option value="Deposit">Deposit (€80.00)</option>
                  <option value="Remaining">Remaining (€549.10)</option>
                </select>
              </div>

              <div>
                <label className="text-[#888F96] block mb-1">Payment method</label>
                <select
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white outline-none focus:border-[#E9B64F]"
                  onChange={(e) => setPaymentFormMethod(e.target.value as any)}
                  value={paymentFormMethod}
                >
                  <option value="Bank transfer">Bank transfer (SEPA)</option>
                  <option value="Credit Card">Credit Card (Stripe Terminal)</option>
                  <option value="Cash">Cash (Front Desk)</option>
                  <option value="PayPal">PayPal</option>
                </select>
              </div>

              <div>
                <label className="text-[#888F96] block mb-1">Reference or receipt number</label>
                <input
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white outline-none focus:border-[#E9B64F]"
                  onChange={(e) => setPaymentFormRef(e.target.value)}
                  type="text"
                  value={paymentFormRef}
                />
              </div>

              <div>
                <label className="text-[#888F96] block mb-1">Proof upload (Optional)</label>
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#343A3E] bg-[#0B0D10] p-4 text-[#888F96]">
                  <Upload className="size-5 mb-1" />
                  <span className="text-[12px]">Drag bank statement PDF or receipt image</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#252B2E] pt-3">
              <button
                className="min-h-[36px] rounded-xl px-4 text-[13px] text-[#888F96] hover:text-white"
                onClick={() => setShowRecordPaymentModal(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="min-h-[36px] rounded-xl bg-[#E9B64F] px-4 text-[13px] font-bold text-[#172015] hover:brightness-110"
                onClick={handleRecordPaymentSubmit}
                type="button"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Send Request to More Artists Modal */}
      {showArtistPickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080A]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[520px] rounded-2xl border border-[#343A3E] bg-[#121920] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="size-4 text-[#E9B64F]" />
                <span>Send Request to Available Artists</span>
              </h3>
              <button
                className="size-8 inline-flex items-center justify-center rounded-lg text-[#888F96] hover:text-white"
                onClick={() => setShowArtistPickerModal(false)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="text-[13px] text-[#888F96]">
              Matching specialists in <strong>Berlin</strong> for <strong>Realism</strong> (Forearm, 10 × 15 cm):
            </p>

            <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
              {[
                { name: "Lucas Meyer", studio: "Berlin Mitte", match: "98% match · Realism specialist", initials: "LM" },
                { name: "Nina Vance", studio: "Berlin Kreuzberg", match: "94% match · Available Dec 1–5", initials: "NV" },
                { name: "Spencer Ink", studio: "Berlin Mitte", match: "91% match · Resident Master", initials: "SI" },
              ].map((artist) => (
                <div className="flex items-center justify-between rounded-xl border border-[#252B2E] bg-[#0F1418] p-3" key={artist.name}>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-full bg-[#1A2024] font-bold text-xs text-[#E9B64F]">
                      {artist.initials}
                    </div>
                    <div>
                      <p className="font-bold text-[13px] text-white">{artist.name}</p>
                      <p className="text-[11px] text-[#888F96]">{artist.studio} · {artist.match}</p>
                    </div>
                  </div>
                  <button
                    className="min-h-[32px] rounded-lg bg-[#E9B64F] px-3 text-[12px] font-bold text-[#172015] hover:brightness-110"
                    onClick={() => {
                      setArtistRequests((prev) => [
                        ...prev,
                        {
                          id: `req-${Date.now()}`,
                          artistName: artist.name,
                          avatarInitials: artist.initials,
                          studioLocation: artist.studio,
                          sentDate: "Just now",
                          status: "Pending",
                          remuneration: { total: 750, advance: 100, onTattooDay: 650 },
                        },
                      ])
                      setShowArtistPickerModal(false)
                      notify(`Request dispatched to ${artist.name}`)
                    }}
                    type="button"
                  >
                    Send request
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t border-[#252B2E] pt-3">
              <button
                className="min-h-[36px] rounded-xl px-4 text-[13px] text-[#888F96] hover:text-white"
                onClick={() => setShowArtistPickerModal(false)}
                type="button"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. View Terms Attached Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080A]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[560px] rounded-2xl border border-[#343A3E] bg-[#121920] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="size-4 text-[#29BA75]" />
                <span>Contract Legal Clauses</span>
              </h3>
              <button
                className="size-8 inline-flex items-center justify-center rounded-lg text-[#888F96] hover:text-white"
                onClick={() => setShowTermsModal(false)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-[13px] max-h-[360px] overflow-y-auto pr-1">
              <div className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-[#29BA75] font-bold">
                  <Check className="size-3.5" />
                  <span>Terms and Conditions (AGB)</span>
                </div>
                <p className="text-[#B4B9BF] leading-relaxed">
                  Supreme Tattoo Studio general service terms, hygiene warranty, sterilization protocols, and client conduct agreement.
                </p>
              </div>

              <div className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-[#29BA75] font-bold">
                  <Check className="size-3.5" />
                  <span>Privacy Policy & Health Declaration</span>
                </div>
                <p className="text-[#B4B9BF] leading-relaxed">
                  GDPR compliance covering storage of medical questionnaires, bloodborne pathogen risk disclosures, and reference photos.
                </p>
              </div>

              <div className="rounded-xl border border-[#252B2E] bg-[#0F1418] p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-[#29BA75] font-bold">
                  <Check className="size-3.5" />
                  <span>Right of Withdrawal & Cancellation Terms</span>
                </div>
                <p className="text-[#B4B9BF] leading-relaxed">
                  Statutory 14-day notice terms and deposit conditions for custom drafted tattoo stencils.
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#252B2E] pt-3">
              <button
                className="min-h-[36px] rounded-xl bg-[#E9B64F] px-4 text-[13px] font-bold text-[#172015]"
                onClick={() => setShowTermsModal(false)}
                type="button"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Record Payout Modal */}
      {showRecordPayoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080A]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[460px] rounded-2xl border border-[#343A3E] bg-[#121920] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#252B2E] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="size-4 text-[#E9B64F]" />
                <span>Record Artist Payout</span>
              </h3>
              <button
                className="size-8 inline-flex items-center justify-center rounded-lg text-[#888F96] hover:text-white"
                onClick={() => setShowRecordPayoutModal(false)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px]">
              <div>
                <label className="text-[#888F96] block mb-1">Artist</label>
                <input
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white"
                  disabled
                  value={acceptedArtist || "Pending"}
                />
              </div>

              <div>
                <label className="text-[#888F96] block mb-1">Payout amount (€)</label>
                <input
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white font-mono font-bold"
                  defaultValue="80.00"
                />
              </div>

              <div>
                <label className="text-[#888F96] block mb-1">Allocation / Notes</label>
                <input
                  className="w-full rounded-xl border border-[#343A3E] bg-[#0F1418] px-3 py-2 text-white"
                  defaultValue="Deposit payout · To Studio (100%)"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#252B2E] pt-3">
              <button
                className="min-h-[36px] rounded-xl px-4 text-[13px] text-[#888F96] hover:text-white"
                onClick={() => setShowRecordPayoutModal(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="min-h-[36px] rounded-xl bg-[#E9B64F] px-4 text-[13px] font-bold text-[#172015]"
                onClick={() => {
                  setShowRecordPayoutModal(false)
                  notify("Artist payout record registered")
                }}
                type="button"
              >
                Record Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. PDF Modal */}
      <ContractPdfModal
        contract={currentContractPdfModel}
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
      />
    </div>
  )
}
