import { ChangeEvent, useEffect, useMemo, useState } from "react"
import { jsPDF } from "jspdf"

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  ImagePlus,
  Lightbulb,
  MessageCircle,
  Sparkles,
  Upload,
  X,
} from "lucide-react"

type DesignApproach = "describe" | "image"

type BodySide = "Front" | "Back"
type BodyGender = "Man" | "Woman"

type DesignBrief = {
  id: string

  leadName: string

  approach: DesignApproach

  idea: string

  referenceName: string

  style: string

  bodySide: BodySide

  bodyGender: BodyGender

  placement: string

  sizeWidthCm: number

  sizeHeightCm: number

  studioHoursMin: number

  studioHoursMax: number

  estimateMinEur: number

  estimateMaxEur: number

  createdAt: string
}

type DesignIdeaWizardProps = {
  leadName: string

  onClose: () => void

  onSendQuotePdf: (fileName: string, pdf: Blob) => void
}

const steps = [
  "Direction",
  "Your idea",
  "Style",
  "Placement",
  "Concept & quote",
]

const styleOptions = [
  {
    name: "Neo-traditional",

    description: "Bold outlines, rich color, and classic motifs.",

    image: "/assets/designs/design_dragon.jpg",

    recommended: true,
  },

  {
    name: "Graphic",

    description: "Strong shapes, contrast, and a modern feel.",

    image: "/assets/designs/design_portrait.jpg",

    recommended: true,
  },

  {
    name: "Fine line",

    description: "Delicate detail with light, precise linework.",

    image: "/assets/designs/design_floral.jpg",

    recommended: true,
  },

  {
    name: "Japanese",

    description: "Flowing compositions inspired by traditional motifs.",

    image: "/assets/designs/design_dragon.jpg",
  },

  {
    name: "Mandala / Ornament",

    description: "Balanced geometry and ornamental detail.",

    image: "/assets/designs/design_floral.jpg",
  },

  {
    name: "Micro-realistic",

    description: "Lifelike detail in a smaller-scale piece.",

    image: "/assets/designs/design_portrait.jpg",
  },

  {
    name: "Realistic",

    description: "Dimensional shading and lifelike subjects.",

    image: "/assets/designs/design_lion.jpg",
  },

  {
    name: "Sketch",

    description: "Loose, expressive marks with a hand-drawn feel.",

    image: "/assets/designs/design_portrait.jpg",
  },

  {
    name: "Trash Polka",

    description: "Expressive blackwork with striking red accents.",

    image: "/assets/designs/design_lion.jpg",
  },

  {
    name: "Watercolor",

    description: "Soft color washes and painterly movement.",

    image: "/assets/designs/design_floral.jpg",
  },
]

const placementOptions: Record<BodySide, string[]> = {
  Front: [
    "Chest",

    "Shoulder",

    "Upper arm",

    "Forearm",

    "Hand",

    "Ribs",

    "Thigh",

    "Shin",
  ],

  Back: [
    "Upper back",

    "Shoulder blade",

    "Full back",

    "Back of arm",

    "Lower back",

    "Thigh",

    "Calf",
  ],
}

const ideaSuggestions = [
  "A wildflower with a long, flowing stem",

  "A fox hidden between tall grasses",

  "Mountains beneath a crescent moon",

  "A symmetrical ornament with open space",
]

const designBriefStorageKey = "tattoo-society-design-ideas"

export default function DesignIdeaWizard({
  leadName,

  onClose,
  onSendQuotePdf,
}: DesignIdeaWizardProps) {
  const [step, setStep] = useState(0)

  const [approach, setApproach] = useState<DesignApproach>("describe")

  const [idea, setIdea] = useState("")

  const [reference, setReference] = useState<File | null>(null)

  const [referencePreview, setReferencePreview] = useState("")

  const [fileError, setFileError] = useState("")

  const [style, setStyle] = useState("Neo-traditional")

  const [bodySide, setBodySide] = useState<BodySide>("Front")

  const [bodyGender, setBodyGender] = useState<BodyGender>("Man")

  const [placement, setPlacement] = useState("")

  const [sizeWidthCm, setSizeWidthCm] = useState(20)

  const [sizeHeightCm, setSizeHeightCm] = useState(25)

  const [studioHoursMin, setStudioHoursMin] = useState(6)

  const [studioHoursMax, setStudioHoursMax] = useState(10)

  const [estimateMinEur, setEstimateMinEur] = useState(700)

  const [estimateMaxEur, setEstimateMaxEur] = useState(1100)

  const [saveError, setSaveError] = useState("")

  const [saved, setSaved] = useState(false)

  const [sentToCommunication, setSentToCommunication] = useState(false)

  const [isPreparingConcept, setIsPreparingConcept] = useState(false)

  const [preparationProgress, setPreparationProgress] = useState(0)

  const canContinue = useMemo(() => {
    if (step === 1) {
      return approach === "image" ? Boolean(reference) : Boolean(idea.trim())
    }

    if (step === 2) return Boolean(style)

    if (step === 3) return Boolean(placement)

    if (step === 4) {
      return (
        sizeWidthCm > 0 &&
        sizeHeightCm > 0 &&
        studioHoursMin > 0 &&
        studioHoursMax >= studioHoursMin &&
        estimateMinEur >= 0 &&
        estimateMaxEur >= estimateMinEur
      )
    }

    return true
  }, [
    approach,
    estimateMaxEur,
    estimateMinEur,
    idea,
    placement,
    reference,
    sizeHeightCm,
    sizeWidthCm,
    step,
    studioHoursMax,
    studioHoursMin,
    style,
  ])

  useEffect(() => {
    const originalOverflow = document.body.style.overflow

    document.body.style.overflow = "hidden"

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow

      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    if (!reference) {
      setReferencePreview("")

      return
    }

    const previewUrl = URL.createObjectURL(reference)

    setReferencePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [reference])

  useEffect(() => {
    if (!isPreparingConcept) return

    const startedAt = Date.now()
    const progressTimer = window.setInterval(() => {
      setPreparationProgress(
        Math.min(99, Math.floor(((Date.now() - startedAt) / 10_000) * 100)),
      )
    }, 100)
    const completeTimer = window.setTimeout(() => {
      setPreparationProgress(100)
      setStep(4)
      setIsPreparingConcept(false)
    }, 10_000)

    return () => {
      window.clearInterval(progressTimer)
      window.clearTimeout(completeTimer)
    }
  }, [isPreparingConcept])

  const handleReference = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    event.target.value = ""

    if (!file) return

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Choose a JPG, PNG, or WEBP image.")

      return
    }

    if (file.size > 3 * 1024 * 1024) {
      setFileError("The reference image must be 3 MB or smaller.")

      return
    }

    setFileError("")

    setReference(file)
  }

  const saveDesignBrief = () => {
    setSaveError("")

    const brief: DesignBrief = {
      id: `design-${Date.now()}`,

      leadName,

      approach,

      idea: idea.trim(),

      referenceName: reference?.name ?? "",

      style,

      bodySide,

      bodyGender,

      placement,

      sizeWidthCm,

      sizeHeightCm,

      studioHoursMin,

      studioHoursMax,

      estimateMinEur,

      estimateMaxEur,

      createdAt: new Date().toISOString(),
    }

    try {
      const currentValue = localStorage.getItem(designBriefStorageKey)

      const savedBriefs = currentValue ? JSON.parse(currentValue) : []

      if (!Array.isArray(savedBriefs)) {
        throw new Error("Saved design briefs have an invalid format.")
      }

      localStorage.setItem(
        designBriefStorageKey,

        JSON.stringify([brief, ...savedBriefs]),
      )
      setSaved(true)
      return true
    } catch (error) {
      console.error("Could not save the design brief.", error)
      setSaveError(
        "We couldn't save this design brief in your browser. Check available storage and try again.",
      )
      return false
    }
  }

  const createQuotePdf = () => {
    const pdf = new jsPDF()
    const margin = 20
    const pageWidth = pdf.internal.pageSize.getWidth()
    const contentWidth = pageWidth - margin * 2
    const formattedEstimate = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    })

    pdf.setFillColor(9, 14, 18)
    pdf.rect(0, 0, pageWidth, 48, "F")
    pdf.setTextColor(243, 191, 100)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(10)
    pdf.text("TATTOO SOCIETY  /  DESIGN STUDIO", margin, 18)
    pdf.setTextColor(241, 242, 244)
    pdf.setFontSize(21)
    pdf.text("Design idea & quote", margin, 34)

    pdf.setTextColor(30, 36, 40)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(13)
    pdf.text(`Prepared for ${leadName}`, margin, 64)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(10)
    pdf.setTextColor(90, 98, 104)
    pdf.text(
      `Created ${new Date().toLocaleDateString("en-GB")} · Draft estimate for discussion`,
      margin,
      72,
    )

    let y = 93
    const addSection = (title: string, value: string) => {
      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(9)
      pdf.setTextColor(136, 143, 150)
      pdf.text(title.toUpperCase(), margin, y)
      y += 7
      pdf.setFont("helvetica", "normal")
      pdf.setFontSize(11)
      pdf.setTextColor(30, 36, 40)
      const lines = pdf.splitTextToSize(value, contentWidth)
      pdf.text(lines, margin, y)
      y += lines.length * 6 + 9
    }

    addSection(
      "Tattoo idea",
      idea.trim() || `Reference image: ${reference?.name ?? "uploaded image"}`,
    )
    addSection("Style", style)
    addSection("Placement", `${placement} · ${bodySide} view · ${bodyGender}`)
    addSection("Recommended size", `${sizeWidthCm} × ${sizeHeightCm} cm`)
    addSection(
      "Estimated studio time",
      `${studioHoursMin}–${studioHoursMax} hours`,
    )
    addSection(
      "Estimated cost",
      `${formattedEstimate.format(estimateMinEur)}–${formattedEstimate.format(estimateMaxEur)}`,
    )

    pdf.setDrawColor(224, 228, 230)
    pdf.line(margin, y, pageWidth - margin, y)
    y += 10
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(9)
    pdf.setTextColor(30, 36, 40)
    pdf.text("Please note", margin, y)
    y += 6
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(9)
    pdf.setTextColor(90, 98, 104)
    pdf.text(
      pdf.splitTextToSize(
        "This editable planning estimate is not a final offer or medical advice. The artist will confirm the design, placement, session time, and final price after consultation. AI image generation is not connected; any image shown is a visual reference only.",
        contentWidth,
      ),
      margin,
      y,
    )
    pdf.setFontSize(8)
    pdf.setTextColor(136, 143, 150)
    pdf.text("Tattoo Society · Design consultation", margin, 282)

    return pdf.output("blob")
  }

  const quoteFileName = `tattoo-design-quote-${leadName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}.pdf`

  const downloadQuotePdf = () => {
    const url = URL.createObjectURL(createQuotePdf())
    const link = document.createElement("a")
    link.href = url
    link.download = quoteFileName
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const sendQuoteToCommunication = () => {
    if (!saved && !saveDesignBrief()) return
    onSendQuotePdf(quoteFileName, createQuotePdf())
    setSentToCommunication(true)
  }

  const goBack = () => {
    if (saved) {
      onClose()

      return
    }

    setStep((current) => Math.max(0, current - 1))
  }

  const goForward = () => {
    if (step === 4) {
      saveDesignBrief()

      return
    }

    if (step === 3) {
      setPreparationProgress(0)
      setIsPreparingConcept(true)
      return
    }

    setStep((current) => Math.min(4, current + 1))
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-2 backdrop-blur-sm sm:p-4 lg:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        aria-label="Studio concept lab"
        aria-modal="true"
        className="flex h-[calc(100dvh-16px)] min-h-[420px] w-full max-w-[1500px] overflow-hidden rounded-xl border border-[#3A4248] bg-[#090E12] text-[#F1F2F4] shadow-[0_30px_100px_rgba(0,0,0,0.65)] sm:h-[calc(100dvh-32px)] sm:rounded-2xl lg:h-[min(900px,calc(100dvh-48px))]"
        role="dialog"
      >
        <aside className="hidden w-[30%] min-w-[270px] max-w-[420px] flex-col border-r border-[#252B2E] bg-[#0F1418] lg:flex">
          <div className="border-b border-[#252B2E] px-7 py-6">
            <div className="flex items-center gap-2 text-[#F3BF64]">
              <Sparkles aria-hidden="true" size={17} />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                Studio concept lab
              </span>
            </div>
            <h1 className="mt-5 text-2xl font-semibold leading-tight text-[#F1F2F4]">
              Design idea
              <span className="mt-1 block text-[#F3BF64]">with AI</span>
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#888F96]">
              Shape a personal tattoo brief for {leadName}. Move through each
              step at your own pace.
            </p>
          </div>

          <nav aria-label="Design brief steps" className="flex-1 px-5 py-7">
            <ol className="space-y-2">
              {steps.map((label, index) => {
                const isCurrent =
                  (step === index || (isPreparingConcept && index === 4)) &&
                  !saved

                const isDone =
                  step > index || saved || (isPreparingConcept && index < 4)

                return (
                  <li key={label}>
                    <button
                      aria-current={isCurrent ? "step" : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                        isCurrent
                          ? "border border-[#F3BF64]/25 bg-[#3B2D16]/55"
                          : "border border-transparent hover:bg-[#171D21]"
                      }`}
                      disabled={index > step || saved || isPreparingConcept}
                      onClick={() => setStep(index)}
                      type="button"
                    >
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${
                          isDone
                            ? "border-[#23865C] bg-[#123E2D] text-[#BDE3D2]"
                            : isCurrent
                              ? "border-[#F3BF64] bg-[#F3BF64] text-[#172015]"
                              : "border-[#343A3E] bg-[#11181C] text-[#777F86]"
                        }`}
                      >
                        {isDone ? (
                          <Check aria-hidden="true" size={14} />
                        ) : (
                          `0${index + 1}`
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-xs font-semibold ${
                            isCurrent
                              ? "text-[#F1F2F4]"
                              : isDone
                                ? "text-[#BDE3D2]"
                                : "text-[#888F96]"
                          }`}
                        >
                          {label}
                        </span>
                        <span className="mt-0.5 block text-[9px] text-[#777F86]">
                          {index === 0
                            ? "Choose a starting point"
                            : index === 1
                              ? "Describe or add a reference"
                              : index === 2
                                ? "Find the right direction"
                                : index === 3
                                  ? "Choose body placement"
                                  : "Review your design brief"}
                        </span>
                      </span>
                      {isCurrent && (
                        <ChevronRight
                          aria-hidden="true"
                          className="text-[#F3BF64]"
                          size={15}
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>

          <div className="mx-5 mb-5 rounded-xl border border-[#252B2E] bg-[#0B1013] p-4">
            <div className="flex items-start gap-2.5">
              <Lightbulb
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#F3BF64]"
                size={15}
              />
              <p className="text-[10px] leading-relaxed text-[#888F96]">
                A few clear details help your artist understand what matters
                most. You can refine the idea together later.
              </p>
            </div>
          </div>
          <div className="border-t border-[#252B2E] px-7 py-4 text-[9px] text-[#626A71]">
            DESIGN BRIEF · {leadName.toUpperCase()}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#252B2E] px-4 sm:px-7">
            <div className="flex items-center gap-2 lg:hidden">
              <Sparkles
                aria-hidden="true"
                className="text-[#F3BF64]"
                size={17}
              />
              <span className="text-xs font-semibold">Design idea with AI</span>
            </div>
            <div className="hidden lg:block">
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#777F86]">
                {saved
                  ? "Design brief saved"
                  : isPreparingConcept
                    ? "Preparing your concept"
                    : `Step ${step + 1} of ${steps.length}`}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#B4B9BF]">
                {saved
                  ? "Ready for artist review"
                  : isPreparingConcept
                    ? "Building your design brief"
                    : steps[step]}
              </p>
            </div>
            <button
              aria-label="Close design idea wizard"
              className="ml-auto flex size-9 items-center justify-center rounded-lg border border-[#343A3E] bg-[#11181C] text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-white"
              onClick={onClose}
              type="button"
            >
              <X aria-hidden="true" size={17} />
            </button>
          </header>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="mx-auto flex w-full max-w-[1050px] flex-1 flex-col px-4 py-6 sm:px-8 sm:py-9 lg:px-12 lg:py-10">
              {isPreparingConcept ? (
                <section className="my-auto mx-auto w-full max-w-2xl text-center">
                  <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#F3BF64]/25 bg-[#3B2D16]/35 text-[#F3BF64]">
                    <Sparkles
                      aria-hidden="true"
                      className="animate-pulse"
                      size={30}
                    />
                  </div>
                  <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                    Preparing your design brief
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                    Putting your idea together.
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#888F96]">
                    We&apos;re arranging your selected style, placement, and
                    estimate into a clear concept preview for {leadName}.
                  </p>
                  <div className="mt-8 rounded-2xl border border-[#252B2E] bg-[#0F1418] p-5 text-left sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#D8DBDD]">
                        Design brief preparation
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#F3BF64]">
                        {preparationProgress}%
                      </span>
                    </div>
                    <div
                      aria-label="Design brief preparation progress"
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={preparationProgress}
                      className="mt-3 h-2 overflow-hidden rounded-full bg-[#252B2E]"
                      role="progressbar"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#90703E] to-[#F3BF64] transition-[width] duration-100"
                        style={{ width: `${preparationProgress}%` }}
                      />
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        "Idea notes",
                        "Style direction",
                        "Placement",
                        "Quote",
                      ].map((label, index) => {
                        const done = preparationProgress >= (index + 1) * 25
                        return (
                          <div
                            className="rounded-xl border border-[#252B2E] bg-[#0B1013] p-3"
                            key={label}
                          >
                            <span
                              className={`flex size-7 items-center justify-center rounded-lg ${
                                done
                                  ? "bg-[#123E2D] text-[#75D9B3]"
                                  : "bg-[#171D21] text-[#777F86]"
                              }`}
                            >
                              {done ? (
                                <Check aria-hidden="true" size={14} />
                              ) : (
                                <span className="size-1.5 animate-pulse rounded-full bg-current" />
                              )}
                            </span>
                            <p className="mt-2 text-[9px] font-medium text-[#B4B9BF]">
                              {label}
                            </p>
                            <p className="mt-1 text-[8px] text-[#777F86]">
                              {done ? "Ready" : "Preparing"}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <p className="mt-4 text-[9px] leading-relaxed text-[#777F86]">
                    This step prepares a preview from your selections. AI image
                    generation is not connected.
                  </p>
                </section>
              ) : !saved ? (
                <>
                  {!isPreparingConcept && (
                    <div className="mb-7 lg:hidden">
                      <div className="mb-2 flex items-center justify-between text-[9px] text-[#888F96]">
                        <span>
                          Step {step + 1} of {steps.length}
                        </span>
                        <span>{steps[step]}</span>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-[#252B2E]">
                        <div
                          className="h-full rounded-full bg-[#F3BF64] transition-all"
                          style={{
                            width: `${((step + 1) / steps.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {step === 0 && (
                    <section className="my-auto">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                        Start with what you have
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        How would you like to design this tattoo?
                      </h2>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#888F96]">
                        Both paths help turn {leadName}&apos;s idea into a clear
                        brief for the artist.
                      </p>

                      <div className="mt-8 grid gap-4 xl:grid-cols-2">
                        <button
                          aria-pressed={approach === "describe"}
                          className={`group flex min-h-44 items-center gap-4 rounded-2xl border p-5 text-left transition-all ${
                            approach === "describe"
                              ? "border-[#F3BF64] bg-[#3B2D16]/30 shadow-[0_0_0_1px_rgba(243,191,100,0.12)]"
                              : "border-[#343A3E] bg-[#0F1418] hover:border-[#6E6048]"
                          }`}
                          onClick={() => setApproach("describe")}
                          type="button"
                        >
                          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-[#F3BF64]/20 bg-[#3B2D16]/45 text-[#F3BF64]">
                            <Lightbulb aria-hidden="true" size={25} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-semibold">
                              Describe my tattoo idea
                            </span>
                            <span className="mt-1.5 block text-xs leading-relaxed text-[#888F96]">
                              Put the vision into your own words. Subject,
                              feeling, details — anything that matters.
                            </span>
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="shrink-0 text-[#F3BF64] transition-transform group-hover:translate-x-1"
                            size={18}
                          />
                        </button>

                        <button
                          aria-pressed={approach === "image"}
                          className={`group flex min-h-44 items-center gap-4 rounded-2xl border p-5 text-left transition-all ${
                            approach === "image"
                              ? "border-[#75D9B3] bg-[#123E2D]/25 shadow-[0_0_0_1px_rgba(117,217,179,0.12)]"
                              : "border-[#343A3E] bg-[#0F1418] hover:border-[#557D6F]"
                          }`}
                          onClick={() => setApproach("image")}
                          type="button"
                        >
                          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-[#75D9B3]/20 bg-[#123E2D]/45 text-[#75D9B3]">
                            <ImagePlus aria-hidden="true" size={25} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-semibold">
                              Start with an image
                            </span>
                            <span className="mt-1.5 block text-xs leading-relaxed text-[#888F96]">
                              Add a sketch, tattoo reference, or inspiration
                              image to guide the conversation.
                            </span>
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="shrink-0 text-[#75D9B3] transition-transform group-hover:translate-x-1"
                            size={18}
                          />
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 1 && (
                    <section className="my-auto max-w-3xl">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                        Step 02 · The idea
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        {approach === "describe"
                          ? "Describe your tattoo idea."
                          : "Show us your reference."}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#888F96]">
                        {approach === "describe"
                          ? "What should the design show? Add the subject, mood, and details you want your artist to understand."
                          : "Choose an image that captures the subject, style, or feeling you have in mind."}
                      </p>

                      {approach === "describe" ? (
                        <>
                          <label className="mt-7 block rounded-2xl border border-[#343A3E] bg-[#0F1418] p-4 focus-within:border-[#F3BF64] sm:p-5">
                            <span className="text-xs font-semibold text-[#D8DBDD]">
                              Your tattoo idea
                            </span>
                            <textarea
                              className="mt-3 min-h-40 w-full resize-y bg-transparent text-sm leading-relaxed text-[#F1F2F4] outline-none placeholder:text-[#626A71]"
                              maxLength={600}
                              onChange={(event) => setIdea(event.target.value)}
                              placeholder="For example: a wildflower with a long, curved stem. Delicate and minimal, with plenty of open space."
                              value={idea}
                            />
                            <span className="mt-2 flex items-center justify-between border-t border-[#252B2E] pt-3 text-[10px] text-[#777F86]">
                              <span>
                                A few words are enough to get started.
                              </span>
                              <span>{idea.length}/600</span>
                            </span>
                          </label>
                          <div className="mt-5">
                            <p className="mb-2 text-[10px] font-semibold text-[#B4B9BF]">
                              Need a starting point?
                            </p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {ideaSuggestions.map((suggestion) => (
                                <button
                                  className="rounded-lg border border-[#252B2E] bg-[#0F1418] px-3 py-2.5 text-left text-[10px] leading-relaxed text-[#B4B9BF] transition-colors hover:border-[#F3BF64]/50 hover:text-[#F1F2F4]"
                                  key={suggestion}
                                  onClick={() => setIdea(suggestion)}
                                  type="button"
                                >
                                  {suggestion}
                                  <span className="float-right pl-2 text-[#888F96]">
                                    ↖
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="mt-7">
                          <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#52575B] bg-[#0F1418] p-6 text-center transition-colors hover:border-[#75D9B3] hover:bg-[#11191A]">
                            {referencePreview ? (
                              <img
                                alt="Selected tattoo reference preview"
                                className="mb-4 max-h-56 max-w-full rounded-xl object-contain"
                                src={referencePreview}
                              />
                            ) : (
                              <span className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-[#171D21] text-[#75D9B3]">
                                <Upload aria-hidden="true" size={23} />
                              </span>
                            )}
                            <span className="text-sm font-semibold text-[#F1F2F4]">
                              {reference ? reference.name : "Choose an image"}
                            </span>
                            <span className="mt-1.5 text-xs text-[#888F96]">
                              Browse your device · JPG, PNG or WEBP · max 3 MB
                            </span>
                            <input
                              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                              className="sr-only"
                              onChange={handleReference}
                              type="file"
                            />
                          </label>
                          {fileError && (
                            <p className="mt-2 text-xs text-[#FF858A]">
                              {fileError}
                            </p>
                          )}
                          {reference && (
                            <button
                              className="mt-3 text-[10px] font-medium text-[#FF858A] hover:text-white"
                              onClick={() => {
                                setReference(null)

                                setFileError("")
                              }}
                              type="button"
                            >
                              Remove image
                            </button>
                          )}
                          <label className="mt-5 block">
                            <span className="mb-2 block text-[10px] font-semibold text-[#B4B9BF]">
                              Anything else the artist should know?
                              <span className="ml-1 font-normal text-[#777F86]">
                                Optional
                              </span>
                            </span>
                            <textarea
                              className="min-h-24 w-full resize-y rounded-xl border border-[#343A3E] bg-[#0F1418] p-3 text-xs leading-relaxed text-[#F1F2F4] outline-none placeholder:text-[#626A71] focus:border-[#75D9B3]"
                              onChange={(event) => setIdea(event.target.value)}
                              placeholder="Add any details, changes, or things you want to avoid."
                              value={idea}
                            />
                          </label>
                        </div>
                      )}
                    </section>
                  )}

                  {step === 2 && (
                    <section className="my-auto">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                        Step 03 · The style
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        Which direction feels right?
                      </h2>
                      <p className="mt-2 text-sm text-[#888F96]">
                        Pick one style as a starting point. Your artist can
                        refine it with you.
                      </p>
                      <p className="mb-3 mt-7 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B4B9BF]">
                        Recommended for your idea
                      </p>
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {styleOptions.map((option) => (
                          <button
                            aria-pressed={style === option.name}
                            className={`group relative min-h-[150px] overflow-hidden rounded-xl border text-left transition-all ${
                              style === option.name
                                ? "border-[#F3BF64] ring-1 ring-[#F3BF64]/30"
                                : "border-[#343A3E] hover:border-[#6E6048]"
                            }`}
                            key={option.name}
                            onClick={() => setStyle(option.name)}
                            type="button"
                          >
                            <img
                              alt=""
                              className="absolute inset-0 size-full object-cover opacity-40 transition-transform duration-300 group-hover:scale-105"
                              src={option.image}
                            />
                            <span className="absolute inset-0 bg-gradient-to-t from-[#090E12] via-[#090E12]/65 to-[#090E12]/10" />
                            {option.recommended && (
                              <span className="absolute left-3 top-3 rounded-full border border-[#F3BF64]/30 bg-[#090E12]/75 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-[#F3BF64]">
                                Suggested
                              </span>
                            )}
                            {style === option.name && (
                              <span className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-[#F3BF64] text-[#172015]">
                                <Check aria-hidden="true" size={13} />
                              </span>
                            )}
                            <span className="absolute inset-x-0 bottom-0 p-3.5">
                              <span className="block text-sm font-semibold text-white">
                                {option.name}
                              </span>
                              <span className="mt-1 block text-[9px] leading-relaxed text-[#D8DBDD]">
                                {option.description}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {step === 3 && (
                    <section className="my-auto">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                        Step 04 · Placement
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        Where will the tattoo go?
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#888F96]">
                        Choose a body area to help your artist think about
                        scale, movement, and shape.
                      </p>

                      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(220px,0.8fr)_1.2fr]">
                        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-[#252B2E] bg-[radial-gradient(ellipse_at_center,_#1A2024_0%,_#0F1418_68%)] p-5">
                          <div
                            aria-label="Select body type"
                            className="mb-3 flex rounded-lg border border-[#343A3E] bg-[#090E12] p-1"
                            role="group"
                          >
                            {(["Man", "Woman"] as BodyGender[]).map(
                              (gender) => (
                                <button
                                  aria-pressed={bodyGender === gender}
                                  className={`rounded-md px-4 py-2 text-[10px] font-semibold transition-colors ${
                                    bodyGender === gender
                                      ? "bg-[#302414] text-[#F3BF64]"
                                      : "text-[#888F96] hover:text-white"
                                  }`}
                                  key={gender}
                                  onClick={() => setBodyGender(gender)}
                                  type="button"
                                >
                                  {gender}
                                </button>
                              ),
                            )}
                          </div>
                          <div className="mb-4 flex rounded-lg border border-[#343A3E] bg-[#090E12] p-1">
                            {(["Front", "Back"] as BodySide[]).map((side) => (
                              <button
                                aria-pressed={bodySide === side}
                                className={`rounded-md px-4 py-2 text-[10px] font-semibold transition-colors ${
                                  bodySide === side
                                    ? "bg-[#302414] text-[#F3BF64]"
                                    : "text-[#888F96] hover:text-white"
                                }`}
                                key={side}
                                onClick={() => {
                                  setBodySide(side)

                                  setPlacement("")
                                }}
                                type="button"
                              >
                                {side}
                              </button>
                            ))}
                          </div>
                          <BodyMap
                            bodySide={bodySide}
                            bodyGender={bodyGender}
                            onSelectPlacement={setPlacement}
                            placement={placement}
                          />
                          <p className="mt-2 text-[10px] text-[#777F86]">
                            Select an area or choose from the list
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-semibold text-[#D8DBDD]">
                              Choose a body area
                            </h3>
                            <span className="text-[9px] text-[#777F86]">
                              {bodySide.toLowerCase()} view
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {placementOptions[bodySide].map((area) => (
                              <button
                                aria-pressed={placement === area}
                                className={`flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3 text-left text-[10px] font-medium transition-colors ${
                                  placement === area
                                    ? "border-[#F3BF64] bg-[#3B2D16]/40 text-[#F6D49A]"
                                    : "border-[#343A3E] bg-[#0F1418] text-[#B4B9BF] hover:border-[#6E6048] hover:text-white"
                                }`}
                                key={area}
                                onClick={() => setPlacement(area)}
                                type="button"
                              >
                                {area}
                                {placement === area && (
                                  <Check aria-hidden="true" size={13} />
                                )}
                              </button>
                            ))}
                          </div>
                          <div className="mt-6 rounded-xl border border-[#252B2E] bg-[#0F1418] p-4">
                            <p className="text-[10px] font-semibold text-[#D8DBDD]">
                              Selected placement
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#F3BF64]">
                              {placement || "Choose a body area"}
                            </p>
                            <p className="mt-1 text-[9px] text-[#777F86]">
                              {bodySide} view · placement can be adjusted with
                              your artist
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  {step === 4 && (
                    <section className="my-auto max-w-3xl">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3BF64]">
                        Step 05 · Concept & quote
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        A first direction for your tattoo.
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#888F96]">
                        Review the visual reference and adjust the estimate
                        before sharing it with {leadName}.
                      </p>

                      <div className="mt-7 grid overflow-hidden rounded-2xl border border-[#343A3E] bg-[#0F1418] xl:grid-cols-[1.08fr_0.92fr]">
                        <div className="relative min-h-[280px] bg-[#171D21] sm:min-h-[340px]">
                          <img
                            alt={
                              reference
                                ? "Tattoo reference selected by the client"
                                : "Tattoo style inspiration"
                            }
                            className="absolute inset-0 size-full object-cover"
                            src={
                              referencePreview ||
                              "/assets/designs/design_floral.jpg"
                            }
                          />
                          <span className="absolute inset-0 bg-gradient-to-t from-[#090E12]/90 via-transparent to-[#090E12]/25" />
                          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-[#090E12]/75 px-3 py-1.5 text-[9px] font-semibold text-[#F6D49A] backdrop-blur">
                            <Sparkles aria-hidden="true" size={12} />
                            {reference ? "Client reference" : "Style reference"}
                          </div>
                          <div className="absolute inset-x-4 bottom-4">
                            <span className="rounded-full border border-white/10 bg-[#090E12]/70 px-2.5 py-1 text-[9px] font-medium text-[#D8DBDD] backdrop-blur">
                              {style}
                            </span>
                            <p className="mt-2 line-clamp-3 max-w-lg text-sm font-medium leading-relaxed text-white">
                              {idea.trim() ||
                                `Reference image: ${reference?.name ?? "uploaded image"}`}
                            </p>
                            <p className="mt-1 text-[9px] text-[#D8DBDD]/80">
                              {placement} · {bodySide} view · {bodyGender} ·{" "}
                              {leadName}
                            </p>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#888F96]">
                                Draft quote
                              </p>
                              <h3 className="mt-1 text-sm font-semibold text-[#F1F2F4]">
                                Estimate for {leadName}
                              </h3>
                            </div>
                            <span className="rounded-full border border-[#F3BF64]/25 bg-[#3B2D16]/50 px-2 py-1 text-[8px] font-semibold text-[#F3BF64]">
                              Editable
                            </span>
                          </div>

                          <label className="mt-5 block">
                            <span className="mb-1.5 block text-[9px] font-semibold uppercase tracking-wider text-[#888F96]">
                              Recommended size · cm
                            </span>
                            <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                              <input
                                aria-label="Design width in centimeters"
                                className="h-10 min-w-0 rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                                min="1"
                                onChange={(event) =>
                                  setSizeWidthCm(Number(event.target.value))
                                }
                                type="number"
                                value={sizeWidthCm}
                              />
                              <span className="text-xs text-[#777F86]">×</span>
                              <input
                                aria-label="Design height in centimeters"
                                className="h-10 min-w-0 rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                                min="1"
                                onChange={(event) =>
                                  setSizeHeightCm(Number(event.target.value))
                                }
                                type="number"
                                value={sizeHeightCm}
                              />
                            </span>
                          </label>

                          <label className="mt-4 block">
                            <span className="mb-1.5 block text-[9px] font-semibold uppercase tracking-wider text-[#888F96]">
                              Estimated studio time · hours
                            </span>
                            <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                              <input
                                aria-label="Minimum estimated studio hours"
                                className="h-10 min-w-0 rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                                min="1"
                                onChange={(event) =>
                                  setStudioHoursMin(Number(event.target.value))
                                }
                                type="number"
                                value={studioHoursMin}
                              />
                              <span className="text-xs text-[#777F86]">to</span>
                              <input
                                aria-label="Maximum estimated studio hours"
                                className="h-10 min-w-0 rounded-lg border border-[#343A3E] bg-[#090E12] px-3 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                                min="1"
                                onChange={(event) =>
                                  setStudioHoursMax(Number(event.target.value))
                                }
                                type="number"
                                value={studioHoursMax}
                              />
                            </span>
                          </label>

                          <label className="mt-4 block">
                            <span className="mb-1.5 block text-[9px] font-semibold uppercase tracking-wider text-[#888F96]">
                              Estimated cost · EUR
                            </span>
                            <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                              <span className="relative">
                                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-[#777F86]">
                                  €
                                </span>
                                <input
                                  aria-label="Minimum estimated cost in euros"
                                  className="h-10 w-full min-w-0 rounded-lg border border-[#343A3E] bg-[#090E12] pl-7 pr-2 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                                  min="0"
                                  onChange={(event) =>
                                    setEstimateMinEur(
                                      Number(event.target.value),
                                    )
                                  }
                                  type="number"
                                  value={estimateMinEur}
                                />
                              </span>
                              <span className="text-xs text-[#777F86]">to</span>
                              <span className="relative">
                                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-[#777F86]">
                                  €
                                </span>
                                <input
                                  aria-label="Maximum estimated cost in euros"
                                  className="h-10 w-full min-w-0 rounded-lg border border-[#343A3E] bg-[#090E12] pl-7 pr-2 text-xs text-[#F1F2F4] outline-none focus:border-[#F3BF64]"
                                  min="0"
                                  onChange={(event) =>
                                    setEstimateMaxEur(
                                      Number(event.target.value),
                                    )
                                  }
                                  type="number"
                                  value={estimateMaxEur}
                                />
                              </span>
                            </span>
                          </label>

                          <div className="mt-5 rounded-xl border border-[#252B2E] bg-[#0B1013] p-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[9px] text-[#888F96]">
                                Estimated total
                              </span>
                              <span className="text-sm font-bold text-[#F3BF64]">
                                {new Intl.NumberFormat("de-DE", {
                                  style: "currency",
                                  currency: "EUR",
                                  maximumFractionDigits: 0,
                                }).format(estimateMinEur)}
                                {" – "}
                                {new Intl.NumberFormat("de-DE", {
                                  style: "currency",
                                  currency: "EUR",
                                  maximumFractionDigits: 0,
                                }).format(estimateMaxEur)}
                              </span>
                            </div>
                            <p className="mt-1 text-[8px] leading-relaxed text-[#777F86]">
                              Planning estimate only. Your artist confirms the
                              final quote after consultation.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#90703E]/30 bg-[#3B2D16]/20 p-4">
                        <Sparkles
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-[#F3BF64]"
                          size={15}
                        />
                        <div>
                          <p className="text-[10px] font-semibold text-[#F6D49A]">
                            AI-generated images aren’t connected yet
                          </p>
                          <p className="mt-1 text-[9px] leading-relaxed text-[#B4B9BF]">
                            This is an editable draft estimate using your design
                            brief and studio references, not an AI-generated
                            tattoo preview or a final artist quote.
                          </p>
                        </div>
                      </div>
                      {saveError && (
                        <p className="mt-3 text-xs text-[#FF858A]" role="alert">
                          {saveError}
                        </p>
                      )}
                    </section>
                  )}
                </>
              ) : (
                <section className="my-auto mx-auto w-full max-w-xl text-center">
                  <span className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#23865C]/40 bg-[#123E2D] text-[#75D9B3]">
                    <CheckCircle2 aria-hidden="true" size={31} />
                  </span>
                  <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#75D9B3]">
                    Brief saved
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                    A clear direction for {leadName}.
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#888F96]">
                    {sentToCommunication
                      ? "The PDF quote has been added to the lead's Communication conversation."
                      : "Your editable design brief and estimate are saved in this browser. Download the PDF or add it to the lead's Communication conversation."}
                  </p>
                  <div className="mx-auto mt-7 max-w-md rounded-xl border border-[#252B2E] bg-[#0F1418] p-4 text-left">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#F1F2F4]">
                        {style}
                      </span>
                      <span className="text-[9px] text-[#B4B9BF]">
                        {placement} · {bodySide}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 text-[10px] leading-relaxed text-[#888F96]">
                      {idea.trim() ||
                        `Reference image: ${reference?.name ?? "uploaded image"}`}
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#252B2E] pt-3">
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-[#777F86]">
                          Size
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-[#D8DBDD]">
                          {sizeWidthCm} × {sizeHeightCm} cm
                        </p>
                      </div>
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-[#777F86]">
                          Studio time
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-[#D8DBDD]">
                          {studioHoursMin}–{studioHoursMax} hrs
                        </p>
                      </div>
                      <div>
                        <p className="text-[8px] uppercase tracking-wider text-[#777F86]">
                          Estimate
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-[#D8DBDD]">
                          €{estimateMinEur}–€{estimateMaxEur}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mx-auto mt-5 flex max-w-md flex-col gap-2 sm:flex-row">
                    <button
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#343A3E] px-4 text-[10px] font-semibold text-[#D8DBDD] transition-colors hover:border-[#F3BF64]/50 hover:text-white"
                      onClick={downloadQuotePdf}
                      type="button"
                    >
                      <Download aria-hidden="true" size={14} />
                      Download PDF
                    </button>
                    <button
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#26875E] px-4 text-[10px] font-semibold text-white transition-colors hover:bg-[#2D9A6B] disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={sentToCommunication}
                      onClick={sendQuoteToCommunication}
                      type="button"
                    >
                      <MessageCircle aria-hidden="true" size={14} />
                      {sentToCommunication
                        ? "Added to communication"
                        : "Send PDF to communication"}
                    </button>
                  </div>
                  <p className="mx-auto mt-3 max-w-md text-[9px] leading-relaxed text-[#777F86]">
                    Adds the PDF to this lead&apos;s in-app chat. Sending
                    through WhatsApp requires an external WhatsApp integration.
                  </p>
                  <button
                    className="mt-5 text-[10px] font-medium text-[#B4B9BF] underline decoration-[#52575B] underline-offset-4 transition-colors hover:text-white"
                    onClick={onClose}
                    type="button"
                  >
                    Back to lead
                  </button>
                </section>
              )}
            </div>

            {!saved && !isPreparingConcept && (
              <footer className="sticky bottom-0 flex shrink-0 items-center justify-between gap-3 border-t border-[#252B2E] bg-[#0B1013]/95 px-4 py-3.5 backdrop-blur-md sm:px-8 lg:px-12">
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#343A3E] px-3.5 text-[10px] font-semibold text-[#B4B9BF] transition-colors hover:border-[#52575B] hover:text-white disabled:invisible"
                  disabled={step === 0}
                  onClick={goBack}
                  type="button"
                >
                  <ArrowLeft aria-hidden="true" size={14} />
                  Back
                </button>
                <p className="hidden text-[9px] text-[#777F86] sm:block">
                  Your progress stays in this window until you save the brief.
                </p>
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F3BF64] px-4 text-[10px] font-bold text-[#172015] transition-colors hover:bg-[#F6D49A] disabled:cursor-not-allowed disabled:bg-[#302414] disabled:text-[#777F86]"
                  disabled={!canContinue}
                  onClick={goForward}
                  type="button"
                >
                  {step === 4 ? "Save design brief" : "Continue"}
                  {step === 4 ? (
                    <Check aria-hidden="true" size={14} />
                  ) : (
                    <ArrowRight aria-hidden="true" size={14} />
                  )}
                </button>
              </footer>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

type BodyMapProps = {
  bodySide: BodySide

  bodyGender: BodyGender

  onSelectPlacement: (placement: string) => void

  placement: string
}

function BodyMap({
  bodySide,
  bodyGender,
  onSelectPlacement,
  placement,
}: BodyMapProps) {
  const zones =
    bodySide === "Front"
      ? [
          { label: "Chest", x: 43, y: 29 },

          { label: "Shoulder", x: 28, y: 22 },

          { label: "Shoulder", x: 58, y: 22 },

          { label: "Upper arm", x: 24, y: 34 },

          { label: "Upper arm", x: 63, y: 34 },

          { label: "Forearm", x: 19, y: 49 },

          { label: "Forearm", x: 69, y: 49 },

          { label: "Hand", x: 15, y: 61 },

          { label: "Hand", x: 74, y: 61 },

          { label: "Ribs", x: 41, y: 40 },

          { label: "Thigh", x: 38, y: 60 },

          { label: "Thigh", x: 52, y: 60 },

          { label: "Shin", x: 39, y: 82 },

          { label: "Shin", x: 52, y: 82 },
        ]
      : [
          { label: "Upper back", x: 43, y: 29 },

          { label: "Shoulder blade", x: 33, y: 30 },

          { label: "Shoulder blade", x: 55, y: 30 },

          { label: "Full back", x: 43, y: 42 },

          { label: "Back of arm", x: 23, y: 39 },

          { label: "Back of arm", x: 66, y: 39 },

          { label: "Lower back", x: 43, y: 48 },

          { label: "Thigh", x: 38, y: 61 },

          { label: "Thigh", x: 52, y: 61 },

          { label: "Calf", x: 39, y: 82 },

          { label: "Calf", x: 52, y: 82 },
        ]

  return (
    <div className="relative h-52 w-44" aria-label={`${bodySide} body map`}>
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full"
        fill="none"
        viewBox="0 0 100 100"
      >
        <circle cx="50" cy="8" r="6" fill="#252B2E" stroke="#52575B" />
        <path
          d={
            bodyGender === "Man"
              ? "M43 16c-7 1-12 5-15 11l-9 22 6 3 10-18 2 17-5 18 5 2 8-17h10l8 17 5-2-5-18 2-17 10 18 6-3-9-22c-3-6-8-10-15-11-3 3-10 3-14 0Z"
              : "M43 16c-6 2-10 6-13 12l-10 21 6 3 10-17 2 17-5 18 5 2 8-17h8l8 17 5-2-5-18 2-17 10 17 6-3-10-21c-3-6-7-10-13-12-3 4-10 4-14 0Z"
          }
          fill="#171D21"
          stroke="#52575B"
          strokeLinejoin="round"
          strokeWidth="1.2"
        />
        <path
          d="m41 52-2 17-2 24h7l5-23 5 23h7l-2-24-2-17"
          fill="#171D21"
          stroke="#52575B"
          strokeLinejoin="round"
          strokeWidth="1.2"
        />
        <path d="M50 19v31M42 25h16M44 69h12" stroke="#343A3E" />
      </svg>
      {zones.map((zone, index) => {
        const selected = placement === zone.label

        return (
          <button
            aria-label={`Select ${zone.label}`}
            aria-pressed={selected}
            className={`absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all ${
              selected
                ? "z-10 scale-125 border-[#F3BF64] bg-[#F3BF64] shadow-[0_0_12px_rgba(243,191,100,0.8)]"
                : "border-[#F3BF64]/70 bg-[#F3BF64]/25 hover:scale-125 hover:bg-[#F3BF64]"
            }`}
            key={`${zone.label}-${index}`}
            onClick={() => onSelectPlacement(zone.label)}
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            title={zone.label}
            type="button"
          />
        )
      })}
    </div>
  )
}
