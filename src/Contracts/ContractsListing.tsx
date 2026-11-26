import { useState, useMemo, useEffect } from "react"
import StudioSidebar from "../StudioSidebar"
import {
  TattooContract,
  getStoredContracts,
  deleteContractFromStorage,
  saveContractToStorage,
} from "./contractData"
import ContractPdfModal from "./components/ContractPdfModal"
import {
  Search,
  Plus,
  FileCheck2,
  Download,
  Trash2,
  Sparkles,
  CheckCircle2,
  Copy,
  Calendar,
} from "lucide-react"

type ContractsListingProps = {
  onNavigate: (path: string) => void
}

export default function ContractsListing({ onNavigate }: ContractsListingProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [contracts, setContracts] = useState<TattooContract[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("All")
  const [selectedArtist, setSelectedArtist] = useState<string>("All")
  const [activePdfContract, setActivePdfContract] = useState<TattooContract | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Load contracts from storage
  useEffect(() => {
    setContracts(getStoredContracts())
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Statistics calculation
  const stats = useMemo(() => {
    const totalCount = contracts.length
    const pendingSignatures = contracts.filter((c) => c.status === "Pending Signature").length
    const signedCount = contracts.filter((c) => c.status === "Signed").length
    const totalVolume = contracts.reduce((acc, c) => acc + c.finalPrice, 0)
    const depositsCollected = contracts.reduce((acc, c) => acc + c.depositAmount, 0)
    const artistPool = contracts.reduce((acc, c) => acc + c.artistTotalPayout, 0)

    return {
      totalCount,
      pendingSignatures,
      signedCount,
      totalVolume,
      depositsCollected,
      artistPool,
    }
  }, [contracts])

  // Filtered contracts
  const filteredContracts = useMemo(() => {
    return contracts.filter((c) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        c.contractNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.designName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.style.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus =
        selectedStatus === "All" || c.status.toLowerCase() === selectedStatus.toLowerCase()

      const matchesArtist = selectedArtist === "All" || c.artist === selectedArtist

      return matchesSearch && matchesStatus && matchesArtist
    })
  }, [contracts, searchQuery, selectedStatus, selectedArtist])

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete contract for ${name}?`)) {
      const updated = deleteContractFromStorage(id)
      setContracts(updated)
      showToast("Contract deleted successfully.")
    }
  }

  const handleCopyLink = (contract: TattooContract) => {
    const fakeLink = `https://supreme-tattoo.de/sign/${contract.contractNumber.toLowerCase()}`
    navigator.clipboard?.writeText(fakeLink)
    showToast(`Signature link copied for ${contract.customer.name}!`)
  }

  const handleMarkSigned = (contract: TattooContract) => {
    const updated: TattooContract = {
      ...contract,
      status: "Signed",
      signedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    }
    const list = saveContractToStorage(updated)
    setContracts(list)
    showToast(`Contract ${contract.contractNumber} marked as SIGNED!`)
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

      {/* Main Container */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[64px] shrink-0 items-center justify-between border-b border-[#2A3034]/70 bg-[#090E12]/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation menu"
              className="flex size-8 items-center justify-center rounded-lg border border-[#2A3034] text-[#B4B9BF] hover:bg-[#182026] hover:text-white md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              ☰
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
                Contracts Hub
                <span className="rounded-full bg-[#302414] border border-[#F3BF64]/30 px-2 py-0.2 text-[10px] font-mono text-[#F3BF64]">
                  {contracts.length} agreements
                </span>
              </h1>
              <p className="hidden sm:block text-[11px] text-[#888F96]">
                Manage legal service contracts, client signatures, and artist payouts
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F3BF64] to-[#E5AC48] px-4 py-2 text-xs font-bold text-[#172015] hover:brightness-110 active:translate-y-0.5 transition-all shadow-lg shadow-[#F3BF64]/20"
              onClick={() => onNavigate("/contracts/new")}
              type="button"
            >
              <Plus className="size-4 stroke-[2.5]" />
              Create New Contract
            </button>
          </div>
        </header>

        {/* Global Toast */}
        {toastMessage && (
          <div className="sticky top-[64px] z-40 flex items-center justify-center px-4 py-2 bg-[#F3BF64]/15 border-b border-[#F3BF64]/30 backdrop-blur-md">
            <p className="text-xs font-medium text-[#F3BF64] flex items-center gap-2 animate-in fade-in">
              <Sparkles className="size-3.5" />
              {toastMessage}
            </p>
          </div>
        )}

        <main className="p-4 sm:p-6 w-full xl:w-[1156.52px] max-w-[1156.52px] mx-auto space-y-6">
          {/* Top KPI Metrics Ribbon */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#888F96]">
                Active Contract Pipeline
              </span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-xl sm:text-2xl font-extrabold text-white">
                  €{stats.totalVolume.toLocaleString("de-DE", { minimumFractionDigits: 0 })}
                </span>
                <span className="text-xs font-semibold text-[#F3BF64]">{stats.totalCount} total</span>
              </div>
              <p className="text-[10px] text-[#888F96] mt-1">Guaranteed studio contract value</p>
            </div>

            <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#888F96]">
                Pending Signatures
              </span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-xl sm:text-2xl font-extrabold text-[#F3BF64]">
                  {stats.pendingSignatures}
                </span>
                <span className="text-xs text-[#E6444D] font-medium">Awaiting client</span>
              </div>
              <p className="text-[10px] text-[#888F96] mt-1">Links dispatched via SMS & Email</p>
            </div>

            <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#888F96]">
                Deposits Secured
              </span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-xl sm:text-2xl font-extrabold text-[#29BA75]">
                  €{stats.depositsCollected.toLocaleString("de-DE", { minimumFractionDigits: 0 })}
                </span>
                <span className="text-xs text-[#29BA75] font-medium">Upfront cleared</span>
              </div>
              <p className="text-[10px] text-[#888F96] mt-1">Guaranteed session lock-in funds</p>
            </div>

            <div className="rounded-xl border border-[#2A3034] bg-[#0F1418] p-4 flex flex-col justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#888F96]">
                Artist Commission Pool
              </span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-xl sm:text-2xl font-extrabold text-white">
                  €{stats.artistPool.toLocaleString("de-DE", { minimumFractionDigits: 0 })}
                </span>
                <span className="text-xs text-[#B4B9BF]">4 Active Artists</span>
              </div>
              <p className="text-[10px] text-[#888F96] mt-1">Net payable to tattoo artists</p>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-[#2A3034] bg-[#0F1418] p-3">
            {/* Search Box */}
            <div className="flex items-center gap-2 rounded-lg border border-[#343A3E] bg-[#11181C] px-3 py-1.5 flex-1 max-w-md">
              <Search className="size-4 text-[#888F96]" />
              <input
                className="w-full bg-transparent text-xs text-white placeholder-[#888F96] outline-none"
                placeholder="Search by client, contract number, motif or style..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {["All", "Pending Signature", "Signed", "Deposit Paid", "Draft"].map((st) => {
                const isSelected = selectedStatus.toLowerCase() === st.toLowerCase()
                return (
                  <button
                    key={st}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isSelected
                        ? "bg-[#302414] text-[#F3BF64] border border-[#F3BF64]/40"
                        : "text-[#888F96] hover:bg-[#161E22] hover:text-white"
                    }`}
                    onClick={() => setSelectedStatus(st)}
                    type="button"
                  >
                    {st}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Contracts Data Table */}
          <div className="overflow-hidden rounded-xl border border-[#2A3034] bg-[#0F1418] shadow-sm w-full xl:w-[1156.52px] max-w-[1156.52px] mx-auto">
            <div className="overflow-x-auto">
              <table className="w-full xl:w-[1156.52px] xl:min-w-[1156.52px] text-left text-xs table-fixed">
                <thead className="bg-[#090E12] text-[#888F96] text-[10px] uppercase font-semibold border-b border-[#2A3034]">
                  <tr className="h-11">
                    <th className="px-4 py-3.5 w-[120px] align-middle">Contract</th>
                    <th className="px-4 py-3.5 w-[190px] align-middle">Client</th>
                    <th className="px-4 py-3.5 w-[240px] align-middle">Motif & Specs</th>
                    <th className="px-4 py-3.5 w-[160px] align-middle">Timeframe</th>
                    <th className="px-4 py-3.5 w-[120px] align-middle">Financials</th>
                    <th className="px-4 py-3.5 w-[160px] align-middle">Status</th>
                    <th className="px-4 py-3.5 pr-5 w-[166.52px] text-right align-middle">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F262B]">
                  {filteredContracts.map((contract) => (
                    <tr
                      key={contract.id}
                      className="cursor-pointer hover:bg-[#12181D]/60 transition-colors"
                      onClick={() => onNavigate(`/contracts/${contract.contractNumber}`)}
                    >
                      {/* Contract ID */}
                      <td className="px-4 py-3.5 font-mono text-white align-middle">
                        <span className="font-semibold text-[#F3BF64]">
                          {contract.contractNumber}
                        </span>
                        <p className="text-[10px] text-[#888F96] mt-0.5">{contract.createdAt}</p>
                      </td>

                      {/* Client */}
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex size-7 items-center justify-center rounded-full bg-[#1A2024] border border-[#2A3034] text-[10px] font-bold text-[#F3BF64] shrink-0">
                            {contract.customer.initials || "C"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-white truncate">{contract.customer.name}</p>
                            <p className="text-[10px] text-[#888F96] truncate">{contract.customer.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Motif & Specs */}
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={contract.artworkUrl}
                            alt={contract.designName}
                            className="size-9 rounded-md object-cover border border-[#2A3034] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-white truncate">{contract.designName}</p>
                            <p className="text-[10px] text-[#888F96] truncate">
                              {contract.style} · {contract.bodyArea}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Timeframe */}
                      <td className="px-4 py-3.5 text-[#B4B9BF] align-middle">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="size-3 text-[#F3BF64]" />
                          {contract.startDate}
                        </span>
                        <p className="text-[10px] text-[#888F96] mt-0.5">
                          Artist: <strong className="text-white">{contract.artist}</strong>
                        </p>
                      </td>

                      {/* Financials */}
                      <td
                        className="px-4 py-3.5 align-middle cursor-pointer hover:bg-[#1A2228]/80 transition-colors group"
                        onClick={(e) => {
                          e.stopPropagation()
                          onNavigate(`/contracts/${contract.contractNumber}?tab=payments`)
                        }}
                        title="View Deposit & Payments"
                      >
                        <p className="font-mono font-bold text-white group-hover:text-[#E9B64F] transition-colors">
                          €{contract.finalPrice.toFixed(2)}
                        </p>
                        <p className="text-[10px] text-[#29BA75]">
                          Deposit: €{contract.depositAmount.toFixed(2)}
                        </p>
                      </td>

                      {/* Status */}
                      <td
                        className="px-4 py-3.5 align-middle cursor-pointer hover:bg-[#1A2228]/80 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation()
                          onNavigate(`/contracts/${contract.contractNumber}?tab=artist-request`)
                        }}
                        title="View Artist Request status"
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap leading-none transition-transform hover:scale-105 ${
                            contract.status === "Signed"
                              ? "bg-[#29BA75]/15 text-[#29BA75] border border-[#29BA75]/30"
                              : contract.status === "Pending Signature"
                              ? "bg-[#F3BF64]/15 text-[#F3BF64] border border-[#F3BF64]/30"
                              : contract.status === "Deposit Paid"
                              ? "bg-[#A855F7]/15 text-[#A855F7] border border-[#A855F7]/30"
                              : "bg-[#2A3034] text-[#B4B9BF]"
                          }`}
                        >
                          <span className="size-1.5 rounded-full bg-current shrink-0" />
                          {contract.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td
                        className="px-4 py-3.5 pr-5 text-right align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {/* PDF Preview Button */}
                          <button
                            title="Preview and Download PDF"
                            className="flex size-7 items-center justify-center rounded-lg border border-[#2A3034] bg-[#11181C] text-[#B4B9BF] hover:text-[#F3BF64] hover:border-[#F3BF64]/40 transition-colors"
                            onClick={() => setActivePdfContract(contract)}
                            type="button"
                          >
                            <Download className="size-3.5" />
                          </button>

                          {/* Copy Signature Link */}
                          <button
                            title="Copy Signature Link"
                            className="flex size-7 items-center justify-center rounded-lg border border-[#2A3034] bg-[#11181C] text-[#B4B9BF] hover:text-white hover:border-[#52575B] transition-colors"
                            onClick={() => handleCopyLink(contract)}
                            type="button"
                          >
                            <Copy className="size-3.5" />
                          </button>

                          {/* Quick Mark Signed if Pending */}
                          {contract.status === "Pending Signature" && (
                            <button
                              title="Mark as Signed by Client"
                              className="flex size-7 items-center justify-center rounded-lg border border-[#29BA75]/40 bg-[#29BA75]/10 text-[#29BA75] hover:bg-[#29BA75]/20 transition-colors"
                              onClick={() => handleMarkSigned(contract)}
                              type="button"
                            >
                              <CheckCircle2 className="size-3.5" />
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            title="Delete Contract"
                            className="flex size-7 items-center justify-center rounded-lg border border-[#2A3034] bg-[#11181C] text-[#888F96] hover:text-[#E6444D] hover:border-[#E6444D]/30 transition-colors"
                            onClick={() => handleDelete(contract.id, contract.customer.name)}
                            type="button"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredContracts.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-[#888F96]">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <FileCheck2 className="size-8 text-[#2A3034]" />
                          <p className="text-xs font-semibold text-white">No contracts found</p>
                          <p className="text-[11px] text-[#888F96]">
                            Try clearing your search query or create a new contract.
                          </p>
                          <button
                            className="mt-2 rounded-lg bg-[#F3BF64] px-3.5 py-1.5 text-xs font-bold text-[#172015] hover:brightness-110"
                            onClick={() => onNavigate("/contracts/new")}
                            type="button"
                          >
                            + Create Contract Now
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* PDF Modal if active */}
      {activePdfContract && (
        <ContractPdfModal
          contract={activePdfContract}
          isOpen={true}
          onClose={() => setActivePdfContract(null)}
        />
      )}
    </div>
  )
}
