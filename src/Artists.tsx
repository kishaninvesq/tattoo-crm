import {
  FormEvent,
  MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import ArtistDetails from "./ArtistDetails"
import StudioSidebar from "./StudioSidebar"

// Asset paths
const assetPathPrefix = "/assets/leads"
const imgImageSpencerInk = `${assetPathPrefix}/16bce.png`
const imgIconBell = `${assetPathPrefix}/7e55a.svg`
const imgIconChevron = `${assetPathPrefix}/47cd6.svg`

export type ArtistStatus = "Active" | "On Leave" | "Inactive"

export type TattooArtist = {
  id: number
  name: string
  handle: string
  avatar?: string
  initials: string
  avatarGradient: string
  email: string
  phone: string
  styles: string[]
  studio: string
  location: string
  status: ArtistStatus
  role: string
  experience: string
  bio: string
  rating: number
  reviewsCount: number
  completedTattoos: number
  upcomingAppointments: number
  commission: string
  instagram?: string
  joinedDate: string
  specialtyRate: string
  website?: string
  street?: string
  postalCode?: string
  city?: string
  country?: string
  ceoName?: string
  paypal?: string
  iban?: string
  uuid?: string
  createdAt?: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
}

// Initial 8 artists matching the user's data with enriched details
const initialArtists: TattooArtist[] = [
  {
    id: 1,
    name: "Jason Holder",
    handle: "@jason.darkwork",
    avatar: `${assetPathPrefix}/b476f.png`,
    initials: "JH",
    avatarGradient: "from-[#F3BF64] to-[#B7AB91]",
    email: "goxodi1@mailinator.com",
    phone: "+491234567899",
    styles: ["Blackwork", "Fine line"],
    studio: "Ink House Berlin",
    location: "01277",
    status: "Active",
    role: "Resident Master Tattooist",
    experience: "8 years",
    bio: "Specializing in high-contrast dark illustrative blackwork, micro-stippling, and botanical fine line silhouettes.",
    rating: 4.96,
    reviewsCount: 142,
    completedTattoos: 430,
    upcomingAppointments: 9,
    commission: "75/25",
    instagram: "jasonholder.ink",
    joinedDate: "Jan 2023",
    specialtyRate: "€160 / hr",
  },
  {
    id: 2,
    name: "Alex Rivera",
    handle: "@rivera.blackink",
    avatar: `${assetPathPrefix}/29086.png`,
    initials: "AR",
    avatarGradient: "from-[#75D9B3] to-[#268961]",
    email: "alex@studio.example",
    phone: "+491234567890",
    styles: ["Blackwork", "Fine line"],
    studio: "Ink House Berlin",
    location: "01189",
    status: "Active",
    role: "Senior Artist & Stencil Designer",
    experience: "6 years",
    bio: "Precision geometric and architectural fine line tattooer with a background in graphic minimalism.",
    rating: 4.91,
    reviewsCount: 118,
    completedTattoos: 310,
    upcomingAppointments: 7,
    commission: "70/30",
    instagram: "alexrivera.tattoos",
    joinedDate: "May 2023",
    specialtyRate: "€145 / hr",
  },
  {
    id: 3,
    name: "Jemima Justice",
    handle: "@jemima.justice",
    avatar: `${assetPathPrefix}/3c701.png`,
    initials: "JJ",
    avatarGradient: "from-[#C084FC] to-[#7E22CE]",
    email: "vydumobe@mailinator.com",
    phone: "+93297264668",
    styles: ["Neo-Traditional", "Illustrative"],
    studio: "Moana Garrison",
    location: "99974",
    status: "Active",
    role: "Guest Artist / Resident",
    experience: "5 years",
    bio: "Known for evocative color compositions, mythological creatures, and ornate neo-traditional figures.",
    rating: 4.88,
    reviewsCount: 96,
    completedTattoos: 245,
    upcomingAppointments: 6,
    commission: "70/30",
    instagram: "justice.ink",
    joinedDate: "Aug 2023",
    specialtyRate: "€140 / hr",
  },
  {
    id: 4,
    name: "Ahemad InvesQ",
    handle: "@ahemad.invesq",
    avatar: `${assetPathPrefix}/16bce.png`,
    initials: "AI",
    avatarGradient: "from-[#2385F4] to-[#1CBD55]",
    email: "ahemadinvesq@gmail.com",
    phone: "+14612389278",
    styles: ["Blackaeda", "Realism"],
    studio: "Test Test",
    location: "99947",
    status: "Active",
    role: "Resident Realism Specialist",
    experience: "7 years",
    bio: "Hyper-realistic portraits, animal anatomy, and deep textured darkwork with custom shading gradients.",
    rating: 4.97,
    reviewsCount: 180,
    completedTattoos: 520,
    upcomingAppointments: 11,
    commission: "80/20",
    instagram: "ahemadinvesq",
    joinedDate: "Feb 2022",
    specialtyRate: "€180 / hr",
  },
  {
    id: 5,
    name: "Brenden Holt",
    handle: "@bholt.tatt",
    avatar: `${assetPathPrefix}/3eac1.png`,
    initials: "BH",
    avatarGradient: "from-[#F5A51B] to-[#90703E]",
    email: "raviinvesq@gmail.com",
    phone: "+12034422168",
    styles: ["Traditional", "Japanese"],
    studio: "Ink House Berlin",
    location: "01108",
    status: "Active",
    role: "Classic Tattooist",
    experience: "4 years",
    bio: "Bold linework, solid pigment saturation, American traditional flash and Japanese dragons & koi motifs.",
    rating: 4.84,
    reviewsCount: 74,
    completedTattoos: 190,
    upcomingAppointments: 4,
    commission: "65/35",
    instagram: "brenden.holt",
    joinedDate: "Nov 2023",
    specialtyRate: "€130 / hr",
  },
  {
    id: 6,
    name: "Conan Brewer",
    handle: "@conan.brewer",
    avatar: `${assetPathPrefix}/cf24d.png`,
    initials: "CB",
    avatarGradient: "from-[#39BB7C] to-[#123E2D]",
    email: "nuvyh@mailinator.com",
    phone: "+19334228284",
    styles: ["Dotwork", "Geometric"],
    studio: "Moana Garrison",
    location: "99988",
    status: "Active",
    role: "Visiting Artist",
    experience: "3 years",
    bio: "Mandala compositions, stippled sacred geometry, and pattern sleeves crafted with hand precision.",
    rating: 4.85,
    reviewsCount: 52,
    completedTattoos: 140,
    upcomingAppointments: 3,
    commission: "65/35",
    instagram: "conanbrewer.art",
    joinedDate: "Mar 2024",
    specialtyRate: "€125 / hr",
  },
  {
    id: 7,
    name: "Cameron Randolph",
    handle: "@cameron.lettering",
    avatar: `${assetPathPrefix}/9da09.png`,
    initials: "CR",
    avatarGradient: "from-[#F1F2F4] to-[#7C838B]",
    email: "faqatigy@mailinator.com",
    phone: "+18272854109",
    styles: ["Lettering", "Script"],
    studio: "Ink House Berlin",
    location: "01277",
    status: "Active",
    role: "Lettering & Calligraphy Specialist",
    experience: "5 years",
    bio: "Master calligrapher handling chicano scripts, gothic lettering, and custom typography freehand.",
    rating: 4.92,
    reviewsCount: 88,
    completedTattoos: 280,
    upcomingAppointments: 5,
    commission: "70/30",
    instagram: "cameron.script",
    joinedDate: "Oct 2023",
    specialtyRate: "€135 / hr",
  },
  {
    id: 8,
    name: "Cally Glover",
    handle: "@cally.colors",
    avatar: `${assetPathPrefix}/8d408.png`,
    initials: "CG",
    avatarGradient: "from-[#FF637E] to-[#E6444D]",
    email: "wutilan@mailinator.com",
    phone: "+1 (388) 441-4822",
    styles: ["Watercolor", "Botanical"],
    studio: "Ink House Berlin",
    location: "01189",
    status: "Active",
    role: "Junior Resident Artist",
    experience: "2 years",
    bio: "Expressive color splashes, watercolor flora, and gentle illustrative micro designs.",
    rating: 4.79,
    reviewsCount: 41,
    completedTattoos: 95,
    upcomingAppointments: 3,
    commission: "60/40",
    instagram: "callyglover.ink",
    joinedDate: "Jan 2024",
    specialtyRate: "€115 / hr",
  },
]

const availableTattooStyles = [
  "Blackwork",
  "Fine line",
  "Realism",
  "Neo-Traditional",
  "Traditional",
  "Japanese",
  "Geometric",
  "Dotwork",
  "Lettering",
  "Script",
  "Watercolor",
  "Botanical",
  "Blackaeda",
]

const studiosList = ["Ink House Berlin", "Moana Garrison", "Test Test"]

const statusConfig: Record<ArtistStatus, {
  pillClass: string
  dotClass: string
  label: string
}> = {
  Active: {
    pillClass:
      "border-[#23865C]/40 bg-[#123E2D] text-[#BDE3D2] hover:bg-[#123E2D]/80",
    dotClass: "bg-[#29BA75]",
    label: "Active",
  },
  "On Leave": {
    pillClass:
      "border-[#F5A51B]/30 bg-[#3D301B]/60 text-[#F5A51B] hover:bg-[#3D301B]",
    dotClass: "bg-[#F5A51B]",
    label: "On Leave",
  },
  Inactive: {
    pillClass:
      "border-[#2A3034] bg-[#171D21] text-[#888F96] hover:bg-[#1D252B]",
    dotClass: "bg-[#757D83]",
    label: "Inactive",
  },
}

function StatusPillDropdown({
  artistId,
  status,
  onStatusChange,
}: {
  artistId: number
  status: ArtistStatus
  onStatusChange: (id: number, status: ArtistStatus) => void
}) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  const current = statusConfig[status] || statusConfig.Active

  return (
    <div
      className="relative inline-block"
      ref={dropdownRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        aria-label={`Change status for artist #${artistId}, currently ${status}`}
        className={`h-[26px] px-2.5 rounded-full border inline-flex items-center gap-1.5 text-[11px] font-semibold transition-all duration-150 cursor-pointer shadow-sm select-none ${current.pillClass}`}
        onClick={() => setOpen(!open)}
        type="button"
      >
        <span className={`size-1.5 rounded-full ${current.dotClass}`} />
        <span>{status}</span>
        <svg
          className={`size-2.5 opacity-60 ml-0.5 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-40 w-36 rounded-xl border border-[#2A3034] bg-[#0F1418] p-1.5 shadow-2xl backdrop-blur-xl animate-in fade-in duration-150">
          {(["Active", "On Leave", "Inactive"] as ArtistStatus[]).map((s) => {
            const itemConf = statusConfig[s]
            return (
              <button
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-left transition-colors ${
                  s === status
                    ? "bg-[#1C2428] font-semibold text-[#F1F2F4]"
                    : "text-[#B4B9BF] hover:bg-[#151B20] hover:text-white"
                }`}
                key={s}
                onClick={() => {
                  onStatusChange(artistId, s)
                  setOpen(false)
                }}
                type="button"
              >
                <span
                  className={`size-1.5 rounded-full ${itemConf.dotClass}`}
                />
                {s}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ActionMenuDropdown({
  artist,
  onView,
  onEdit,
  onDelete,
}: {
  artist: TattooArtist
  onView: () => void
  onEdit: (e: MouseEvent<HTMLButtonElement>) => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        aria-label={`Actions for ${artist.name}`}
        className={`flex size-7 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
          open
            ? "border-[#F3BF64] bg-[#302414] text-[#F3BF64]"
            : "border-[#2A3034] bg-[#11181C] text-[#888F96] hover:border-[#52575B] hover:text-[#B4B9BF]"
        }`}
        onClick={() => setOpen(!open)}
        title="Actions"
        type="button"
      >
        <svg className="size-4" fill="currentColor" viewBox="0 0 20 20">
          <circle cx="10" cy="4" r="1.5" />
          <circle cx="10" cy="10" r="1.5" />
          <circle cx="10" cy="16" r="1.5" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-50 w-40 rounded-xl border border-[#2A3034] bg-[#0F1418] p-1 shadow-2xl backdrop-blur-xl">
          {/* View */}
          <button
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] text-[#B4B9BF] hover:bg-[#1C2428] hover:text-[#F3BF64] transition-colors text-left"
            onClick={() => {
              onView()
              setOpen(false)
            }}
            type="button"
          >
            <svg
              className="size-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            View Profile
          </button>
          {/* Edit */}
          <button
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] text-[#B4B9BF] hover:bg-[#1C2428] hover:text-[#2385F4] transition-colors text-left"
            onClick={(e) => {
              onEdit(e)
              setOpen(false)
            }}
            type="button"
          >
            <svg
              className="size-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit Artist
          </button>
          {/* Divider */}
          <div className="my-1 border-t border-[#2A3034]" />
          {/* Delete */}
          <button
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] text-[#EF4444]/80 hover:bg-[#2A1515] hover:text-[#EF4444] transition-colors text-left"
            onClick={() => {
              onDelete()
              setOpen(false)
            }}
            type="button"
          >
            <svg
              className="size-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            Delete Artist
          </button>
        </div>
      )}
    </div>
  )
}

type ArtistsProps = {
  onNavigate?: (path: string) => void
}

export default function Artists({ onNavigate }: ArtistsProps) {
  const [artists, setArtists] = useState<TattooArtist[]>(initialArtists)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStyle, setSelectedStyle] = useState<string>("All Styles")
  const [selectedStudio, setSelectedStudio] = useState<string>("All Studios")
  const [selectedStatus, setSelectedStatus] = useState<string>("All Statuses")
  const [viewMode, setViewMode] = useState<"table" | "grid">("table")

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingArtist, setEditingArtist] = useState<TattooArtist | null>(null)
  const [viewingArtist, setViewingArtist] = useState<TattooArtist | null>(null)
  const [deletingArtist, setDeletingArtist] = useState<TattooArtist | null>(
    null,
  )
  const [toast, setToast] = useState<string>("")

  // Form states for Add / Edit
  const [formData, setFormData] = useState({
    name: "",
    handle: "",
    email: "",
    phone: "",
    studio: "Ink House Berlin",
    location: "",
    website: "",
    street: "",
    postalCode: "",
    city: "",
    country: "Germany",
    ceoName: "",
    paypal: "",
    iban: "",
    styles: [] as string[],
    status: "Active" as ArtistStatus,
    role: "Resident Artist",
    experience: "3 years",
    bio: "",
    commission: "70/30",
    specialtyRate: "€140 / hr",
    instagram: "",
  })

  // User dropdown menu state
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)

  const availableStudios = useMemo(
    () =>
      Array.from(
        new Set([
          ...studiosList,
          ...artists.map((artist) => artist.studio).filter(Boolean),
        ]),
      ),
    [artists],
  )

  // Auto clear toast
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  // Sync route on mount if needed
  useEffect(() => {
    if (
      window.location.pathname !== "/artist" &&
      window.location.pathname !== "/artists"
    ) {
      window.history.replaceState({}, "", "/artist")
    }
  }, [])

  // Filter artists
  const filteredArtists = useMemo(() => {
    return artists.filter((artist) => {
      const query = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !query ||
        artist.name.toLowerCase().includes(query) ||
        artist.email.toLowerCase().includes(query) ||
        artist.phone.toLowerCase().includes(query) ||
        artist.studio.toLowerCase().includes(query) ||
        artist.location.toLowerCase().includes(query) ||
        artist.styles.some((s) => s.toLowerCase().includes(query)) ||
        artist.handle.toLowerCase().includes(query)

      const matchesStyle =
        selectedStyle === "All Styles" ||
        artist.styles.some(
          (s) => s.toLowerCase() === selectedStyle.toLowerCase(),
        )

      const matchesStudio =
        selectedStudio === "All Studios" ||
        artist.studio.toLowerCase() === selectedStudio.toLowerCase()

      const matchesStatus =
        selectedStatus === "All Statuses" ||
        artist.status.toLowerCase() === selectedStatus.toLowerCase()

      return matchesSearch && matchesStyle && matchesStudio && matchesStatus
    })
  }, [artists, searchQuery, selectedStyle, selectedStudio, selectedStatus])

  // Statistics
  const stats = useMemo(() => {
    const total = artists.length
    const active = artists.filter((a) => a.status === "Active").length
    const totalAppointments = artists.reduce(
      (sum, a) => sum + a.upcomingAppointments,
      0,
    )
    const uniqueStudios = new Set(artists.map((a) => a.studio).filter(Boolean))
      .size
    return { total, active, totalAppointments, uniqueStudios }
  }, [artists])

  const handleStatusChange = (id: number, newStatus: ArtistStatus) => {
    setArtists((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)),
    )
    const artist = artists.find((a) => a.id === id)
    setToast(`${artist?.name || "Artist"} status updated to ${newStatus}`)
  }

  const copyToClipboard = (text: string, label: string, e?: MouseEvent) => {
    e?.stopPropagation()
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(() => setToast(`${label} copied to clipboard`))
        .catch(() => setToast(`${label}: ${text}`))
    } else {
      setToast(`${label}: ${text}`)
    }
  }

  // Open Add Modal
  const openAddModal = () => {
    setFormData({
      name: "",
      handle: "",
      email: "",
      phone: "",
      studio: "",
      location: "",
      website: "",
      street: "",
      postalCode: "",
      city: "",
      country: "Germany",
      ceoName: "",
      paypal: "",
      iban: "",
      styles: [],
      status: "Active",
      role: "Resident Tattooist",
      experience: "4 years",
      bio: "",
      commission: "70/30",
      specialtyRate: "€140 / hr",
      instagram: "",
    })
    setIsAddModalOpen(true)
  }

  // Open Edit Modal
  const openEditModal = (artist: TattooArtist, e?: MouseEvent) => {
    e?.stopPropagation()
    setEditingArtist(artist)
    setFormData({
      name: artist.name,
      handle: artist.handle,
      email: artist.email,
      phone: artist.phone,
      studio: artist.studio,
      location: artist.location,
      website: artist.website || "",
      street: artist.street || "",
      postalCode: artist.postalCode || artist.location,
      city: artist.city || "",
      country: artist.country || "Germany",
      ceoName: artist.ceoName || "",
      paypal: artist.paypal || "",
      iban: artist.iban || "",
      styles: [...artist.styles],
      status: artist.status,
      role: artist.role,
      experience: artist.experience,
      bio: artist.bio,
      commission: artist.commission,
      specialtyRate: artist.specialtyRate,
      instagram: artist.instagram || "",
    })
  }

  // Submit Add Artist
  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.studio.trim() ||
      !formData.street.trim() ||
      !formData.postalCode.trim() ||
      !formData.city.trim() ||
      !formData.country.trim()
    ) {
      setToast(
        "Please complete all required artist, phone, and studio address fields",
      )
      return
    }

    const initials = formData.name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()

    const newId =
      artists.length > 0 ? Math.max(...artists.map((a) => a.id)) + 1 : 1

    const newArtist: TattooArtist = {
      id: newId,
      name: formData.name.trim(),
      handle:
        formData.handle.trim() ||
        `@${formData.name.toLowerCase().replace(/\s+/g, ".")}`,
      initials: initials || "TA",
      avatarGradient: "from-[#F3BF64] to-[#B7AB91]",
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      styles: formData.styles,
      studio: formData.studio.trim(),
      location: formData.postalCode.trim(),
      status: formData.status,
      role: formData.role.trim() || "Resident Artist",
      experience: formData.experience.trim() || "3 years",
      bio:
        formData.bio.trim() ||
        "Passionate tattoo artist crafting precision body art.",
      rating: 5.0,
      reviewsCount: 1,
      completedTattoos: 0,
      upcomingAppointments: 0,
      commission: formData.commission || "70/30",
      instagram: formData.instagram.trim() || undefined,
      joinedDate: "Today",
      specialtyRate: formData.specialtyRate || "€140 / hr",
      website: formData.website.trim() || undefined,
      street: formData.street.trim(),
      postalCode: formData.postalCode.trim(),
      city: formData.city.trim(),
      country: formData.country.trim(),
      ceoName: formData.ceoName.trim() || undefined,
      paypal: formData.paypal.trim() || undefined,
      iban: formData.iban.trim() || undefined,
    }

    setArtists((prev) => [newArtist, ...prev])
    setIsAddModalOpen(false)
    setToast(`Artist ${newArtist.name} added successfully!`)
  }

  // Submit Edit Artist
  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!editingArtist) return
    if (!formData.name.trim() || !formData.email.trim()) {
      setToast("Please fill in required fields")
      return
    }

    setArtists((prev) =>
      prev.map((a) => {
        if (a.id === editingArtist.id) {
          return {
            ...a,
            name: formData.name.trim(),
            handle: formData.handle.trim() || a.handle,
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            studio: formData.studio.trim(),
            location: formData.postalCode.trim() || formData.location.trim(),
            styles: formData.styles,
            status: formData.status,
            role: formData.role.trim(),
            experience: formData.experience.trim(),
            bio: formData.bio.trim(),
            commission: formData.commission,
            specialtyRate: formData.specialtyRate,
            instagram: formData.instagram.trim() || undefined,
            website: formData.website.trim() || undefined,
            street: formData.street.trim() || undefined,
            postalCode: formData.postalCode.trim() || undefined,
            city: formData.city.trim() || undefined,
            country: formData.country.trim() || undefined,
            ceoName: formData.ceoName.trim() || undefined,
            paypal: formData.paypal.trim() || undefined,
            iban: formData.iban.trim() || undefined,
          }
        }
        return a
      }),
    )

    // If currently viewing this artist, update view too
    if (viewingArtist && viewingArtist.id === editingArtist.id) {
      setViewingArtist((curr) => (curr ? { ...curr, ...formData } : null))
    }

    const updatedName = formData.name.trim()
    setEditingArtist(null)
    setToast(`Artist ${updatedName} updated successfully!`)
  }

  // Delete Artist
  const confirmDeleteArtist = () => {
    if (!deletingArtist) return
    const removedArtist = deletingArtist
    setArtists((prev) => prev.filter((a) => a.id !== removedArtist.id))
    if (viewingArtist?.id === removedArtist.id) setViewingArtist(null)
    setDeletingArtist(null)
    setToast(`Artist ${removedArtist.name} removed from roster`)
  }

  // Export to CSV
  const handleExportCSV = () => {
    const listToExport = filteredArtists

    if (listToExport.length === 0) {
      setToast("No artists to export")
      return
    }

    const headers = [
      "ID",
      "Name",
      "Handle",
      "Email",
      "Phone",
      "Styles",
      "Studio",
      "Location",
      "Status",
      "Role",
      "Experience",
      "Specialty Rate",
      "Upcoming Appointments",
    ]

    const csvRows = [
      headers.join(","),
      ...listToExport.map((a) =>
        [
          a.id,
          `"${a.name.replace(/"/g, '""')}"`,
          `"${a.handle}"`,
          `"${a.email}"`,
          `"${a.phone}"`,
          `"${a.styles.join(" · ")}"`,
          `"${a.studio}"`,
          `"${a.location}"`,
          `"${a.status}"`,
          `"${a.role}"`,
          `"${a.experience}"`,
          `"${a.specialtyRate}"`,
          a.upcomingAppointments,
        ].join(","),
      ),
    ]

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute(
      "download",
      `tattoo_artists_roster_${new Date().toISOString().slice(0, 10)}.csv`,
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setToast(`Exported ${listToExport.length} artists to CSV`)
  }

  const toggleStyleInForm = (style: string) => {
    setFormData((prev) => {
      const exists = prev.styles.includes(style)
      if (exists) {
        return { ...prev, styles: prev.styles.filter((s) => s !== style) }
      } else {
        return { ...prev, styles: [...prev.styles, style] }
      }
    })
  }

  const handleSidebarNavigate = (page: string) => {
    if (page === "Tattoo Artist" || page === "Artists") {
      if (isAddModalOpen) setIsAddModalOpen(false)
      return
    }
    if (page === "Dashboard") {
      if (onNavigate) {
        onNavigate("/dashboard")
      } else {
        window.location.href = "/dashboard"
      }
      return
    }
    if (page === "Leads") {
      if (onNavigate) {
        onNavigate("/leads")
      } else {
        window.location.href = "/leads"
      }
      return
    }
    if (page === "Appointments") {
      onNavigate?.("/appointments")
      return
    }
    if (page === "Tasks") {
      onNavigate?.("/tasks")
      return
    }
    setToast(`${page} module selected`)
  }

  if (Boolean(viewingArtist)) {
    return (
      <ArtistDetails
        artist={viewingArtist!}
        onBack={() => setViewingArtist(null)}
        onEdit={(artist) => {
          setViewingArtist(null)
          openEditModal(artist)
        }}
        onNavigate={onNavigate}
      />
    )
  }

  if (isAddModalOpen) {
    const inputClass =
      "h-10 w-full rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] placeholder:text-[#66717A] outline-none transition-colors focus:border-[#F3BF64]"
    const labelClass = "mb-1.5 block text-[11px] font-medium text-[#D8DBDD]"
    const requiredMark = <span className="text-[#F3BF64]">*</span>

    return (
      <div className="fixed inset-0 z-40 flex bg-[#090E12]/70 text-[#F1F2F4] antialiased">
        <StudioSidebar
          activePage="Tattoo Artist"
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onNavigate={handleSidebarNavigate}
        />
        <button
          aria-label="Close add artist form"
          className="absolute inset-0 bg-black/50 md:left-[210px]"
          onClick={() => setIsAddModalOpen(false)}
          type="button"
        />
        <aside
          aria-label="Add new tattoo artist"
          aria-modal="true"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-[#2A3034] border-t-2 border-t-[#90703E] bg-[#111519] shadow-2xl"
          role="dialog"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[#252B2E] px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#90703E]/60 bg-[#3B2D16] text-[#F3BF64]">
                <svg
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="10" cy="7" r="4" />
                  <path d="M20 8v6m3-3h-6" />
                </svg>
              </span>
              <div>
                <h1 className="text-lg font-semibold text-white">
                  Add New Artist
                </h1>
                <p className="truncate text-[11px] text-[#888F96]">
                  Create a tattoo artist profile
                </p>
              </div>
            </div>
            <button
              aria-label="Close"
              className="ml-3 flex size-8 shrink-0 items-center justify-center rounded-md text-[#888F96] transition-colors hover:bg-[#20262B] hover:text-white"
              onClick={() => setIsAddModalOpen(false)}
              type="button"
            >
              <svg
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={handleAddSubmit}
          >
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
              <section className="rounded-xl border border-[#252B2E] bg-[#14191D] p-4">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold text-[#F3BF64]">
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#3B2D16]">
                    1
                  </span>
                  Personal Information
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>
                      Full Name {requiredMark}
                    </label>
                    <input
                      autoFocus
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="e.g. Alex Rivera"
                      required
                      value={formData.name}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone {requiredMark}</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+49 30 12345678"
                      required
                      type="tel"
                      value={formData.phone}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="artist@studio.example"
                      type="email"
                      value={formData.email}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Website</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          website: e.target.value,
                        })
                      }
                      placeholder="https://artist.studio"
                      type="url"
                      value={formData.website}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Style / Specialization</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          styles: e.target.value
                            .split(",")
                            .map((style) => style.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="e.g. Blackwork, Fine line"
                      value={formData.styles.join(", ")}
                    />
                    <p className="mt-1 text-[10px] text-[#737D84]">
                      Separate multiple styles with commas.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-[#252B2E] bg-[#14191D] p-4">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold text-[#F3BF64]">
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#3B2D16]">
                    2
                  </span>
                  Studio / Location
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>
                      Studio Name {requiredMark}
                    </label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, studio: e.target.value })
                      }
                      placeholder="e.g. Ink House Berlin"
                      required
                      value={formData.studio}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Street {requiredMark}</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, street: e.target.value })
                      }
                      placeholder="e.g. Friedrichstraße 12"
                      required
                      value={formData.street}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>
                        Postal Code {requiredMark}
                      </label>
                      <input
                        className={inputClass}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            postalCode: e.target.value,
                          })
                        }
                        placeholder="e.g. 10117"
                        required
                        value={formData.postalCode}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>City {requiredMark}</label>
                      <input
                        className={inputClass}
                        onChange={(e) =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                        placeholder="e.g. Berlin"
                        required
                        value={formData.city}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Country {requiredMark}</label>
                    <select
                      className={`${inputClass} cursor-pointer`}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          country: e.target.value,
                        })
                      }
                      required
                      value={formData.country}
                    >
                      <option>Germany</option>
                      <option>Austria</option>
                      <option>Switzerland</option>
                      <option>France</option>
                      <option>Netherlands</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
              </section>
              <section className="rounded-xl border border-[#252B2E] bg-[#14191D] p-4">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold text-[#F3BF64]">
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#3B2D16]">
                    3
                  </span>
                  Payment & Administration
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>PayPal</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, paypal: e.target.value })
                      }
                      placeholder="Email, paypal.me/name, or @username"
                      value={formData.paypal}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>IBAN</label>
                    <input
                      autoComplete="off"
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          iban: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="e.g. DE89 3704 0044 0532 0130 00"
                      value={formData.iban}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>CEO Name</label>
                    <input
                      className={inputClass}
                      onChange={(e) =>
                        setFormData({ ...formData, ceoName: e.target.value })
                      }
                      placeholder="e.g. Alex Rivera"
                      value={formData.ceoName}
                    />
                  </div>
                </div>
              </section>
            </div>

            <div className="shrink-0 border-t border-[#252B2E] bg-[#111519] p-4">
              {toast && (
                <p
                  aria-live="polite"
                  className="mb-3 text-xs text-[#F6D49A]"
                  role="status"
                >
                  {toast}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  className="h-10 rounded-lg border border-[#343A3E] px-4 text-xs font-medium text-[#D8DBDD] transition-colors hover:bg-[#20262B]"
                  onClick={() => setIsAddModalOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E5B638] px-4 text-xs font-semibold text-[#172015] transition-colors hover:bg-[#F3BF64]"
                  type="submit"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M5 12.5 9.5 17 19 7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Save Artist
                </button>
              </div>
            </div>
          </form>
        </aside>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full bg-[#090E12] text-[#F1F2F4] antialiased selection:bg-[#F3BF64]/20 selection:text-[#F3BF64]">
      {/* Studio Sidebar (Consistent with Leads view) */}
      <StudioSidebar
        activePage="Tattoo Artist"
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={handleSidebarNavigate}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#2A3034]/80 bg-[#0F1418]/95 px-4 sm:px-6 backdrop-blur-md">
          {/* Mobile hamburger menu & branding */}
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation menu"
              className="flex size-9 items-center justify-center rounded-lg border border-[#2A3034] text-[#B4B9BF] hover:bg-[#182026] hover:text-white md:hidden"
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
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-white">
                Tattoo Artists
              </span>
              <span className="hidden sm:inline-block rounded-md bg-[#F3BF64]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F3BF64] border border-[#F3BF64]/20">
                Studio Roster
              </span>
            </div>
          </div>

          {/* Quick Header Search */}
          <div className="relative hidden md:flex max-w-[340px] flex-1 mx-6">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <svg
                className="size-4 text-[#888F96]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" />
                <path
                  d="M21 21l-4.35-4.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <input
              className="h-[38px] w-full rounded-xl border border-[#2A3034] bg-[#090E12] pl-10 pr-4 text-xs text-[#F1F2F4] placeholder-[#888F96] outline-none transition-colors focus:border-[#F3BF64]"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quick search roster..."
              type="search"
              value={searchQuery}
            />
          </div>

          {/* Right Header: Super Admin + Notifications */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button
              aria-label="Studio notifications"
              className="relative flex size-9 items-center justify-center rounded-full border border-[#2A3034] bg-[#090E12] text-[#B4B9BF] hover:border-[#4B5560] hover:text-white transition-all cursor-pointer"
              onClick={() => setToast("2 new artist schedule updates")}
              type="button"
            >
              <img alt="" className="size-4 opacity-75" src={imgIconBell} />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#EF4444] ring-2 ring-[#0F1418]" />
            </button>

            {/* User Profile Pill matching screenshot ("Super admin New / ahemadinvesq@gmail.com") */}
            <div className="relative">
              <button
                aria-label="Super admin menu"
                className="flex items-center gap-2.5 rounded-full py-1 px-2 border border-[#2A3034] bg-[#090E12] hover:border-[#4B5560] transition-colors cursor-pointer group"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                type="button"
              >
                <div className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#90703E] to-[#3B2D16] text-[11px] font-bold text-[#F3BF64] border border-[#F3BF64]/40">
                  SN
                </div>
                <div className="hidden sm:flex flex-col text-left pr-1">
                  <span className="text-[12px] font-bold text-white group-hover:text-[#F3BF64] transition-colors leading-tight">
                    Super admin New
                  </span>
                  <span className="text-[10px] text-[#888F96] font-normal leading-none">
                    ahemadinvesq@gmail.com
                  </span>
                </div>
                <img
                  alt=""
                  className="size-3 opacity-60 group-hover:opacity-100 transition-opacity hidden sm:block"
                  src={imgIconChevron}
                />
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#2A3034] bg-[#0F1418] p-1.5 shadow-2xl backdrop-blur-xl z-50">
                  <div className="px-3 py-2 border-b border-[#1C2428]">
                    <p className="text-xs font-semibold text-white">
                      Super admin New
                    </p>
                    <p className="text-[11px] text-[#888F96] truncate">
                      ahemadinvesq@gmail.com
                    </p>
                  </div>
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#B4B9BF] hover:bg-[#1A2024] hover:text-white transition-colors"
                    onClick={() => {
                      setUserDropdownOpen(false)
                      setToast("Studio Switcher: Ink House Berlin (Active)")
                    }}
                    type="button"
                  >
                    <svg
                      className="size-4 text-[#F3BF64]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    </svg>
                    Studio Settings
                  </button>
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                    onClick={() => {
                      setUserDropdownOpen(false)
                      setToast("Logged out successfully (Demo session)")
                    }}
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" x2="9" y1="12" y2="12" />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1600px] w-full mx-auto">
          {/* Hero / Module Header */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-[#90703E]/50 bg-gradient-to-br from-[#3B2D16] to-[#171D21] text-[#F3BF64] shadow-lg shadow-[#F3BF64]/5">
                <svg
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 19l7-7 3 3-7 7-3-3z" />
                  <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                  <path d="M2 2l7.5 7.5" />
                  <circle cx="11" cy="11" r="1.5" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Tattoo Artists
                </h1>
                <p className="mt-0.5 text-xs sm:text-sm text-[#888F96]">
                  Manage artist profiles, tattoo styles, and studio information
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                className="inline-flex h-[38px] items-center gap-2 rounded-xl border border-[#2A3034] bg-[#0F1418] px-3.5 text-xs font-semibold text-[#B4B9BF] hover:border-[#4B5560] hover:text-white transition-all cursor-pointer shadow-sm"
                onClick={handleExportCSV}
                type="button"
              >
                <svg
                  className="size-4 text-[#888F96]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                Export CSV
              </button>

              <button
                className="inline-flex h-[38px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3BF64] to-[#E5AC45] px-4 text-xs font-bold text-[#172015] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-[#F3BF64]/20"
                onClick={openAddModal}
                type="button"
              >
                <svg
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <line x1="12" x2="12" y1="5" y2="19" />
                  <line x1="5" x2="19" y1="12" y2="12" />
                </svg>
                + Add Artist
              </button>
            </div>
          </div>

          {/* KPI Stat Cards Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Stat 1 */}
            <div className="rounded-2xl border border-[#1C2428] bg-gradient-to-b from-[#0F1418] to-[#0A0E12] p-4 sm:p-5 relative overflow-hidden group hover:border-[#2A3034] transition-all">
              <div className="absolute top-0 right-0 h-16 w-16 bg-[#F3BF64]/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between text-[#888F96]">
                <span className="text-xs font-medium tracking-wide">
                  Total Artists
                </span>
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#F3BF64]/10 text-[#F3BF64]">
                  <svg
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {stats.total}
                </span>
                <span className="text-[11px] font-semibold text-[#29BA75]">
                  {stats.active} Active
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#888F96] truncate">
                Full-time & visiting resident tattooists
              </p>
            </div>

            {/* Stat 2 */}
            <div className="rounded-2xl border border-[#1C2428] bg-gradient-to-b from-[#0F1418] to-[#0A0E12] p-4 sm:p-5 relative overflow-hidden group hover:border-[#2A3034] transition-all">
              <div className="absolute top-0 right-0 h-16 w-16 bg-[#29BA75]/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between text-[#888F96]">
                <span className="text-xs font-medium tracking-wide">
                  Partner Studios
                </span>
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#29BA75]/10 text-[#29BA75]">
                  <svg
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <rect height="20" rx="2" ry="2" width="16" x="4" y="2" />
                    <line x1="9" x2="9.01" y1="6" y2="6" />
                    <line x1="15" x2="15.01" y1="6" y2="6" />
                    <line x1="9" x2="9.01" y1="10" y2="10" />
                    <line x1="15" x2="15.01" y1="10" y2="10" />
                    <line x1="9" x2="9.01" y1="14" y2="14" />
                    <line x1="15" x2="15.01" y1="14" y2="14" />
                    <line x1="9" x2="15" y1="18" y2="18" />
                  </svg>
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {stats.uniqueStudios}
                </span>
                <span className="text-[11px] font-semibold text-[#888F96]">
                  Locations
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#888F96] truncate">
                Berlin, Moana Garrison & Test
              </p>
            </div>

            {/* Stat 3 */}
            <div className="rounded-2xl border border-[#1C2428] bg-gradient-to-b from-[#0F1418] to-[#0A0E12] p-4 sm:p-5 relative overflow-hidden group hover:border-[#2A3034] transition-all">
              <div className="absolute top-0 right-0 h-16 w-16 bg-[#C084FC]/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between text-[#888F96]">
                <span className="text-xs font-medium tracking-wide">
                  Top Specialties
                </span>
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#C084FC]/10 text-[#C084FC]">
                  <svg
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-white">
                  10+
                </span>
                <span className="text-[11px] font-semibold text-[#C084FC]">
                  Distinct Styles
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#888F96] truncate">
                Blackwork, Fine Line, Realism
              </p>
            </div>

            {/* Stat 4 */}
            <div className="rounded-2xl border border-[#1C2428] bg-gradient-to-b from-[#0F1418] to-[#0A0E12] p-4 sm:p-5 relative overflow-hidden group hover:border-[#2A3034] transition-all">
              <div className="absolute top-0 right-0 h-16 w-16 bg-[#2385F4]/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between text-[#888F96]">
                <span className="text-xs font-medium tracking-wide">
                  Active Bookings
                </span>
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#2385F4]/10 text-[#2385F4]">
                  <svg
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <rect height="18" rx="2" ry="2" width="18" x="3" y="4" />
                    <line x1="16" x2="16" y1="2" y2="6" />
                    <line x1="8" x2="8" y1="2" y2="6" />
                    <line x1="3" x2="21" y1="10" y2="10" />
                  </svg>
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-white">
                  {stats.totalAppointments}
                </span>
                <span className="text-[11px] font-semibold text-[#2385F4]">
                  Scheduled
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#888F96] truncate">
                94% artist roster booking rate
              </p>
            </div>
          </div>

          {/* Filtering & Search Controls Toolbar */}
          <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-3 sm:p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <svg
                  className="size-4 text-[#888F96]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path
                    d="M21 21l-4.35-4.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <input
                className="h-[40px] w-full rounded-xl border border-[#2A3034] bg-[#090E12] pl-10 pr-10 text-xs text-[#F1F2F4] placeholder-[#888F96] outline-none transition-colors focus:border-[#F3BF64]"
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email, studio, styles, location..."
                type="search"
                value={searchQuery}
              />
              {searchQuery && (
                <button
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#888F96] hover:text-white"
                  onClick={() => setSearchQuery("")}
                  type="button"
                >
                  <svg
                    className="size-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <line x1="18" x2="6" y1="6" y2="18" />
                    <line x1="6" x2="18" y1="6" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            {/* Filter Dropdowns & View Switch */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Styles Filter */}
              <select
                aria-label="Filter by tattoo style"
                className="h-[40px] rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64] cursor-pointer"
                onChange={(e) => setSelectedStyle(e.target.value)}
                value={selectedStyle}
              >
                <option value="All Styles">All Styles</option>
                {availableTattooStyles.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>

              {/* Studio Filter */}
              <select
                aria-label="Filter by studio"
                className="h-[40px] rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64] cursor-pointer"
                onChange={(e) => setSelectedStudio(e.target.value)}
                value={selectedStudio}
              >
                <option value="All Studios">All Studios</option>
                {availableStudios.map((studio) => (
                  <option key={studio} value={studio}>
                    {studio}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                aria-label="Filter by status"
                className="h-[40px] rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64] cursor-pointer"
                onChange={(e) => setSelectedStatus(e.target.value)}
                value={selectedStatus}
              >
                <option value="All Statuses">All Statuses</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>

              {/* View Switcher (Table vs Grid) */}
              <div className="flex h-[40px] items-center rounded-xl border border-[#2A3034] bg-[#090E12] p-1">
                <button
                  aria-label="Table view"
                  className={`flex size-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    viewMode === "table"
                      ? "bg-[#1C2428] text-[#F3BF64]"
                      : "text-[#888F96] hover:text-white"
                  }`}
                  onClick={() => setViewMode("table")}
                  type="button"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <line x1="8" x2="21" y1="6" y2="6" />
                    <line x1="8" x2="21" y1="12" y2="12" />
                    <line x1="8" x2="21" y1="18" y2="18" />
                    <line x1="3" x2="3.01" y1="6" y2="6" />
                    <line x1="3" x2="3.01" y1="12" y2="12" />
                    <line x1="3" x2="3.01" y1="18" y2="18" />
                  </svg>
                </button>
                <button
                  aria-label="Grid showcase view"
                  className={`flex size-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#1C2428] text-[#F3BF64]"
                      : "text-[#888F96] hover:text-white"
                  }`}
                  onClick={() => setViewMode("grid")}
                  type="button"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <rect height="7" rx="1" width="7" x="3" y="3" />
                    <rect height="7" rx="1" width="7" x="14" y="3" />
                    <rect height="7" rx="1" width="7" x="14" y="14" />
                    <rect height="7" rx="1" width="7" x="3" y="14" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* TABLE VIEW */}
          {viewMode === "table" ? (
            <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] shadow-2xl overflow-hidden">
              <div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#2A3034] bg-[#0A0E12]/80 text-[10.5px] font-bold tracking-wider text-[#888F96] uppercase select-none">
                      <th className="py-3.5 pl-5 pr-2 w-12 text-center">#</th>
                      <th className="py-3.5 px-4">Artist</th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4">Tattoo Styles</th>
                      <th className="py-3.5 px-4">Studio</th>
                      <th className="py-3.5 px-3">Location</th>
                      <th className="py-3.5 px-3 text-center">Status</th>
                      <th className="py-3.5 px-3 text-center w-16">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C2428] text-xs">
                    {filteredArtists.length === 0 ? (
                      <tr>
                        <td
                          className="py-12 text-center text-[#888F96]"
                          colSpan={8}
                        >
                          <div className="flex flex-col items-center justify-center gap-2">
                            <svg
                              className="size-8 text-[#888F96]/50"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              viewBox="0 0 24 24"
                            >
                              <circle cx="11" cy="11" r="8" />
                              <path d="M21 21l-4.35-4.35" />
                            </svg>
                            <p className="text-sm font-semibold text-white">
                              No artists found
                            </p>
                            <p className="text-xs text-[#888F96]">
                              Try adjusting your search query or filters.
                            </p>
                            <button
                              className="mt-2 text-xs font-semibold text-[#F3BF64] hover:underline"
                              onClick={() => {
                                setSearchQuery("")
                                setSelectedStyle("All Styles")
                                setSelectedStudio("All Studios")
                                setSelectedStatus("All Statuses")
                              }}
                              type="button"
                            >
                              Reset all filters
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredArtists.map((artist) => (
                        <tr
                          className="group transition-colors duration-150 hover:bg-[#141B20]/70 cursor-pointer"
                          key={artist.id}
                          onClick={() => setViewingArtist(artist)}
                        >
                          {/* ID */}
                          <td className="py-3 pl-5 pr-2 text-center font-mono text-[11px] text-[#888F96]">
                            {artist.id}
                          </td>

                          {/* Artist Name & Avatar */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="relative shrink-0">
                                {artist.avatar ? (
                                  <img
                                    alt={artist.name}
                                    className="size-8 rounded-full object-cover border border-[#2A3034]"
                                    src={artist.avatar}
                                  />
                                ) : (
                                  <div
                                    className={`flex size-8 items-center justify-center rounded-full bg-gradient-to-br ${artist.avatarGradient} font-bold text-xs text-[#172015] border border-white/20`}
                                  >
                                    {artist.initials}
                                  </div>
                                )}
                                <span
                                  className={`absolute bottom-0 right-0 size-2 rounded-full ring-2 ring-[#0F1418] ${
                                    artist.status === "Active"
                                      ? "bg-[#29BA75]"
                                      : artist.status === "On Leave"
                                        ? "bg-[#F5A51B]"
                                        : "bg-[#757D83]"
                                  }`}
                                />
                              </div>
                              <span className="font-bold text-white group-hover:text-[#F3BF64] transition-colors text-[13px]">
                                {artist.name}
                              </span>
                            </div>
                          </td>

                          {/* Contact (Email + Phone stacked) */}
                          <td
                            className="py-3 px-4"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex flex-col gap-0.5">
                              <button
                                className="text-left text-[#B4B9BF] font-mono text-[11px] hover:text-[#F3BF64] transition-colors truncate max-w-[200px]"
                                onClick={(e) =>
                                  copyToClipboard(artist.email, "Email", e)
                                }
                                title={`Copy: ${artist.email}`}
                                type="button"
                              >
                                {artist.email}
                              </button>
                              <span className="text-[#888F96] font-mono text-[10px] truncate max-w-[200px]">
                                {artist.phone}
                              </span>
                            </div>
                          </td>

                          {/* Tattoo Styles */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1 flex-wrap">
                              {artist.styles.length > 0 ? (
                                artist.styles.map((style, idx) => (
                                  <span
                                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium border shrink-0 ${
                                      idx === 0
                                        ? "bg-[#302414] text-[#F3BF64] border-[#F3BF64]/30"
                                        : "bg-[#161E22] text-[#B4B9BF] border-[#2A3034]"
                                    }`}
                                    key={style}
                                  >
                                    {style}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[#888F96] font-mono">
                                  —
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Studio */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <span className="size-1.5 rounded-full bg-[#F3BF64]/70 shrink-0" />
                              <span className="font-medium text-[#F1F2F4] truncate max-w-[120px]">
                                {artist.studio || "—"}
                              </span>
                            </div>
                          </td>

                          {/* Location */}
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#11181C] px-2 py-0.5 font-mono text-[11px] text-[#B4B9BF] border border-[#252B2E]">
                              {artist.location || "—"}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-3 text-center">
                            <StatusPillDropdown
                              artistId={artist.id}
                              onStatusChange={handleStatusChange}
                              status={artist.status}
                            />
                          </td>

                          {/* Actions Dropdown */}
                          <td
                            className="py-3 px-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ActionMenuDropdown
                              artist={artist}
                              onDelete={() => setDeletingArtist(artist)}
                              onEdit={(e) => openEditModal(artist, e)}
                              onView={() => setViewingArtist(artist)}
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer / Pagination */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#2A3034] bg-[#0A0E12] px-4 sm:px-6 py-3.5 text-xs text-[#888F96]">
                <div>
                  Showing <span className="font-semibold text-white">1</span> to{" "}
                  <span className="font-semibold text-white">
                    {filteredArtists.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-white">
                    {artists.length}
                  </span>{" "}
                  artists
                </div>

                <div className="flex items-center gap-2">
                  <button
                    aria-label="Previous page"
                    className="flex size-8 items-center justify-center rounded-lg border border-[#2A3034] bg-[#0F1418] text-[#888F96] hover:text-white disabled:opacity-40 transition-colors"
                    disabled
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>

                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#F3BF64] font-bold text-xs text-[#172015] shadow-sm">
                    1
                  </span>

                  <button
                    aria-label="Next page"
                    className="flex size-8 items-center justify-center rounded-lg border border-[#2A3034] bg-[#0F1418] text-[#888F96] hover:text-white disabled:opacity-40 transition-colors"
                    disabled
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ) : filteredArtists.length === 0 ? (
            /* GRID VIEW EMPTY STATE */
            <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-16 text-center">
              <div className="flex flex-col items-center justify-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-[#171D21] text-[#888F96] mb-3">
                  <svg
                    className="size-6 text-[#52575B]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" x2="16.65" y1="21" y2="16.65" />
                  </svg>
                </span>
                <p className="font-semibold text-white text-sm">
                  No artists found
                </p>
                <p className="text-xs text-[#888F96] mt-1">
                  Try adjusting your search query or filters.
                </p>
                <button
                  className="mt-4 rounded-lg border border-[#2A3034] bg-[#171D21] px-3.5 py-1.5 text-xs text-[#F3BF64] hover:bg-[#252B2E] transition-colors"
                  onClick={() => {
                    setSearchQuery("")
                    setSelectedStatus("all")
                    setSelectedStyle("all")
                    setSelectedStudio("all")
                  }}
                  type="button"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          ) : (
            /* GRID / SHOWCASE VIEW */
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredArtists.map((artist) => (
                  <div
                    className="relative rounded-2xl border border-[#2A3034] bg-[#0F1418] overflow-hidden group hover:border-[#F3BF64]/30 transition-all duration-300 flex flex-col cursor-pointer"
                    key={artist.id}
                    onClick={() => setViewingArtist(artist)}
                  >
                    {/* Gold accent stripe top */}
                    <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#F3BF64]/60 to-transparent group-hover:via-[#F3BF64] transition-all duration-300" />

                    {/* Top row: ID + Status + Actions */}
                    <div className="flex items-center justify-between px-4 pt-3">
                      <span className="text-[10px] font-mono text-[#52575B]">
                        #{artist.id}
                      </span>
                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <StatusPillDropdown
                          artistId={artist.id}
                          onStatusChange={handleStatusChange}
                          status={artist.status}
                        />
                        <ActionMenuDropdown
                          artist={artist}
                          onDelete={() => setDeletingArtist(artist)}
                          onEdit={(e) => openEditModal(artist, e)}
                          onView={() => setViewingArtist(artist)}
                        />
                      </div>
                    </div>

                    {/* Avatar + Name centered */}
                    <div className="flex flex-col items-center px-4 pt-3 pb-1">
                      <div className="relative mb-3">
                        {artist.avatar ? (
                          <img
                            alt={artist.name}
                            className="size-16 rounded-full object-cover border-2 border-[#2A3034] group-hover:border-[#F3BF64]/40 transition-colors shadow-lg shadow-black/30"
                            src={artist.avatar}
                          />
                        ) : (
                          <div
                            className={`flex size-16 items-center justify-center rounded-full bg-gradient-to-br ${artist.avatarGradient} font-bold text-lg text-[#172015] border-2 border-[#2A3034] group-hover:border-[#F3BF64]/40 transition-colors`}
                          >
                            {artist.initials}
                          </div>
                        )}
                        <span
                          className={`absolute bottom-0.5 right-0.5 size-3.5 rounded-full ring-[2.5px] ring-[#0F1418] ${
                            artist.status === "Active"
                              ? "bg-[#29BA75]"
                              : artist.status === "On Leave"
                                ? "bg-[#F5A51B]"
                                : "bg-[#757D83]"
                          }`}
                        />
                      </div>

                      <h3 className="font-bold text-white text-[15px] group-hover:text-[#F3BF64] transition-colors text-center leading-tight">
                        {artist.name}
                      </h3>
                      <p className="text-[11px] text-[#888F96] mt-0.5 text-center truncate w-full">
                        {artist.role}
                      </p>
                    </div>

                    {/* Studio + Location row */}
                    <div className="mx-4 mt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#B4B9BF]">
                      <svg
                        className="size-3 text-[#F3BF64]/60 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      </svg>
                      <span className="truncate max-w-[110px]">
                        {artist.studio}
                      </span>
                      <span className="text-[#52575B]">·</span>
                      <span className="font-mono text-[10px] text-[#888F96]">
                        {artist.location}
                      </span>
                    </div>

                    {/* Styles */}
                    <div className="mx-4 mt-3 flex flex-wrap justify-center gap-1.5">
                      {artist.styles.map((style, idx) => (
                        <span
                          className={`rounded-full px-2.5 py-[3px] text-[10px] font-medium border ${
                            idx === 0
                              ? "bg-[#302414]/80 text-[#F3BF64] border-[#F3BF64]/25"
                              : "bg-[#11181C] text-[#B4B9BF] border-[#252B2E]"
                          }`}
                          key={style}
                        >
                          {style}
                        </span>
                      ))}
                    </div>

                    {/* Bottom row: rating + experience */}
                    <div className="mt-auto mx-4 mb-4 pt-3 border-t border-[#1C2428] flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#F3BF64] text-xs">★</span>
                        <span className="text-white text-xs font-bold">
                          {artist.rating}
                        </span>
                        <span className="text-[#52575B] text-[10px]">
                          ({artist.reviewsCount})
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-[#888F96] bg-[#090E12] border border-[#1C2428] rounded-md px-2 py-0.5">
                        {artist.experience}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Grid Footer / Pagination */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#2A3034] bg-[#0F1418] px-4 sm:px-6 py-3.5 text-xs text-[#888F96]">
                <div>
                  Showing <span className="font-semibold text-white">1</span> to{" "}
                  <span className="font-semibold text-white">
                    {filteredArtists.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-white">
                    {artists.length}
                  </span>{" "}
                  artists
                </div>

                <div className="flex items-center gap-2">
                  <button
                    aria-label="Previous page"
                    className="flex size-8 items-center justify-center rounded-lg border border-[#2A3034] bg-[#11181C] text-[#888F96] hover:text-white disabled:opacity-40 transition-colors"
                    disabled
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>

                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#F3BF64] font-bold text-xs text-[#172015] shadow-sm">
                    1
                  </span>

                  <button
                    aria-label="Next page"
                    className="flex size-8 items-center justify-center rounded-lg border border-[#2A3034] bg-[#11181C] text-[#888F96] hover:text-white disabled:opacity-40 transition-colors"
                    disabled
                    type="button"
                  >
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ADD ARTIST MODAL                                              */}
      {/* ───────────────────────────────────────────────────────────── */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="w-full max-w-xl rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#1C2428]">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#F3BF64]/10 text-[#F3BF64] border border-[#F3BF64]/20">
                  <svg
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <line x1="12" x2="12" y1="5" y2="19" />
                    <line x1="5" x2="19" y1="12" y2="12" />
                  </svg>
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Add New Artist
                  </h2>
                  <p className="text-xs text-[#888F96]">
                    Register a new tattoo artist to your studio roster
                  </p>
                </div>
              </div>
              <button
                aria-label="Close modal"
                className="size-8 flex items-center justify-center rounded-lg text-[#888F96] hover:bg-[#1C2428] hover:text-white transition-colors"
                onClick={() => setIsAddModalOpen(false)}
                type="button"
              >
                <svg
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>

            <form
              className="mt-4 flex flex-col gap-4 text-xs"
              onSubmit={handleAddSubmit}
            >
              {/* Row 1: Name & Handle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Full Name <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g. Jason Holder"
                    required
                    type="text"
                    value={formData.name}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Handle / Tag
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, handle: e.target.value })
                    }
                    placeholder="e.g. @jason.ink"
                    type="text"
                    value={formData.handle}
                  />
                </div>
              </div>

              {/* Row 2: Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Email Address <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="artist@example.com"
                    required
                    type="email"
                    value={formData.email}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Phone Number
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="+49 123 456789"
                    type="tel"
                    value={formData.phone}
                  />
                </div>
              </div>

              {/* Row 3: Studio & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Assigned Studio
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) =>
                      setFormData({ ...formData, studio: e.target.value })
                    }
                    placeholder="Studio name"
                    type="text"
                    value={formData.studio}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Location / Zip
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder="e.g. 01277"
                    type="text"
                    value={formData.location}
                  />
                </div>
              </div>

              {/* Row 4: Tattoo Styles (Multi-select pills) */}
              <div>
                <label className="block font-medium text-[#B4B9BF] mb-1.5">
                  Tattoo Styles (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 rounded-xl border border-[#2A3034] bg-[#090E12] max-h-32 overflow-y-auto">
                  {availableTattooStyles.map((style) => {
                    const selected = formData.styles.includes(style)
                    return (
                      <button
                        className={`rounded-lg px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#F3BF64] font-bold text-[#172015]"
                            : "bg-[#161E22] text-[#B4B9BF] hover:text-white"
                        }`}
                        key={style}
                        onClick={() => toggleStyleInForm(style)}
                        type="button"
                      >
                        {selected ? `✓ ${style}` : style}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Row 5: Role & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Role / Designation
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    placeholder="e.g. Resident Artist"
                    type="text"
                    value={formData.role}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Years Experience
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, experience: e.target.value })
                    }
                    placeholder="e.g. 5 years"
                    type="text"
                    value={formData.experience}
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block font-medium text-[#B4B9BF] mb-1">
                  Bio / Specialties
                </label>
                <textarea
                  className="w-full rounded-xl border border-[#2A3034] bg-[#090E12] p-2.5 text-white outline-none focus:border-[#F3BF64] min-h-[60px]"
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  placeholder="Short artist bio and specialty notes..."
                  value={formData.bio}
                />
              </div>

              {/* Actions */}
              <div className="mt-2 flex items-center justify-end gap-2.5 pt-3 border-t border-[#1C2428]">
                <button
                  className="rounded-xl border border-[#2A3034] bg-[#090E12] px-4 py-2 text-xs font-semibold text-[#888F96] hover:text-white transition-colors cursor-pointer"
                  onClick={() => setIsAddModalOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-gradient-to-r from-[#F3BF64] to-[#E5AC45] px-5 py-2 text-xs font-bold text-[#172015] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-[#F3BF64]/20"
                  type="submit"
                >
                  Add Artist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* EDIT ARTIST MODAL                                             */}
      {/* ───────────────────────────────────────────────────────────── */}
      {editingArtist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="w-full max-w-xl rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#1C2428]">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#2385F4]/10 text-[#2385F4] border border-[#2385F4]/20">
                  <svg
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Edit Artist Profile
                  </h2>
                  <p className="text-xs text-[#888F96]">
                    Update {editingArtist.name}'s information
                  </p>
                </div>
              </div>
              <button
                aria-label="Close modal"
                className="size-8 flex items-center justify-center rounded-lg text-[#888F96] hover:bg-[#1C2428] hover:text-white transition-colors"
                onClick={() => setEditingArtist(null)}
                type="button"
              >
                <svg
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>

            <form
              className="mt-4 flex flex-col gap-4 text-xs"
              onSubmit={handleEditSubmit}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Full Name
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    type="text"
                    value={formData.name}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Handle
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, handle: e.target.value })
                    }
                    type="text"
                    value={formData.handle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Email
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    type="email"
                    value={formData.email}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Phone
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    type="tel"
                    value={formData.phone}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Studio
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) =>
                      setFormData({ ...formData, studio: e.target.value })
                    }
                    type="text"
                    value={formData.studio}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Location / Zip
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    type="text"
                    value={formData.location}
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#B4B9BF] mb-1.5">
                  Tattoo Styles
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 rounded-xl border border-[#2A3034] bg-[#090E12] max-h-32 overflow-y-auto">
                  {availableTattooStyles.map((style) => {
                    const selected = formData.styles.includes(style)
                    return (
                      <button
                        className={`rounded-lg px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#F3BF64] font-bold text-[#172015]"
                            : "bg-[#161E22] text-[#B4B9BF] hover:text-white"
                        }`}
                        key={style}
                        onClick={() => toggleStyleInForm(style)}
                        type="button"
                      >
                        {selected ? `✓ ${style}` : style}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Status
                  </label>
                  <select
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64] cursor-pointer"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as ArtistStatus,
                      })
                    }
                    value={formData.status}
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#B4B9BF] mb-1">
                    Specialty Rate
                  </label>
                  <input
                    className="h-9 w-full rounded-xl border border-[#2A3034] bg-[#090E12] px-3 text-white outline-none focus:border-[#F3BF64]"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specialtyRate: e.target.value,
                      })
                    }
                    type="text"
                    value={formData.specialtyRate}
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#B4B9BF] mb-1">
                  Bio / Notes
                </label>
                <textarea
                  className="w-full rounded-xl border border-[#2A3034] bg-[#090E12] p-2.5 text-white outline-none focus:border-[#F3BF64] min-h-[60px]"
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  value={formData.bio}
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-2.5 pt-3 border-t border-[#1C2428]">
                <button
                  className="rounded-xl border border-[#2A3034] bg-[#090E12] px-4 py-2 text-xs font-semibold text-[#888F96] hover:text-white transition-colors cursor-pointer"
                  onClick={() => setEditingArtist(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-gradient-to-r from-[#2385F4] to-[#1CBD55] px-5 py-2 text-xs font-bold text-white hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-md"
                  type="submit"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ARTIST PROFILE DRAWER (VIEW DETAILS)                          */}
      {/* ───────────────────────────────────────────────────────────── */}
      {viewingArtist && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-md sm:max-w-lg bg-[#0F1418] border-l border-[#2A3034] h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Top Header Banner */}
            <div className="relative h-28 bg-gradient-to-r from-[#171D21] via-[#2A3034] to-[#0A0E12] p-4 flex items-start justify-between">
              <span className="rounded-lg bg-[#090E12]/80 backdrop-blur-md px-2.5 py-1 text-xs font-mono text-[#F3BF64] border border-[#F3BF64]/30">
                Artist #{viewingArtist.id}
              </span>
              <button
                aria-label="Close drawer"
                className="size-8 flex items-center justify-center rounded-lg bg-[#090E12]/70 text-[#888F96] hover:text-white hover:bg-[#090E12] transition-colors"
                onClick={() => setViewingArtist(null)}
                type="button"
              >
                <svg
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>

            {/* Profile Overview */}
            <div className="px-6 pb-6 pt-0 flex-1 flex flex-col">
              <div className="-mt-12 flex items-end justify-between mb-3">
                <div className="relative">
                  {viewingArtist.avatar ? (
                    <img
                      alt={viewingArtist.name}
                      className="size-20 rounded-full object-cover border-4 border-[#0F1418] shadow-xl"
                      src={viewingArtist.avatar}
                    />
                  ) : (
                    <div
                      className={`flex size-20 items-center justify-center rounded-full bg-gradient-to-br ${viewingArtist.avatarGradient} font-bold text-lg text-[#172015] border-4 border-[#0F1418] shadow-xl`}
                    >
                      {viewingArtist.initials}
                    </div>
                  )}
                  <span
                    className={`absolute bottom-1 right-1 size-3.5 rounded-full ring-2 ring-[#0F1418] ${
                      viewingArtist.status === "Active"
                        ? "bg-[#29BA75]"
                        : viewingArtist.status === "On Leave"
                          ? "bg-[#F5A51B]"
                          : "bg-[#757D83]"
                    }`}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    className="h-8 px-3 rounded-lg border border-[#2A3034] bg-[#161E22] text-xs font-semibold text-[#F1F2F4] hover:border-[#F3BF64] hover:text-[#F3BF64] transition-colors cursor-pointer"
                    onClick={() => openEditModal(viewingArtist)}
                    type="button"
                  >
                    Edit Profile
                  </button>
                </div>
              </div>

              {/* Name & Title */}
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white">
                    {viewingArtist.name}
                  </h2>
                  <span className="rounded-full bg-[#123E2D] px-2 py-0.5 text-[10px] font-semibold text-[#BDE3D2] border border-[#23865C]/40">
                    {viewingArtist.status}
                  </span>
                </div>
                <p className="text-xs text-[#888F96] mt-0.5">
                  {viewingArtist.handle}
                </p>
                <p className="text-xs text-[#F3BF64] font-medium mt-1">
                  {viewingArtist.role} · {viewingArtist.experience}
                </p>
              </div>

              {/* Bio */}
              <div className="mt-4 rounded-xl bg-[#090E12] p-3 border border-[#1C2428] text-xs text-[#B4B9BF] leading-relaxed">
                {viewingArtist.bio}
              </div>

              {/* Key Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#090E12] p-2.5 border border-[#1C2428]">
                  <span className="text-[10px] text-[#888F96] block">
                    Rating
                  </span>
                  <div className="flex items-center justify-center gap-1 font-bold text-white text-xs mt-0.5">
                    <span className="text-[#F3BF64]">★</span>
                    <span>{viewingArtist.rating}</span>
                  </div>
                  <span className="text-[9px] text-[#888F96]">
                    {viewingArtist.reviewsCount} reviews
                  </span>
                </div>

                <div className="rounded-xl bg-[#090E12] p-2.5 border border-[#1C2428]">
                  <span className="text-[10px] text-[#888F96] block">
                    Tattoos Done
                  </span>
                  <span className="font-bold text-white text-xs block mt-0.5">
                    {viewingArtist.completedTattoos}
                  </span>
                  <span className="text-[9px] text-[#29BA75]">Completed</span>
                </div>

                <div className="rounded-xl bg-[#090E12] p-2.5 border border-[#1C2428]">
                  <span className="text-[10px] text-[#888F96] block">
                    Upcoming
                  </span>
                  <span className="font-bold text-[#F3BF64] text-xs block mt-0.5">
                    {viewingArtist.upcomingAppointments}
                  </span>
                  <span className="text-[9px] text-[#888F96]">This Month</span>
                </div>
              </div>

              {/* Contact Information */}
              <div className="mt-5 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#888F96]">
                  Contact & Studio
                </h4>

                <div className="flex items-center justify-between rounded-xl bg-[#090E12] px-3.5 py-2.5 border border-[#1C2428] text-xs">
                  <div className="flex items-center gap-2 text-[#B4B9BF]">
                    <svg
                      className="size-4 text-[#888F96]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect height="16" rx="2" width="20" x="2" y="4" />
                      <path d="M22 7l-10 7L2 7" />
                    </svg>
                    <span className="font-mono text-[11px]">
                      {viewingArtist.email}
                    </span>
                  </div>
                  <button
                    className="text-[#888F96] hover:text-[#F3BF64] text-[11px] font-semibold"
                    onClick={() =>
                      copyToClipboard(viewingArtist.email, "Email")
                    }
                    type="button"
                  >
                    Copy
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#090E12] px-3.5 py-2.5 border border-[#1C2428] text-xs">
                  <div className="flex items-center gap-2 text-[#B4B9BF]">
                    <svg
                      className="size-4 text-[#888F96]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    <span className="font-mono text-[11px]">
                      {viewingArtist.phone}
                    </span>
                  </div>
                  <button
                    className="text-[#888F96] hover:text-[#F3BF64] text-[11px] font-semibold"
                    onClick={() =>
                      copyToClipboard(viewingArtist.phone, "Phone")
                    }
                    type="button"
                  >
                    Copy
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#090E12] px-3.5 py-2.5 border border-[#1C2428] text-xs">
                  <div className="flex items-center gap-2 text-[#B4B9BF]">
                    <svg
                      className="size-4 text-[#888F96]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    </svg>
                    <span>{viewingArtist.studio}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#888F96]">
                    Zip: {viewingArtist.location}
                  </span>
                </div>
              </div>

              {/* Tattoo Styles & Specialties */}
              <div className="mt-5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#888F96] mb-2">
                  Style Specialties
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {viewingArtist.styles.map((style) => (
                    <span
                      className="rounded-lg bg-[#302414] px-2.5 py-1 text-xs font-semibold text-[#F3BF64] border border-[#F3BF64]/30"
                      key={style}
                    >
                      {style}
                    </span>
                  ))}
                </div>
              </div>

              {/* Rates & Commission */}
              <div className="mt-5 rounded-xl bg-[#090E12] p-3.5 border border-[#1C2428]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#888F96]">Hourly Rate</span>
                  <span className="font-bold text-white">
                    {viewingArtist.specialtyRate}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs pt-2 border-t border-[#1C2428]">
                  <span className="text-[#888F96]">Studio Split</span>
                  <span className="font-bold text-[#29BA75]">
                    {viewingArtist.commission}
                  </span>
                </div>
              </div>

              {/* Action Buttons in Drawer */}
              <div className="mt-6 pt-4 border-t border-[#1C2428] flex items-center gap-2">
                <button
                  className="flex-1 h-10 rounded-xl bg-gradient-to-r from-[#F3BF64] to-[#E5AC45] text-xs font-bold text-[#172015] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-md"
                  onClick={() => {
                    setToast(
                      `Consultation booking initiated for ${viewingArtist.name}`,
                    )
                  }}
                  type="button"
                >
                  Book Appointment
                </button>
                <button
                  className="h-10 px-4 rounded-xl border border-[#2A3034] bg-[#161E22] text-xs font-semibold text-white hover:bg-[#1D252B] transition-colors cursor-pointer"
                  onClick={() => {
                    setViewingArtist(null)
                    openEditModal(viewingArtist)
                  }}
                  type="button"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* DELETE CONFIRMATION MODAL                                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      {deletingArtist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div
            className="w-full max-w-md rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">
                <svg
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </span>
              <div>
                <h3 className="text-base font-bold text-white">
                  Remove Artist
                </h3>
                <p className="text-xs text-[#888F96]">
                  This action removes the artist from roster
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-[#B4B9BF] leading-relaxed">
              Are you sure you want to remove{" "}
              <span className="font-bold text-white">
                {deletingArtist.name}
              </span>{" "}
              ({deletingArtist.studio})? Their client assignments and scheduled
              appointments will be unlinked.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                className="rounded-xl border border-[#2A3034] bg-[#090E12] px-4 py-2 text-xs font-semibold text-[#888F96] hover:text-white transition-colors cursor-pointer"
                onClick={() => setDeletingArtist(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-bold text-white hover:bg-[#DC2626] transition-colors cursor-pointer shadow-md shadow-[#EF4444]/20"
                onClick={confirmDeleteArtist}
                type="button"
              >
                Yes, Remove Artist
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-[#F3BF64]/40 bg-[#0F1418]/95 px-4 py-3 text-xs font-medium text-white shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-3 duration-200">
          <span className="size-2 rounded-full bg-[#F3BF64] animate-pulse" />
          <span>{toast}</span>
          <button
            aria-label="Dismiss notification"
            className="ml-2 text-[#888F96] hover:text-white"
            onClick={() => setToast("")}
            type="button"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
