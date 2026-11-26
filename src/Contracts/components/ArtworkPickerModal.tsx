import { useState } from "react"
import { ARTWORK_GALLERY, TattooArtworkOption } from "../contractData"
import { X, Check, Image as ImageIcon, Upload } from "lucide-react"

type ArtworkPickerModalProps = {
  isOpen: boolean
  onClose: () => void
  currentArtworkUrl: string
  onSelectArtwork: (artwork: TattooArtworkOption) => void
}

export default function ArtworkPickerModal({
  isOpen,
  onClose,
  currentArtworkUrl,
  onSelectArtwork,
}: ArtworkPickerModalProps) {
  const [customUrl, setCustomUrl] = useState("")

  if (!isOpen) return null

  const handleCustomSubmit = () => {
    if (!customUrl.trim()) return
    onSelectArtwork({
      id: `custom-art-${Date.now()}`,
      title: "Custom Motif",
      style: "Realistic",
      imageUrl: customUrl.trim(),
      suggestedDimensions: "30 × 20 cm",
      suggestedArea: "Upper Arm",
      suggestedDuration: "4 – 5 Hours",
      basePrice: 1500,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[#2A3034] bg-[#0E1418] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1F262B] px-5 py-4 bg-[#090E12]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F3BF64]/10 border border-[#F3BF64]/20 text-[#F3BF64]">
              <ImageIcon className="size-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F1F2F4]">Select Studio Design & Stencil</h3>
              <p className="text-[11px] text-[#888F96]">
                Choose an atelier reference piece or insert a custom motif link
              </p>
            </div>
          </div>
          <button
            aria-label="Close dialog"
            className="flex size-7 items-center justify-center rounded-lg text-[#888F96] hover:bg-[#1A2126] hover:text-white"
            onClick={onClose}
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="p-5 overflow-y-auto max-h-[60vh] space-y-4">
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {ARTWORK_GALLERY.map((art) => {
              const isSelected = currentArtworkUrl === art.imageUrl
              return (
                <button
                  key={art.id}
                  className={`group relative flex flex-col rounded-xl overflow-hidden border text-left transition-all duration-150 ${
                    isSelected
                      ? "border-[#F3BF64] ring-2 ring-[#F3BF64]/30 bg-[#171D21]"
                      : "border-[#2A3034] bg-[#12181C] hover:border-[#52575B]"
                  }`}
                  onClick={() => {
                    onSelectArtwork(art)
                    onClose()
                  }}
                  type="button"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-black/40">
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isSelected && (
                      <div className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-[#F3BF64] text-[#172015] shadow-md">
                        <Check className="size-3.5 stroke-[3]" />
                      </div>
                    )}
                    <div className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-medium text-[#F3BF64] backdrop-blur-sm">
                      {art.style}
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="font-semibold text-xs text-white truncate">{art.title}</p>
                    <p className="text-[10px] text-[#888F96] mt-0.5">{art.suggestedDimensions}</p>
                    <p className="text-[10px] text-[#29BA75] font-semibold mt-1">
                      From €{art.basePrice.toFixed(0)}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Custom URL Upload / Stencil input */}
          <div className="rounded-xl border border-[#252B2E] bg-[#11161A] p-3.5">
            <span className="text-[11px] font-semibold text-[#B4B9BF] flex items-center gap-1.5 mb-2">
              <Upload className="size-3.5 text-[#F3BF64]" />
              Or Custom Image URL / Stencil Link
            </span>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-lg border border-[#2A3034] bg-[#0A0E12] px-3 py-1.5 text-xs text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64]"
                placeholder="https://... image URL or drop image"
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
              <button
                className="rounded-lg bg-[#2A3034] hover:bg-[#343A3E] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                onClick={handleCustomSubmit}
                type="button"
              >
                Apply Custom
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[#1F262B] px-5 py-3 bg-[#090E12]">
          <button
            className="rounded-lg border border-[#2A3034] px-4 py-1.5 text-xs text-[#B4B9BF] hover:bg-[#1A2126] hover:text-white"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
