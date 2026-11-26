import { ReactNode } from "react"

export type NavItem = {
  name: string
  badge?: string | number
  badgeColor?: string
  icon: (props: { active: boolean }) => ReactNode
}

const navItems: NavItem[] = [
  {
    name: "Dashboard",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <rect height="7" rx="1.5" width="7" x="3" y="3" />
        <rect height="7" rx="1.5" width="7" x="14" y="3" />
        <rect height="7" rx="1.5" width="7" x="14" y="14" />
        <rect height="7" rx="1.5" width="7" x="3" y="14" />
      </svg>
    ),
  },
  {
    name: "Leads",
    badge: 8,
    badgeColor: "bg-[#f3bf64]/15 text-[#f3bf64]",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    name: "Customers",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    name: "Tattoo Artist",
    badge: 8,
    badgeColor: "bg-[#29ba75]/15 text-[#29ba75]",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="M2 2l7.5 7.5" />
        <circle cx="11" cy="11" r="1.5" />
      </svg>
    ),
  },
  {
    name: "Inquiries",
    badge: 3,
    badgeColor: "bg-[#c27aff]/15 text-[#c27aff]",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    name: "Appointments",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <rect height="18" rx="2" ry="2" width="18" x="3" y="4" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
        <polyline points="12 14 12 17 14 17" />
      </svg>
    ),
  },
  {
    name: "Contracts",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" x2="8" y1="13" y2="13" />
        <line x1="16" x2="8" y1="17" y2="17" />
        <line x1="10" x2="8" y1="9" y2="9" />
      </svg>
    ),
  },
  {
    name: "Payments",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <rect height="14" rx="2" width="20" x="2" y="5" />
        <line x1="2" x2="22" y1="10" y2="10" />
        <line x1="6" x2="9" y1="15" y2="15" />
        <circle cx="17" cy="15" r="1.5" />
      </svg>
    ),
  },
  {
    name: "Tasks",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    name: "Marketing",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <path d="M3 11v3a1 1 0 0 0 1 1h2l4 4V5L6 9H4a1 1 0 0 0-1 1z" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
    ),
  },
  {
    name: "Gallery",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <rect height="18" rx="2" ry="2" width="18" x="3" y="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    ),
  },
  {
    name: "Settings",
    icon: ({ active }) => (
      <svg
        className={`size-[18px] transition-colors duration-150 ${
          active ? "text-[#f3bf64]" : "text-[#8d98a2] group-hover:text-white"
        }`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
]

type StudioSidebarProps = {
  activePage?: string
  isOpen?: boolean
  onClose?: () => void
  onNavigate: (page: string) => void
}

export default function StudioSidebar({
  activePage = "Leads",
  isOpen = false,
  onClose,
  onNavigate,
}: StudioSidebarProps) {
  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#090e12] select-none">
      {/* Authentic Supreme Ink Brand Header */}
      <div className="flex flex-col items-center justify-center pt-4 pb-3.5 px-4 border-b border-[#1c2428] relative">
        <div className="flex items-center justify-center mb-1">
          <svg
            className="w-9 h-9 text-[#f3bf64]"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="goldSkullGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FBDC9B" />
                <stop offset="50%" stopColor="#E5A93C" />
                <stop offset="100%" stopColor="#9E6E20" />
              </linearGradient>
            </defs>
            {/* Skull Cranium */}
            <path
              d="M50 10 C32 10 20 24 20 44 C20 54 24 62 30 68 C31 70 32 74 33 80 C34 83 37 86 41 86 L59 86 C63 86 66 83 67 80 C68 74 69 70 70 68 C76 62 80 54 80 44 C80 24 68 10 50 10 Z"
              fill="url(#goldSkullGrad)"
            />
            {/* Eye Sockets */}
            <ellipse cx="38" cy="46" rx="8" ry="10" fill="#090E12" />
            <ellipse cx="62" cy="46" rx="8" ry="10" fill="#090E12" />
            {/* Nasal Cavity */}
            <path d="M50 54 L44 66 L56 66 Z" fill="#090E12" />
            {/* Zygomatic Arch & Cheekbone shading */}
            <path d="M26 48 C28 54 32 58 35 60" stroke="#090E12" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M74 48 C72 54 68 58 65 60" stroke="#090E12" strokeWidth="2.5" strokeLinecap="round" />
            {/* Teeth / Jaw division */}
            <line x1="41" y1="74" x2="41" y2="84" stroke="#090E12" strokeWidth="2" />
            <line x1="47" y1="74" x2="47" y2="84" stroke="#090E12" strokeWidth="2" />
            <line x1="53" y1="74" x2="53" y2="84" stroke="#090E12" strokeWidth="2" />
            <line x1="59" y1="74" x2="59" y2="84" stroke="#090E12" strokeWidth="2" />
          </svg>
        </div>
        <p className="text-[11px] font-bold tracking-[2px] text-[#f3bf64] leading-tight m-0 text-center font-serif">
          SUPREME INK
        </p>
        <p className="text-[7px] font-semibold tracking-[1.6px] text-[#b4b9bf] m-0 text-center uppercase">
          TATTOO SOCIETY
        </p>

        {onClose && (
          <button
            aria-label="Close menu"
            className="md:hidden absolute top-4 right-3 flex size-8 items-center justify-center rounded-lg text-[#888f96] hover:bg-[#1a2026] hover:text-white transition-colors"
            onClick={onClose}
            type="button"
          >
            <svg className="size-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3.5 flex flex-col gap-[3px] no-scrollbar">
        {navItems.map((item) => {
          const isSelected =
            activePage.toLowerCase() === item.name.toLowerCase() ||
            (item.name.toLowerCase().includes("artist") && activePage.toLowerCase().includes("artist")) ||
            (item.name.toLowerCase() === "contracts" && activePage.toLowerCase().includes("contract"))

          return (
            <button
              className={`group relative flex h-[39px] w-full items-center justify-between rounded-[7px] px-3.5 text-left transition-colors duration-150 ${
                isSelected
                  ? "bg-[#302414] text-[#f1f2f4]"
                  : "text-[#b4b9bf] hover:bg-[#11171d] hover:text-white"
              }`}
              key={item.name}
              onClick={() => {
                if (item.name === "Contracts") {
                  onNavigate("/contracts")
                } else {
                  onNavigate(item.name)
                }
                onClose?.()
              }}
              type="button"
            >
              {/* Golden active indicator bar */}
              {isSelected && (
                <span className="absolute left-[2px] top-[8.5px] h-[22px] w-[3px] rounded-[2px] bg-[#f3bf64]" />
              )}

              <div className="flex items-center gap-[14px] min-w-0">
                <div className="flex size-[18px] shrink-0 items-center justify-center">
                  {item.icon({ active: isSelected })}
                </div>
                <span
                  className={`truncate text-[12px] tracking-[0.2px] ${
                    isSelected ? "font-semibold text-white" : "font-normal"
                  }`}
                  style={{ fontVariationSettings: '"opsz" 14' }}
                >
                  {item.name}
                </span>
              </div>

              {/* Status Badge Counter */}
              {item.badge !== undefined && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.2 text-[10px] font-bold ${
                    isSelected
                      ? "bg-[#f3bf64] text-[#172015]"
                      : item.badgeColor || "bg-[#1f2830] text-[#888f96]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Clean Minimal Studio Admin Footer */}
      <div className="shrink-0 border-t border-[#1c2428] p-3">
        <div className="flex items-center gap-2.5 rounded-lg bg-[#0e1419] p-2 border border-[#1a2228]">
          <div className="relative shrink-0">
            <div className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#2a343d] to-[#171f25] font-bold text-xs text-[#f3bf64] border border-[#f3bf64]/30">
              SI
            </div>
            <span className="absolute bottom-0 right-0 size-2 rounded-full bg-[#29ba75] ring-2 ring-[#0e1419]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#f1f2f4]">Spencer Ink</p>
            <p className="truncate text-[10px] text-[#888f96]">Studio Admin</p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop & Tablet Persistent Sidebar */}
      <aside className="hidden md:flex w-[195px] xl:w-[210px] shrink-0 flex-col border-r border-[#1c2428] bg-[#090e12] min-h-screen sticky top-0 h-screen overflow-hidden z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          <div className="fixed inset-y-0 left-0 w-64 max-w-[80vw] bg-[#090e12] border-r border-[#1c2428] shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  )
}
