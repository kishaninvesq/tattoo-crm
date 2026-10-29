import { useMemo, useState } from "react"

export type DocumentItem = {
  id: string
  title: string
  fileName: string
  category: "Consent & Waiver" | "Medical" | "Design & Stencils" | "ID & Billing"
  fileSize: string
  uploadedAt: string
  status: "signed" | "pending" | "verified" | "draft"
  signer?: string
  signedAt?: string
  format: "pdf" | "image" | "doc"
  url?: string
}

type LeadDocumentsTabProps = {
  documents: DocumentItem[]
  onOpenUpload: () => void
  onPreview: (doc: DocumentItem) => void
  onDelete: (id: string) => void
  onToast: (msg: string) => void
}

export default function LeadDocumentsTab({
  documents,
  onOpenUpload,
  onPreview,
  onDelete,
  onToast,
}: LeadDocumentsTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards")

  const categories = ["All", "Consent & Waiver", "Medical", "Design & Stencils", "ID & Billing"]

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesCategory = selectedCategory === "All" || doc.category === selectedCategory
      const matchesSearch =
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [documents, selectedCategory, searchQuery])

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      {/* Top Controls: Search, Filter, View Mode, Upload Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#888f96]">
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <input
            className="h-9 w-full rounded-xl border border-[#2a3034] bg-[#0c1115] pl-9 pr-3 text-xs text-white placeholder-[#888f96] outline-none focus:border-[#f3bf64]"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents by name or file..."
            type="search"
            value={searchQuery}
          />
        </div>

        {/* Right buttons: View Toggle & Upload */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Card / List toggle */}
          <div className="flex items-center rounded-lg border border-[#2a3034] bg-[#0c1115] p-0.5">
            <button
              aria-label="Grid card view"
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "cards" ? "bg-[#1f2830] text-[#f3bf64]" : "text-[#888f96] hover:text-white"
              }`}
              onClick={() => setViewMode("cards")}
              type="button"
            >
              <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect height="7" rx="1" width="7" x="3" y="3" />
                <rect height="7" rx="1" width="7" x="14" y="3" />
                <rect height="7" rx="1" width="7" x="14" y="14" />
                <rect height="7" rx="1" width="7" x="3" y="14" />
              </svg>
            </button>
            <button
              aria-label="List view"
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "list" ? "bg-[#1f2830] text-[#f3bf64]" : "text-[#888f96] hover:text-white"
              }`}
              onClick={() => setViewMode("list")}
              type="button"
            >
              <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <button
            className="flex items-center gap-1.5 rounded-xl bg-[#f3bf64] px-3.5 py-2 text-xs font-bold text-[#172015] shadow-lg hover:brightness-105 transition-all cursor-pointer"
            onClick={onOpenUpload}
            type="button"
          >
            <span>+</span>
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat
          const count =
            cat === "All" ? documents.length : documents.filter((d) => d.category === cat).length
          return (
            <button
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                isSelected
                  ? "bg-[#302414] text-[#f3bf64] border border-[#7a5925]"
                  : "bg-[#141b21] text-[#888f96] border border-[#232b31] hover:text-white"
              }`}
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              type="button"
            >
              <span>{cat}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  isSelected ? "bg-[#f3bf64] text-[#172015] font-bold" : "bg-[#1e272f] text-[#888f96]"
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Document Grid / List */}
      {filteredDocs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2a3034] bg-[#0c1115]/50 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#182128] text-xl text-[#888f96] mb-3">
            📁
          </div>
          <p className="text-sm font-bold text-white">No documents found</p>
          <p className="text-xs text-[#888f96] mt-1 max-w-xs">
            {searchQuery
              ? `No documents match "${searchQuery}". Try adjusting your search query.`
              : "No documents in this category yet. Click upload to attach client files."}
          </p>
          <button
            className="mt-4 rounded-xl border border-[#39424a] bg-[#141c22] px-3.5 py-1.5 text-xs font-semibold text-[#f3bf64] hover:border-[#f3bf64]"
            onClick={onOpenUpload}
            type="button"
          >
            + Upload First Document
          </button>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredDocs.map((doc) => {
            const isSigned = doc.status === "signed"
            const isPending = doc.status === "pending"
            const isVerified = doc.status === "verified"

            return (
              <div
                className="group relative flex flex-col justify-between rounded-2xl border border-[#2a3034] bg-[#12181d] p-4 transition-all hover:border-[#f3bf64]/50 hover:bg-[#151c22] shadow-md"
                key={doc.id}
              >
                {/* Top: Icon, Title, Status */}
                <div>
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Format Icon */}
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                          doc.format === "pdf"
                            ? "bg-[#3e1919] border border-[#6b2c2c] text-[#f87171]"
                            : doc.format === "image"
                            ? "bg-[#281a3d] border border-[#523580] text-[#c084fc]"
                            : "bg-[#182a3d] border border-[#2d4d70] text-[#60a5fa]"
                        }`}
                      >
                        {doc.format === "pdf" ? "PDF" : doc.format === "image" ? "IMG" : "DOC"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3
                          className="text-xs font-bold text-white truncate group-hover:text-[#f3bf64] transition-colors cursor-pointer"
                          onClick={() => onPreview(doc)}
                          title={doc.title}
                        >
                          {doc.title}
                        </h3>
                        <p className="text-[11px] text-[#888f96] truncate">{doc.fileName}</p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold flex items-center gap-1 ${
                        isSigned
                          ? "bg-[#123e2d] border border-[#1b5e44] text-[#3ccb86]"
                          : isPending
                          ? "bg-[#3b2d16] border border-[#7a5925] text-[#f3bf64]"
                          : isVerified
                          ? "bg-[#182f42] border border-[#274f6e] text-[#60a5fa]"
                          : "bg-[#252c33] text-[#888f96]"
                      }`}
                    >
                      {isSigned && <span>✓ Signed</span>}
                      {isPending && <span>⏳ Pending Sign</span>}
                      {isVerified && <span>🛡️ Verified</span>}
                      {!isSigned && !isPending && !isVerified && <span>Draft</span>}
                    </span>
                  </div>

                  {/* Metadata Row */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#888f96] border-t border-[#1d252c] pt-2.5">
                    <span className="rounded bg-[#1a232b] px-1.5 py-0.5 text-[10px] font-medium text-[#b4b9bf]">
                      {doc.category}
                    </span>
                    <span>{doc.fileSize}</span>
                    <span>•</span>
                    <span>Uploaded {doc.uploadedAt}</span>
                  </div>

                  {/* Signer verification detail */}
                  {doc.signer && (
                    <div className="mt-2 text-[10px] text-[#717b85] flex items-center gap-1">
                      <span className="text-[#3ccb86]">🔒</span>
                      <span>
                        Digitally signed by <strong className="text-[#b4b9bf]">{doc.signer}</strong> ({doc.signedAt})
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-[#1d252c] pt-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      className="flex items-center gap-1 rounded-lg border border-[#2a3034] bg-[#182128] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#f3bf64] hover:text-[#f3bf64] transition-colors"
                      onClick={() => onPreview(doc)}
                      type="button"
                    >
                      <span>👁️</span>
                      <span>Preview</span>
                    </button>
                    <button
                      className="flex items-center gap-1 rounded-lg border border-[#2a3034] bg-[#182128] px-2.5 py-1 text-[11px] font-semibold text-[#b4b9bf] hover:text-white transition-colors"
                      onClick={() => onToast(`Downloading ${doc.fileName}...`)}
                      type="button"
                    >
                      <span>⬇️</span>
                      <span>Download</span>
                    </button>
                    {isPending && (
                      <button
                        className="flex items-center gap-1 rounded-lg border border-[#7a5925] bg-[#302414] px-2 py-1 text-[11px] font-bold text-[#f3bf64] hover:brightness-110"
                        onClick={() => onToast(`Resent signing link via SMS to Marian Schneider`)}
                        type="button"
                      >
                        <span>📲 Resend Link</span>
                      </button>
                    )}
                  </div>

                  <button
                    aria-label="Delete document"
                    className="size-7 flex items-center justify-center rounded-lg text-[#666e75] hover:bg-[#2b1818] hover:text-[#f87171] transition-colors"
                    onClick={() => {
                      onDelete(doc.id)
                      onToast(`Removed ${doc.title}`)
                    }}
                    type="button"
                  >
                    <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* List View */
        <div className="overflow-hidden rounded-2xl border border-[#2a3034] bg-[#12181d]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#222a31] bg-[#161e25] text-[11px] uppercase tracking-wider text-[#888f96]">
              <tr>
                <th className="py-3 pl-4 pr-3">Document</th>
                <th className="px-3 py-3 hidden md:table-cell">Category</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 hidden sm:table-cell">Size</th>
                <th className="px-3 py-3 hidden lg:table-cell">Date</th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e262e]">
              {filteredDocs.map((doc) => (
                <tr className="hover:bg-[#161d23] transition-colors" key={doc.id}>
                  <td className="py-3 pl-4 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-[10px] text-[#f3bf64]">
                        {doc.format.toUpperCase()}
                      </span>
                      <span
                        className="font-bold text-white hover:text-[#f3bf64] cursor-pointer truncate max-w-[200px]"
                        onClick={() => onPreview(doc)}
                      >
                        {doc.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 hidden md:table-cell text-[#888f96]">{doc.category}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        doc.status === "signed"
                          ? "bg-[#123e2d] text-[#3ccb86]"
                          : doc.status === "pending"
                          ? "bg-[#3b2d16] text-[#f3bf64]"
                          : "bg-[#182f42] text-[#60a5fa]"
                      }`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 hidden sm:table-cell text-[#888f96]">{doc.fileSize}</td>
                  <td className="px-3 py-3 hidden lg:table-cell text-[#888f96]">{doc.uploadedAt}</td>
                  <td className="py-3 pl-3 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        className="rounded px-2 py-1 text-xs font-semibold text-[#b4b9bf] hover:text-white"
                        onClick={() => onPreview(doc)}
                        type="button"
                      >
                        View
                      </button>
                      <button
                        className="rounded px-2 py-1 text-xs font-semibold text-[#f87171] hover:bg-[#2b1818]"
                        onClick={() => onDelete(doc.id)}
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
