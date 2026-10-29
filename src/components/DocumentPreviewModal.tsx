import { DocumentItem } from "./LeadDocumentsTab"

type DocumentPreviewModalProps = {
  document: DocumentItem | null
  onClose: () => void
  onToast: (msg: string) => void
}

export default function DocumentPreviewModal({
  document,
  onClose,
  onToast,
}: DocumentPreviewModalProps) {
  if (!document) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#303840] bg-[#0e1317] text-[#f1f2f4] shadow-2xl overflow-hidden my-6">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-[#252d33] bg-[#141b21] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#3e1919] text-xs font-bold text-[#f87171] border border-[#6b2c2c]">
              {document.format.toUpperCase()}
            </span>
            <div>
              <h3 className="text-sm font-bold text-white truncate max-w-md">{document.title}</h3>
              <p className="text-[11px] text-[#888f96]">
                {document.fileSize} · Uploaded {document.uploadedAt} · Category: {document.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="rounded-lg border border-[#343e48] bg-[#1a232b] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#f3bf64] transition-colors"
              onClick={() => onToast(`Downloading ${document.fileName}...`)}
              type="button"
            >
              ⬇️ Download
            </button>
            <button
              aria-label="Close modal"
              className="flex size-8 items-center justify-center rounded-lg text-[#888f96] hover:bg-[#202932] hover:text-white"
              onClick={onClose}
              type="button"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Document Content Paper Simulation */}
        <div className="p-6 max-h-[70vh] overflow-y-auto bg-[#0a0e11]">
          <div className="rounded-xl border border-[#2b333a] bg-[#12181e] p-6 shadow-inner text-xs space-y-4">
            {/* Document Header */}
            <div className="flex items-center justify-between border-b border-[#262f37] pb-4">
              <div>
                <p className="font-extrabold text-[#f3bf64] tracking-widest text-sm uppercase">
                  TATTOO SOCIETY
                </p>
                <p className="text-[10px] text-[#888f96]">Studio Bielefeld · Jahnplatz 4</p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-[#123e2d] px-2.5 py-0.5 text-[10px] font-bold text-[#3ccb86]">
                  {document.status === "signed" ? "OFFICIALLY SIGNED & VERIFIED" : "DOCUMENT PREVIEW"}
                </span>
                <p className="text-[10px] text-[#888f96] mt-1">Ref: DOC-2026-9041</p>
              </div>
            </div>

            {/* Document Body */}
            <div>
              <h4 className="text-sm font-bold text-white mb-2">{document.title}</h4>
              <p className="text-[#a0a8b0] leading-relaxed">
                This legal instrument records the acknowledgment, informed consent, and studio terms
                executed between <strong>Tattoo Society Studios</strong> and the participating client:
              </p>
            </div>

            {/* Client Info Grid */}
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#182128] p-3 border border-[#242e37]">
              <div>
                <span className="text-[#888f96] text-[10px]">Client Name:</span>
                <p className="font-bold text-white">Marian Schneider</p>
              </div>
              <div>
                <span className="text-[#888f96] text-[10px]">Date of Birth:</span>
                <p className="font-bold text-white">14.07.1994 (Age: 32)</p>
              </div>
              <div>
                <span className="text-[#888f96] text-[10px]">Contact Phone:</span>
                <p className="font-medium text-[#b4b9bf]">+49 176 12345678</p>
              </div>
              <div>
                <span className="text-[#888f96] text-[10px]">Lead Artist:</span>
                <p className="font-bold text-[#f3bf64]">Spencer Ink</p>
              </div>
            </div>

            {/* Clauses */}
            <div className="space-y-2 border-t border-[#262f37] pt-3">
              <h5 className="font-bold text-white text-[11px]">Medical & Procedure Disclosures:</h5>
              <div className="flex items-start gap-2 text-[#a0a8b0]">
                <span className="text-[#3ccb86] font-bold">✓</span>
                <p>Client certifies no active pregnancy, blood-borne infections, or hemophilia.</p>
              </div>
              <div className="flex items-start gap-2 text-[#a0a8b0]">
                <span className="text-[#3ccb86] font-bold">✓</span>
                <p>Client has received the 24h pre-care hygiene guidelines and aftercare protocol.</p>
              </div>
              <div className="flex items-start gap-2 text-[#a0a8b0]">
                <span className="text-[#3ccb86] font-bold">✓</span>
                <p>Design placement approved: Forearm (right) — 30 × 20 cm Lion Realism.</p>
              </div>
            </div>

            {/* Digital Signature Box */}
            <div className="rounded-xl border border-[#3b4b39] bg-[#14231b] p-4 mt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-[#3ccb86] font-bold uppercase tracking-wider">
                    Digital Signature Verification
                  </p>
                  <p className="text-sm font-script text-white mt-1 italic font-serif">
                    Marian Schneider
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#888f96] block">Verified Timestamp</span>
                  <span className="text-xs font-mono font-bold text-[#bde3d2]">
                    Oct 12, 2026 13:35 CEST
                  </span>
                </div>
              </div>
              <p className="mt-2 text-[9px] font-mono text-[#729283] truncate">
                Hash: SHA-256: 8a4c10ef923bc9812984abdf39857d421893cbe82
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-[#252d33] bg-[#141b21] px-5 py-3">
          <span className="text-[11px] text-[#888f96]">
            Document encrypted & securely archived in AWS S3 (Frankfurt)
          </span>
          <div className="flex items-center gap-2">
            <button
              className="rounded-lg border border-[#343e48] px-3.5 py-1.5 text-xs font-semibold text-[#b4b9bf] hover:text-white"
              onClick={onClose}
              type="button"
            >
              Close
            </button>
            <button
              className="rounded-lg bg-[#f3bf64] px-4 py-1.5 text-xs font-bold text-[#172015] hover:brightness-105"
              onClick={() => {
                onToast("Document link copied to clipboard")
                onClose()
              }}
              type="button"
            >
              Share Link
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
