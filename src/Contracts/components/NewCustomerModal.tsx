import { FormEvent, useState } from "react"
import { CustomerProfile } from "../contractData"
import { X, UserPlus, Mail, Phone, MapPin, Check } from "lucide-react"

type NewCustomerModalProps = {
  isOpen: boolean
  onClose: () => void
  onAddCustomer: (customer: CustomerProfile) => void
}

export default function NewCustomerModal({
  isOpen,
  onClose,
  onAddCustomer,
}: NewCustomerModalProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("+49 ")
  const [city, setCity] = useState("Berlin")
  const [error, setError] = useState("")

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Please enter customer name")
      return
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address")
      return
    }

    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)

    const newCustomer: CustomerProfile = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      initials: initials || "C",
      city: city.trim(),
    }

    onAddCustomer(newCustomer)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#2A3034] bg-[#0E1418] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1F262B] px-5 py-4 bg-[#090E12]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F3BF64]/10 border border-[#F3BF64]/20 text-[#F3BF64]">
              <UserPlus className="size-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F1F2F4]">Add New Studio Client</h3>
              <p className="text-[11px] text-[#888F96]">Quick onboarding without losing contract draft</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded-lg bg-[#E6444D]/15 border border-[#E6444D]/30 text-[#FF637E] text-[11px]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-medium text-[#B4B9BF] mb-1.5">
              Full Name <span className="text-[#F3BF64]">*</span>
            </label>
            <input
              className="w-full rounded-lg border border-[#2A3034] bg-[#12181C] px-3 py-2 text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64] transition-colors"
              placeholder="e.g. Lukas Weber"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError("")
              }}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#B4B9BF] mb-1.5">
              Email Address <span className="text-[#F3BF64]">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 size-3.5 text-[#888F96]" />
              <input
                className="w-full rounded-lg border border-[#2A3034] bg-[#12181C] pl-9 pr-3 py-2 text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64] transition-colors"
                placeholder="lukas.weber@gmail.com"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError("")
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#B4B9BF] mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 size-3.5 text-[#888F96]" />
                <input
                  className="w-full rounded-lg border border-[#2A3034] bg-[#12181C] pl-9 pr-3 py-2 text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64] transition-colors"
                  placeholder="+49 171 0000000"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#B4B9BF] mb-1.5">
                City / District
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 size-3.5 text-[#888F96]" />
                <input
                  className="w-full rounded-lg border border-[#2A3034] bg-[#12181C] pl-9 pr-3 py-2 text-white placeholder-[#888F96] outline-none focus:border-[#F3BF64] transition-colors"
                  placeholder="Berlin Mitte"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#1F262B]">
            <button
              className="rounded-lg border border-[#2A3034] px-3.5 py-1.5 text-xs text-[#B4B9BF] hover:bg-[#1A2126] hover:text-white"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="flex items-center gap-1.5 rounded-lg bg-[#F3BF64] px-4 py-1.5 text-xs font-semibold text-[#172015] hover:brightness-110 active:translate-y-0.5 transition-all shadow-md shadow-[#F3BF64]/20"
              type="submit"
            >
              <Check className="size-3.5" />
              Add & Select
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
