export type CustomerProfile = {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  initials: string
  city?: string
}

export type TattooArtworkOption = {
  id: string
  title: string
  style: string
  imageUrl: string
  suggestedDimensions: string
  suggestedArea: string
  suggestedDuration: string
  basePrice: number
}

export type PaymentMilestone = {
  id: string
  name: string
  percentage: number // e.g. 20 for 20%
  amount: number
  dueDateTrigger: string
  isChecked: boolean
  isDeposit?: boolean
}

export type ContractOptions = {
  termsAndConditions: boolean
  privacyPolicy: boolean
  rightOfWithdrawal: boolean
  immediateStartWaiver: boolean
  addIndividualClause: boolean
  customClauseText?: string
}

export type ContractStatus =
  | "Draft"
  | "Pending Signature"
  | "Signed"
  | "Deposit Paid"
  | "In Progress"
  | "Completed"

export type TattooContract = {
  id: string
  contractNumber: string
  customer: CustomerProfile
  artist: string
  style: string
  designName: string
  dimensions: {
    width: number
    height: number
    unit: "cm" | "in"
  }
  bodyArea: string
  estimatedDuration: string
  artworkUrl: string
  appointmentType: "fixed" | "flexible"
  startDate: string
  endDate: string
  appointmentNote: string
  originalPrice: number
  discountPercent: number
  finalPrice: number
  depositOption: "50" | "100" | "custom"
  depositAmount: number
  depositAllocation: "artist_100" | "split" | "studio_100"
  depositSplitPercent: number // e.g. 50
  artistSharePercent: number // e.g. 60
  artistTotalPayout: number
  studioTotalShare: number
  paymentPlan: PaymentMilestone[]
  contractOptions: ContractOptions
  internalNotes: string
  status: ContractStatus
  createdAt: string
  signedAt?: string
  signatureUrl?: string
}

export const INITIAL_CUSTOMERS: CustomerProfile[] = [
  {
    id: "cust-1",
    name: "Max Müller",
    email: "max.mueller@email.de",
    phone: "+49 171 1234567",
    initials: "MM",
    city: "Berlin Mitte",
  },
  {
    id: "cust-2",
    name: "Olivia Bennett",
    email: "olivia.bennett@gmail.com",
    phone: "+49 172 9841 022",
    avatar: "/assets/leads/3c701.png",
    initials: "OB",
    city: "Kreuzberg",
  },
  {
    id: "cust-3",
    name: "James Carter",
    email: "jamescarter@gmail.com",
    phone: "+49 160 5543 891",
    avatar: "/assets/leads/b476f.png",
    initials: "JC",
    city: "Prenzlauer Berg",
  },
  {
    id: "cust-4",
    name: "Daniel Cooper",
    email: "cooper.art@gmail.com",
    phone: "+49 170 3921 559",
    avatar: "/assets/leads/29086.png",
    initials: "DC",
    city: "Charlottenburg",
  },
  {
    id: "cust-5",
    name: "Isabella Reed",
    email: "isabella.reed@gmx.de",
    phone: "+49 152 7781 409",
    avatar: "/assets/leads/8d408.png",
    initials: "IR",
    city: "Friedrichshain",
  },
  {
    id: "cust-6",
    name: "Liam Anderson",
    email: "liam.a@icloud.com",
    phone: "+49 176 4312 990",
    avatar: "/assets/leads/3eac1.png",
    initials: "LA",
    city: "Neukölln",
  },
]

export const ARTWORK_GALLERY: TattooArtworkOption[] = [
  {
    id: "art-lion",
    title: "Lion with Crown",
    style: "Realistic",
    imageUrl: "/assets/designs/design_lion.jpg",
    suggestedDimensions: "35 × 20 cm",
    suggestedArea: "Upper Arm",
    suggestedDuration: "4 – 5 Hours",
    basePrice: 1785.71,
  },
  {
    id: "art-dragon",
    title: "Japanese Ryū Dragon",
    style: "Japanese Irezumi",
    imageUrl: "/assets/designs/design_dragon.jpg",
    suggestedDimensions: "40 × 35 cm",
    suggestedArea: "Chest",
    suggestedDuration: "6 – 8 Hours",
    basePrice: 2200.0,
  },
  {
    id: "art-floral",
    title: "Serpent & Peony Botanical",
    style: "Fine Line",
    imageUrl: "/assets/designs/design_floral.jpg",
    suggestedDimensions: "28 × 16 cm",
    suggestedArea: "Thigh",
    suggestedDuration: "4 – 5 Hours",
    basePrice: 1450.0,
  },
  {
    id: "art-portrait",
    title: "Classical Renaissance Portrait",
    style: "Black & Grey",
    imageUrl: "/assets/designs/design_portrait.jpg",
    suggestedDimensions: "25 × 18 cm",
    suggestedArea: "Forearm",
    suggestedDuration: "5 – 6 Hours",
    basePrice: 1650.0,
  },
]

export const TATTOO_STYLES = [
  "Realistic",
  "Fine Line",
  "Black & Grey",
  "Neo-Traditional",
  "Japanese Irezumi",
  "Micro-Realism",
  "Geometric / Dotwork",
  "Chicano Script",
]

export const BODY_AREAS = [
  "Upper Arm",
  "Forearm",
  "Full Sleeve",
  "Chest",
  "Back",
  "Thigh",
  "Calf",
  "Ribs / Side",
  "Shoulder Blade",
  "Neck",
  "Hand / Wrist",
]

export const DURATION_OPTIONS = [
  "2 – 3 Hours",
  "3 – 4 Hours",
  "4 – 5 Hours",
  "5 – 6 Hours",
  "6 – 8 Hours",
  "Multi-session (2+ Days)",
]

export const ARTIST_ROSTER = [
  { name: "Spencer Ink", title: "Master Realism Resident" },
  { name: "Alex Rivera", title: "Fine Line Specialist" },
  { name: "Ahemad InvesQ", title: "Black & Grey Virtuoso" },
  { name: "Jemima Justice", title: "Neo-Traditional Lead" },
]

// Pure calculation functions
export function computeFinalPrice(originalPrice: number, discountPercent: number): number {
  if (originalPrice <= 0) return 0
  const discountAmount = originalPrice * (discountPercent / 100)
  return Math.round((originalPrice - discountAmount) * 100) / 100
}

export function computeArtistAndStudioPayout(
  finalPrice: number,
  depositAmount: number,
  depositAllocation: "artist_100" | "split" | "studio_100",
  depositSplitPercent: number, // e.g. 50
  artistSharePercent: number // e.g. 60
) {
  // Deposit allocation to artist
  let artistDepositShare = 0
  if (depositAllocation === "artist_100") {
    artistDepositShare = depositAmount
  } else if (depositAllocation === "split") {
    artistDepositShare = depositAmount * (depositSplitPercent / 100)
  } else {
    artistDepositShare = 0
  }

  // Remainder on session day
  const remainderToSplit = Math.max(0, finalPrice - depositAmount)
  const artistSessionShare = remainderToSplit * (artistSharePercent / 100)

  const totalArtist = Math.round((artistDepositShare + artistSessionShare) * 100) / 100
  const totalStudio = Math.round((finalPrice - totalArtist) * 100) / 100

  return {
    remainderToSplit: Math.round(remainderToSplit * 100) / 100,
    artistDepositShare: Math.round(artistDepositShare * 100) / 100,
    artistSessionShare: Math.round(artistSessionShare * 100) / 100,
    totalArtist,
    totalStudio,
  }
}

// Generate default standard 4-milestone plan
export function generateDefaultPaymentPlan(
  finalPrice: number,
  depositAmount: number,
  startDateStr: string = "2026-05-15"
): PaymentMilestone[] {
  const deposit = depositAmount
  const remaining = Math.max(0, finalPrice - deposit)

  // 1st Payment (20% of total)
  const firstPayment = Math.round(finalPrice * 0.2 * 100) / 100
  // 2nd Payment (20% of total)
  const secondPayment = Math.round(finalPrice * 0.2 * 100) / 100
  // Final Payment (remaining balance)
  const finalPayment = Math.max(0, Math.round((finalPrice - deposit - firstPayment - secondPayment) * 100) / 100)

  const finalPercentage =
    finalPrice > 0 ? Math.round(((finalPayment / finalPrice) * 100)) : 60

  return [
    {
      id: "pay-deposit",
      name: "Deposit",
      percentage: 0,
      amount: deposit,
      dueDateTrigger: "Immediately (contract)",
      isChecked: true,
      isDeposit: true,
    },
    {
      id: "pay-1st",
      name: "1st Payment",
      percentage: 20,
      amount: firstPayment,
      dueDateTrigger: "May 1, 2026",
      isChecked: true,
    },
    {
      id: "pay-2nd",
      name: "2nd Payment",
      percentage: 20,
      amount: secondPayment,
      dueDateTrigger: "May 15, 2026",
      isChecked: true,
    },
    {
      id: "pay-final",
      name: "Final Payment",
      percentage: finalPercentage,
      amount: finalPayment,
      dueDateTrigger: "On Tattoo Day (before start)",
      isChecked: true,
    },
  ]
}

// Initial Sample Contracts for rich dummy listing
export const INITIAL_DUMMY_CONTRACTS: TattooContract[] = [
  {
    id: "ctr-2026-001",
    contractNumber: "CTR-2026-001",
    customer: INITIAL_CUSTOMERS[0], // Max Müller
    artist: "Spencer Ink",
    style: "Realistic",
    designName: "Lion with Crown",
    dimensions: { width: 35, height: 20, unit: "cm" },
    bodyArea: "Upper Arm",
    estimatedDuration: "4 – 5 Hours",
    artworkUrl: "/assets/designs/design_lion.jpg",
    appointmentType: "flexible",
    startDate: "2026-05-15",
    endDate: "2026-05-30",
    appointmentNote: "Exact date to be scheduled in final coordination with the customer.",
    originalPrice: 1785.71,
    discountPercent: 30,
    finalPrice: 1250.0,
    depositOption: "100",
    depositAmount: 100.0,
    depositAllocation: "split",
    depositSplitPercent: 50,
    artistSharePercent: 60,
    artistTotalPayout: 740.0,
    studioTotalShare: 510.0,
    paymentPlan: [
      {
        id: "m-1",
        name: "Deposit",
        percentage: 0,
        amount: 100.0,
        dueDateTrigger: "Immediately (contract)",
        isChecked: true,
        isDeposit: true,
      },
      {
        id: "m-2",
        name: "1st Payment",
        percentage: 20,
        amount: 250.0,
        dueDateTrigger: "May 1, 2026",
        isChecked: true,
      },
      {
        id: "m-3",
        name: "2nd Payment",
        percentage: 20,
        amount: 250.0,
        dueDateTrigger: "May 15, 2026",
        isChecked: true,
      },
      {
        id: "m-4",
        name: "Final Payment",
        percentage: 60,
        amount: 650.0,
        dueDateTrigger: "On Tattoo Day (before start)",
        isChecked: true,
      },
    ],
    contractOptions: {
      termsAndConditions: true,
      privacyPolicy: true,
      rightOfWithdrawal: true,
      immediateStartWaiver: false,
      addIndividualClause: false,
    },
    internalNotes: "Special request: client requested high contrast white ink highlights on the crown.",
    status: "Pending Signature",
    createdAt: "2026-04-18",
  },
  {
    id: "ctr-2026-002",
    contractNumber: "CTR-2026-002",
    customer: INITIAL_CUSTOMERS[1], // Olivia Bennett
    artist: "Alex Rivera",
    style: "Fine Line",
    designName: "Serpent & Peony Botanical",
    dimensions: { width: 28, height: 16, unit: "cm" },
    bodyArea: "Thigh",
    estimatedDuration: "4 – 5 Hours",
    artworkUrl: "/assets/designs/design_floral.jpg",
    appointmentType: "fixed",
    startDate: "2026-05-24",
    endDate: "2026-05-24",
    appointmentNote: "Session booked at 14:00 Studio Room 2.",
    originalPrice: 1500.0,
    discountPercent: 10,
    finalPrice: 1350.0,
    depositOption: "100",
    depositAmount: 100.0,
    depositAllocation: "artist_100",
    depositSplitPercent: 100,
    artistSharePercent: 65,
    artistTotalPayout: 912.5,
    studioTotalShare: 437.5,
    paymentPlan: [
      {
        id: "m-1",
        name: "Deposit",
        percentage: 0,
        amount: 100.0,
        dueDateTrigger: "Paid 18 Apr 2026",
        isChecked: true,
        isDeposit: true,
      },
      {
        id: "m-2",
        name: "Final Payment",
        percentage: 100,
        amount: 1250.0,
        dueDateTrigger: "On Tattoo Day",
        isChecked: true,
      },
    ],
    contractOptions: {
      termsAndConditions: true,
      privacyPolicy: true,
      rightOfWithdrawal: true,
      immediateStartWaiver: true,
      addIndividualClause: true,
      customClauseText: "Includes 1 complimentary touch-up within 90 days after healing.",
    },
    internalNotes: "Client allergic to standard latex gloves. Use nitrile only.",
    status: "Signed",
    createdAt: "2026-04-15",
    signedAt: "2026-04-17 16:32",
  },
  {
    id: "ctr-2026-003",
    contractNumber: "CTR-2026-003",
    customer: INITIAL_CUSTOMERS[2], // James Carter
    artist: "Ahemad InvesQ",
    style: "Japanese Irezumi",
    designName: "Japanese Ryū Dragon",
    dimensions: { width: 40, height: 35, unit: "cm" },
    bodyArea: "Chest",
    estimatedDuration: "6 – 8 Hours (Full Day)",
    artworkUrl: "/assets/designs/design_dragon.jpg",
    appointmentType: "flexible",
    startDate: "2026-06-01",
    endDate: "2026-06-15",
    appointmentNote: "Multi-session piece, initial chest outline first.",
    originalPrice: 2400.0,
    discountPercent: 15,
    finalPrice: 2040.0,
    depositOption: "custom",
    depositAmount: 200.0,
    depositAllocation: "split",
    depositSplitPercent: 50,
    artistSharePercent: 60,
    artistTotalPayout: 1204.0,
    studioTotalShare: 836.0,
    paymentPlan: [
      {
        id: "m-1",
        name: "Deposit",
        percentage: 0,
        amount: 200.0,
        dueDateTrigger: "Immediately",
        isChecked: true,
        isDeposit: true,
      },
      {
        id: "m-2",
        name: "1st Session Outline",
        percentage: 45,
        amount: 920.0,
        dueDateTrigger: "June 1, 2026",
        isChecked: true,
      },
      {
        id: "m-3",
        name: "2nd Session Shading",
        percentage: 45,
        amount: 920.0,
        dueDateTrigger: "June 15, 2026",
        isChecked: true,
      },
    ],
    contractOptions: {
      termsAndConditions: true,
      privacyPolicy: true,
      rightOfWithdrawal: true,
      immediateStartWaiver: false,
      addIndividualClause: false,
    },
    internalNotes: "Prefers heavy black ink shading with subtle red accents.",
    status: "Deposit Paid",
    createdAt: "2026-04-10",
  },
  {
    id: "ctr-2026-004",
    contractNumber: "CTR-2026-004",
    customer: INITIAL_CUSTOMERS[3], // Daniel Cooper
    artist: "Jemima Justice",
    style: "Black & Grey",
    designName: "Classical Renaissance Portrait",
    dimensions: { width: 25, height: 18, unit: "cm" },
    bodyArea: "Forearm",
    estimatedDuration: "5 – 6 Hours",
    artworkUrl: "/assets/designs/design_portrait.jpg",
    appointmentType: "fixed",
    startDate: "2026-05-18",
    endDate: "2026-05-18",
    appointmentNote: "Customer requested morning start at 10:30 AM.",
    originalPrice: 1650.0,
    discountPercent: 0,
    finalPrice: 1650.0,
    depositOption: "100",
    depositAmount: 100.0,
    depositAllocation: "artist_100",
    depositSplitPercent: 100,
    artistSharePercent: 70,
    artistTotalPayout: 1185.0,
    studioTotalShare: 465.0,
    paymentPlan: [
      {
        id: "m-1",
        name: "Deposit",
        percentage: 0,
        amount: 100.0,
        dueDateTrigger: "Immediately",
        isChecked: true,
        isDeposit: true,
      },
      {
        id: "m-2",
        name: "Final Payment",
        percentage: 100,
        amount: 1550.0,
        dueDateTrigger: "Session Start",
        isChecked: true,
      },
    ],
    contractOptions: {
      termsAndConditions: true,
      privacyPolicy: true,
      rightOfWithdrawal: true,
      immediateStartWaiver: false,
      addIndividualClause: false,
    },
    internalNotes: "Portrait of grandfather from 1950s reference photo.",
    status: "Draft",
    createdAt: "2026-04-19",
  },
]

const STORAGE_KEY = "supreme_tattoo_contracts_v1"

export function getStoredContracts(): TattooContract[] {
  if (typeof window === "undefined") return INITIAL_DUMMY_CONTRACTS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DUMMY_CONTRACTS))
      return INITIAL_DUMMY_CONTRACTS
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DUMMY_CONTRACTS
  } catch {
    return INITIAL_DUMMY_CONTRACTS
  }
}

export function saveContractToStorage(contract: TattooContract): TattooContract[] {
  const current = getStoredContracts()
  const existingIdx = current.findIndex((c) => c.id === contract.id)
  let updated: TattooContract[]
  if (existingIdx >= 0) {
    updated = [...current]
    updated[existingIdx] = contract
  } else {
    updated = [contract, ...current]
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (e) {
    console.error("Failed to save contract to localStorage", e)
  }
  return updated
}

export function deleteContractFromStorage(id: string): TattooContract[] {
  const current = getStoredContracts()
  const updated = current.filter((c) => c.id !== id)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (e) {
    console.error("Failed to delete contract from localStorage", e)
  }
  return updated
}
