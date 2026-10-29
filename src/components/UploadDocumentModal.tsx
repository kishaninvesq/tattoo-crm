import { FormEvent, useState } from "react"
import { DocumentItem } from "./LeadDocumentsTab"

type UploadDocumentModalProps = {
  isOpen: boolean
  onClose: () => void
  onUpload: (doc: DocumentItem) => void
  onToast: (msg: string) => void
}

export default function UploadDocumentModal({
  isOpen,
  onClose,
  onUpload,
  onToast,
}: UploadDocumentModalProps) {
  const [title, setTitle] = useState("")
  const [fileName, setFileName] = useState("")
  const [category, setCategory] = useState<DocumentItem["category"]>("Consent & Waiver")
  const [format, setFormat] = useState<DocumentItem["format"]>("pdf")
  const [requiresSign, setRequiresSign] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const actualFileName =
      fileName.trim() || `${title.toLowerCase().replace(/\s+/g, "_")}.${format === "image" ? "png" : format}`

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      title: title.trim(),
      fileName: actualFileName,
      category,
      fileSize: "2.4 MB",
      uploadedAt: "Just now",
      status: requiresSign ? "pending" : "verified",
      format,
    }

    onUpload(newDoc)
    onToast(`Document "${newDoc.title}" uploaded successfully`)
    setTitle("")
    setFileName("")
    setRequiresSign(false)
    onClose()
  }

  const handleSimulateFileSelect = (name: string, ext: "pdf" | "image" | "doc") => {
    setFileName(name)
    if (!title) {
      setTitle(name.replace(/\.[^/.]+$/, "").replace(/_/g, " "))
    }
    setFormat(ext)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-[#303840] bg-[#0e1317] text-[#f1f2f4] shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#252d33] bg-[#141b21] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="text-base">📤</span>
            <h3 className="text-sm font-bold text-white">Upload Client Document</h3>
          </div>
          <button
            aria-label="Close upload modal"
            className="flex size-7 items-center justify-center rounded-lg text-[#888f96] hover:bg-[#202932] hover:text-white"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form className="p-5 space-y-4 text-xs" onSubmit={handleSubmit}>
          {/* File Dropzone */}
          <div
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors text-center cursor-pointer ${
              isDragging
                ? "border-[#f3bf64] bg-[#f3bf64]/5"
                : "border-[#2a343e] bg-[#11171d] hover:border-[#4b5866]"
            }`}
            onClick={() => handleSimulateFileSelect("Marian_Forearm_Reference_HD.png", "image")}
            onDragLeave={() => setIsDragging(false)}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              if (e.dataTransfer.files?.[0]) {
                const f = e.dataTransfer.files[0]
                const ext = f.name.endsWith(".pdf")
                  ? "pdf"
                  : f.name.match(/\.(png|jpg|jpeg|webp)$/i)
                  ? "image"
                  : "doc"
                handleSimulateFileSelect(f.name, ext)
              }
            }}
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-[#1b242d] text-lg mb-2 text-[#f3bf64]">
              📁
            </div>
            <p className="font-semibold text-white">
              {fileName ? fileName : "Drag & drop files here, or click to browse"}
            </p>
            <p className="text-[11px] text-[#888f96] mt-1">
              Supports PDF, PNG, JPG, DOCX up to 50MB
            </p>
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[#888f96]">Quick templates:</span>
            <button
              className="rounded-md border border-[#2a343e] bg-[#161f26] px-2 py-0.5 text-[#b4b9bf] hover:text-[#f3bf64]"
              onClick={() => {
                setTitle("Tattoo Aftercare & Healing Agreement")
                setFileName("Tattoo_Aftercare_Agreement.pdf")
                setCategory("Consent & Waiver")
                setFormat("pdf")
                setRequiresSign(true)
              }}
              type="button"
            >
              Aftercare Form
            </button>
            <button
              className="rounded-md border border-[#2a343e] bg-[#161f26] px-2 py-0.5 text-[#b4b9bf] hover:text-[#f3bf64]"
              onClick={() => {
                setTitle("High-Resolution Lion Stencil Overlay")
                setFileName("Lion_Forearm_Stencil_v3.png")
                setCategory("Design & Stencils")
                setFormat("image")
                setRequiresSign(false)
              }}
              type="button"
            >
              Stencil Overlay
            </button>
          </div>

          {/* Document Title */}
          <div>
            <label className="block font-bold text-white mb-1">Document Display Title *</label>
            <input
              className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white placeholder-[#666e75] outline-none focus:border-[#f3bf64]"
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Tattoo Consent & Liability Waiver"
              required
              type="text"
              value={title}
            />
          </div>

          {/* Category & Format */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white mb-1">Category</label>
              <select
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setCategory(e.target.value as DocumentItem["category"])}
                value={category}
              >
                <option value="Consent & Waiver">Consent & Waiver</option>
                <option value="Medical">Medical</option>
                <option value="Design & Stencils">Design & Stencils</option>
                <option value="ID & Billing">ID & Billing</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-white mb-1">File Format</label>
              <select
                className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#12181d] px-3 text-xs text-white outline-none focus:border-[#f3bf64]"
                onChange={(e) => setFormat(e.target.value as DocumentItem["format"])}
                value={format}
              >
                <option value="pdf">PDF Document</option>
                <option value="image">PNG / JPG Image</option>
                <option value="doc">Word / Document</option>
              </select>
            </div>
          </div>

          {/* Signature Requirement Checkbox */}
          <label className="flex items-center gap-2.5 rounded-xl border border-[#252e36] bg-[#131a20] p-3 cursor-pointer">
            <input
              checked={requiresSign}
              className="size-4 rounded accent-[#f3bf64]"
              onChange={(e) => setRequiresSign(e.target.checked)}
              type="checkbox"
            />
            <div>
              <p className="font-bold text-white">Require Client Signature</p>
              <p className="text-[10px] text-[#888f96]">
                Sends an SMS/Email secure signature request link to Marian Schneider
              </p>
            </div>
          </label>

          {/* Submit buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#252d33]">
            <button
              className="rounded-xl border border-[#343e48] px-4 py-2 text-xs font-semibold text-[#888f96] hover:text-white"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-[#f3bf64] px-5 py-2 text-xs font-bold text-[#172015] shadow-lg hover:brightness-105 disabled:opacity-50"
              disabled={!title.trim()}
              type="submit"
            >
              Upload & Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
