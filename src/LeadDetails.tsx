import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react"
import { MessageCircle, Trash2 } from "lucide-react"
import StudioSidebar from "./StudioSidebar"
import LeadDocumentsTab, {
  type DocumentItem,
} from "./components/LeadDocumentsTab"
import DocumentPreviewModal from "./components/DocumentPreviewModal"
import UploadDocumentModal from "./components/UploadDocumentModal"
import LeadAppointmentsTab, {
  type AppointmentItem,
} from "./components/LeadAppointmentsTab"
import BookAppointmentModal from "./components/BookAppointmentModal"
import LeadTasksTab, { type TaskItem } from "./components/LeadTasksTab"
import LeadHistoryTab, { type HistoryEvent } from "./components/LeadHistoryTab"
import DesignIdeaWizard from "./components/DesignIdeaWizard"
import { artistRoster } from "./artistData"

const assetPathPrefix = "/assets"
const imgChatWallpaper = `${assetPathPrefix}/49569.png`
const imgSearch = `${assetPathPrefix}/8fa9f.svg`
const imgBell = `${assetPathPrefix}/decb9.svg`
const imgChevronDown = `${assetPathPrefix}/7746c.svg`
const imgChevronRight = `${assetPathPrefix}/a2c77.svg`
const imgPencil = `${assetPathPrefix}/c7fe1.svg`
const imgPhone = `${assetPathPrefix}/c0ad4.svg`
const imgMail = `${assetPathPrefix}/643d3.svg`
const imgCalendarDays = `${assetPathPrefix}/bdce5.svg`
const imgPlus = `${assetPathPrefix}/fc9a9.svg`
const imgPlay = `${assetPathPrefix}/cb243.svg`
const imgPaperclip = `${assetPathPrefix}/1348b.svg`
const imgSmile = `${assetPathPrefix}/2d3b8.svg`
const imgSend = `${assetPathPrefix}/93091.svg`
const imgFileText = `${assetPathPrefix}/1e10e.svg`
const imgCreditCard = `${assetPathPrefix}/104bc.svg`
const imgUsers = `${assetPathPrefix}/63f24.svg`
const imgImages = `${assetPathPrefix}/5c5e5.svg`
const imgSpencerInk = "/assets/leads/16bce.png"

type MessageItem = {
  id: string
  sender: "studio" | "client"
  text?: string
  time: string
  hasImages?: boolean
  isAudioCall?: boolean
  audioDuration?: string
  isPdf?: boolean
  pdfName?: string
  pdfSize?: string
  pdfUrl?: string
}

type LeadDetailsProps = {
  onNavigate?: (path: string) => void
}

export default function LeadDetails({ onNavigate }: LeadDetailsProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("Communication")
  const [mobileSection, setMobileSection] =
    useState<"chat" | "brief" | "actions">("chat")
  const [leadStage, setLeadStage] = useState("Design & Quote")
  const [assignedAgent, setAssignedAgent] = useState<string | null>("Spencer Ink")
  const [showAgentMenu, setShowAgentMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [toast, setToast] = useState("")
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [composerText, setComposerText] = useState("")
  const [newNoteText, setNewNoteText] = useState("")
  const [isAddingNote, setIsAddingNote] = useState(false)
  const [notesList, setNotesList] = useState([
    "Client prefers realistic composition with subtle clock details on the forearm.",
    "Budget confirmed at €2,000–€3,000. 20% deposit already received.",
  ])

  // Documents state
  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      id: "doc-1",
      title: "Tattoo Consent & Liability Waiver",
      fileName: "Consent_Waiver_Schneider.pdf",
      category: "Consent & Waiver",
      fileSize: "1.2 MB",
      uploadedAt: "Oct 12, 2026",
      status: "signed",
      signer: "Marian Schneider",
      signedAt: "Oct 12, 2026 13:35",
      format: "pdf",
    },
    {
      id: "doc-2",
      title: "Medical History & Allergy Declaration",
      fileName: "Medical_Form_Schneider.pdf",
      category: "Medical",
      fileSize: "890 KB",
      uploadedAt: "Oct 12, 2026",
      status: "signed",
      signer: "Marian Schneider",
      signedAt: "Oct 12, 2026 13:38",
      format: "pdf",
    },
    {
      id: "doc-3",
      title: "Lion Forearm Concept Stencil v2",
      fileName: "Lion_Stencil_v2_HD.png",
      category: "Design & Stencils",
      fileSize: "8.4 MB",
      uploadedAt: "Oct 14, 2026",
      status: "verified",
      format: "image",
    },
    {
      id: "doc-4",
      title: "Aftercare & Healing Agreement",
      fileName: "Aftercare_Agreement.pdf",
      category: "Consent & Waiver",
      fileSize: "620 KB",
      uploadedAt: "Oct 15, 2026",
      status: "pending",
      format: "pdf",
    },
    {
      id: "doc-5",
      title: "Photo ID Verification (Passport)",
      fileName: "ID_Passport_Schneider.jpg",
      category: "ID & Billing",
      fileSize: "3.1 MB",
      uploadedAt: "Oct 12, 2026",
      status: "verified",
      format: "image",
    },
  ])
  const chatEndRef = useRef<HTMLDivElement>(null)

  const [showUploadModal, setShowUploadModal] = useState(false)
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null)

  // Appointments state
  const [appointments, setAppointments] = useState<AppointmentItem[]>([
    {
      id: "appt-1",
      title: "Design Consultation – Lion Forearm",
      serviceType: "Consultation",
      artist: "Spencer Ink",
      date: "Tue, Oct 20, 2026",
      time: "14:00",
      duration: "1 hour",
      station: "Station A",
      status: "confirmed",
      depositStatus: "Paid – €200",
      notes:
        "Bring reference images. Discuss clock element integration and shading approach.",
    },
    {
      id: "appt-2",
      title: "Full Tattoo Session – Lion Realism",
      serviceType: "Full Session",
      artist: "Spencer Ink",
      date: "Sat, Oct 31, 2026",
      time: "10:00",
      duration: "5 hours",
      station: "Private Room",
      status: "scheduled",
      depositStatus: "Pending – €400",
      notes:
        "Client should avoid aspirin 48h prior. Stencil placement review first 30 minutes.",
    },
  ])
  const [showBookModal, setShowBookModal] = useState(false)
  const [showDesignIdeaWizard, setShowDesignIdeaWizard] = useState(false)

  // Tasks state
  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: "task-1",
      title: "Send final lion concept designs to Marian",
      description:
        "Email the 3 finalized black & grey lion concepts with clock integration options",
      priority: "high",
      status: "in-progress",
      assignee: "Spencer Ink",
      dueDate: "Oct 18, 2026",
      category: "Design",
      checklist: [
        {
          text: "Finalize concept sketch #1 (Lion profile + Roman numerals)",
          checked: true,
        },
        {
          text: "Finalize concept sketch #2 (Full face + pocket watch)",
          checked: true,
        },
        {
          text: "Finalize concept sketch #3 (Lion + compass clock)",
          checked: false,
        },
        {
          text: "Export as high-res PNG and send via WhatsApp",
          checked: false,
        },
      ],
    },
    {
      id: "task-2",
      title: "Collect remaining deposit payment",
      description:
        "Request the design approval payment of €200 from Marian before scheduling the session",
      priority: "urgent",
      status: "todo",
      assignee: "Spencer Ink",
      dueDate: "Oct 22, 2026",
      category: "Payment",
    },
    {
      id: "task-3",
      title: "Order specialized ink (Eternal Ink Neutral Grey set)",
      priority: "medium",
      status: "done",
      assignee: "Studio Admin",
      dueDate: "Oct 15, 2026",
      category: "Supplies",
    },
    {
      id: "task-4",
      title: "Prepare aftercare kit for Marian",
      description:
        "Include Hustle Butter, Saniderm bandages, and printed aftercare instructions",
      priority: "low",
      status: "todo",
      assignee: "Studio Admin",
      dueDate: "Oct 30, 2026",
      category: "Preparation",
      checklist: [
        { text: "Pack Hustle Butter Deluxe (75ml)", checked: false },
        { text: "Pack Saniderm roll (3 sheets)", checked: false },
        { text: "Print aftercare instructions card", checked: false },
      ],
    },
  ])

  // History state
  const [historyEvents] = useState<HistoryEvent[]>([
    {
      id: "h-1",
      timestamp: "Oct 12, 2026, 1:29 PM",
      type: "status",
      title: "Lead Created",
      description:
        "New lead received from Instagram Ad campaign (30% Discount Voucher). Auto-assigned to Spencer Ink.",
      actor: "System",
      metadata: { Source: "Instagram", Campaign: "Fall 30% Voucher" },
    },
    {
      id: "h-2",
      timestamp: "Oct 12, 2026, 1:35 PM",
      type: "message",
      title: "Initial Message Sent",
      description:
        "Spencer Ink sent welcome message and asked about tattoo ideas via integrated chat.",
      actor: "Spencer Ink",
    },
    {
      id: "h-3",
      timestamp: "Oct 12, 2026, 1:42 PM",
      type: "message",
      title: "Client Responded",
      description:
        "Marian Schneider requested realistic lion tattoo on right forearm with black & grey style.",
      actor: "Marian Schneider",
    },
    {
      id: "h-4",
      timestamp: "Oct 12, 2026, 1:45 PM",
      type: "call",
      title: "Consultation Call Completed",
      description:
        "12:47 min call covering design placement, sizing (30×20cm forearm), and budget range (€2,000–3,000).",
      actor: "Spencer Ink",
      metadata: { Duration: "12:47", Topics: "Design, Size, Budget" },
    },
    {
      id: "h-5",
      timestamp: "Oct 12, 2026, 2:10 PM",
      type: "document",
      title: "Consent Waiver Signed",
      description:
        "Marian Schneider digitally signed the Tattoo Consent & Liability Waiver via secure link.",
      actor: "Marian Schneider",
      metadata: {
        Document: "Consent_Waiver_Schneider.pdf",
        Method: "SMS Link",
      },
    },
    {
      id: "h-6",
      timestamp: "Oct 12, 2026, 2:15 PM",
      type: "payment",
      title: "Deposit Payment Received",
      description:
        "€200 deposit (20%) received via Stripe. Receipt generated and sent to client.",
      actor: "System",
      metadata: {
        Amount: "€200.00",
        Method: "Stripe",
        Receipt: "#REC-2026-9412",
      },
    },
    {
      id: "h-7",
      timestamp: "Oct 12, 2026, 2:20 PM",
      type: "stage",
      title: "Stage Updated: Design & Quote",
      description:
        "Lead progressed from Initial Contact to Design & Quote stage.",
      actor: "Spencer Ink",
      metadata: { From: "Initial Contact", To: "Design & Quote" },
    },
    {
      id: "h-8",
      timestamp: "Oct 14, 2026, 11:00 AM",
      type: "document",
      title: "Design Stencil Uploaded",
      description:
        "Lion Forearm Concept Stencil v2 uploaded to the lead file gallery for client review.",
      actor: "Spencer Ink",
    },
    {
      id: "h-9",
      timestamp: "Oct 15, 2026, 3:30 PM",
      type: "email",
      title: "Aftercare Form Sent",
      description:
        "Aftercare & Healing Agreement sent via email to marian.schneider@gmail.com for digital signature.",
      actor: "System",
      metadata: { Template: "Aftercare Agreement v3" },
    },
    {
      id: "h-10",
      timestamp: "Oct 18, 2026, 9:00 AM",
      type: "appointment",
      title: "Consultation Booked",
      description:
        "Design consultation appointment confirmed for Oct 20, 2026 at 14:00 – Station A.",
      actor: "Spencer Ink",
      metadata: { Date: "Oct 20, 2026", Time: "14:00", Station: "A" },
    },
    {
      id: "h-11",
      timestamp: "Oct 18, 2026, 9:05 AM",
      type: "note",
      title: "Internal Note Added",
      description:
        "Budget confirmed at €2,000–€3,000. 20% deposit already received.",
      actor: "Spencer Ink",
    },
  ])

  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: "m1",
      sender: "studio",
      text: "Hi Marian! Thanks for your interest in our studio voucher. What ideas do you have for your new tattoo?",
      time: "10:24 AM",
    },
    {
      id: "m2",
      sender: "client",
      text: "I'd like a realistic lion tattoo on my right forearm. More black and gray realism. Could you send me some examples?",
      time: "10:25 AM",
    },
    {
      id: "m3",
      sender: "studio",
      hasImages: true,
      time: "10:26 AM",
    },
    {
      id: "m4",
      sender: "studio",
      text: "Great! I'll give you a quick consultation call right away, then we can discuss design placement, size and budget. 🤗",
      time: "10:26 AM",
    },
    {
      id: "m5",
      sender: "studio",
      isAudioCall: true,
      audioDuration: "12:47 minutes · Design, size & budget",
      time: "10:39 AM",
    },
    {
      id: "m6",
      sender: "client",
      text: "Thanks for the call! Looking forward to the concept suggestions.",
      time: "10:42 AM",
    },
    {
      id: "m7",
      sender: "studio",
      isPdf: true,
      pdfName: "Example_Designs_Lion.pdf",
      pdfSize: "4.2 MB",
      time: "10:43 AM",
    },
  ])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  const handleBackToLeads = () => {
    if (onNavigate) {
      onNavigate("/leads")
    } else {
      window.location.href = "/leads"
    }
  }

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault()
    if (!composerText.trim()) return

    const newMsg: MessageItem = {
      id: `m-${Date.now()}`,
      sender: "studio",
      text: composerText.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }
    setMessages((prev) => [...prev, newMsg])
    setComposerText("")
    setToast("Message sent to Marian Schneider")
  }

  const handleSendDesignQuotePdf = (fileName: string, pdf: Blob) => {
    const pdfUrl = URL.createObjectURL(pdf)
    const sizeInKb = Math.max(1, Math.round(pdf.size / 1024))
    const newMessage: MessageItem = {
      id: `m-${Date.now()}`,
      sender: "studio",
      isPdf: true,
      pdfName: fileName,
      pdfSize: `${sizeInKb} KB`,
      pdfUrl,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }

    setMessages((previous) => [...previous, newMessage])
    setActiveTab("Communication")
    setMobileSection("chat")
    setShowDesignIdeaWizard(false)
    setToast(
      "Quote PDF added to the lead communication. WhatsApp is not connected.",
    )
  }

  const handleAddNote = () => {
    if (!newNoteText.trim()) return
    setNotesList((prev) => [newNoteText.trim(), ...prev])
    setNewNoteText("")
    setIsAddingNote(false)
    setToast("Internal note saved")
  }

  const journeySteps = [
    {
      num: 1,
      title: "Inquiry",
      subtitle: "Received",
      date: "10/12/2026",
      status: "completed",
    },
    {
      num: 2,
      title: "Initial Contact",
      subtitle: "Chat",
      date: "10/12/2026",
      status: "completed",
    },
    {
      num: 3,
      title: "Phone Call",
      subtitle: "Consultation",
      date: "10/12/2026",
      status: "completed",
    },
    {
      num: 4,
      title: "Design & Quote",
      subtitle: "In Progress",
      date: "Active",
      status: "current",
    },
    {
      num: 5,
      title: "Contract & Payment",
      subtitle: "Pending",
      date: "Due Oct 26",
      status: "upcoming",
    },
    {
      num: 6,
      title: "Artist Search",
      subtitle: "Matching",
      date: "Pending",
      status: "upcoming",
    },
    {
      num: 7,
      title: "Appointment",
      subtitle: "Confirmation",
      date: "Pending",
      status: "upcoming",
    },
    {
      num: 8,
      title: "Performed",
      subtitle: "Session",
      date: "Pending",
      status: "upcoming",
    },
    {
      num: 9,
      title: "Completed",
      subtitle: "Aftercare",
      date: "Pending",
      status: "upcoming",
    },
  ]

  const commTabs = [
    { name: "Communication", count: messages.length },
    { name: "Documents", count: documents.length },
    { name: "Appointments", count: appointments.length },
    { name: "Tasks", count: tasks.filter((t) => t.status !== "done").length },
    { name: "History", count: historyEvents.length },
  ]

  return (
    <div className="flex min-h-screen w-full bg-[#090e12] text-[#f1f2f4] antialiased">
      {/* Studio Sidebar (Desktop + Mobile drawer) */}
      <StudioSidebar
        activePage="Leads"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={(page) => {
          if (page === "Leads") handleBackToLeads()
          else if (page === "Appointments") {
            if (onNavigate) onNavigate("/appointments")
            else window.location.href = "/appointments"
          } else if (page === "Tasks") {
            if (onNavigate) onNavigate("/tasks")
            else window.location.href = "/tasks"
          } else if (page === "Tattoo Artist" || page === "Artists") {
            if (onNavigate) onNavigate("/artist")
            else window.location.href = "/artist"
          } else setToast(`${page} module selected`)
        }}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[#2a3034] bg-[#0f1418]/95 px-4 sm:px-6 backdrop-blur-md">
          {/* Mobile hamburger menu & breadcrumb */}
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

            {/* Breadcrumb Navigation */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs"
            >
              <button
                className="font-medium text-[#b4b9bf] hover:text-[#f3bf64] transition-colors flex items-center gap-1 shrink-0"
                onClick={handleBackToLeads}
                type="button"
              >
                <span>←</span>
                <span>Leads</span>
              </button>
              <span className="text-[#555f68]">/</span>
              <span className="font-semibold text-white whitespace-nowrap text-[11px] sm:text-xs">
                TS-2026-00123
              </span>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="relative hidden md:flex max-w-[380px] flex-1 mx-6">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <img alt="" className="size-3.5 opacity-60" src={imgSearch} />
            </div>
            <input
              className="h-[36px] w-full rounded-xl border border-[#2a3034] bg-[#090e12] pl-9 pr-4 text-xs text-[#f1f2f4] placeholder-[#888f96] outline-none focus:border-[#f3bf64]"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads, appointments, designs..."
              type="search"
              value={searchQuery}
            />
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3.5">
            {/* Notification Bell */}
            <button
              aria-label="Studio notifications"
              className="relative flex size-9 items-center justify-center rounded-full border border-[#2a3034] bg-[#090e12] text-[#b4b9bf] hover:border-[#4b5560] hover:text-white transition-all cursor-pointer"
              onClick={() => setToast("3 unread notifications")}
              type="button"
            >
              <img alt="" className="size-4 opacity-75" src={imgBell} />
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
                src={imgSpencerInk}
              />
              <img
                alt=""
                className="size-3 opacity-60 group-hover:opacity-100 transition-opacity hidden sm:block"
                src={imgChevronDown}
              />
            </button>
          </div>
        </header>

        {/* Lead Hero Overview Section */}
        <section className="border-b border-[#2a3034] bg-[#0d1216] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between max-w-[1600px] mx-auto">
            {/* Identity & Metadata */}
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex size-11 sm:size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2a353e] to-[#12191f] text-base font-extrabold text-[#f3bf64] border border-[#3b4752] shadow">
                MS
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
                    Marian Schneider
                    <button
                      aria-label="Edit lead name"
                      className="size-5 rounded text-[#888f96] hover:text-[#f3bf64]"
                      onClick={() => setToast("Edit lead name")}
                      type="button"
                    >
                      <img alt="" className="size-3.5" src={imgPencil} />
                    </button>
                  </h1>
                  <span className="rounded-full bg-[#123e2d] border border-[#1b5e44] px-2.5 py-0.5 text-[11px] font-bold text-[#bde3d2]">
                    Active
                  </span>

                  {/* Stage Dropdown */}
                  <select
                    aria-label="Change lead stage"
                    className="h-7 cursor-pointer rounded-lg border border-[#90703e] bg-[#3b2d16] px-2 text-xs font-semibold text-[#e7d8bd] outline-none"
                    onChange={(e) => {
                      setLeadStage(e.target.value)
                      setToast(`Stage updated to ${e.target.value}`)
                    }}
                    value={leadStage}
                  >
                    <option>Inquiry</option>
                    <option>Initial Contact</option>
                    <option>Consultation & Design</option>
                    <option>Design & Quote</option>
                    <option>Contract & Payment</option>
                    <option>Completed</option>
                  </select>
                </div>

                <p className="mt-1 text-xs text-[#888f96]">
                  Source:{" "}
                  <strong className="text-[#b4b9bf]">
                    Instagram Ad (30% Discount)
                  </strong>{" "}
                  · Received: Oct 12, 2026, 1:29 PM
                </p>
              </div>
            </div>

            {/* Quick Contact & Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                className="flex items-center gap-1.5 rounded-lg border border-[#52575b] bg-[#171d21] px-3.5 py-2 text-xs font-semibold text-[#b4b9bf] hover:border-[#f3bf64] hover:text-white transition-colors"
                href="tel:+4917612345678"
                onClick={() => setToast("Initiating phone call...")}
              >
                <img alt="" className="size-3.5" src={imgPhone} />
                <span>Call</span>
              </a>

              <button
                className="flex items-center gap-1.5 rounded-lg border border-[#25d366]/40 bg-[#25d366]/10 px-3.5 py-2 text-xs font-semibold text-[#25d366] hover:bg-[#25d366]/20 transition-colors"
                onClick={() => setToast("Opening WhatsApp chat...")}
                type="button"
              >
                <span>💬 WhatsApp</span>
              </button>

              <a
                className="flex items-center gap-1.5 rounded-lg border border-[#52575b] bg-[#171d21] px-3.5 py-2 text-xs font-semibold text-[#b4b9bf] hover:border-[#f3bf64] hover:text-white transition-colors"
                href="mailto:marian.schneider@gmail.com"
                onClick={() => setToast("Opening email composer...")}
              >
                <img alt="" className="size-3.5" src={imgMail} />
                <span>Email</span>
              </a>

              <div className="relative">
                {assignedAgent ? (
                  <div className="flex items-center gap-2 rounded-xl border border-[#6d5632] bg-gradient-to-r from-[#302414] to-[#1a1b18] py-1.5 pl-2 pr-1.5 shadow-[0_0_18px_rgba(243,191,100,0.08)]">
                    <span className="flex size-8 items-center justify-center rounded-lg border border-[#8b7044] bg-[#3b2d16] text-[10px] font-extrabold tracking-wide text-[#f3bf64]">
                      {assignedAgent
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    <span className="flex flex-col pr-1 leading-tight">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#b7ab91]">
                        Assigned agent
                      </span>
                      <span className="mt-0.5 text-xs font-bold text-[#f1f2f4]">
                        {assignedAgent}
                      </span>
                    </span>
                    <button
                      aria-label={`Remove assigned agent ${assignedAgent}`}
                      className="ml-1 flex size-8 items-center justify-center rounded-lg border border-transparent text-[#888f96] transition-colors hover:border-[#713b3d] hover:bg-[#351d20] hover:text-[#f08b8b]"
                      onClick={() => {
                        setAssignedAgent(null)
                        setShowAgentMenu(false)
                        setToast("Agent assignment removed")
                      }}
                      title="Remove agent"
                      type="button"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    aria-expanded={showAgentMenu}
                    aria-haspopup="menu"
                    className="flex items-center gap-1.5 rounded-lg border border-dashed border-[#6d5632] bg-[#1a1b18] px-3.5 py-2 text-xs font-semibold text-[#f3bf64] transition-colors hover:border-[#f3bf64] hover:bg-[#302414]"
                    onClick={() => setShowAgentMenu((open) => !open)}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgUsers} />
                    <span>Assign agent</span>
                    <img alt="" className="size-3 opacity-70" src={imgChevronDown} />
                  </button>
                )}
                {!assignedAgent && showAgentMenu && (
                  <div
                    className="absolute right-0 z-30 mt-2 w-56 rounded-xl border border-[#2a3034] bg-[#0f1418] p-1.5 shadow-xl"
                    role="menu"
                  >
                    <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#888f96]">
                      Choose an agent
                    </p>
                    {["Spencer Ink", ...artistRoster]
                      .filter((artist, index, artists) => artists.indexOf(artist) === index)
                      .map((artist) => (
                        <button
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[#b4b9bf] transition-colors hover:bg-[#171d21] hover:text-white"
                          key={artist}
                          onClick={() => {
                            setAssignedAgent(artist)
                            setShowAgentMenu(false)
                            setToast(`Assigned ${artist} as this lead's agent`)
                          }}
                          role="menuitem"
                          type="button"
                        >
                          {artist}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              <button
                className="flex items-center gap-1.5 rounded-lg bg-[#f3bf64] px-3.5 py-2 text-xs font-bold text-[#172015] shadow-lg hover:brightness-105 transition-all"
                onClick={() => setToast("Appointment scheduler opened")}
                type="button"
              >
                <img alt="" className="size-3.5" src={imgCalendarDays} />
                <span>Appointment</span>
              </button>

              <button
                aria-label="More options"
                className="flex size-9 items-center justify-center rounded-lg border border-[#52575b] bg-[#171d21] text-[#b4b9bf] hover:text-white"
                onClick={() => setToast("More lead options")}
                type="button"
              >
                ···
              </button>
            </div>
          </div>

          {/* 9-Stage Lead Journey Progress Track (Horizontally scrollable on mobile/tablet) */}
          <div className="mt-5 pt-4 border-t border-[#22292f] overflow-x-auto no-scrollbar">
            <div className="flex items-center justify-between min-w-[880px] gap-2 px-1">
              {journeySteps.map((step, idx) => {
                const isCompleted = step.status === "completed"
                const isCurrent = step.status === "current"

                return (
                  <div
                    className="flex flex-1 flex-col items-center text-center relative group cursor-pointer"
                    key={step.num}
                    onClick={() => setToast(`Stage ${step.num}: ${step.title}`)}
                  >
                    {/* Progress Connecting Line */}
                    {idx > 0 && (
                      <div
                        className={`absolute top-3 right-1/2 w-full h-0.5 -z-0 ${
                          isCompleted || isCurrent
                            ? "bg-[#29ba75]"
                            : "bg-[#252d33]"
                        }`}
                      />
                    )}

                    {/* Step Circle */}
                    <div
                      className={`relative z-10 flex size-6 sm:size-7 items-center justify-center rounded-full text-xs font-bold transition-transform group-hover:scale-110 ${
                        isCompleted
                          ? "bg-[#29ba75] text-white shadow-md shadow-[#29ba75]/20"
                          : isCurrent
                            ? "bg-[#f3bf64] text-[#172015] ring-4 ring-[#f3bf64]/20 shadow-lg"
                            : "bg-[#182126] border border-[#313c44] text-[#888f96]"
                      }`}
                    >
                      {isCompleted ? "✓" : step.num}
                    </div>

                    {/* Step Title & Subtitle */}
                    <p
                      className={`mt-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap ${
                        isCurrent
                          ? "text-[#f3bf64]"
                          : isCompleted
                            ? "text-[#f1f2f4]"
                            : "text-[#888f96]"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[10px] text-[#888f96] whitespace-nowrap">
                      {step.subtitle}
                    </p>
                    <p className="text-[9px] text-[#666e75]">{step.date}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Mobile Section Switcher Tabs (<md screens) */}
        <div className="flex md:hidden border-b border-[#2a3034] bg-[#0c1115] px-4">
          <button
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors ${
              mobileSection === "chat"
                ? "border-[#f3bf64] text-[#f3bf64]"
                : "border-transparent text-[#888f96]"
            }`}
            onClick={() => setMobileSection("chat")}
            type="button"
          >
            💬 Communication
          </button>
          <button
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors ${
              mobileSection === "brief"
                ? "border-[#f3bf64] text-[#f3bf64]"
                : "border-transparent text-[#888f96]"
            }`}
            onClick={() => setMobileSection("brief")}
            type="button"
          >
            📋 Tattoo Brief
          </button>
          <button
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors ${
              mobileSection === "actions"
                ? "border-[#f3bf64] text-[#f3bf64]"
                : "border-transparent text-[#888f96]"
            }`}
            onClick={() => setMobileSection("actions")}
            type="button"
          >
            ⚡ Actions & Files
          </button>
        </div>

        {/* Main 3-Column Workspace (Responsive Desktop 3-col / Tablet 2-col / Mobile Tabbed) */}
        <main className="flex-1 p-3 sm:p-5 lg:p-6 max-w-[1680px] w-full mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: Client Data, Tattoo Inquiry, Payment Milestones, Notes */}
            <div
              className={`md:col-span-5 xl:col-span-3 flex flex-col gap-4 ${
                mobileSection === "brief" ? "block" : "hidden md:flex"
              }`}
            >
              {/* Client Data Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>👤</span>
                    <span>Client Data</span>
                  </h2>
                  <button
                    aria-label="Edit client data"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setToast("Edit client data")}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPencil} />
                  </button>
                </div>
                <dl className="mt-3 divide-y divide-[#22292f] text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Name</dt>
                    <dd className="font-semibold text-white">
                      Marian Schneider
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Phone</dt>
                    <dd className="font-medium text-[#b4b9bf]">
                      +49 176 12345678
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Email</dt>
                    <dd className="font-medium text-[#b4b9bf] truncate max-w-[170px]">
                      marian.schneider@gmail.com
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Region</dt>
                    <dd className="font-medium text-white">
                      Bielefeld, Germany
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Source</dt>
                    <dd className="font-semibold text-[#f3bf64]">
                      Instagram (30% Coupon)
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Tattoo Inquiry Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🎨</span>
                    <span>Tattoo Inquiry</span>
                  </h2>
                  <button
                    aria-label="Edit tattoo inquiry"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setToast("Edit tattoo inquiry")}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPencil} />
                  </button>
                </div>
                <dl className="mt-3 divide-y divide-[#22292f] text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Design</dt>
                    <dd className="font-bold text-[#f3bf64]">
                      Lion Head with Clock
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Style</dt>
                    <dd className="font-medium text-white">
                      Realistic / Black & Grey
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Size</dt>
                    <dd className="font-medium text-[#b4b9bf]">
                      30 × 20 cm (Forearm)
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Placement</dt>
                    <dd className="font-medium text-white">Forearm (right)</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Preferred Date</dt>
                    <dd className="font-medium text-[#b4b9bf]">
                      October 2026 (flexible)
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-[#888f96]">Budget</dt>
                    <dd className="font-bold text-white">€2,000–3,000</dd>
                  </div>
                </dl>
              </section>

              {/* Payment Status Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>💳</span>
                    <span>Payment Status</span>
                  </h2>
                  <button
                    aria-label="Add payment milestone"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setToast("Add milestone opened")}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPlus} />
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between rounded-xl bg-[#141b21] p-2.5 border border-[#222b32]">
                    <div>
                      <p className="text-xs font-bold text-white">
                        Deposit (20%)
                      </p>
                      <p className="text-[10px] text-[#888f96]">
                        €200.00 · Oct 12, 2026
                      </p>
                    </div>
                    <span className="rounded-full bg-[#123d2e] px-2.5 py-0.5 text-[10px] font-bold text-[#3ccb86]">
                      Paid
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#141b21] p-2.5 border border-[#222b32]">
                    <div>
                      <p className="text-xs font-bold text-white">
                        Design Approval (20%)
                      </p>
                      <p className="text-[10px] text-[#888f96]">
                        €200.00 · Due Oct 26
                      </p>
                    </div>
                    <span className="rounded-full bg-[#3d2d12] px-2.5 py-0.5 text-[10px] font-bold text-[#f3bf64]">
                      Open
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#141b21] p-2.5 border border-[#222b32]">
                    <div>
                      <p className="text-xs font-bold text-white">
                        At Session (60%)
                      </p>
                      <p className="text-[10px] text-[#888f96]">
                        €600.00 · At studio
                      </p>
                    </div>
                    <span className="rounded-full bg-[#262f37] px-2.5 py-0.5 text-[10px] font-bold text-[#888f96]">
                      Open
                    </span>
                  </div>
                </div>
              </section>

              {/* Notes Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📝</span>
                    <span>Studio Notes</span>
                  </h2>
                  <button
                    aria-label="Add note"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setIsAddingNote(!isAddingNote)}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPlus} />
                  </button>
                </div>

                {isAddingNote && (
                  <div className="mt-3 flex flex-col gap-2">
                    <textarea
                      autoFocus
                      className="h-20 w-full resize-none rounded-xl border border-[#343a3e] bg-[#12181d] p-2.5 text-xs text-white placeholder-[#666e75] outline-none focus:border-[#f3bf64]"
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Type a team note..."
                      value={newNoteText}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        className="rounded-lg px-2.5 py-1 text-xs text-[#888f96] hover:text-white"
                        onClick={() => setIsAddingNote(false)}
                        type="button"
                      >
                        Cancel
                      </button>
                      <button
                        className="rounded-lg bg-[#f3bf64] px-3 py-1 text-xs font-bold text-[#172015]"
                        onClick={handleAddNote}
                        type="button"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-3 flex flex-col gap-2">
                  {notesList.map((note, index) => (
                    <div
                      className="rounded-xl border border-[#252d33] bg-[#12181d] p-2.5 text-xs text-[#b4b9bf] leading-relaxed"
                      key={index}
                    >
                      {note}
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* CENTER COLUMN: Communication Tabs, Chat History, Audio Player, References, Message Composer */}
            <div
              className={`md:col-span-7 xl:col-span-6 flex flex-col rounded-2xl border border-[#2a3034] bg-[#0f1418] shadow-2xl overflow-hidden ${
                mobileSection === "chat" ? "block" : "hidden md:flex"
              }`}
            >
              {/* Communication Tabs */}
              <div className="border-b border-[#2a3034] bg-[#12181d] overflow-x-auto no-scrollbar">
                <div className="flex min-w-max px-2">
                  {commTabs.map((tab) => {
                    const isSelected = activeTab === tab.name
                    return (
                      <button
                        className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold transition-colors border-b-2 ${
                          isSelected
                            ? "border-[#f3bf64] text-[#f3bf64]"
                            : "border-transparent text-[#888f96] hover:text-[#b4b9bf]"
                        }`}
                        key={tab.name}
                        onClick={() => setActiveTab(tab.name)}
                        type="button"
                      >
                        <span>{tab.name}</span>
                        {tab.count !== undefined && (
                          <span
                            className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                              isSelected
                                ? "bg-[#302414] text-[#f3bf64]"
                                : "bg-[#1f272e] text-[#888f96]"
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Tab Content Area */}
              {activeTab === "Communication" && (
                <>
                  <div className="flex items-center justify-between border-b border-[#252b2e] bg-[#0f1716] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#123e2d] text-[#75d9b3]">
                        <MessageCircle aria-hidden="true" size={14} />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold text-[#d8dbdd]">
                          WhatsApp conversation
                        </p>
                        <p className="text-[8px] text-[#888f96]">
                          Marian Schneider
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#90703e]/35 bg-[#3b2d16]/35 px-2 py-1 text-[8px] font-medium text-[#f3bf64]">
                      Preview · not connected
                    </span>
                  </div>
                  {/* Chat View Area (with subtle textured dark wallpaper) */}
                  <div
                    className="relative flex-1 flex flex-col p-4 sm:p-5 overflow-y-auto min-h-[460px] max-h-[640px] space-y-4"
                    style={{
                      backgroundColor: "#0d1317",
                      backgroundImage: `radial-gradient(circle at 50% 50%, rgba(243,191,100,0.03) 0%, transparent 80%)`,
                    }}
                  >
                    {/* Date Divider */}
                    <div className="flex justify-center">
                      <span className="rounded-full border border-[#2a3034] bg-[#161d23]/80 px-3 py-1 text-[10px] font-semibold text-[#888f96]">
                        October 12, 2026
                      </span>
                    </div>

                    {/* Messages stream */}
                    {messages.map((msg) => {
                      if (msg.sender === "studio") {
                        return (
                          <div
                            className="flex items-start gap-2.5 max-w-[90%] sm:max-w-[80%]"
                            key={msg.id}
                          >
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1f2830] text-[10px] font-bold text-[#f3bf64] border border-[#2d3945]">
                              TS
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <span className="text-[10px] font-bold text-[#888f96]">
                                Tattoo Society
                              </span>

                              {msg.text && (
                                <div className="rounded-2xl rounded-tl-sm bg-[#182128] border border-[#28323a] p-3 text-xs text-[#f1f2f4] leading-relaxed shadow">
                                  <p>{msg.text}</p>
                                  <span className="mt-1 block text-right text-[9px] text-[#666e75]">
                                    {msg.time}
                                  </span>
                                </div>
                              )}

                              {/* Reference Designs Grid */}
                              {msg.hasImages && (
                                <div className="rounded-2xl rounded-tl-sm bg-[#182128] border border-[#28323a] p-3 shadow">
                                  <p className="text-xs font-semibold text-[#f1f2f4] mb-2">
                                    4 Lion Realism Concept References
                                  </p>
                                  <div className="grid grid-cols-4 gap-2">
                                    {[1, 2, 3, 4].map((num) => (
                                      <div
                                        className="relative aspect-square rounded-lg overflow-hidden border border-[#3b4752] bg-[#11161b] cursor-pointer group"
                                        key={num}
                                        onClick={() =>
                                          setToast(
                                            `Expanded reference image #${num}`,
                                          )
                                        }
                                      >
                                        <img
                                          alt={`Lion concept ${num}`}
                                          className="size-full object-cover transition-transform group-hover:scale-105"
                                          src={imgChatWallpaper}
                                        />
                                        {num === 4 && (
                                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center font-bold text-xs text-white">
                                            +3
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                  <span className="mt-1.5 block text-right text-[9px] text-[#666e75]">
                                    {msg.time}
                                  </span>
                                </div>
                              )}

                              {/* Outgoing Consultation Call Card */}
                              {msg.isAudioCall && (
                                <div className="rounded-2xl rounded-tl-sm bg-[#182128] border border-[#28323a] p-3 shadow flex items-center justify-between gap-3 min-w-[260px]">
                                  <div className="flex items-center gap-3">
                                    <button
                                      aria-label={
                                        isPlayingAudio
                                          ? "Pause call recording"
                                          : "Play call recording"
                                      }
                                      className="flex size-9 items-center justify-center rounded-full bg-[#29ba75] text-white hover:brightness-110 shadow"
                                      onClick={() => {
                                        setIsPlayingAudio(!isPlayingAudio)
                                        setToast(
                                          isPlayingAudio
                                            ? "Audio paused"
                                            : "Playing consultation recording (12:47)...",
                                        )
                                      }}
                                      type="button"
                                    >
                                      {isPlayingAudio ? "⏸" : "▶"}
                                    </button>
                                    <div>
                                      <p className="text-xs font-bold text-white">
                                        Outgoing call
                                      </p>
                                      <p className="text-[10px] text-[#888f96]">
                                        {msg.audioDuration}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-[9px] text-[#666e75]">
                                    {msg.time}
                                  </span>
                                </div>
                              )}

                              {/* PDF Attachment Card */}
                              {msg.isPdf && (
                                <a
                                  className="rounded-2xl rounded-tl-sm bg-[#182128] border border-[#28323a] p-3 shadow flex items-center gap-3 cursor-pointer hover:border-[#f3bf64] transition-colors"
                                  download={msg.pdfName}
                                  href={msg.pdfUrl ?? "#"}
                                  onClick={(event) => {
                                    if (!msg.pdfUrl) {
                                      event.preventDefault()
                                      setToast(
                                        `PDF download unavailable for ${msg.pdfName}.`,
                                      )
                                    }
                                  }}
                                >
                                  <div className="flex size-9 items-center justify-center rounded-lg bg-[#ef4444]/20 text-[#ef4444] font-bold text-xs">
                                    PDF
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-bold text-white">
                                      {msg.pdfName}
                                    </p>
                                    <p className="text-[10px] text-[#888f96]">
                                      {msg.pdfSize}
                                    </p>
                                  </div>
                                  <span className="text-[9px] text-[#666e75]">
                                    {msg.time}
                                  </span>
                                </a>
                              )}
                            </div>
                          </div>
                        )
                      }

                      // Client Message
                      return (
                        <div
                          className="flex flex-col items-end max-w-[90%] sm:max-w-[80%] ml-auto"
                          key={msg.id}
                        >
                          <span className="text-[10px] font-bold text-[#888f96] mb-1">
                            Marian Schneider
                          </span>
                          <div className="rounded-2xl rounded-tr-sm bg-[#123e2d] border border-[#1d5c43] p-3 text-xs text-[#e7f7ef] leading-relaxed shadow">
                            <p>{msg.text}</p>
                            <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-[#78c7a3]">
                              <span>{msg.time}</span>
                              <span>✓✓</span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Message Composer Bar */}
                  <form
                    className="flex items-center gap-2 border-t border-[#2a3034] bg-[#0c1115] p-3"
                    onSubmit={handleSendMessage}
                  >
                    <button
                      aria-label="Attach file"
                      className="flex size-9 items-center justify-center rounded-xl text-[#888f96] hover:bg-[#1a2228] hover:text-white"
                      onClick={() => setToast("File attachment dialog opened")}
                      type="button"
                    >
                      <img alt="" className="size-4" src={imgPaperclip} />
                    </button>

                    <button
                      aria-label="Add emoji"
                      className="flex size-9 items-center justify-center rounded-xl text-[#888f96] hover:bg-[#1a2228] hover:text-white"
                      onClick={() => setToast("Emoji picker")}
                      type="button"
                    >
                      <img alt="" className="size-4" src={imgSmile} />
                    </button>

                    <input
                      className="h-10 flex-1 rounded-xl border border-[#2a3034] bg-[#141b21] px-4 text-xs text-white placeholder-[#888f96] outline-none focus:border-[#f3bf64]"
                      onChange={(e) => setComposerText(e.target.value)}
                      placeholder="Write a message to Marian..."
                      type="text"
                      value={composerText}
                    />

                    <button
                      aria-label="Send message"
                      className="flex size-10 items-center justify-center rounded-xl bg-[#29ba75] text-white hover:brightness-110 disabled:opacity-50 transition-all shadow"
                      disabled={!composerText.trim()}
                      type="submit"
                    >
                      <img alt="" className="size-4" src={imgSend} />
                    </button>
                  </form>
                </>
              )}

              {/* Documents Tab */}
              {activeTab === "Documents" && (
                <LeadDocumentsTab
                  documents={documents}
                  onOpenUpload={() => setShowUploadModal(true)}
                  onPreview={(doc) => setPreviewDoc(doc)}
                  onDelete={(id) =>
                    setDocuments((prev) => prev.filter((d) => d.id !== id))
                  }
                  onToast={setToast}
                />
              )}

              {/* Appointments Tab */}
              {activeTab === "Appointments" && (
                <LeadAppointmentsTab
                  appointments={appointments}
                  onOpenBookModal={() => setShowBookModal(true)}
                  onUpdateStatus={(id, newStatus) =>
                    setAppointments((prev) =>
                      prev.map((a) =>
                        a.id === id ? { ...a, status: newStatus } : a,
                      ),
                    )
                  }
                  onToast={setToast}
                />
              )}

              {/* Tasks Tab */}
              {activeTab === "Tasks" && (
                <LeadTasksTab
                  tasks={tasks}
                  onAddTask={(task) => setTasks((prev) => [task, ...prev])}
                  onToggleStatus={(id, status) =>
                    setTasks((prev) =>
                      prev.map((t) => (t.id === id ? { ...t, status } : t)),
                    )
                  }
                  onToggleChecklistItem={(taskId, idx) =>
                    setTasks((prev) =>
                      prev.map((t) => {
                        if (t.id !== taskId || !t.checklist) return t
                        const updated = [...t.checklist]
                        updated[idx] = {
                          ...updated[idx],
                          checked: !updated[idx].checked,
                        }
                        return { ...t, checklist: updated }
                      }),
                    )
                  }
                  onToast={setToast}
                />
              )}

              {/* History Tab */}
              {activeTab === "History" && (
                <LeadHistoryTab events={historyEvents} onToast={setToast} />
              )}
            </div>

            {/* RIGHT COLUMN: Quick Actions, Reference Designs Gallery, Appointment, Contract */}
            <div
              className={`md:col-span-12 xl:col-span-3 flex flex-col gap-4 ${
                mobileSection === "actions" ? "flex" : "hidden md:flex"
              }`}
            >
              {/* Quick Actions Panel */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <h2 className="text-sm font-bold text-white pb-3 border-b border-[#252b2e]">
                  Quick Actions
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    className="flex flex-col items-start rounded-xl border border-[#2a343d] bg-[#141c22] p-2.5 text-left hover:border-[#f3bf64] hover:bg-[#19232b] transition-all"
                    onClick={() =>
                      setToast("Capture client details form opened")
                    }
                    type="button"
                  >
                    <span className="text-base mb-1">📋</span>
                    <strong className="text-[11px] font-bold text-white">
                      Client Details
                    </strong>
                    <span className="text-[9px] text-[#888f96]">Capture</span>
                  </button>

                  <button
                    className="flex flex-col items-start rounded-xl border border-[#2a343d] bg-[#141c22] p-2.5 text-left hover:border-[#f3bf64] hover:bg-[#19232b] transition-all"
                    onClick={() => setShowDesignIdeaWizard(true)}
                    type="button"
                  >
                    <span className="text-base mb-1">✨</span>
                    <strong className="text-[11px] font-bold text-white">
                      Design Idea with AI
                    </strong>
                    <span className="text-[9px] text-[#888f96]">
                      Guided design brief
                    </span>
                  </button>

                  <button
                    className="flex flex-col items-start rounded-xl border border-[#2a343d] bg-[#141c22] p-2.5 text-left hover:border-[#f3bf64] hover:bg-[#19232b] transition-all"
                    onClick={() => setToast("Quote & contract builder")}
                    type="button"
                  >
                    <span className="text-base mb-1">📄</span>
                    <strong className="text-[11px] font-bold text-white">
                      Quote / Contract
                    </strong>
                    <span className="text-[9px] text-[#888f96]">
                      Create draft
                    </span>
                  </button>

                  <button
                    className="flex flex-col items-start rounded-xl border border-[#2a343d] bg-[#141c22] p-2.5 text-left hover:border-[#f3bf64] hover:bg-[#19232b] transition-all"
                    onClick={() => setToast("Payment plan manager")}
                    type="button"
                  >
                    <span className="text-base mb-1">💳</span>
                    <strong className="text-[11px] font-bold text-white">
                      Payment Plan
                    </strong>
                    <span className="text-[9px] text-[#888f96]">Manage</span>
                  </button>

                  <button
                    className="flex flex-col items-start rounded-xl border border-[#2a343d] bg-[#141c22] p-2.5 text-left hover:border-[#f3bf64] hover:bg-[#19232b] transition-all"
                    onClick={() => setToast("Artist matcher opened")}
                    type="button"
                  >
                    <span className="text-base mb-1">👨‍🎨</span>
                    <strong className="text-[11px] font-bold text-white">
                      Match Artist
                    </strong>
                    <span className="text-[9px] text-[#888f96]">
                      Find specialist
                    </span>
                  </button>

                  <button
                    className="flex flex-col items-start rounded-xl border border-[#2a343d] bg-[#141c22] p-2.5 text-left hover:border-[#f3bf64] hover:bg-[#19232b] transition-all"
                    onClick={() => setToast("Calendar scheduler opened")}
                    type="button"
                  >
                    <span className="text-base mb-1">📅</span>
                    <strong className="text-[11px] font-bold text-white">
                      Schedule
                    </strong>
                    <span className="text-[9px] text-[#888f96]">
                      Book session
                    </span>
                  </button>
                </div>
              </section>

              {/* Designs Gallery Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🖼️</span>
                    <span>Designs</span>
                  </h2>
                  <button
                    aria-label="Edit designs"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setToast("Manage design gallery")}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPencil} />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((num) => (
                    <div
                      className="relative aspect-square rounded-lg overflow-hidden border border-[#3b4752] bg-[#11161b] cursor-pointer group"
                      key={num}
                      onClick={() => setToast(`Expanded gallery image #${num}`)}
                    >
                      <img
                        alt={`Design thumbnail ${num}`}
                        className="size-full object-cover transition-transform group-hover:scale-110"
                        src={imgChatWallpaper}
                      />
                      {num === 4 && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center font-bold text-xs text-white">
                          +3
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  className="mt-3 w-full rounded-xl border border-[#343a3e] bg-[#141c22] py-2 text-xs font-semibold text-[#b4b9bf] hover:border-[#f3bf64] hover:text-white transition-colors"
                  onClick={() =>
                    setToast("Opening full reference design gallery...")
                  }
                  type="button"
                >
                  Open designs (7)
                </button>
              </section>

              {/* Appointments Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📅</span>
                    <span>Appointments</span>
                  </h2>
                  <button
                    aria-label="Add appointment"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setToast("Add appointment")}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPlus} />
                  </button>
                </div>
                <p className="mt-3 text-xs text-[#888f96]">
                  No appointment confirmed yet. Waiting for final design
                  approval.
                </p>
                <button
                  className="mt-3 w-full rounded-xl bg-[#252d34] py-2 text-xs font-semibold text-white hover:bg-[#343f49] transition-colors"
                  onClick={() => setToast("Appointment calendar opened")}
                  type="button"
                >
                  Schedule appointment
                </button>
              </section>

              {/* Contract Card */}
              <section className="rounded-2xl border border-[#2a3034] bg-[#0f1418] p-4 shadow-lg">
                <div className="flex items-center justify-between pb-3 border-b border-[#252b2e]">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📜</span>
                    <span>Contract</span>
                  </h2>
                  <button
                    aria-label="Edit contract"
                    className="size-6 flex items-center justify-center rounded text-[#888f96] hover:text-[#f3bf64]"
                    onClick={() => setToast("Contract settings")}
                    type="button"
                  >
                    <img alt="" className="size-3.5" src={imgPencil} />
                  </button>
                </div>
                <p className="mt-3 text-xs text-[#888f96]">
                  No contract generated yet.
                </p>
                <button
                  className="mt-3 w-full rounded-xl border border-[#343a3e] bg-[#141c22] py-2 text-xs font-semibold text-[#b4b9bf] hover:border-[#f3bf64] hover:text-white transition-colors"
                  onClick={() => setToast("Contract creation wizard opened")}
                  type="button"
                >
                  Create contract
                </button>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <UploadDocumentModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={(doc) => setDocuments((prev) => [doc, ...prev])}
        onToast={setToast}
      />

      <DocumentPreviewModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
        onToast={setToast}
      />

      <BookAppointmentModal
        isOpen={showBookModal}
        onClose={() => setShowBookModal(false)}
        onBook={(appt) => setAppointments((prev) => [appt, ...prev])}
        onToast={setToast}
      />

      {showDesignIdeaWizard && (
        <DesignIdeaWizard
          leadName="Marian Schneider"
          onClose={() => setShowDesignIdeaWizard(false)}
          onSendQuotePdf={handleSendDesignQuotePdf}
        />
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
