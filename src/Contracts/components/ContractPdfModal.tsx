import { useState } from "react"
import { jsPDF } from "jspdf"
import { TattooContract } from "../contractData"
import {
  Download,
  X,
  FileCheck2,
  ShieldCheck,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react"

type ContractPdfModalProps = {
  contract: TattooContract
  isOpen: boolean
  onClose: () => void
}

export default function ContractPdfModal({
  contract,
  isOpen,
  onClose,
}: ContractPdfModalProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)

  if (!isOpen) return null

  const handleDownloadPdf = () => {
    setIsGenerating(true)
    try {
      const doc = new jsPDF({
        unit: "pt",
        format: "a4",
      })

      // Page dimensions
      const pageWidth = doc.internal.pageSize.getWidth()

      // Header Banner (Dark Atelier Aesthetic)
      doc.setFillColor(15, 20, 24)
      doc.rect(0, 0, pageWidth, 90, "F")

      // Gold Accent Line
      doc.setDrawColor(243, 191, 100)
      doc.setLineWidth(3)
      doc.line(0, 90, pageWidth, 90)

      // Atelier Branding Header
      doc.setTextColor(243, 191, 100)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(18)
      doc.text("SUPREME TATTOO ATELIER", 40, 42)

      doc.setTextColor(180, 185, 191)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(9)
      doc.text("TORSTRASSE 142, 10119 BERLIN MITTE · GERMANY", 40, 58)
      doc.text("OFFICIAL TATTOO SERVICE AGREEMENT & COMMISSION CONTRACT", 40, 72)

      // Contract Number & Date (Right Header)
      doc.setTextColor(241, 242, 244)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.text(contract.contractNumber, pageWidth - 40, 42, { align: "right" })

      doc.setFont("helvetica", "normal")
      doc.setFontSize(9)
      doc.setTextColor(136, 143, 150)
      doc.text(`Created: ${contract.createdAt}`, pageWidth - 40, 58, { align: "right" })
      doc.text(`Status: ${contract.status.toUpperCase()}`, pageWidth - 40, 72, { align: "right" })

      // Section 1: Parties
      let y = 125
      doc.setDrawColor(220, 224, 230)
      doc.setLineWidth(0.8)

      doc.setTextColor(20, 24, 28)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.text("1. CONTRACT PARTIES", 40, y)
      y += 18

      // Customer Info Box
      doc.setFillColor(248, 249, 250)
      doc.rect(40, y, pageWidth - 80, 54, "F")
      doc.rect(40, y, pageWidth - 80, 54, "S")

      doc.setFont("helvetica", "bold")
      doc.setFontSize(10)
      doc.setTextColor(30, 36, 42)
      doc.text(`Client: ${contract.customer.name}`, 52, y + 20)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(80, 86, 92)
      doc.text(`Email: ${contract.customer.email}`, 52, y + 36)
      doc.text(`Phone: ${contract.customer.phone}`, 320, y + 36)
      doc.text(`Studio Assigned Artist: ${contract.artist}`, 320, y + 20)

      y += 76

      // Section 2: Artwork & Appointment Specifications
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.setTextColor(20, 24, 28)
      doc.text("2. ARTWORK & SESSION SPECIFICATIONS", 40, y)
      y += 18

      doc.setFillColor(248, 249, 250)
      doc.rect(40, y, pageWidth - 80, 70, "F")
      doc.rect(40, y, pageWidth - 80, 70, "S")

      doc.setFont("helvetica", "normal")
      doc.setFontSize(9.5)
      doc.setTextColor(50, 55, 60)

      doc.text(`Design / Motif: ${contract.designName}`, 52, y + 20)
      doc.text(`Artistic Style: ${contract.style}`, 52, y + 36)
      doc.text(`Body Area: ${contract.bodyArea}`, 52, y + 52)

      doc.text(
        `Dimensions: ${contract.dimensions.width} × ${contract.dimensions.height} ${contract.dimensions.unit}`,
        320,
        y + 20
      )
      doc.text(`Est. Duration: ${contract.estimatedDuration}`, 320, y + 36)
      doc.text(
        `Timeframe: ${
          contract.appointmentType === "fixed"
            ? contract.startDate
            : `${contract.startDate} - ${contract.endDate}`
        }`,
        320,
        y + 52
      )

      y += 92

      // Section 3: Financial Terms & Installments
      doc.setFont("helvetica", "bold")
      doc.setFontSize(12)
      doc.setTextColor(20, 24, 28)
      doc.text("3. PRICING, DEPOSIT & PAYMENT MILESTONES", 40, y)
      y += 18

      // Financial Summary Header
      doc.setFillColor(243, 244, 246)
      doc.rect(40, y, pageWidth - 80, 36, "F")

      doc.setFont("helvetica", "bold")
      doc.setFontSize(10)
      doc.setTextColor(30, 36, 42)
      doc.text(`Original Display Price: €${contract.originalPrice.toFixed(2)}`, 52, y + 22)
      doc.text(`Applied Discount: ${contract.discountPercent}%`, 250, y + 22)

      doc.setTextColor(190, 130, 20)
      doc.text(`Final Contract Price: €${contract.finalPrice.toFixed(2)}`, pageWidth - 52, y + 22, {
        align: "right",
      })

      y += 46

      // Payment Table Header
      doc.setFillColor(235, 238, 242)
      doc.rect(40, y, pageWidth - 80, 20, "F")
      doc.setFont("helvetica", "bold")
      doc.setFontSize(8.5)
      doc.setTextColor(60, 65, 70)
      doc.text("MILESTONE", 52, y + 14)
      doc.text("PERCENTAGE", 200, y + 14)
      doc.text("TRIGGER / DUE DATE", 320, y + 14)
      doc.text("AMOUNT (€)", pageWidth - 52, y + 14, { align: "right" })

      y += 20

      // Table Rows
      contract.paymentPlan.forEach((plan) => {
        doc.setFillColor(plan.isDeposit ? 254 : 255, plan.isDeposit ? 251 : 255, plan.isDeposit ? 238 : 255)
        doc.rect(40, y, pageWidth - 80, 22, "F")
        doc.setDrawColor(230, 232, 236)
        doc.line(40, y + 22, pageWidth - 40, y + 22)

        doc.setFont("helvetica", plan.isDeposit ? "bold" : "normal")
        doc.setFontSize(9)
        doc.setTextColor(30, 35, 40)
        doc.text(plan.name, 52, y + 15)
        doc.text(plan.isDeposit ? "Upfront Deposit" : `${plan.percentage}%`, 200, y + 15)
        doc.text(plan.dueDateTrigger, 320, y + 15)
        doc.text(`€${plan.amount.toFixed(2)}`, pageWidth - 52, y + 15, { align: "right" })

        y += 22
      })

      y += 18

      // Section 4: Legal Clauses & Signatures
      doc.setFont("helvetica", "bold")
      doc.setFontSize(11)
      doc.setTextColor(20, 24, 28)
      doc.text("4. LEGAL TERMS & SIGNATURE CLAUSES", 40, y)
      y += 16

      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(90, 95, 100)
      doc.text(
        "• The client confirms receiving and accepting the Terms & Conditions and Studio Hygiene Protocols.",
        40,
        y
      )
      y += 12
      doc.text(
        "• The upfront deposit is credited towards the total price and covers stencil preparation and calendar lock.",
        40,
        y
      )
      y += 12
      if (contract.contractOptions.immediateStartWaiver) {
        doc.text(
          "• Immediate Start of Service: The client explicitly agrees to early service initiation and waives the 14-day withdrawal right.",
          40,
          y
        )
        y += 12
      }
      if (contract.contractOptions.customClauseText) {
        doc.text(`• Special Clause: ${contract.contractOptions.customClauseText}`, 40, y)
        y += 12
      }

      y += 24

      // Signature Boxes
      const boxWidth = (pageWidth - 100) / 2
      // Client Box
      doc.setDrawColor(200, 205, 210)
      doc.rect(40, y, boxWidth, 75)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(8.5)
      doc.setTextColor(30, 36, 42)
      doc.text("CLIENT SIGNATURE", 48, y + 16)
      doc.setFont("helvetica", "italic")
      doc.setFontSize(10)
      doc.setTextColor(40, 80, 160)
      doc.text(contract.signedAt ? `/s/ ${contract.customer.name}` : "(Awaiting Digital Signature via Link)", 48, y + 45)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.5)
      doc.setTextColor(120, 125, 130)
      doc.text(contract.signedAt ? `Verified signed: ${contract.signedAt}` : "Signature link transmitted by Supreme Studio", 48, y + 65)

      // Studio Representative Box
      doc.rect(60 + boxWidth, y, boxWidth, 75)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(8.5)
      doc.setTextColor(30, 36, 42)
      doc.text("STUDIO REPRESENTATIVE / ARTIST", 68 + boxWidth, y + 16)
      doc.setFont("helvetica", "italic")
      doc.setFontSize(10)
      doc.setTextColor(190, 130, 20)
      doc.text(`/s/ Spencer Ink (Master Resident)`, 68 + boxWidth, y + 45)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.5)
      doc.setTextColor(120, 125, 130)
      doc.text("Authorized Studio Representative · Berlin HQ", 68 + boxWidth, y + 65)

      // Footer
      doc.setFont("helvetica", "normal")
      doc.setFontSize(7.5)
      doc.setTextColor(140, 145, 150)
      doc.text(
        `Supreme Tattoo Atelier · Torstraße 142 · 10119 Berlin · Contract ID: ${contract.id} · Page 1 of 1`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 25,
        { align: "center" }
      )

      doc.save(`${contract.contractNumber}_Supreme_Tattoo_Contract.pdf`)
      setDownloadSuccess(true)
      setTimeout(() => setDownloadSuccess(false), 3000)
    } catch (err) {
      console.error("PDF generation failed:", err)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex flex-col w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-2xl border border-[#2A3034] bg-[#0E1317] shadow-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#1F262B] px-6 py-4 bg-[#090E12]">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#F3BF64]/10 border border-[#F3BF64]/25 text-[#F3BF64]">
              <FileCheck2 className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F1F2F4] flex items-center gap-2">
                Contract Document Preview
                <span className="rounded-full bg-[#302414] border border-[#F3BF64]/30 px-2 py-0.5 text-[10px] font-mono text-[#F3BF64]">
                  {contract.contractNumber}
                </span>
              </h2>
              <p className="text-xs text-[#888F96]">
                Official legal tattoo agreement between Supreme Studio and {contract.customer.name}
              </p>
            </div>
          </div>
          <button
            aria-label="Close dialog"
            className="flex size-8 items-center justify-center rounded-lg text-[#888F96] hover:bg-[#1A2126] hover:text-white transition-colors"
            onClick={onClose}
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Paper Container Body (Document Sim) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0B0F13] text-[#F1F2F4] text-xs">
          {/* Studio Header Ribbon */}
          <div className="rounded-xl border border-[#2A3034] bg-[#12181D] p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F262B] pb-4">
              <div>
                <span className="text-[10px] font-bold tracking-[2.5px] uppercase text-[#F3BF64]">
                  Supreme Tattoo Atelier
                </span>
                <h3 className="text-lg font-bold text-white tracking-tight mt-0.5">
                  Tattoo Service Agreement & Payment Plan
                </h3>
                <p className="text-[11px] text-[#888F96]">
                  Torstraße 142, 10119 Berlin Mitte · Official Registry
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    contract.status === "Signed"
                      ? "bg-[#29BA75]/15 text-[#29BA75] border border-[#29BA75]/30"
                      : contract.status === "Pending Signature"
                      ? "bg-[#F3BF64]/15 text-[#F3BF64] border border-[#F3BF64]/30"
                      : "bg-[#2A3034] text-[#B4B9BF]"
                  }`}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {contract.status}
                </span>
                <p className="mt-1 text-[11px] text-[#888F96]">Date: {contract.createdAt}</p>
              </div>
            </div>

            {/* Contract Parties Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="rounded-lg bg-[#0E1317] border border-[#1C2328] p-3">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#888F96]">
                  Client Information
                </span>
                <p className="text-sm font-semibold text-white mt-1">{contract.customer.name}</p>
                <p className="text-xs text-[#B4B9BF]">{contract.customer.email}</p>
                <p className="text-xs text-[#888F96]">{contract.customer.phone}</p>
              </div>
              <div className="rounded-lg bg-[#0E1317] border border-[#1C2328] p-3">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#888F96]">
                  Studio & Artist
                </span>
                <p className="text-sm font-semibold text-[#F3BF64] mt-1">{contract.artist}</p>
                <p className="text-xs text-[#B4B9BF]">Supreme Atelier Berlin HQ</p>
                <p className="text-xs text-[#888F96]">Room Assigned / Private Suite</p>
              </div>
            </div>
          </div>

          {/* Tattoo Specifications */}
          <div className="rounded-xl border border-[#2A3034] bg-[#12181D] p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F3BF64] mb-3 flex items-center gap-2">
              <Sparkles className="size-3.5" />
              Tattoo Specifications
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-[#0E1317] border border-[#1C2328]">
                <span className="text-[#888F96] text-[10px]">Motif</span>
                <p className="font-semibold text-white truncate">{contract.designName}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0E1317] border border-[#1C2328]">
                <span className="text-[#888F96] text-[10px]">Style</span>
                <p className="font-semibold text-white">{contract.style}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0E1317] border border-[#1C2328]">
                <span className="text-[#888F96] text-[10px]">Dimensions</span>
                <p className="font-semibold text-white">
                  {contract.dimensions.width} × {contract.dimensions.height} {contract.dimensions.unit}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0E1317] border border-[#1C2328]">
                <span className="text-[#888F96] text-[10px]">Body Placement</span>
                <p className="font-semibold text-white">{contract.bodyArea}</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-[#B4B9BF] bg-[#0E1317] rounded-lg p-2.5 border border-[#1C2328]">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#F3BF64]" />
                Estimated Duration: <strong className="text-white">{contract.estimatedDuration}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#F3BF64]" />
                Scheduled Window:{" "}
                <strong className="text-white">
                  {contract.appointmentType === "fixed"
                    ? contract.startDate
                    : `${contract.startDate} - ${contract.endDate}`}
                </strong>
              </span>
            </div>
          </div>

          {/* Pricing & Installments Breakdown */}
          <div className="rounded-xl border border-[#2A3034] bg-[#12181D] p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F3BF64]">
                Payment Terms & Schedule
              </h4>
              <div className="text-right">
                <span className="text-xs text-[#888F96]">Total Agreed Price: </span>
                <span className="text-sm font-bold text-[#F3BF64]">
                  €{contract.finalPrice.toFixed(2)}
                </span>
                {contract.discountPercent > 0 && (
                  <span className="ml-2 text-[10px] text-[#29BA75]">
                    ({contract.discountPercent}% off from €{contract.originalPrice.toFixed(2)})
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#1F262B]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#090E12] text-[#888F96] text-[10px] uppercase font-semibold">
                  <tr>
                    <th className="px-3 py-2">Milestone</th>
                    <th className="px-3 py-2">Share</th>
                    <th className="px-3 py-2">Due Date / Trigger</th>
                    <th className="px-3 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F262B] bg-[#0E1317]">
                  {contract.paymentPlan.map((milestone) => (
                    <tr
                      key={milestone.id}
                      className={milestone.isDeposit ? "bg-[#F3BF64]/5 font-medium" : ""}
                    >
                      <td className="px-3 py-2.5 text-white flex items-center gap-2">
                        {milestone.isDeposit && (
                          <span className="size-1.5 rounded-full bg-[#F3BF64]" />
                        )}
                        {milestone.name}
                      </td>
                      <td className="px-3 py-2.5 text-[#B4B9BF]">
                        {milestone.isDeposit ? "Deposit" : `${milestone.percentage}%`}
                      </td>
                      <td className="px-3 py-2.5 text-[#888F96]">{milestone.dueDateTrigger}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-white">
                        €{milestone.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legal Signatures Simulation */}
          <div className="rounded-xl border border-[#2A3034] bg-[#12181D] p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F3BF64] mb-3 flex items-center gap-2">
              <ShieldCheck className="size-3.5" />
              Signatures & Declarations
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-[#1F262B] bg-[#0A0E12] p-4 flex flex-col justify-between h-28">
                <div>
                  <span className="text-[10px] text-[#888F96] uppercase font-semibold">
                    Client Digital Signature
                  </span>
                  <p className="text-sm font-serif italic text-white mt-2">
                    {contract.signedAt ? `/s/ ${contract.customer.name}` : "(Pending client sign-off)"}
                  </p>
                </div>
                <p className="text-[10px] text-[#888F96]">
                  {contract.signedAt
                    ? `Digitally authenticated on ${contract.signedAt}`
                    : "Encrypted signature link dispatched via SMS & Email"}
                </p>
              </div>

              <div className="rounded-lg border border-[#1F262B] bg-[#0A0E12] p-4 flex flex-col justify-between h-28">
                <div>
                  <span className="text-[10px] text-[#888F96] uppercase font-semibold">
                    Studio Authorized Signatory
                  </span>
                  <p className="text-sm font-serif italic text-[#F3BF64] mt-2">
                    /s/ Spencer Ink (Master Resident)
                  </p>
                </div>
                <p className="text-[10px] text-[#888F96]">
                  Supreme Tattoo Atelier HQ · Authorized Studio Stamp
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between border-t border-[#1F262B] px-6 py-4 bg-[#090E12]">
          <div className="flex items-center gap-2 text-xs text-[#888F96]">
            {downloadSuccess ? (
              <span className="text-[#29BA75] flex items-center gap-1.5 font-medium animate-in fade-in">
                <CheckCircle2 className="size-4" />
                Contract PDF successfully generated and saved!
              </span>
            ) : (
              <span>Ready for high-resolution vector print & client archive</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg border border-[#2A3034] px-4 py-2 text-xs font-semibold text-[#B4B9BF] hover:bg-[#1A2126] hover:text-white transition-colors"
              onClick={onClose}
              type="button"
            >
              Close Preview
            </button>
            <button
              className="flex items-center gap-2 rounded-lg bg-[#F3BF64] px-4 py-2 text-xs font-bold text-[#172015] hover:brightness-110 active:translate-y-0.5 transition-all shadow-lg shadow-[#F3BF64]/20"
              disabled={isGenerating}
              onClick={handleDownloadPdf}
              type="button"
            >
              <Download className="size-3.5" />
              {isGenerating ? "Rendering PDF..." : "Download Official PDF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
