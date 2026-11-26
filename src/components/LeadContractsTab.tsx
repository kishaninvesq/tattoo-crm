import { useState } from "react"
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  MapPin,
  MoreHorizontal,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import type { TattooContract } from "../Contracts/contractData"
import ContractPdfModal from "../Contracts/components/ContractPdfModal"

export type LeadContractStatus =
  | "Contract Created"
  | "Tattoo Artist Assigned"
  | "Sent for signature"
  | "Signed"

export type LeadContractActivity = {
  id: string
  title: string
  detail?: string
  time: string
}

export type LeadContract = {
  id: string
  contractNumber: string
  leadName: string
  status: LeadContractStatus
  createdAtLabel: string
  updatedAtLabel: string
  sentForSignature: boolean
  artist: string
  artistAccepted: boolean
  studio: string
  tattoo: {
    thumbnailUrl: string
    style: string
    bodyPart: string
    gender: string
    size: string
    durationRange: string
    estimateRange: string
    aiDesignId: string
  }
  when: {
    timeframeLabel: string
    note: string
  }
  pricing: {
    regularPrice: number
    discountPercent: number
    discountAmount: number
    totalPrice: number
  }
  paymentPlan: {
    id: string
    label: string
    amount: number
    dueDate: string
    status: "paid" | "unpaid"
  }[]
  terms: {
    id: string
    title: string
    description: string
    accepted: boolean
  }[]
  signature: {
    signed: boolean
    signedAt?: string
  }
  studioOnly: {
    artistSharePercent: number
    artistEarns: number
    depositAllocation: string
    payoutRecorded: number
    internalNotes: string
  }
  activity: LeadContractActivity[]
}

export const INITIAL_LEAD_CONTRACTS: LeadContract[] = [
  {
    id: "ctr-25000",
    contractNumber: "CTR-25000-20261126114554",
    leadName: "Adrian",
    status: "Tattoo Artist Assigned",
    createdAtLabel: "Created 26 Nov 2026, 11:45",
    updatedAtLabel: "Updated 12:06",
    sentForSignature: false,
    artist: "Cally Glover",
    artistAccepted: true,
    studio: "Berlin",
    tattoo: {
      thumbnailUrl: "/assets/49569.png",
      style: "Realism",
      bodyPart: "Forearm",
      gender: "Male",
      size: "10 × 15 cm",
      durationRange: "2–4 hrs",
      estimateRange: "€350–€699",
      aiDesignId: "23",
    },
    when: {
      timeframeLabel: "1–5 Dec 2026",
      note: "Half day session",
    },
    pricing: {
      regularPrice: 699.0,
      discountPercent: 10,
      discountAmount: 69.9,
      totalPrice: 629.1,
    },
    paymentPlan: [
      {
        id: "pay-deposit",
        label: "Deposit",
        amount: 80.0,
        dueDate: "due 25 Nov 2026",
        status: "unpaid",
      },
      {
        id: "pay-remaining",
        label: "Remaining",
        amount: 549.1,
        dueDate: "due 1 Dec 2026",
        status: "unpaid",
      },
    ],
    terms: [
      {
        id: "term-tc",
        title: "Terms and conditions",
        description:
          "Standard Supreme Ink studio service agreement, appointment rescheduling policy, and hygiene compliance.",
        accepted: true,
      },
      {
        id: "term-privacy",
        title: "Privacy policy",
        description:
          "GDPR-compliant processing of client contact details, health declaration, and reference artwork.",
        accepted: true,
      },
      {
        id: "term-withdrawal",
        title: "Right of withdrawal",
        description:
          "Statutory 14-day cancellation notice and deposit terms for custom-commissioned tattoo artwork.",
        accepted: true,
      },
    ],
    signature: {
      signed: false,
    },
    studioOnly: {
      artistSharePercent: 40,
      artistEarns: 251.64,
      depositAllocation: "To Studio (100%)",
      payoutRecorded: 80.0,
      internalNotes: "Created from CRM",
    },
    activity: [
      {
        id: "act-3",
        title: "Artist payout created",
        detail: "€80.00",
        time: "12:06",
      },
      {
        id: "act-2",
        title: "Artist accepted the request",
        detail: "status changed to Tattoo Artist Assigned",
        time: "12:06",
      },
      {
        id: "act-1",
        title: "Contract created",
        time: "11:45",
      },
    ],
  },
]

const PROGRESS_STEPS: { key: LeadContractStatus; label: string }[] = [
  { key: "Contract Created", label: "Created" },
  { key: "Tattoo Artist Assigned", label: "Artist assigned" },
  { key: "Sent for signature", label: "Sent for signature" },
  { key: "Signed", label: "Signed" },
]

function getStatusStepIndex(status: LeadContractStatus): number {
  const idx = PROGRESS_STEPS.findIndex((s) => s.key === status)
  return idx === -1 ? 0 : idx
}

function getStatusBadgeStyle(status: LeadContractStatus): {
  pill: string
  dot: string
} {
  switch (status) {
    case "Tattoo Artist Assigned":
    case "Signed":
      return {
        pill: "border-[#268961]/50 bg-[#123E2D]/70 text-[#BDE3D2]",
        dot: "bg-[#29BA75]",
      }
    case "Sent for signature":
      return {
        pill: "border-[#90703E]/60 bg-[#3B2D16]/70 text-[#E7D8BD]",
        dot: "bg-[#E9B64F]",
      }
    case "Contract Created":
    default:
      return {
        pill: "border-[#343A3E] bg-[#1A2024] text-[#B4B9BF]",
        dot: "bg-[#888F96]",
      }
  }
}

function StatusPill({ status }: { status: LeadContractStatus }) {
  const style = getStatusBadgeStyle(status)
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-medium ${style.pill}`}
    >
      <span className={`size-2 rounded-full ${style.dot}`} />
      {status}
    </span>
  )
}

function ContractProgressLine({ status }: { status: LeadContractStatus }) {
  const currentIdx = getStatusStepIndex(status)

  return (
    <div className="w-full py-1">
      <div className="grid grid-cols-4 gap-2">
        {PROGRESS_STEPS.map((step, idx) => {
          const isCompleted = idx < currentIdx
          const isCurrent = idx === currentIdx
          const isActiveOrDone = isCompleted || isCurrent

          return (
            <div className="flex flex-col gap-1.5" key={step.key}>
              <div className="flex items-center gap-1.5">
                <span
                  className={`flex size-4 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors ${
                    isCurrent
                      ? status === "Sent for signature"
                        ? "border-[#E9B64F] bg-[#E9B64F] text-[#172015] ring-4 ring-[#E9B64F]/20"
                        : "border-[#29BA75] bg-[#29BA75] text-[#172015] ring-4 ring-[#29BA75]/20"
                      : isCompleted
                        ? "border-[#29BA75] bg-[#123E2D] text-[#75D9B3]"
                        : "border-[#343A3E] bg-[#161E22] text-[#888F96]"
                  }`}
                >
                  {isCompleted ? <Check className="size-2.5 stroke-[3]" /> : idx + 1}
                </span>
                <div
                  className={`h-[2px] flex-1 rounded-full ${
                    idx === PROGRESS_STEPS.length - 1
                      ? "bg-transparent"
                      : isCompleted
                        ? "bg-[#29BA75]/70"
                        : "bg-[#252B2E]"
                  }`}
                />
              </div>
              <span
                className={`text-[13px] leading-tight ${
                  isCurrent
                    ? "font-semibold text-[#F1F2F4]"
                    : isActiveOrDone
                      ? "font-medium text-[#B4B9BF]"
                      : "text-[#888F96]"
                }`}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function formatEur(value: number): string {
  return `€${value.toFixed(2)}`
}

function toPdfContract(contract: LeadContract): TattooContract {
  return {
    id: contract.id,
    contractNumber: contract.contractNumber,
    customer: {
      id: "lead-adrian",
      name: contract.leadName,
      email: "marian.schneider@gmail.com",
      phone: "+49 176 12345678",
      initials: contract.leadName.slice(0, 2).toUpperCase(),
      city: contract.studio,
    },
    artist: contract.artist,
    style: contract.tattoo.style,
    designName: `${contract.tattoo.style} · ${contract.tattoo.bodyPart}`,
    dimensions: {
      width: 10,
      height: 15,
      unit: "cm",
    },
    bodyArea: contract.tattoo.bodyPart,
    estimatedDuration: contract.tattoo.durationRange,
    artworkUrl: contract.tattoo.thumbnailUrl,
    appointmentType: "flexible",
    startDate: "2026-12-01",
    endDate: "2026-12-05",
    appointmentNote: contract.when.note,
    originalPrice: contract.pricing.regularPrice,
    discountPercent: contract.pricing.discountPercent,
    finalPrice: contract.pricing.totalPrice,
    depositOption: "custom",
    depositAmount: contract.paymentPlan[0]?.amount ?? 80,
    depositAllocation: "studio_100",
    depositSplitPercent: 0,
    artistSharePercent: contract.studioOnly.artistSharePercent,
    artistTotalPayout: contract.studioOnly.artistEarns,
    studioTotalShare: contract.pricing.totalPrice - contract.studioOnly.artistEarns,
    paymentPlan: contract.paymentPlan.map((p, idx) => ({
      id: p.id,
      name: p.label,
      percentage: 0,
      amount: p.amount,
      dueDateTrigger: p.dueDate,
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
    internalNotes: contract.studioOnly.internalNotes,
    status:
      contract.status === "Signed"
        ? "Signed"
        : contract.status === "Sent for signature"
          ? "Pending Signature"
          : "Draft",
    createdAt: "2026-11-26 11:45",
  }
}

type LeadContractsTabProps = {
  contracts: LeadContract[]
  onUpdateContracts: (updater: (prev: LeadContract[]) => LeadContract[]) => void
  onNewContract: () => void
  onOpenDesignAi: (designId: string) => void
  onToast: (msg: string) => void
}

export default function LeadContractsTab({
  contracts,
  onUpdateContracts,
  onNewContract,
  onOpenDesignAi,
  onToast,
}: LeadContractsTabProps) {
  const [openedContractId, setOpenedContractId] = useState<string | null>(null)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [pdfContract, setPdfContract] = useState<TattooContract | null>(null)

  const openedContract = contracts.find((c) => c.id === openedContractId) ?? null

  const handleSendForSignature = (contract: LeadContract) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    onUpdateContracts((prev) =>
      prev.map((c) => {
        if (c.id !== contract.id) return c
        return {
          ...c,
          status: c.status === "Signed" ? "Signed" : "Sent for signature",
          sentForSignature: true,
          updatedAtLabel: `Updated ${nowTime}`,
          activity: [
            {
              id: `act-${Date.now()}`,
              title: "Contract sent for customer signature",
              detail: "status changed to Sent for signature",
              time: nowTime,
            },
            ...c.activity,
          ],
        }
      }),
    )
    onToast(`Signature request sent for ${contract.contractNumber}`)
  }

  const handleMarkSigned = (contract: LeadContract) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    onUpdateContracts((prev) =>
      prev.map((c) => {
        if (c.id !== contract.id) return c
        return {
          ...c,
          status: "Signed",
          sentForSignature: true,
          updatedAtLabel: `Updated ${nowTime}`,
          signature: {
            signed: true,
            signedAt: `26 Nov 2026, ${nowTime}`,
          },
          activity: [
            {
              id: `act-${Date.now()}`,
              title: "Customer signed contract",
              detail: "status changed to Signed",
              time: nowTime,
            },
            ...c.activity,
          ],
        }
      }),
    )
    setShowMoreMenu(false)
    onToast(`Contract ${contract.contractNumber} marked as Signed`)
  }

  const handleCopySignatureLink = (contract: LeadContract) => {
    const url = `https://supreme-ink.crm/sign/${contract.contractNumber.toLowerCase()}`
    navigator.clipboard?.writeText(url)
    setShowMoreMenu(false)
    onToast("Signature link copied to clipboard")
  }

  // ─── SCREEN 2 · CONTRACT OPENED ─────────────────────────────────────────────
  if (openedContract) {
    const depositAmount = openedContract.paymentPlan[0]?.amount ?? 0
    const totalAmount = openedContract.pricing.totalPrice
    const depositWidthPercent =
      totalAmount > 0 ? Math.min(100, Math.max(8, (depositAmount / totalAmount) * 100)) : 15

    return (
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        {/* Header */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-[#2A3034] bg-[#0F1418] px-3 py-1.5 text-[13px] font-semibold text-[#B4B9BF] transition-colors hover:border-[#E9B64F] hover:text-[#F1F2F4]"
              onClick={() => {
                setOpenedContractId(null)
                setShowMoreMenu(false)
              }}
              type="button"
            >
              <ArrowLeft className="size-4" />
              <span>Contracts</span>
            </button>

            <div className="relative flex flex-wrap items-center gap-2">
              <button
                className="inline-flex min-h-[36px] items-center gap-2 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015] transition-all hover:brightness-110 disabled:opacity-50"
                disabled={openedContract.status === "Signed"}
                onClick={() => handleSendForSignature(openedContract)}
                type="button"
              >
                <Send className="size-3.5" />
                <span>
                  {openedContract.sentForSignature && openedContract.status !== "Signed"
                    ? "Resend for signature"
                    : "Send for signature"}
                </span>
              </button>

              <button
                className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-[#52575B] bg-transparent px-3.5 py-2 text-[13px] font-semibold text-[#F1F2F4] transition-colors hover:border-[#E9B64F] hover:text-[#E9B64F]"
                onClick={() => setPdfContract(toPdfContract(openedContract))}
                type="button"
              >
                <FileText className="size-3.5" />
                <span>Preview PDF</span>
              </button>

              <button
                aria-label="More contract actions"
                className="inline-flex size-9 min-h-[36px] items-center justify-center rounded-xl border border-[#2A3034] bg-[#0F1418] text-[#B4B9BF] transition-colors hover:border-[#52575B] hover:text-[#F1F2F4]"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                type="button"
              >
                <MoreHorizontal className="size-4" />
              </button>

              {showMoreMenu && (
                <div className="absolute right-0 top-11 z-30 w-52 rounded-xl border border-[#343A3E] bg-[#0F1418] p-1.5 shadow-2xl">
                  <button
                    className="flex min-h-[36px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-[#F1F2F4] hover:bg-[#1A2024]"
                    onClick={() => handleCopySignatureLink(openedContract)}
                    type="button"
                  >
                    <Copy className="size-3.5 text-[#888F96]" />
                    <span>Copy signature link</span>
                  </button>
                  {openedContract.status !== "Signed" && (
                    <button
                      className="flex min-h-[36px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-[#BDE3D2] hover:bg-[#123E2D]/50"
                      onClick={() => handleMarkSigned(openedContract)}
                      type="button"
                    >
                      <CheckCircle2 className="size-3.5 text-[#29BA75]" />
                      <span>Mark as signed</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-mono text-[15px] font-bold tracking-tight text-[#F1F2F4]">
                {openedContract.contractNumber}
              </h2>
              <StatusPill status={openedContract.status} />
            </div>
            <p className="text-[13px] text-[#888F96]">
              {openedContract.createdAtLabel} · {openedContract.updatedAtLabel}
            </p>
          </div>

          <div className="border-t border-[#252B2E] pt-3">
            <ContractProgressLine status={openedContract.status} />
          </div>
        </div>

        {/* Section: Tattoo */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-[14px] font-bold text-[#F1F2F4]">Tattoo</h3>
            <button
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-semibold text-[#E9B64F] transition-colors hover:bg-[#302414]"
              onClick={() => onOpenDesignAi(openedContract.tattoo.aiDesignId)}
              type="button"
            >
              <Sparkles className="size-3.5" />
              <span>View AI design #{openedContract.tattoo.aiDesignId}</span>
              <ExternalLink className="size-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="size-24 shrink-0 overflow-hidden rounded-xl border border-[#2A3034] bg-[#0B0D10]">
              <img
                alt={`${openedContract.tattoo.style} ${openedContract.tattoo.bodyPart} design`}
                className="size-full object-cover"
                src={openedContract.tattoo.thumbnailUrl}
              />
            </div>

            <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              <div>
                <dt className="text-[13px] text-[#888F96]">Style</dt>
                <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                  {openedContract.tattoo.style}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#888F96]">Body part</dt>
                <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                  {openedContract.tattoo.bodyPart}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#888F96]">Gender</dt>
                <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                  {openedContract.tattoo.gender}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#888F96]">Size</dt>
                <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                  {openedContract.tattoo.size}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#888F96]">Duration range</dt>
                <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                  {openedContract.tattoo.durationRange}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#888F96]">Studio location</dt>
                <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                  {openedContract.studio}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#888F96]">Estimate range</dt>
                <dd className="text-[13px] font-semibold text-[#B4B9BF]">
                  {openedContract.tattoo.estimateRange}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Section: When */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <h3 className="mb-3 text-[14px] font-bold text-[#F1F2F4]">When</h3>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#F1F2F4]">
              <Calendar className="size-4 text-[#E9B64F]" />
              <span>Flexible timeframe · {openedContract.when.timeframeLabel}</span>
            </div>
            <span className="rounded-full border border-[#2A3034] bg-[#0F1418] px-3 py-1 text-[13px] text-[#B4B9BF]">
              {openedContract.when.note}
            </span>
          </div>
        </section>

        {/* Section: Price */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <h3 className="mb-3 text-[14px] font-bold text-[#F1F2F4]">Price</h3>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#888F96]">Regular price</span>
              <span className="font-medium text-[#B4B9BF]">
                {formatEur(openedContract.pricing.regularPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#888F96]">
                Discount {openedContract.pricing.discountPercent}%
              </span>
              <span className="font-medium text-[#75D9B3]">
                −{formatEur(openedContract.pricing.discountAmount)}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#252B2E] pt-3">
              <span className="text-[14px] font-semibold text-[#F1F2F4]">Total</span>
              <span className="text-2xl font-extrabold tracking-tight text-[#E9B64F]">
                {formatEur(openedContract.pricing.totalPrice)}
              </span>
            </div>
          </div>
        </section>

        {/* Section: Payment plan */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <h3 className="mb-3 text-[14px] font-bold text-[#F1F2F4]">Payment plan</h3>

          {/* Slim proportional bar (visual only, no percentages) */}
          <div className="mb-4 flex h-2 w-full overflow-hidden rounded-full bg-[#1C2428]">
            <div
              className="h-full bg-[#E9B64F]"
              style={{ width: `${depositWidthPercent}%` }}
            />
            <div className="h-full flex-1 bg-[#343A3E]" />
          </div>

          <div className="divide-y divide-[#252B2E]">
            {openedContract.paymentPlan.map((item) => {
              const isPaid = item.status === "paid"
              return (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  key={item.id}
                >
                  <div>
                    <p className="text-[13px] font-semibold text-[#F1F2F4]">{item.label}</p>
                    <p className="text-[13px] text-[#888F96]">{item.dueDate}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[14px] font-bold text-[#F1F2F4]">
                      {formatEur(item.amount)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[13px] font-medium capitalize ${
                        isPaid
                          ? "border-[#268961]/50 bg-[#123E2D]/70 text-[#BDE3D2]"
                          : "border-[#343A3E] bg-[#1A2024] text-[#B4B9BF]"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Section: Terms attached */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <h3 className="mb-3 text-[14px] font-bold text-[#F1F2F4]">Terms attached</h3>
          <ul className="space-y-2.5">
            {openedContract.terms.map((term) => (
              <li
                className="flex items-start gap-2.5 rounded-xl border border-[#252B2E] bg-[#0F1418] p-3"
                key={term.id}
              >
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#75D9B3]" />
                <div>
                  <p className="text-[13px] font-semibold text-[#F1F2F4]">{term.title}</p>
                  <p className="text-[13px] text-[#888F96]">{term.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Section: Signature */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[14px] font-bold text-[#F1F2F4]">Customer signature</h3>
            <span className="text-[13px] font-medium text-[#BDE3D2]">
              Artist accepted: {openedContract.artistAccepted ? "Yes" : "No"}
            </span>
          </div>

          {openedContract.signature.signed ? (
            <div className="flex min-h-[84px] items-center justify-between rounded-xl border border-[#268961]/50 bg-[#123E2D]/30 px-4 py-3">
              <div>
                <p className="text-[14px] font-semibold text-[#BDE3D2]">
                  Signed by {openedContract.leadName}
                </p>
                <p className="text-[13px] text-[#888F96]">
                  {openedContract.signature.signedAt}
                </p>
              </div>
              <CheckCircle2 className="size-5 text-[#29BA75]" />
            </div>
          ) : (
            <div className="flex min-h-[84px] items-center justify-center rounded-xl border border-dashed border-[#343A3E] bg-[#0B0D10] px-4 py-4">
              <span className="text-[13px] text-[#888F96]">Not signed yet</span>
            </div>
          )}
        </section>

        {/* Section: Studio only (visibly different) */}
        <section className="rounded-2xl border border-dashed border-[#90703E]/70 bg-[#14120E] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-[#E9B64F]" />
              <h3 className="text-[14px] font-bold text-[#E7D8BD]">Studio only</h3>
            </div>
            <span className="rounded-full border border-[#90703E]/50 bg-[#3B2D16]/60 px-2.5 py-0.5 text-[13px] font-medium text-[#E7D8BD]">
              Not shown to the customer
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            <div>
              <dt className="text-[13px] text-[#888F96]">Artist</dt>
              <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                {openedContract.artist}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#888F96]">Share</dt>
              <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                {openedContract.studioOnly.artistSharePercent}%
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#888F96]">Artist earns</dt>
              <dd className="text-[13px] font-semibold text-[#E9B64F]">
                {formatEur(openedContract.studioOnly.artistEarns)}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#888F96]">Deposit allocation</dt>
              <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                {openedContract.studioOnly.depositAllocation}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#888F96]">Payout recorded</dt>
              <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                {formatEur(openedContract.studioOnly.payoutRecorded)}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-[#888F96]">Internal notes</dt>
              <dd className="text-[13px] font-semibold text-[#F1F2F4]">
                {openedContract.studioOnly.internalNotes}
              </dd>
            </div>
          </dl>
        </section>

        {/* Activity timeline (newest first) */}
        <section className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5">
          <h3 className="mb-3 text-[14px] font-bold text-[#F1F2F4]">Activity</h3>
          <ol className="space-y-3">
            {openedContract.activity.map((event) => (
              <li className="flex items-start justify-between gap-3 text-[13px]" key={event.id}>
                <div className="flex items-start gap-2.5">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#E9B64F]" />
                  <p className="text-[#F1F2F4]">
                    {event.title}
                    {event.detail ? (
                      <span className="text-[#888F96]"> · {event.detail}</span>
                    ) : null}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[13px] text-[#888F96]">
                  {event.time}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {pdfContract && (
          <ContractPdfModal
            contract={pdfContract}
            isOpen={true}
            onClose={() => setPdfContract(null)}
          />
        )}
      </div>
    )
  }

  // ─── SCREEN 1 · CONTRACTS TAB (LIST) ────────────────────────────────────────
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#F1F2F4]">Contracts</h2>
          <p className="mt-0.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#888F96]">
            {contracts[0]?.leadName.toUpperCase() ?? "ADRIAN"} · {contracts.length}{" "}
            {contracts.length === 1 ? "CONTRACT" : "CONTRACTS"}
          </p>
        </div>

        <button
          className="inline-flex min-h-[36px] items-center gap-2 rounded-xl bg-[#E9B64F] px-4 py-2 text-[13px] font-bold text-[#172015] transition-all hover:brightness-110"
          onClick={onNewContract}
          type="button"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>New contract</span>
        </button>
      </div>

      {/* Contract Cards */}
      <div className="flex flex-col gap-4">
        {contracts.map((contract) => (
          <article
            className="rounded-2xl border border-[#2A3034] bg-[#121920] p-4 sm:p-5 transition-colors hover:border-[#3A4248]"
            key={contract.id}
          >
            {/* Top row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[14px] font-bold text-[#F1F2F4]">
                {contract.contractNumber}
              </span>
              <StatusPill status={contract.status} />
            </div>

            {/* 4-stop progress line */}
            <div className="mt-3 border-b border-[#252B2E] pb-3.5">
              <ContractProgressLine status={contract.status} />
            </div>

            {/* Body: Two columns */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Left: Tattoo & Timeframe */}
              <div className="flex items-start gap-3">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-[#2A3034] bg-[#0B0D10]">
                  <img
                    alt={`${contract.tattoo.style} ${contract.tattoo.bodyPart}`}
                    className="size-full object-cover"
                    src={contract.tattoo.thumbnailUrl}
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-[13px] font-semibold text-[#F1F2F4]">
                    {contract.tattoo.style} · {contract.tattoo.bodyPart} · {contract.tattoo.size}
                  </p>
                  <p className="flex items-center gap-1.5 text-[13px] text-[#B4B9BF]">
                    <Clock className="size-3.5 text-[#888F96]" />
                    <span>{contract.tattoo.durationRange}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-[13px] text-[#888F96]">
                    <MapPin className="size-3.5" />
                    <span>
                      {contract.when.timeframeLabel} · {contract.studio}
                    </span>
                  </p>
                </div>
              </div>

              {/* Right: Money */}
              <div className="flex flex-col items-start sm:items-end sm:text-right">
                <span className="text-2xl font-extrabold tracking-tight text-[#E9B64F]">
                  {formatEur(contract.pricing.totalPrice)}
                </span>
                <span className="text-[13px] text-[#888F96]">
                  {formatEur(contract.pricing.regularPrice)} − {contract.pricing.discountPercent}%
                  discount
                </span>
                <span className="mt-1 text-[13px] font-medium text-[#B4B9BF]">
                  Deposit {formatEur(contract.paymentPlan[0]?.amount ?? 0)} due 25 Nov
                </span>
              </div>
            </div>

            {/* Footer chips & actions */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#252B2E] pt-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#2A3034] bg-[#0F1418] px-3 py-1 text-[13px] text-[#B4B9BF]">
                  Artist: {contract.artist} · {contract.artistAccepted ? "Accepted" : "Pending"}
                </span>
                <span className="rounded-full border border-[#2A3034] bg-[#0F1418] px-3 py-1 text-[13px] text-[#888F96]">
                  {contract.sentForSignature
                    ? contract.signature.signed
                      ? "Signed by customer"
                      : "Sent for signature"
                    : "Not sent for signature yet"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-[#52575B] bg-transparent px-4 py-1.5 text-[13px] font-semibold text-[#F1F2F4] transition-colors hover:border-[#E9B64F] hover:text-[#E9B64F]"
                  onClick={() => setOpenedContractId(contract.id)}
                  type="button"
                >
                  Open
                </button>
                <button
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#E9B64F] px-4 py-1.5 text-[13px] font-bold text-[#172015] transition-all hover:brightness-110 disabled:opacity-50"
                  disabled={contract.status === "Signed"}
                  onClick={() => handleSendForSignature(contract)}
                  type="button"
                >
                  <Send className="size-3.5" />
                  <span>Send for signature</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
