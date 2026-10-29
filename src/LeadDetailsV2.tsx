import { FormEvent, ReactNode, useMemo, useState } from "react"

const assets = "/assets"

const icons = {
  appointment: `${assets}/bdce5.svg`,
  contract: `${assets}/1e10e.svg`,
  customers: `${assets}/63f24.svg`,
  designs: `${assets}/725f7.svg`,
  gallery: `${assets}/5c5e5.svg`,
  leads: `${assets}/98f4b.svg`,
  mail: `${assets}/643d3.svg`,
  payments: `${assets}/10f76.svg`,
  phone: `${assets}/c0ad4.svg`,
  search: `${assets}/8fa9f.svg`,
  send: `${assets}/93091.svg`,
  settings: `${assets}/06e2b.svg`,
  tasks: `${assets}/b1952.svg`,
  users: `${assets}/0af50.svg`,
}

const navItems = [
  ["Leads", icons.leads],
  ["Customers", icons.customers],
  ["Tattoo Artists", icons.users],
  ["Inquiries", icons.customers],
  ["Appointments", icons.appointment],
  ["Contracts", icons.contract],
  ["Payments", icons.payments],
  ["Tasks", icons.tasks],
  ["Gallery", icons.designs],
  ["Settings", icons.settings],
]

const progress = [
  ["Inquiry", "Complete"],
  ["Contact", "Complete"],
  ["Consultation", "Complete"],
  ["Design & Quote", "Current"],
  ["Contract", "Next"],
  ["Artist", "Pending"],
  ["Appointment", "Pending"],
  ["Performed", "Pending"],
  ["Completed", "Pending"],
]

// ─── Types ────────────────────────────────────────────────────────────────────

type DocStatus = "signed" | "pending" | "verified" | "draft"
type DocFormat = "pdf" | "image" | "doc"
type DocCategory = "Consent & Waiver" | "Medical" | "Design & Stencils" | "ID & Billing"

type Doc = {
  id: string
  title: string
  file: string
  category: DocCategory
  size: string
  uploaded: string
  status: DocStatus
  format: DocFormat
  signer?: string
  signedAt?: string
}

type ApptStatus = "confirmed" | "scheduled" | "completed" | "cancelled"
type ServiceType = "Full Session" | "Half Session" | "Consultation" | "Touch-Up"

type Appt = {
  id: string
  title: string
  service: ServiceType
  artist: string
  date: string
  time: string
  duration: string
  station: string
  status: ApptStatus
  deposit: string
  notes?: string
}

type Priority = "urgent" | "high" | "medium" | "low"
type TaskStatus = "todo" | "in-progress" | "done" | "blocked"

type Task = {
  id: string
  title: string
  description?: string
  priority: Priority
  status: TaskStatus
  assignee: string
  due: string
  category: string
  checklist?: { text: string; done: boolean }[]
}

type EventType =
  | "status"
  | "email"
  | "call"
  | "note"
  | "document"
  | "payment"
  | "appointment"
  | "message"
  | "stage"

type HistEvent = {
  id: string
  ts: string
  type: EventType
  title: string
  desc: string
  actor: string
  meta?: Record<string, string>
}

// ─── Shared Sub-components ────────────────────────────────────────────────────

type ButtonProps = {
  children: ReactNode
  icon?: string
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost"
}

function Button({ children, icon, onClick, variant = "secondary" }: ButtonProps) {
  return (
    <button className={`v2-button v2-button--${variant}`} onClick={onClick} type="button">
      {icon && <img alt="" src={icon} />}
      <span>{children}</span>
    </button>
  )
}

function Panel({
  action,
  children,
  eyebrow,
  title,
}: {
  action?: ReactNode
  children: ReactNode
  eyebrow?: string
  title: string
}) {
  return (
    <section className="v2-panel">
      <header className="v2-panel__header">
        <div>
          {eyebrow && <p className="v2-eyebrow">{eyebrow}</p>}
          <h2>{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="v2-detail-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

// ─── Modal wrapper ────────────────────────────────────────────────────────────

function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div
      className="v2-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="v2-modal">{children}</div>
    </div>
  )
}

// ─── Status/priority helpers ──────────────────────────────────────────────────

const priorityLabel: Record<Priority, string> = {
  urgent: "🔴 Urgent",
  high: "🟠 High",
  medium: "🔵 Medium",
  low: "🟢 Low",
}

const eventIcon: Record<EventType, string> = {
  status: "🔄",
  email: "📧",
  call: "📞",
  note: "📝",
  document: "📄",
  payment: "💳",
  appointment: "📅",
  message: "💬",
  stage: "🎯",
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_DOCS: Doc[] = [
  {
    id: "d1",
    title: "Tattoo Consent & Liability Waiver",
    file: "Consent_Waiver_Schneider.pdf",
    category: "Consent & Waiver",
    size: "1.2 MB",
    uploaded: "Oct 12, 2026",
    status: "signed",
    format: "pdf",
    signer: "Marian Schneider",
    signedAt: "Oct 12, 2026 13:35",
  },
  {
    id: "d2",
    title: "Medical History & Allergy Declaration",
    file: "Medical_Form_Schneider.pdf",
    category: "Medical",
    size: "890 KB",
    uploaded: "Oct 12, 2026",
    status: "signed",
    format: "pdf",
    signer: "Marian Schneider",
    signedAt: "Oct 12, 2026 13:38",
  },
  {
    id: "d3",
    title: "Lion Forearm Concept Stencil v2",
    file: "Lion_Stencil_v2_HD.png",
    category: "Design & Stencils",
    size: "8.4 MB",
    uploaded: "Oct 14, 2026",
    status: "verified",
    format: "image",
  },
  {
    id: "d4",
    title: "Aftercare & Healing Agreement",
    file: "Aftercare_Agreement.pdf",
    category: "Consent & Waiver",
    size: "620 KB",
    uploaded: "Oct 15, 2026",
    status: "pending",
    format: "pdf",
  },
  {
    id: "d5",
    title: "Photo ID Verification (Passport)",
    file: "ID_Passport_Schneider.jpg",
    category: "ID & Billing",
    size: "3.1 MB",
    uploaded: "Oct 12, 2026",
    status: "verified",
    format: "image",
  },
]

const SEED_APPTS: Appt[] = [
  {
    id: "a1",
    title: "Design Consultation – Lion Forearm",
    service: "Consultation",
    artist: "Spencer Ink",
    date: "Tue, Oct 20, 2026",
    time: "14:00",
    duration: "1 hour",
    station: "Station A",
    status: "confirmed",
    deposit: "Paid – €200",
    notes: "Bring reference images. Discuss clock element integration and shading.",
  },
  {
    id: "a2",
    title: "Full Tattoo Session – Lion Realism",
    service: "Full Session",
    artist: "Spencer Ink",
    date: "Sat, Oct 31, 2026",
    time: "10:00",
    duration: "5 hours",
    station: "Private Room",
    status: "scheduled",
    deposit: "Pending – €400",
    notes: "Avoid aspirin 48h prior. Stencil placement review first 30 min.",
  },
]

const SEED_TASKS: Task[] = [
  {
    id: "t1",
    title: "Send final lion concept designs to Marian",
    description: "Email the 3 finalized black & grey lion concepts with clock integration options",
    priority: "high",
    status: "in-progress",
    assignee: "Spencer Ink",
    due: "Oct 18, 2026",
    category: "Design",
    checklist: [
      { text: "Finalize sketch #1 – Lion profile + Roman numerals", done: true },
      { text: "Finalize sketch #2 – Full face + pocket watch", done: true },
      { text: "Finalize sketch #3 – Lion + compass clock", done: false },
      { text: "Export high-res PNG and send via WhatsApp", done: false },
    ],
  },
  {
    id: "t2",
    title: "Collect remaining deposit payment",
    description: "Request design approval payment of €200 before scheduling",
    priority: "urgent",
    status: "todo",
    assignee: "Spencer Ink",
    due: "Oct 22, 2026",
    category: "Payment",
  },
  {
    id: "t3",
    title: "Order specialized ink (Eternal Ink Neutral Grey)",
    priority: "medium",
    status: "done",
    assignee: "Studio Admin",
    due: "Oct 15, 2026",
    category: "Supplies",
  },
  {
    id: "t4",
    title: "Prepare aftercare kit for Marian",
    description: "Include Hustle Butter, Saniderm bandages, and printed aftercare instructions",
    priority: "low",
    status: "todo",
    assignee: "Studio Admin",
    due: "Oct 30, 2026",
    category: "Preparation",
    checklist: [
      { text: "Pack Hustle Butter Deluxe (75ml)", done: false },
      { text: "Pack Saniderm roll (3 sheets)", done: false },
      { text: "Print aftercare instructions card", done: false },
    ],
  },
]

const SEED_HISTORY: HistEvent[] = [
  {
    id: "h1",
    ts: "Oct 12, 2026, 1:29 PM",
    type: "status",
    title: "Lead Created",
    desc: "New lead from Instagram Ad (30% Voucher). Auto-assigned to Spencer Ink.",
    actor: "System",
    meta: { Source: "Instagram", Campaign: "Fall 30% Voucher" },
  },
  {
    id: "h2",
    ts: "Oct 12, 2026, 1:35 PM",
    type: "message",
    title: "Initial Message Sent",
    desc: "Spencer Ink sent welcome message and asked about tattoo ideas via chat.",
    actor: "Spencer Ink",
  },
  {
    id: "h3",
    ts: "Oct 12, 2026, 1:45 PM",
    type: "call",
    title: "Consultation Call Completed",
    desc: "12:47 min call covering design placement, sizing (30×20cm forearm), budget range (€2,000–3,000).",
    actor: "Spencer Ink",
    meta: { Duration: "12:47", Topics: "Design, Size, Budget" },
  },
  {
    id: "h4",
    ts: "Oct 12, 2026, 2:10 PM",
    type: "document",
    title: "Consent Waiver Signed",
    desc: "Marian Schneider digitally signed the Tattoo Consent & Liability Waiver via secure SMS link.",
    actor: "Marian Schneider",
    meta: { Document: "Consent_Waiver_Schneider.pdf", Method: "SMS Link" },
  },
  {
    id: "h5",
    ts: "Oct 12, 2026, 2:15 PM",
    type: "payment",
    title: "Deposit Payment Received",
    desc: "€200 deposit (20%) received via Stripe. Receipt sent to client.",
    actor: "System",
    meta: { Amount: "€200.00", Method: "Stripe", Receipt: "#REC-2026-9412" },
  },
  {
    id: "h6",
    ts: "Oct 12, 2026, 2:20 PM",
    type: "stage",
    title: "Stage Updated: Design & Quote",
    desc: "Lead progressed from Initial Contact to Design & Quote stage.",
    actor: "Spencer Ink",
    meta: { From: "Initial Contact", To: "Design & Quote" },
  },
  {
    id: "h7",
    ts: "Oct 14, 2026, 11:00 AM",
    type: "document",
    title: "Design Stencil Uploaded",
    desc: "Lion Forearm Concept Stencil v2 uploaded to lead file gallery for client review.",
    actor: "Spencer Ink",
  },
  {
    id: "h8",
    ts: "Oct 15, 2026, 3:30 PM",
    type: "email",
    title: "Aftercare Form Sent",
    desc: "Aftercare & Healing Agreement sent via email to marian.schneider@gmail.com for signature.",
    actor: "System",
    meta: { Template: "Aftercare Agreement v3" },
  },
  {
    id: "h9",
    ts: "Oct 18, 2026, 9:00 AM",
    type: "appointment",
    title: "Consultation Booked",
    desc: "Design consultation confirmed for Oct 20, 2026 at 14:00 – Station A.",
    actor: "Spencer Ink",
    meta: { Date: "Oct 20, 2026", Time: "14:00", Station: "A" },
  },
]

// ─── Tab: Documents ───────────────────────────────────────────────────────────

function DocumentsTab({
  docs,
  onDocs,
  notify,
}: {
  docs: Doc[]
  onDocs: (d: Doc[]) => void
  notify: (s: string) => void
}) {
  const [cat, setCat] = useState("All")
  const [search, setSearch] = useState("")
  const [showUpload, setShowUpload] = useState(false)
  const [previewDoc, setPreviewDoc] = useState<Doc | null>(null)
  const [uploadTitle, setUploadTitle] = useState("")
  const [uploadCat, setUploadCat] = useState<DocCategory>("Consent & Waiver")
  const [uploadFmt, setUploadFmt] = useState<DocFormat>("pdf")
  const [requireSign, setRequireSign] = useState(false)

  const cats = ["All", "Consent & Waiver", "Medical", "Design & Stencils", "ID & Billing"]

  const filtered = useMemo(() => {
    return docs.filter((d) => {
      const matchCat = cat === "All" || d.category === cat
      const matchS =
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.file.toLowerCase().includes(search.toLowerCase())
      return matchCat && matchS
    })
  }, [docs, cat, search])

  const handleUpload = (e: FormEvent) => {
    e.preventDefault()
    if (!uploadTitle.trim()) return
    const newDoc: Doc = {
      id: `d-${Date.now()}`,
      title: uploadTitle.trim(),
      file: `${uploadTitle.toLowerCase().replace(/\s+/g, "_")}.${uploadFmt === "image" ? "png" : uploadFmt}`,
      category: uploadCat,
      size: "2.4 MB",
      uploaded: "Just now",
      status: requireSign ? "pending" : "verified",
      format: uploadFmt,
    }
    onDocs([newDoc, ...docs])
    notify(`Document "${newDoc.title}" uploaded`)
    setUploadTitle("")
    setShowUpload(false)
  }

  return (
    <div className="v2-tab-content">
      {/* Top Controls: Search + CTA */}
      <div className="v2-tab-toolbar">
        <div className="v2-tab-search">
          <svg className="size-3.5 opacity-60 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <input
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents by title or file..."
            type="search"
            value={search}
          />
        </div>
        <button
          className="v2-button v2-button--primary v2-tab-cta"
          onClick={() => setShowUpload(true)}
          type="button"
        >
          <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Upload Document</span>
        </button>
      </div>

      {/* Category filter pills */}
      <div className="v2-filter-pills no-scrollbar">
        {cats.map((c) => {
          const count = c === "All" ? docs.length : docs.filter((d) => d.category === c).length
          return (
            <button
              className={`v2-pill${cat === c ? " is-active" : ""}`}
              key={c}
              onClick={() => setCat(c)}
              type="button"
            >
              <span>{c}</span>
              <b>{count}</b>
            </button>
          )
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="v2-empty-state" style={{ padding: "40px 0" }}>
          <span><img alt="" src={icons.contract} /></span>
          <strong>No documents found</strong>
          <p>{search ? `No results for "${search}"` : "Upload your first document to get started."}</p>
          <button className="v2-button v2-button--primary" onClick={() => setShowUpload(true)} type="button">
            + Upload Document
          </button>
        </div>
      ) : (
        <div className="v2-doc-grid">
          {filtered.map((doc) => (
            <div className="v2-doc-card" key={doc.id}>
              <div className="v2-doc-card__top">
                <div className="v2-doc-card__head">
                  <span className={`v2-doc-icon v2-doc-icon--${doc.format}`}>
                    {doc.format === "pdf" ? "PDF" : doc.format === "image" ? "IMG" : "DOC"}
                  </span>
                  <div className="v2-doc-card__info">
                    <button
                      className="v2-doc-card__title"
                      onClick={() => setPreviewDoc(doc)}
                      title={doc.title}
                      type="button"
                    >
                      {doc.title}
                    </button>
                    <span title={doc.file}>{doc.file}</span>
                  </div>
                  <span className={`v2-doc-status v2-doc-status--${doc.status}`}>
                    <i />
                    <span>
                      {doc.status === "signed"
                        ? "Signed"
                        : doc.status === "pending"
                        ? "Pending"
                        : doc.status === "verified"
                        ? "Verified"
                        : "Draft"}
                    </span>
                  </span>
                </div>

                <div className="v2-doc-card__meta">
                  <span className="v2-doc-cat">{doc.category}</span>
                  <span>{doc.size}</span>
                  <span>·</span>
                  <span>{doc.uploaded}</span>
                </div>

                {doc.signer && (
                  <div className="v2-doc-card__signer">
                    <svg className="size-2.5 text-[#3ccb86] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <span>Signed by <strong>{doc.signer}</strong> ({doc.signedAt})</span>
                  </div>
                )}
              </div>

              {/* Action Buttons: non-wrapping flex row */}
              <div className="v2-doc-card__actions">
                <button
                  className="v2-doc-btn v2-doc-btn--preview"
                  onClick={() => setPreviewDoc(doc)}
                  type="button"
                >
                  <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>Preview</span>
                </button>
                <button
                  className="v2-doc-btn v2-doc-btn--icon"
                  onClick={() => notify(`Downloading ${doc.file}...`)}
                  title="Download File"
                  type="button"
                >
                  <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" x2="12" y1="15" y2="3" />
                  </svg>
                </button>
                {doc.status === "pending" && (
                  <button
                    className="v2-doc-btn v2-doc-btn--gold"
                    onClick={() => notify("Signing link resent via SMS & Email")}
                    title="Resend signing link"
                    type="button"
                  >
                    <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <line x1="22" x2="11" y1="2" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                    <span>Resend</span>
                  </button>
                )}
                <button
                  className="v2-doc-btn v2-doc-btn--danger v2-doc-btn--icon"
                  onClick={() => {
                    onDocs(docs.filter((d) => d.id !== doc.id))
                    notify(`Removed ${doc.title}`)
                  }}
                  title="Delete Document"
                  type="button"
                >
                  <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <Modal onClose={() => setShowUpload(false)}>
          <div className="v2-modal__header">
            <h3>Upload Document</h3>
            <button onClick={() => setShowUpload(false)} type="button">✕</button>
          </div>
          <form className="v2-modal__body" onSubmit={handleUpload}>
            <label className="v2-field">
              <span>Document Title *</span>
              <input
                autoFocus
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g. Tattoo Consent & Liability Waiver"
                required
                type="text"
                value={uploadTitle}
              />
            </label>
            <div className="v2-field-row">
              <label className="v2-field">
                <span>Category</span>
                <select onChange={(e) => setUploadCat(e.target.value as DocCategory)} value={uploadCat}>
                  <option>Consent & Waiver</option>
                  <option>Medical</option>
                  <option>Design & Stencils</option>
                  <option>ID & Billing</option>
                </select>
              </label>
              <label className="v2-field">
                <span>Format</span>
                <select onChange={(e) => setUploadFmt(e.target.value as DocFormat)} value={uploadFmt}>
                  <option value="pdf">PDF Document</option>
                  <option value="image">Image (PNG/JPG)</option>
                  <option value="doc">Word / Doc</option>
                </select>
              </label>
            </div>
            <label className="v2-checkbox">
              <input checked={requireSign} onChange={(e) => setRequireSign(e.target.checked)} type="checkbox" />
              <span>Require client digital signature verification</span>
            </label>
            <div className="v2-modal__footer">
              <button className="v2-button v2-button--secondary" onClick={() => setShowUpload(false)} type="button">Cancel</button>
              <button className="v2-button v2-button--primary" disabled={!uploadTitle.trim()} type="submit">Upload & Save</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <Modal onClose={() => setPreviewDoc(null)}>
          <div className="v2-modal__header">
            <h3>📄 {previewDoc.title}</h3>
            <button onClick={() => setPreviewDoc(null)} type="button">✕</button>
          </div>
          <div className="v2-modal__body">
            <div className="v2-doc-preview">
              <div className="v2-doc-preview__letterhead">
                <strong>TATTOO SOCIETY</strong>
                <span className={`v2-doc-status v2-doc-status--${previewDoc.status}`}>
                  <i /> {previewDoc.status === "signed" ? "Officially Signed" : "Verified Record"}
                </span>
              </div>
              <h4>{previewDoc.title}</h4>
              <p>This document records acknowledgment and consent between <strong>Tattoo Society Studios</strong> and the participating client:</p>
              <div className="v2-doc-preview__grid">
                <div><span>Client</span><strong>Marian Schneider</strong></div>
                <div><span>DOB</span><strong>14.07.1994</strong></div>
                <div><span>Artist</span><strong>Spencer Ink</strong></div>
                <div><span>Ref</span><strong>DOC-2026-9041</strong></div>
              </div>
              {previewDoc.signer && (
                <div className="v2-doc-preview__sig">
                  <p>🔒 Digitally signed by <strong>{previewDoc.signer}</strong></p>
                  <code>{previewDoc.signedAt}</code>
                </div>
              )}
            </div>
            <div className="v2-modal__footer">
              <button className="v2-button v2-button--secondary" onClick={() => setPreviewDoc(null)} type="button">Close</button>
              <button className="v2-button v2-button--primary" onClick={() => { notify("Download started"); setPreviewDoc(null) }} type="button">Download PDF</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Tab: Appointments ────────────────────────────────────────────────────────

function AppointmentsTab({
  appts,
  onAppts,
  notify,
}: {
  appts: Appt[]
  onAppts: (a: Appt[]) => void
  notify: (s: string) => void
}) {
  const [showBook, setShowBook] = useState(false)
  const [filter, setFilter] = useState<"all" | "upcoming" | "completed">("all")
  const [bTitle, setBTitle] = useState("")
  const [bService, setBService] = useState<ServiceType>("Full Session")
  const [bArtist, setBArtist] = useState("Spencer Ink")
  const [bDate, setBDate] = useState("")
  const [bTime, setBTime] = useState("10:00")
  const [bDuration, setBDuration] = useState("3 hours")
  const [bStation, setBStation] = useState("Station A")
  const [bNotes, setBNotes] = useState("")

  const filtered = useMemo(() => {
    if (filter === "upcoming") return appts.filter((a) => a.status === "confirmed" || a.status === "scheduled")
    if (filter === "completed") return appts.filter((a) => a.status === "completed")
    return appts
  }, [appts, filter])

  const updateStatus = (id: string, status: ApptStatus) => {
    onAppts(appts.map((a) => (a.id === id ? { ...a, status } : a)))
  }

  const handleBook = (e: FormEvent) => {
    e.preventDefault()
    if (!bTitle.trim() || !bDate) return
    const formatted = new Date(bDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    const newAppt: Appt = {
      id: `a-${Date.now()}`,
      title: bTitle.trim(),
      service: bService,
      artist: bArtist,
      date: formatted,
      time: bTime,
      duration: bDuration,
      station: bStation,
      status: "scheduled",
      deposit: "Pending",
      notes: bNotes.trim() || undefined,
    }
    onAppts([newAppt, ...appts])
    notify(`Appointment booked for ${formatted}`)
    setBTitle("")
    setBDate("")
    setBNotes("")
    setShowBook(false)
  }

  return (
    <div className="v2-tab-content">
      <div className="v2-tab-toolbar">
        <div className="v2-filter-pills" style={{ margin: 0 }}>
          {(["all", "upcoming", "completed"] as const).map((f) => (
            <button className={`v2-pill${filter === f ? " is-active" : ""}`} key={f} onClick={() => setFilter(f)} type="button">
              <span>{f === "all" ? "All" : f === "upcoming" ? "Upcoming" : "Done"}</span>
              <b>
                {f === "all"
                  ? appts.length
                  : f === "upcoming"
                  ? appts.filter((a) => a.status === "confirmed" || a.status === "scheduled").length
                  : appts.filter((a) => a.status === "completed").length}
              </b>
            </button>
          ))}
        </div>
        <button className="v2-button v2-button--primary v2-tab-cta" onClick={() => setShowBook(true)} type="button">
          <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect height="18" rx="2" ry="2" width="18" x="3" y="4" />
            <line x1="16" x2="16" y1="2" y2="6" />
            <line x1="8" x2="8" y1="2" y2="6" />
            <line x1="3" x2="21" y1="10" y2="10" />
            <line x1="12" x2="12" y1="14" y2="18" />
            <line x1="10" x2="14" y1="16" y2="16" />
          </svg>
          <span>Book Appointment</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="v2-empty-state" style={{ padding: "40px 0" }}>
          <span><img alt="" src={icons.appointment} /></span>
          <strong>No appointments found</strong>
          <p>Schedule a consultation or tattoo session with Marian.</p>
          <button className="v2-button v2-button--primary" onClick={() => setShowBook(true)} type="button">
            Book Appointment
          </button>
        </div>
      ) : (
        <div className="v2-appt-list">
          {filtered.map((appt) => (
            <div className={`v2-appt-card v2-appt-card--${appt.status}`} key={appt.id}>
              <div className="v2-appt-card__head">
                <div className="v2-appt-card__icon">
                  {appt.service === "Full Session" ? "💉" : appt.service === "Touch-Up" ? "✨" : "🗣️"}
                </div>
                <div className="v2-appt-card__title-group">
                  <strong>{appt.title}</strong>
                  <span>{appt.service} · {appt.station}</span>
                </div>
                <span className={`v2-appt-badge v2-appt-badge--${appt.status}`}>
                  <i /> {appt.status}
                </span>
              </div>

              <div className="v2-appt-card__details">
                <div className="v2-appt-detail">
                  <span className="v2-appt-detail__ico">🕒</span>
                  <div>
                    <p className="v2-eyebrow">Date & Time</p>
                    <strong>{appt.date}</strong>
                    <small>{appt.time} ({appt.duration})</small>
                  </div>
                </div>
                <div className="v2-appt-detail">
                  <span className="v2-appt-detail__ico">👨‍🎨</span>
                  <div>
                    <p className="v2-eyebrow">Artist</p>
                    <strong>{appt.artist}</strong>
                    <small>Tattoo Society Bielefeld</small>
                  </div>
                </div>
                <div className="v2-appt-detail">
                  <span className="v2-appt-detail__ico">💳</span>
                  <div>
                    <p className="v2-eyebrow">Deposit</p>
                    <strong style={{ color: appt.deposit.includes("Paid") ? "var(--v2-green)" : "var(--v2-gold)" }}>
                      {appt.deposit}
                    </strong>
                    <small>Receipt #TS-2026-9412</small>
                  </div>
                </div>
              </div>

              {appt.notes && (
                <div className="v2-appt-notes">
                  <span>💡</span>
                  <p>{appt.notes}</p>
                </div>
              )}

              <div className="v2-appt-card__footer">
                {appt.status !== "completed" && (
                  <button
                    className="v2-appt-action v2-appt-action--complete"
                    onClick={() => { updateStatus(appt.id, "completed"); notify("Appointment marked complete ✓") }}
                    type="button"
                  >
                    <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>Mark Complete</span>
                  </button>
                )}
                {appt.status !== "cancelled" && appt.status !== "completed" && (
                  <>
                    <button className="v2-appt-action" onClick={() => notify(`Reschedule link sent for ${appt.date}`)} type="button">
                      <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <rect height="18" rx="2" ry="2" width="18" x="3" y="4" />
                        <line x1="16" x2="16" y1="2" y2="6" />
                        <line x1="8" x2="8" y1="2" y2="6" />
                        <line x1="3" x2="21" y1="10" y2="10" />
                      </svg>
                      <span>Reschedule</span>
                    </button>
                    <button
                      className="v2-appt-action v2-appt-action--cancel"
                      onClick={() => { updateStatus(appt.id, "cancelled"); notify("Appointment cancelled") }}
                      type="button"
                    >
                      <span>Cancel</span>
                    </button>
                  </>
                )}
                <button className="v2-appt-action" onClick={() => notify("Exported to iCal format")} type="button">
                  <svg className="size-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" x2="12" y1="15" y2="3" />
                  </svg>
                  <span>Export iCal</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showBook && (
        <Modal onClose={() => setShowBook(false)}>
          <div className="v2-modal__header">
            <h3>Book Appointment</h3>
            <button onClick={() => setShowBook(false)} type="button">✕</button>
          </div>
          <form className="v2-modal__body" onSubmit={handleBook}>
            <label className="v2-field">
              <span>Title *</span>
              <input
                autoFocus
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="e.g. Lion Forearm – Full Session"
                required
                type="text"
                value={bTitle}
              />
            </label>
            <div className="v2-field-row">
              <label className="v2-field">
                <span>Service Type</span>
                <select onChange={(e) => setBService(e.target.value as ServiceType)} value={bService}>
                  <option>Full Session</option>
                  <option>Half Session</option>
                  <option>Consultation</option>
                  <option>Touch-Up</option>
                </select>
              </label>
              <label className="v2-field">
                <span>Artist</span>
                <select onChange={(e) => setBArtist(e.target.value)} value={bArtist}>
                  <option>Spencer Ink</option>
                  <option>Max Realism</option>
                  <option>Luna Fine-Line</option>
                </select>
              </label>
            </div>
            <div className="v2-field-row">
              <label className="v2-field">
                <span>Date *</span>
                <input onChange={(e) => setBDate(e.target.value)} required type="date" value={bDate} />
              </label>
              <label className="v2-field">
                <span>Time</span>
                <input onChange={(e) => setBTime(e.target.value)} type="time" value={bTime} />
              </label>
              <label className="v2-field">
                <span>Duration</span>
                <select onChange={(e) => setBDuration(e.target.value)} value={bDuration}>
                  <option>30 minutes</option>
                  <option>1 hour</option>
                  <option>1.5 hours</option>
                  <option>2 hours</option>
                  <option>3 hours</option>
                  <option>4 hours</option>
                  <option>5 hours</option>
                </select>
              </label>
            </div>
            <div className="v2-field">
              <span>Station</span>
              <div className="v2-station-picker">
                {["Station A", "Station B", "Station C", "Private Room"].map((s) => (
                  <button
                    className={`v2-station-btn${bStation === s ? " is-active" : ""}`}
                    key={s}
                    onClick={() => setBStation(s)}
                    type="button"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <label className="v2-field">
              <span>Preparation Notes</span>
              <textarea
                className="v2-textarea"
                onChange={(e) => setBNotes(e.target.value)}
                placeholder="e.g. Avoid aspirin 48h prior. Bring reference images."
                value={bNotes}
              />
            </label>
            <div className="v2-modal__footer">
              <small>Client receives SMS & email confirmation automatically</small>
              <div>
                <button className="v2-button v2-button--secondary" onClick={() => setShowBook(false)} type="button">Cancel</button>
                <button className="v2-button v2-button--primary" disabled={!bTitle.trim() || !bDate} type="submit">Confirm Booking</button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

// ─── Tab: Tasks ───────────────────────────────────────────────────────────────

function TasksTab({
  tasks,
  onTasks,
  notify,
}: {
  tasks: Task[]
  onTasks: (t: Task[]) => void
  notify: (s: string) => void
}) {
  const [filter, setFilter] = useState<"all" | "active" | "done">("all")
  const [isAdding, setIsAdding] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newPri, setNewPri] = useState<Priority>("medium")

  const filtered = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => t.status !== "done")
    if (filter === "done") return tasks.filter((t) => t.status === "done")
    return tasks
  }, [tasks, filter])

  const doneCount = tasks.filter((t) => t.status === "done").length
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0

  const toggleStatus = (id: string, status: TaskStatus) => {
    onTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)))
  }

  const toggleCheck = (taskId: string, idx: number) => {
    onTasks(
      tasks.map((t) => {
        if (t.id !== taskId || !t.checklist) return t
        const cl = [...t.checklist]
        cl[idx] = { ...cl[idx], done: !cl[idx].done }
        return { ...t, checklist: cl }
      }),
    )
  }

  const addTask = () => {
    if (!newTitle.trim()) return
    onTasks([
      {
        id: `t-${Date.now()}`,
        title: newTitle.trim(),
        priority: newPri,
        status: "todo",
        assignee: "Spencer Ink",
        due: "This week",
        category: "Follow-up",
      },
      ...tasks,
    ])
    notify(`Task "${newTitle.trim()}" created`)
    setNewTitle("")
    setIsAdding(false)
  }

  return (
    <div className="v2-tab-content">
      <div className="v2-tab-toolbar">
        <div className="v2-filter-pills" style={{ margin: 0 }}>
          {(["all", "active", "done"] as const).map((f) => (
            <button className={`v2-pill${filter === f ? " is-active" : ""}`} key={f} onClick={() => setFilter(f)} type="button">
              <span>{f === "all" ? "All" : f === "active" ? "Active" : "Done"}</span>
              <b>{f === "all" ? tasks.length : f === "active" ? tasks.filter((t) => t.status !== "done").length : doneCount}</b>
            </button>
          ))}
        </div>
        <button className="v2-button v2-button--primary v2-tab-cta" onClick={() => setIsAdding(true)} type="button">
          <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>New Task</span>
        </button>
      </div>

      {/* Quick add */}
      {isAdding && (
        <div className="v2-task-quickadd">
          <input
            autoFocus
            className="v2-task-quickadd__input"
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask()
              if (e.key === "Escape") setIsAdding(false)
            }}
            placeholder="Task title… (Enter to save, Esc to cancel)"
            type="text"
            value={newTitle}
          />
          <select
            className="v2-task-quickadd__pri"
            onChange={(e) => setNewPri(e.target.value as Priority)}
            value={newPri}
          >
            <option value="urgent">🔴 Urgent</option>
            <option value="high">🟠 High</option>
            <option value="medium">🔵 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
          <button className="v2-button v2-button--primary" onClick={addTask} type="button">Add</button>
          <button className="v2-button v2-button--ghost" onClick={() => setIsAdding(false)} type="button">✕</button>
        </div>
      )}

      {/* Compact Progress bar */}
      {tasks.length > 0 && (
        <div className="v2-task-progress">
          <div className="v2-task-progress__label">
            <span>Overall Completion</span>
            <strong>{doneCount}/{tasks.length} · {pct}%</strong>
          </div>
          <div className="v2-task-progress__bar">
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {/* Task list */}
      {filtered.length === 0 ? (
        <div className="v2-empty-state" style={{ padding: "36px 0" }}>
          <span><img alt="" src={icons.tasks} /></span>
          <strong>{filter === "done" ? "No completed tasks" : "No active tasks"}</strong>
          <p>Create tasks to track lead follow-ups and studio prep work.</p>
        </div>
      ) : (
        <div className="v2-task-list">
          {filtered.map((task) => {
            const isDone = task.status === "done"
            const checkDone = task.checklist?.filter((c) => c.done).length ?? 0
            const checkTotal = task.checklist?.length ?? 0
            return (
              <div className={`v2-task-card${isDone ? " v2-task-card--done" : ""}`} key={task.id}>
                <div className="v2-task-card__main">
                  <button
                    aria-label={`Toggle task completion: ${task.title}`}
                    className={`v2-task-check${isDone ? " is-done" : ""}`}
                    onClick={() => {
                      toggleStatus(task.id, isDone ? "todo" : "done")
                      notify(isDone ? "Task reopened" : "Task completed ✓")
                    }}
                    type="button"
                  >
                    {isDone && (
                      <svg className="size-2.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                  <div className="v2-task-card__body">
                    <strong className={isDone ? "v2-task-card__title--done" : ""}>{task.title}</strong>
                    {task.description && <p>{task.description}</p>}
                    <div className="v2-task-card__meta">
                      <span className={`v2-task-pri v2-task-pri--${task.priority}`}>
                        {priorityLabel[task.priority]}
                      </span>
                      <span className="v2-task-card__info">👤 {task.assignee}</span>
                      <span className="v2-task-card__info">📅 {task.due}</span>
                      <span className="v2-task-cat">{task.category}</span>
                    </div>
                  </div>
                  <select
                    className="v2-task-status-select"
                    onChange={(e) => {
                      toggleStatus(task.id, e.target.value as TaskStatus)
                      notify(`Task → ${e.target.value}`)
                    }}
                    value={task.status}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>

                {task.checklist && task.checklist.length > 0 && (
                  <div className="v2-task-checklist">
                    <div className="v2-task-checklist__label">
                      <span>Subtasks</span>
                      <span>{checkDone}/{checkTotal} completed</span>
                    </div>
                    {task.checklist.map((item, idx) => (
                      <button
                        className="v2-task-checklist__item"
                        key={idx}
                        onClick={() => toggleCheck(task.id, idx)}
                        type="button"
                      >
                        <span className={`v2-task-check v2-task-check--sm${item.done ? " is-done" : ""}`}>
                          {item.done && (
                            <svg className="size-2" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </span>
                        <span className={item.done ? "v2-task-card__title--done" : ""}>{item.text}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Tab: History ─────────────────────────────────────────────────────────────

function HistoryTab({ events, notify }: { events: HistEvent[]; notify: (s: string) => void }) {
  const groups = useMemo(() => {
    const map = new Map<string, HistEvent[]>()
    events.forEach((ev) => {
      const date = ev.ts.split(",")[0]
      if (!map.has(date)) map.set(date, [])
      map.get(date)!.push(ev)
    })
    return [...map.entries()]
  }, [events])

  return (
    <div className="v2-tab-content">
      <div className="v2-tab-toolbar">
        <p style={{ margin: 0, fontSize: 11, color: "var(--v2-text-muted)" }}>
          {events.length} activity events recorded for this lead
        </p>
        <button
          className="v2-button v2-button--secondary"
          onClick={() => notify("Activity log exported as PDF format")}
          style={{ minHeight: "32px", fontSize: "10px", padding: "0 12px" }}
          type="button"
        >
          <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" x2="8" y1="13" y2="13" />
            <line x1="16" x2="8" y1="17" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          <span>Export Log</span>
        </button>
      </div>

      <div className="v2-history-timeline">
        {groups.map(([date, items]) => (
          <div className="v2-history-group" key={date}>
            <div className="v2-history-date">
              <span>{date}</span>
              <div />
              <small>{items.length} events</small>
            </div>
            <div className="v2-history-events">
              {items.map((ev) => (
                <div className={`v2-history-event v2-history-event--${ev.type}`} key={ev.id}>
                  <div className="v2-history-event__icon">{eventIcon[ev.type]}</div>
                  <div className="v2-history-event__body">
                    <div className="v2-history-event__head">
                      <strong>{ev.title}</strong>
                      <span className="v2-history-type">{ev.type}</span>
                    </div>
                    <p>{ev.desc}</p>
                    {ev.meta && (
                      <div className="v2-history-meta">
                        {Object.entries(ev.meta).map(([k, v]) => (
                          <span key={k}><b>{k}:</b> {v}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="v2-history-event__time">
                    <time>{ev.ts.split(", ").pop()}</time>
                    <small>by {ev.actor}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function LeadDetailsV2() {
  const [activeTab, setActiveTab] = useState("Communication")
  const [message, setMessage] = useState("")
  const [stage, setStage] = useState("Design & Quote")
  const [toast, setToast] = useState("")
  const [docs, setDocs] = useState<Doc[]>(SEED_DOCS)
  const [appts, setAppts] = useState<Appt[]>(SEED_APPTS)
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS)

  const notify = (text: string) => {
    setToast(text)
    window.setTimeout(() => setToast(""), 2400)
  }

  const sendMessage = (event: FormEvent) => {
    event.preventDefault()
    if (!message.trim()) return
    notify("Message sent to Marian Schneider")
    setMessage("")
  }

  const tabCounts: Record<string, number> = {
    Communication: 7,
    Documents: docs.length,
    Appointments: appts.length,
    Tasks: tasks.filter((t) => t.status !== "done").length,
    History: SEED_HISTORY.length,
  }

  return (
    <div className="lead-v2">
      <aside className="v2-sidebar">
        <div aria-label="Tattoo Society" className="v2-brand">
          <span>TATTOO</span>
          <span>SOCIETY</span>
          <small>ART · PEOPLE · LIFESTYLE</small>
        </div>

        <nav aria-label="Primary navigation" className="v2-nav">
          {navItems.map(([label, icon]) => (
            <button
              aria-current={label === "Leads" ? "page" : undefined}
              className={label === "Leads" ? "is-active" : ""}
              key={label}
              onClick={() => {
                if (label === "Leads") window.location.href = "/leads"
                else notify(`${label} selected`)
              }}
              type="button"
            >
              <img alt="" src={icon} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="v2-sidebar__footer">
          <div className="v2-avatar">SI</div>
          <div>
            <strong>Spencer Ink</strong>
            <span>Studio Admin</span>
          </div>
        </div>
      </aside>

      <div className="v2-shell">
        <header className="v2-topbar">
          <div className="v2-search">
            <img alt="" src={icons.search} />
            <label className="v2-sr-only" htmlFor="v2-search">Search</label>
            <input id="v2-search" placeholder="Search customers, leads, appointments..." type="search" />
            <kbd>⌘ K</kbd>
          </div>
          <div className="v2-topbar__actions">
            <button aria-label="Notifications" className="v2-icon-button" onClick={() => notify("3 notifications")} type="button">
              <span aria-hidden="true">3</span>
              <span className="v2-bell" />
            </button>
            <Button onClick={() => (window.location.href = "/lead-details")}>View original</Button>
          </div>
        </header>

        <main className="v2-main">
          <div className="v2-breadcrumb">
            <button onClick={() => (window.location.href = "/leads")} type="button">Leads</button>
            <span aria-hidden="true">/</span>
            <span>TS-2026-00123</span>
          </div>

          <section aria-labelledby="lead-name" className="v2-hero">
            <div className="v2-hero__identity">
              <div className="v2-client-avatar">MS</div>
              <div>
                <div className="v2-title-line">
                  <h1 id="lead-name">Marian Schneider</h1>
                  <span className="v2-status v2-status--active">Active</span>
                </div>
                <p>Instagram campaign <span>·</span> Received October 12, 2026</p>
              </div>
            </div>
            <div className="v2-hero__controls">
              <label className="v2-stage">
                <span>Lead stage</span>
                <select onChange={(e) => setStage(e.target.value)} value={stage}>
                  <option>Inquiry</option>
                  <option>Initial Contact</option>
                  <option>Consultation</option>
                  <option>Design & Quote</option>
                  <option>Contract & Payment</option>
                </select>
              </label>
              <Button icon={icons.phone} onClick={() => notify("Starting call")}>Call</Button>
              <Button icon={icons.mail} onClick={() => notify("Email opened")}>Email</Button>
              <Button icon={icons.appointment} onClick={() => setActiveTab("Appointments")} variant="primary">Schedule</Button>
            </div>
          </section>

          <section aria-label="Lead progress" className="v2-progress">
            <div className="v2-progress__intro">
              <p className="v2-eyebrow">Current journey</p>
              <strong>Design & Quote</strong>
              <span>4 of 9 stages</span>
            </div>
            <ol>
              {progress.map(([label, state], index) => (
                <li className={`is-${state.toLowerCase()}`} key={label}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{label}</strong>
                    <small>{state}</small>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="v2-workspace">
            <aside aria-label="Lead details" className="v2-column v2-column--details">
              <Panel eyebrow="Profile" title="Client details">
                <dl>
                  <DetailRow label="Phone" value="+49 176 12345678" />
                  <DetailRow label="Email" value="marian.schneider@gmail.com" />
                  <DetailRow label="Region" value="Bielefeld, Germany" />
                  <DetailRow label="Source" value="Instagram · 30% campaign" />
                </dl>
              </Panel>

              <Panel eyebrow="Request" title="Tattoo brief">
                <dl>
                  <DetailRow label="Design" value="Lion head with clock" />
                  <DetailRow label="Style" value="Realistic · Black & grey" />
                  <DetailRow label="Placement" value="Right forearm" />
                  <DetailRow label="Budget" value="€2,000–€3,000" />
                </dl>
                <div className="v2-brief-note">Flexible timing · Preferred October 2026</div>
              </Panel>

              <Panel
                action={
                  <button aria-label="Add note" className="v2-panel-action" onClick={() => notify("Note editor opened")} type="button">+</button>
                }
                eyebrow="Internal"
                title="Team notes"
              >
                <article className="v2-note">
                  <div>
                    <span>AK</span>
                    <strong>Admin</strong>
                    <time>Today, 10:24</time>
                  </div>
                  <p>Client prefers a realistic composition with subtle clock details.</p>
                </article>
              </Panel>
            </aside>

            {/* CENTER: Tabbed panel */}
            <section aria-label="Lead communication" className="v2-conversation">
              <div aria-label="Lead activity" className="v2-tabs" role="tablist">
                {(["Communication", "Documents", "Appointments", "Tasks", "History"] as const).map((tab) => (
                  <button
                    aria-selected={activeTab === tab}
                    className={activeTab === tab ? "is-active" : ""}
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    role="tab"
                    type="button"
                  >
                    {tab}
                    {tabCounts[tab] !== undefined && <span>{tabCounts[tab]}</span>}
                  </button>
                ))}
              </div>

              {/* Communication */}
              {activeTab === "Communication" && (
                <div className="v2-chat">
                  <div className="v2-chat__date">October 12, 2026</div>
                  <div className="v2-message v2-message--studio">
                    <div className="v2-message__avatar">TS</div>
                    <div>
                      <strong>Tattoo Society</strong>
                      <p>Hi Marian, thanks for your interest. What ideas do you have for your tattoo?</p>
                      <time>10:24</time>
                    </div>
                  </div>
                  <div className="v2-message v2-message--client">
                    <div>
                      <p>I would like a realistic lion tattoo on my right forearm. Could you send some examples?</p>
                      <time>10:25</time>
                    </div>
                  </div>
                  <div className="v2-design-share">
                    <div className="v2-design-share__heading">
                      <div>
                        <strong>Reference designs</strong>
                        <span>Shared by Tattoo Society</span>
                      </div>
                      <Button variant="ghost">Open gallery</Button>
                    </div>
                    <div className="v2-design-grid">
                      {["20% 45%", "38% 45%", "56% 45%", "74% 45%"].map((position, index) => (
                        <button
                          aria-label={`Open reference design ${index + 1}`}
                          key={position}
                          onClick={() => notify(`Design ${index + 1} opened`)}
                          style={{ backgroundImage: `url(${assets}/49569.png)`, backgroundPosition: position }}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="v2-call-card">
                    <span className="v2-call-card__icon"><img alt="" src={icons.phone} /></span>
                    <div>
                      <strong>Outgoing consultation call</strong>
                      <p>12:47 minutes · Design, size and budget</p>
                    </div>
                    <time>10:39</time>
                  </div>
                  <div className="v2-message v2-message--client">
                    <div>
                      <p>Thanks for the call! Looking forward to the suggestions.</p>
                      <time>10:42 · Read</time>
                    </div>
                  </div>
                  <form className="v2-composer" onSubmit={sendMessage}>
                    <label className="v2-sr-only" htmlFor="v2-message">Message Marian</label>
                    <input
                      id="v2-message"
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write a message..."
                      value={message}
                    />
                    <button aria-label="Send" disabled={!message.trim()} type="submit">
                      <img alt="" src={icons.send} />
                    </button>
                  </form>
                </div>
              )}

              {/* Documents */}
              {activeTab === "Documents" && (
                <DocumentsTab docs={docs} notify={notify} onDocs={setDocs} />
              )}

              {/* Appointments */}
              {activeTab === "Appointments" && (
                <AppointmentsTab appts={appts} notify={notify} onAppts={setAppts} />
              )}

              {/* Tasks */}
              {activeTab === "Tasks" && (
                <TasksTab notify={notify} onTasks={setTasks} tasks={tasks} />
              )}

              {/* History */}
              {activeTab === "History" && (
                <HistoryTab events={SEED_HISTORY} notify={notify} />
              )}
            </section>

            {/* RIGHT column */}
            <aside aria-label="Lead actions" className="v2-column v2-column--actions">
              <Panel eyebrow="Recommended" title="Next best actions">
                <div className="v2-action-list">
                  <button onClick={() => notify("Design creator opened")} type="button">
                    <img alt="" src={icons.designs} />
                    <span><strong>Create concepts</strong><small>Generate initial design directions</small></span>
                    <b aria-hidden="true">›</b>
                  </button>
                  <button onClick={() => notify("Quote builder opened")} type="button">
                    <img alt="" src={icons.contract} />
                    <span><strong>Prepare quote</strong><small>Build pricing and contract</small></span>
                    <b aria-hidden="true">›</b>
                  </button>
                  <button onClick={() => notify("Artist matching opened")} type="button">
                    <img alt="" src={icons.customers} />
                    <span><strong>Match an artist</strong><small>Find the right style specialist</small></span>
                    <b aria-hidden="true">›</b>
                  </button>
                </div>
              </Panel>

              <Panel eyebrow="Commercial" title="Payment plan">
                <div className="v2-payment-summary">
                  <div><span>Estimated value</span><strong>€2,500</strong></div>
                  <span className="v2-status v2-status--warning">20% paid</span>
                </div>
                <div aria-label="20 percent paid" aria-valuemax={100} aria-valuemin={0} aria-valuenow={20} className="v2-payment-progress" role="progressbar">
                  <span />
                </div>
                <ul className="v2-milestones">
                  <li className="is-paid">
                    <span />
                    <div><strong>Deposit</strong><small>€500 · Paid</small></div>
                  </li>
                  <li>
                    <span />
                    <div><strong>Design approval</strong><small>€500 · Due Oct 26</small></div>
                  </li>
                  <li>
                    <span />
                    <div><strong>Final session</strong><small>€1,500 · At appointment</small></div>
                  </li>
                </ul>
              </Panel>

              <Panel eyebrow="Schedule" title="Appointment">
                {appts.filter((a) => a.status === "confirmed" || a.status === "scheduled").length === 0 ? (
                  <div className="v2-empty-state">
                    <span><img alt="" src={icons.appointment} /></span>
                    <strong>No appointment yet</strong>
                    <p>Schedule a session after design approval.</p>
                    <Button onClick={() => setActiveTab("Appointments")} variant="primary">Book Appointment</Button>
                  </div>
                ) : (
                  <div className="v2-action-list">
                    {appts.filter((a) => a.status === "confirmed" || a.status === "scheduled").map((a) => (
                      <button key={a.id} onClick={() => setActiveTab("Appointments")} type="button">
                        <img alt="" src={icons.appointment} />
                        <span>
                          <strong>{a.title}</strong>
                          <small>{a.date} · {a.time}</small>
                        </span>
                        <b aria-hidden="true">›</b>
                      </button>
                    ))}
                  </div>
                )}
              </Panel>
            </aside>
          </div>
        </main>
      </div>

      {toast && (
        <div aria-live="polite" className="v2-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
