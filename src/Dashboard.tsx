import { MouseEvent, useEffect, useMemo, useRef, useState } from "react"
import StudioSidebar from "./StudioSidebar"
import GermanySalesMonitor from "./GermanySalesMonitor"

declare global {
  interface Window {
    google?: any
  }
}

// Google Maps API Key loaded from environment variable (ignored in git via .env)
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ""

// Asset paths
const assetPathPrefix = "/assets/leads"
const imgImageSpencerInk = `${assetPathPrefix}/16bce.png`
const imgImageJamesCarter = `${assetPathPrefix}/b476f.png`
const imgImageOliviaBennett = `${assetPathPrefix}/3c701.png`
const imgImageDanielCooper = `${assetPathPrefix}/29086.png`
const imgImageIsabellaReed = `${assetPathPrefix}/8d408.png`
const imgImageLiamAnderson = `${assetPathPrefix}/3eac1.png`
const imgImageSophiaTurner = `${assetPathPrefix}/cf24d.png`
const imgImageNoahBrown = `${assetPathPrefix}/9da09.png`
const imgImageAvaMitchell = `${assetPathPrefix}/178f1.png`

// Designs
const designLion = "/assets/designs/design_lion.jpg"
const designDragon = "/assets/designs/design_dragon.jpg"
const designFloral = "/assets/designs/design_floral.jpg"
const designPortrait = "/assets/designs/design_portrait.jpg"

export type LeadMapPin = {
  id: string
  name: string
  avatar?: string
  initials: string
  avatarGradient: string
  stage: "New" | "Consultation" | "Deposit Paid" | "Confirmed" | "In Progress"
  style: string
  placement: string
  address: string
  district: string
  lat: number
  lng: number
  distance: string
  budget: string
  artist: string
  phone: string
  created: string
}

// Berlin Studio Hub (HQ) Coordinates
const STUDIO_COORDS = { lat: 52.5298, lng: 13.401 } // Torstraße 142, Berlin Mitte

// Berlin Districts for quick radar jump
const BERLIN_DISTRICTS = [
  { name: "Mitte (HQ)", lat: 52.5298, lng: 13.401, zoom: 14, tag: "HQ Hub" },
  { name: "Kreuzberg", lat: 52.499, lng: 13.419, zoom: 14, tag: "3 Leads" },
  {
    name: "Prenzlauer Berg",
    lat: 52.5385,
    lng: 13.411,
    zoom: 14,
    tag: "2 Leads",
  },
  {
    name: "Friedrichshain",
    lat: 52.5085,
    lng: 13.449,
    zoom: 14,
    tag: "2 Leads",
  },
  { name: "Charlottenburg", lat: 52.502, lng: 13.328, zoom: 13, tag: "1 Lead" },
]

// Accurate Berlin geodata for Leads
const LEADS_GEODATA: LeadMapPin[] = [
  {
    id: "lead-1",
    name: "James Carter",
    avatar: imgImageJamesCarter,
    initials: "JC",
    avatarGradient: "from-[#F3BF64] to-[#B7AB91]",
    stage: "New",
    style: "Full Sleeve Realism",
    placement: "Right Arm",
    address: "Torstraße 142",
    district: "Mitte",
    lat: 52.5312,
    lng: 13.398,
    distance: "0.4 km",
    budget: "€1,200",
    artist: "Jason Holder",
    phone: "+49 176 8923 1044",
    created: "2m ago",
  },
  {
    id: "lead-2",
    name: "Olivia Bennett",
    avatar: imgImageOliviaBennett,
    initials: "OB",
    avatarGradient: "from-[#29BA75] to-[#75D9B3]",
    stage: "Consultation",
    style: "Minimalist Fine Line",
    placement: "Ribcage",
    address: "Oranienstraße 25",
    district: "Kreuzberg",
    lat: 52.5008,
    lng: 13.419,
    distance: "3.4 km",
    budget: "€450",
    artist: "Alex Rivera",
    phone: "+49 152 4819 2831",
    created: "1h ago",
  },
  {
    id: "lead-3",
    name: "Daniel Cooper",
    avatar: imgImageDanielCooper,
    initials: "DC",
    avatarGradient: "from-[#2385F4] to-[#1CBD55]",
    stage: "Deposit Paid",
    style: "Portrait Realism",
    placement: "Forearm",
    address: "Kastanienallee 88",
    district: "Prenzlauer Berg",
    lat: 52.5385,
    lng: 13.411,
    distance: "1.2 km",
    budget: "€950",
    artist: "Ahemad InvesQ",
    phone: "+49 170 3921 5590",
    created: "3h ago",
  },
  {
    id: "lead-4",
    name: "Isabella Reed",
    avatar: imgImageIsabellaReed,
    initials: "IR",
    avatarGradient: "from-[#C084FC] to-[#F472B6]",
    stage: "In Progress",
    style: "Botanical Floral",
    placement: "Thigh",
    address: "Warschauer Str. 54",
    district: "Friedrichshain",
    lat: 52.5085,
    lng: 13.449,
    distance: "4.1 km",
    budget: "€650",
    artist: "Jemima Justice",
    phone: "+49 160 9948 1239",
    created: "5h ago",
  },
  {
    id: "lead-5",
    name: "Mike Johnson",
    avatar: imgImageLiamAnderson,
    initials: "MJ",
    avatarGradient: "from-[#F5A51B] to-[#F3BF64]",
    stage: "Confirmed",
    style: "Japanese Dragon",
    placement: "Chest & Shoulder",
    address: "Kurfürstendamm 195",
    district: "Charlottenburg",
    lat: 52.502,
    lng: 13.328,
    distance: "5.8 km",
    budget: "€1,800",
    artist: "Jason Holder",
    phone: "+49 171 4930 2911",
    created: "Today 10:00 AM",
  },
  {
    id: "lead-6",
    name: "Emma Davis",
    avatar: imgImageSophiaTurner,
    initials: "ED",
    avatarGradient: "from-[#F43F5E] to-[#FB7185]",
    stage: "In Progress",
    style: "Lion Realism",
    placement: "Upper Arm",
    address: "Bergmannstraße 102",
    district: "Kreuzberg",
    lat: 52.4895,
    lng: 13.388,
    distance: "4.6 km",
    budget: "€850",
    artist: "Brenden Holt",
    phone: "+49 173 8821 0049",
    created: "Today 12:30 PM",
  },
  {
    id: "lead-7",
    name: "Mark Wilson",
    avatar: imgImageNoahBrown,
    initials: "MW",
    avatarGradient: "from-[#06B6D4] to-[#3B82F6]",
    stage: "Confirmed",
    style: "Darkwork Geometric",
    placement: "Back Piece",
    address: "Schönhauser Allee 36",
    district: "Prenzlauer Berg",
    lat: 52.535,
    lng: 13.4135,
    distance: "1.1 km",
    budget: "€1,100",
    artist: "Conan Brewer",
    phone: "+49 179 4910 8822",
    created: "Today 3:00 PM",
  },
  {
    id: "lead-8",
    name: "Sophia Martinez",
    avatar: imgImageAvaMitchell,
    initials: "SM",
    avatarGradient: "from-[#10B981] to-[#6EE7B7]",
    stage: "New",
    style: "Dotwork Mandala",
    placement: "Calf",
    address: "Karl-Marx-Straße 66",
    district: "Neukölln",
    lat: 52.478,
    lng: 13.435,
    distance: "6.2 km",
    budget: "€550",
    artist: "Cameron Randolph",
    phone: "+49 151 9023 1184",
    created: "Yesterday",
  },
  {
    id: "lead-9",
    name: "Lucas Weber",
    initials: "LW",
    avatarGradient: "from-[#8B5CF6] to-[#A78BFA]",
    stage: "Consultation",
    style: "Lettering & Script",
    placement: "Collarbone",
    address: "Rosenthaler Str. 40",
    district: "Mitte",
    lat: 52.527,
    lng: 13.4025,
    distance: "0.5 km",
    budget: "€320",
    artist: "Cameron Randolph",
    phone: "+49 172 6109 4433",
    created: "Yesterday",
  },
  {
    id: "lead-10",
    name: "Elena Popov",
    initials: "EP",
    avatarGradient: "from-[#EC4899] to-[#F472B6]",
    stage: "Deposit Paid",
    style: "Neo-Traditional Fox",
    placement: "Forearm",
    address: "Wrangelstraße 82",
    district: "Kreuzberg",
    lat: 52.499,
    lng: 13.444,
    distance: "3.9 km",
    budget: "€920",
    artist: "Jemima Justice",
    phone: "+49 157 3290 8819",
    created: "2 days ago",
  },
]

// Custom Google Maps Dark Styling matching Figma tokens (#090E12, #0F1418, #2A3034)
const GOOGLE_MAPS_DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#0c1216" }] },
  {
    elementType: "labels.text.stroke",
    stylers: [{ color: "#090e12" }, { weight: 2 }],
  },
  { elementType: "labels.text.fill", stylers: [{ color: "#888f96" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d1d5db" }],
  },
  {
    featureType: "administrative.neighborhood",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca3af" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b7280" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#112019" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#29ba75" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#171e23" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#12181c" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca3af" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#252e35" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1a2228" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#e5e7eb" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#1c252d" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#75d9b3" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#081016" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3e5264" }],
  },
]

// Minimalist Light / Silver Google Maps Style matching reference mockup
const GOOGLE_MAPS_LIGHT_MINIMAL_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#F7F8FA" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#7B8794" }] },
  {
    elementType: "labels.text.stroke",
    stylers: [{ color: "#FFFFFF" }, { weight: 2 }],
  },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4B5563" }],
  },
  {
    featureType: "administrative.neighborhood",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9CA3AF" }],
  },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#E5E7EB" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9CA3AF" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#D1D5DB" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#CBD5E1" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#E2E8F0" }],
  },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#E2E8F0" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#94A3B8" }],
  },
]

export type PathCoordinate = {
  lat: number
  lng: number
}

type TrackingPackage = {
  id: string
  title: string
  orderId: string
  status: "CONSULTATION" | "DEPOSIT PAID" | "IN NEEDLE" | "CONFIRMED" | "NEW INQUIRY"
  progress: number
  customer: string
  weight: string
  price: string
  departure: string
  driver: {
    name: string
    role: string
    avatar: string
    phone: string
  }
  destination: {
    address: string
    postalCode: string
    lat: number
    lng: number
  }
  route: {
    from: string
    to: string
    currentLocation: string
    kmsLeft: string
    lastStop: string
  }
  pathCoords: PathCoordinate[]
}

const TRACKING_PACKAGES: TrackingPackage[] = [
  {
    id: "pkg-1",
    title: "James Carter · Japanese Irezumi",
    orderId: "Lead ID #INK-2025-91751",
    status: "CONSULTATION",
    progress: 68,
    customer: "James Carter",
    weight: "Full Sleeve",
    price: "€1,200",
    departure: "Tomorrow 2:00 PM",
    driver: {
      name: "Jason Holder",
      role: "Master Resident Artist",
      avatar: imgImageJamesCarter,
      phone: "+49 176 8923 1044",
    },
    destination: {
      address: "Torstraße 142, Berlin Mitte",
      postalCode: "10119",
      lat: 52.5298,
      lng: 13.401,
    },
    route: {
      from: "Berlin Mitte",
      to: "Torstraße 142 (HQ Studio)",
      currentLocation: "Rosenthaler Platz",
      kmsLeft: "0.4 km",
      lastStop: "Consultation Booked",
    },
    pathCoords: [
      { lat: 52.5312, lng: 13.398 },
      { lat: 52.5305, lng: 13.4 },
      { lat: 52.5298, lng: 13.401 },
    ],
  },
  {
    id: "pkg-2",
    title: "Olivia Bennett · Minimalist Fine Line",
    orderId: "Lead ID #INK-2025-84201",
    status: "DEPOSIT PAID",
    progress: 84,
    customer: "Olivia Bennett",
    weight: "Ribcage Piece",
    price: "€450",
    departure: "24 May (Confirmed)",
    driver: {
      name: "Alex Rivera",
      role: "Fine-Line Specialist",
      avatar: imgImageOliviaBennett,
      phone: "+49 152 4819 2831",
    },
    destination: {
      address: "Torstraße 142, Berlin Mitte",
      postalCode: "10119",
      lat: 52.5298,
      lng: 13.401,
    },
    route: {
      from: "Kreuzberg, Berlin",
      to: "Torstraße 142 (HQ Studio)",
      currentLocation: "Moritzplatz U8",
      kmsLeft: "3.4 km",
      lastStop: "Deposit Cleared · Stencil Ready",
    },
    pathCoords: [
      { lat: 52.5008, lng: 13.419 },
      { lat: 52.506, lng: 13.415 },
      { lat: 52.515, lng: 13.411 },
      { lat: 52.524, lng: 13.406 },
      { lat: 52.5298, lng: 13.401 },
    ],
  },
  {
    id: "pkg-3",
    title: "Daniel Cooper · Portrait Realism",
    orderId: "Lead ID #INK-2025-76342",
    status: "IN NEEDLE",
    progress: 92,
    customer: "Daniel Cooper",
    weight: "Inner Forearm",
    price: "€950",
    departure: "Today Session",
    driver: {
      name: "Ahemad InvesQ",
      role: "Realism Specialist",
      avatar: imgImageDanielCooper,
      phone: "+49 170 3921 5590",
    },
    destination: {
      address: "Torstraße 142, Berlin Mitte",
      postalCode: "10119",
      lat: 52.5298,
      lng: 13.401,
    },
    route: {
      from: "Prenzlauer Berg",
      to: "Torstraße 142 (HQ Studio)",
      currentLocation: "Studio Chair #2",
      kmsLeft: "1.2 km",
      lastStop: "Needle Running · 2nd Hour",
    },
    pathCoords: [
      { lat: 52.5385, lng: 13.411 },
      { lat: 52.534, lng: 13.406 },
      { lat: 52.5298, lng: 13.401 },
    ],
  },
  {
    id: "pkg-4",
    title: "Isabella Reed · Botanical Floral",
    orderId: "Lead ID #INK-2025-62184",
    status: "CONFIRMED",
    progress: 100,
    customer: "Isabella Reed",
    weight: "Thigh Piece (22cm)",
    price: "€650",
    departure: "28 May 11:00 AM",
    driver: {
      name: "Jemima Justice",
      role: "Floral Specialist",
      avatar: imgImageIsabellaReed,
      phone: "+49 160 9948 1239",
    },
    destination: {
      address: "Torstraße 142, Berlin Mitte",
      postalCode: "10119",
      lat: 52.5298,
      lng: 13.401,
    },
    route: {
      from: "Friedrichshain",
      to: "Torstraße 142 (HQ Studio)",
      currentLocation: "Alexanderplatz S-Bahn",
      kmsLeft: "4.1 km",
      lastStop: "Session Booked & Confirmed",
    },
    pathCoords: [
      { lat: 52.5085, lng: 13.449 },
      { lat: 52.518, lng: 13.428 },
      { lat: 52.525, lng: 13.411 },
      { lat: 52.5298, lng: 13.401 },
    ],
  },
  {
    id: "pkg-5",
    title: "Mike Johnson · Japanese Dragon",
    orderId: "Lead ID #INK-2025-51920",
    status: "DEPOSIT PAID",
    progress: 75,
    customer: "Mike Johnson",
    weight: "Full Back Piece",
    price: "€1,800",
    departure: "June 2-3 Multi-Session",
    driver: {
      name: "Jason Holder",
      role: "Master Resident Artist",
      avatar: imgImageLiamAnderson,
      phone: "+49 171 4930 2911",
    },
    destination: {
      address: "Torstraße 142, Berlin Mitte",
      postalCode: "10119",
      lat: 52.5298,
      lng: 13.401,
    },
    route: {
      from: "Charlottenburg",
      to: "Torstraße 142 (HQ Studio)",
      currentLocation: "Zoologischer Garten",
      kmsLeft: "5.8 km",
      lastStop: "Custom Stencil in Progress",
    },
    pathCoords: [
      { lat: 52.502, lng: 13.328 },
      { lat: 52.512, lng: 13.355 },
      { lat: 52.522, lng: 13.385 },
      { lat: 52.5298, lng: 13.401 },
    ],
  },
  {
    id: "pkg-6",
    title: "Emma Davis · Lion Realism",
    orderId: "Lead ID #INK-2025-40811",
    status: "CONSULTATION",
    progress: 55,
    customer: "Emma Davis",
    weight: "Upper Arm (18cm)",
    price: "€850",
    departure: "Today 12:30 PM",
    driver: {
      name: "Brenden Holt",
      role: "Realism Specialist",
      avatar: imgImageSophiaTurner,
      phone: "+49 173 8821 0049",
    },
    destination: {
      address: "Torstraße 142, Berlin Mitte",
      postalCode: "10119",
      lat: 52.5298,
      lng: 13.401,
    },
    route: {
      from: "Bergmannkiez, Kreuzberg",
      to: "Torstraße 142 (HQ Studio)",
      currentLocation: "Checkpoint Charlie",
      kmsLeft: "4.6 km",
      lastStop: "Consultation Approved",
    },
    pathCoords: [
      { lat: 52.4895, lng: 13.388 },
      { lat: 52.503, lng: 13.391 },
      { lat: 52.518, lng: 13.397 },
      { lat: 52.5298, lng: 13.401 },
    ],
  },
]

function createLeadPinSvg(color: string, initials: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="42" viewBox="0 0 34 42">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.6"/>
        </filter>
      </defs>
      <path d="M17 0 C7.6 0 0 7.6 0 17 C0 26.5 14.5 39.8 16.2 41.3 C16.6 41.7 17.4 41.7 17.8 41.3 C19.5 39.8 34 26.5 34 17 C34 7.6 26.4 0 17 0 Z" fill="${color}" filter="url(#shadow)"/>
      <circle cx="17" cy="17" r="13" fill="#0F1418"/>
      <circle cx="17" cy="17" r="11" fill="#171D21"/>
      <text x="17" y="21" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${initials}</text>
    </svg>`
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg)
}

function createStudioPinSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 46 46">
      <circle cx="23" cy="23" r="21" fill="#1C160C" stroke="#F3BF64" stroke-width="2.5"/>
      <circle cx="23" cy="23" r="15" fill="#3B2D16"/>
      <path d="M23 11 L26.5 19.5 L35 23 L26.5 26.5 L23 35 L19.5 26.5 L11 23 L19.5 19.5 Z" fill="#F3BF64"/>
      <circle cx="23" cy="23" r="3.5" fill="#FFFFFF"/>
    </svg>`
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg)
}

function createMockupDestinationMarkerSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="52" viewBox="0 0 220 52">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.5"/>
        </filter>
      </defs>
      <!-- Tooltip Card -->
      <rect x="36" y="4" width="180" height="42" rx="12" fill="#1C2127" stroke="#2A3034" stroke-width="1" filter="url(#shadow)"/>
      <text x="48" y="21" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">Ink House Berlin (HQ)</text>
      <text x="48" y="35" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="9" font-weight="600" fill="#F3BF64">Torstraße 142, 10119 Berlin</text>
      <!-- Red Pin with gold center dot -->
      <circle cx="20" cy="25" r="14" fill="#851C21" stroke="#FFFFFF" stroke-width="3" filter="url(#shadow)"/>
      <circle cx="20" cy="25" r="5" fill="#F3BF64"/>
    </svg>`
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg)
}

function createRedPathDotSvg(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6" fill="#E53E3E" stroke="#FFFFFF" stroke-width="2"/>
    </svg>`
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg)
}

function getInfoWindowHtml(lead: LeadMapPin): string {
  let badgeBg = "#302414"
  let badgeText = "#F3BF64"
  let badgeBorder = "#F3BF64/30"

  if (lead.stage === "Confirmed" || lead.stage === "In Progress") {
    badgeBg = "#123E2D"
    badgeText = "#29BA75"
    badgeBorder = "#29BA75/30"
  } else if (lead.stage === "Consultation") {
    badgeBg = "#142332"
    badgeText = "#2385F4"
    badgeBorder = "#2385F4/30"
  } else if (lead.stage === "Deposit Paid") {
    badgeBg = "#251833"
    badgeText = "#A855F7"
    badgeBorder = "#A855F7/30"
  }

  return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; min-width: 230px; max-width: 270px; padding: 2px 0;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
          <strong style="font-size: 13px; color: #FFFFFF; font-weight: 700;">${lead.name}</strong>
          <span style="font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 6px; background-color: ${badgeBg}; color: ${badgeText}; border: 1px solid ${badgeBorder};">
            ${lead.stage}
          </span>
        </div>
        <div style="font-size: 11px; color: #F3BF64; font-weight: 600; margin-bottom: 4px;">
          ${lead.style} · ${lead.placement}
        </div>
        <div style="font-size: 10px; color: #888F96; margin-bottom: 8px; line-height: 1.4;">
          📍 ${lead.address}, ${lead.district}<br/>
          <span style="color: #29BA75; font-weight: 600;">${lead.distance} from HQ Studio</span>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #2A3034; padding-top: 6px; font-size: 10px;">
          <span style="color: #888F96;">Budget: <strong style="color: #FFFFFF;">${lead.budget}</strong></span>
          <span style="color: #888F96;">Artist: <strong style="color: #B4B9BF;">${lead.artist}</strong></span>
        </div>
      </div>
    `
}

type DashboardProps = {
  onNavigate?: (path: string) => void
}

type ActiveSection = "overview" | "stats" | "map" | "sales"

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [toast, setToast] = useState("")

  // Active section state: "overview", "stats", "map", "sales"
  const [activeSection, setActiveSection] = useState<ActiveSection>("overview")
  const [filterPeriod, setFilterPeriod] =
    useState<"7 Days" | "30 Days" | "90 Days" | "Year">("30 Days")
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false)

  // Analytics & Pipeline States
  const [selectedFunnelStage, setSelectedFunnelStage] = useState<number | null>(
    null,
  )
  const [hoveredFunnelGate, setHoveredFunnelGate] = useState<number | null>(
    null,
  )
  const [activeMonth, setActiveMonth] = useState<string>("May")
  const [analyticsFilter, setAnalyticsFilter] = useState("May 2025")

  // Google Maps references
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map())
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null)
  const circlesRef = useRef<google.maps.Circle[]>([])
  const destMarkerRef = useRef<google.maps.Marker | null>(null)
  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const [mapStageFilter, setMapStageFilter] = useState<string>("All")
  const [selectedMapLead, setSelectedMapLead] = useState<LeadMapPin | null>(
    LEADS_GEODATA[0],
  )
  const [showRadiusRings, setShowRadiusRings] = useState(true)
  const [mapTypeId, setMapTypeId] = useState<"roadmap" | "satellite">("roadmap")
  const [radarRadiusKm, setRadarRadiusKm] = useState<number>(4.5)
  const [mapSearchQuery, setMapSearchQuery] = useState("")
  const [isRadarPulseActive, setIsRadarPulseActive] = useState(true)
  const [isMapFullscreen, setIsMapFullscreen] = useState(false)
  const [mapSortBy, setMapSortBy] = useState<"distance" | "budget" | "recent">(
    "distance",
  )
  const [isLeadListCollapsed, setIsLeadListCollapsed] = useState(false)
  const polylineRef = useRef<google.maps.Polyline | null>(null)
  const [selectedTrackingPkgId, setSelectedTrackingPkgId] =
    useState<string>("pkg-2")
  const [leadStageFilter, setLeadStageFilter] =
    useState<"All" | "Consult" | "Deposit" | "Confirmed">("All")
  const [trackingMode, setTrackingMode] = useState<"delivery" | "leads">(
    "delivery",
  )
  const [mapThemeMode, setMapThemeMode] = useState<"light" | "dark">("light")

  // Floating Dock Widget States (Image 2)
  const [activeDockFlyout, setActiveDockFlyout] =
    useState<"favorites" | "music" | "schedule" | null>(null)
  const [isPlayingMusic, setIsPlayingMusic] = useState(false)

  // Interactive Automation toggles
  const [automations, setAutomations] = useState([
    {
      id: "welcome",
      name: "Welcome Message",
      desc: "Auto reply to new leads",
      active: true,
      iconColor: "#F3BF64",
      iconBg: "bg-[#F3BF64]/10 border-[#F3BF64]/20",
      type: "chat",
    },
    {
      id: "reminder",
      name: "Appointment Reminder",
      desc: "Reduce no-shows",
      active: true,
      iconColor: "#2385F4",
      iconBg: "bg-[#2385F4]/10 border-[#2385F4]/20",
      type: "clock",
    },
    {
      id: "deposit",
      name: "Deposit Reminder",
      desc: "Automatic alerts",
      active: true,
      iconColor: "#A855F7",
      iconBg: "bg-[#A855F7]/10 border-[#A855F7]/20",
      type: "card",
    },
    {
      id: "review",
      name: "Review Request",
      desc: "Collect more reviews",
      active: false,
      iconColor: "#29BA75",
      iconBg: "bg-[#29BA75]/10 border-[#29BA75]/20",
      type: "star",
    },
    {
      id: "followup",
      name: "Follow-up Message",
      desc: "Stay in touch",
      active: true,
      iconColor: "#F97316",
      iconBg: "bg-[#F97316]/10 border-[#F97316]/20",
      type: "plane",
    },
  ])

  // Modal states
  const [activeModal, setActiveModal] = useState<string | null>(null)

  // Toast timer
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  // Load Google Maps Script
  useEffect(() => {
    if (typeof window === "undefined") return

    if (window.google?.maps) {
      setIsMapLoaded(true)
      return
    }

    const scriptId = "google-maps-api-script"
    const existing = document.getElementById(
      scriptId,
    ) as HTMLScriptElement | null

    if (existing) {
      existing.addEventListener("load", () => setIsMapLoaded(true))
      return
    }

    const script = document.createElement("script")
    script.id = scriptId
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`
    script.async = true
    script.defer = true
    script.onload = () => {
      setIsMapLoaded(true)
    }
    script.onerror = () => {
      console.error("Failed to load Google Maps script")
    }
    document.head.appendChild(script)
  }, [])

  // Initialize Google Maps instance
  useEffect(() => {
    if (!isMapLoaded || !mapContainerRef.current) return
    if (!window.google?.maps) return

    // If map not initialized yet
    if (!mapInstanceRef.current) {
      const map = new google.maps.Map(mapContainerRef.current, {
        center: { lat: 52.518, lng: 13.408 },
        zoom: 13,
        styles:
          mapThemeMode === "light"
            ? GOOGLE_MAPS_LIGHT_MINIMAL_STYLE
            : GOOGLE_MAPS_DARK_STYLE,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        backgroundColor: mapThemeMode === "light" ? "#F7F8FA" : "#090E12",
      })

      infoWindowRef.current = new google.maps.InfoWindow()
      mapInstanceRef.current = map

      // Destination Marker for Torstraße 142 Studio HQ
      destMarkerRef.current = new google.maps.Marker({
        position: STUDIO_COORDS,
        map: map,
        title: "Ink House Berlin HQ (Torstraße 142)",
        icon: {
          url: createMockupDestinationMarkerSvg(),
          scaledSize: new google.maps.Size(220, 52),
          anchor: new google.maps.Point(20, 25),
        },
        zIndex: 1000,
      })

      // Active Package Polyline (red route from reference mockup)
      const activePkg =
        TRACKING_PACKAGES.find((p) => p.id === selectedTrackingPkgId) ||
        TRACKING_PACKAGES[1]
      polylineRef.current = new google.maps.Polyline({
        path: activePkg.pathCoords,
        geodesic: true,
        strokeColor: "#E53E3E",
        strokeOpacity: 0.95,
        strokeWeight: 4,
        map: map,
      })

      // 1. Studio HQ Marker
      new google.maps.Marker({
        position: STUDIO_COORDS,
        map: map,
        title: "Ink House Berlin HQ (Torstraße)",
        icon: {
          url: createStudioPinSvg(),
          scaledSize: new google.maps.Size(46, 46),
          anchor: new google.maps.Point(23, 23),
        },
        zIndex: 999,
      }).addListener("click", () => {
        if (!infoWindowRef.current) return
        infoWindowRef.current.setContent(`
            <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; min-width: 200px; padding: 2px 0;">
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #F3BF64;"></span>
                <strong style="color: #FFFFFF; font-size: 13px;">Ink House Berlin (HQ)</strong>
              </div>
              <p style="margin: 0 0 4px; font-size: 11px; color: #B4B9BF;">Torstraße 142, 10119 Berlin</p>
              <div style="display: flex; justify-content: space-between; border-top: 1px solid #2A3034; padding-top: 4px; font-size: 10px; color: #888F96;">
                <span>8 Resident Artists</span>
                <span style="color: #29BA75; font-weight: bold;">Main Studio Hub</span>
              </div>
            </div>
          `)
        infoWindowRef.current.setPosition(STUDIO_COORDS)
        infoWindowRef.current.open(map)
      })

      // 2. Studio Coverage Rings
      const innerCircle = new google.maps.Circle({
        strokeColor: "#F3BF64",
        strokeOpacity: 0.8,
        strokeWeight: 1,
        fillColor: "#F3BF64",
        fillOpacity: 0.04,
        map: map,
        center: STUDIO_COORDS,
        radius: 2000,
      })

      const outerCircle = new google.maps.Circle({
        strokeColor: "#2A3034",
        strokeOpacity: 0.6,
        strokeWeight: 1,
        fillColor: "#2A3034",
        fillOpacity: 0.02,
        map: map,
        center: STUDIO_COORDS,
        radius: 4500,
      })

      circlesRef.current = [innerCircle, outerCircle]

      // 3. Lead Markers
      LEADS_GEODATA.forEach((lead) => {
        let pinColor = "#F3BF64"
        if (lead.stage === "Confirmed" || lead.stage === "In Progress") {
          pinColor = "#29BA75"
        } else if (lead.stage === "Consultation") {
          pinColor = "#2385F4"
        } else if (lead.stage === "Deposit Paid") {
          pinColor = "#A855F7"
        }

        const marker = new google.maps.Marker({
          position: { lat: lead.lat, lng: lead.lng },
          map: map,
          title: `${lead.name} (${lead.style})`,
          icon: {
            url: createLeadPinSvg(pinColor, lead.initials),
            scaledSize: new google.maps.Size(34, 42),
            anchor: new google.maps.Point(17, 42),
          },
        })

        marker.addListener("click", () => {
          setSelectedMapLead(lead)
          if (infoWindowRef.current) {
            infoWindowRef.current.setContent(getInfoWindowHtml(lead))
            infoWindowRef.current.open(map, marker)
          }
        })

        markersRef.current.set(lead.id, marker)
      })
    }
  }, [isMapLoaded])

  // Filter markers and update radius rings
  useEffect(() => {
    if (!mapInstanceRef.current) return

    // Update marker visibility
    markersRef.current.forEach((marker, id) => {
      const lead = LEADS_GEODATA.find((l) => l.id === id)
      if (!lead) return
      const matchesStage =
        mapStageFilter === "All" ||
        lead.stage.toLowerCase() === mapStageFilter.toLowerCase()
      const matchesSearch =
        !mapSearchQuery ||
        lead.name.toLowerCase().includes(mapSearchQuery.toLowerCase()) ||
        lead.district.toLowerCase().includes(mapSearchQuery.toLowerCase()) ||
        lead.style.toLowerCase().includes(mapSearchQuery.toLowerCase())

      marker.setVisible(matchesStage && matchesSearch)
    })

    // Update radius rings visibility and radii
    if (circlesRef.current.length >= 2) {
      circlesRef.current[0].setVisible(showRadiusRings)
      circlesRef.current[1].setVisible(showRadiusRings)
      circlesRef.current[0].setRadius(radarRadiusKm * 1000 * 0.45)
      circlesRef.current[1].setRadius(radarRadiusKm * 1000)
    }
  }, [mapStageFilter, showRadiusRings, radarRadiusKm, mapSearchQuery])

  // Update tracking route polyline when selected tracking package changes
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google?.maps) return
    const activePkg =
      TRACKING_PACKAGES.find((p) => p.id === selectedTrackingPkgId) ||
      TRACKING_PACKAGES[1]

    if (polylineRef.current) {
      polylineRef.current.setMap(null)
    }

    polylineRef.current = new google.maps.Polyline({
      path: activePkg.pathCoords,
      geodesic: true,
      strokeColor: "#E53E3E",
      strokeOpacity: 0.95,
      strokeWeight: 4,
      map: mapInstanceRef.current,
    })

    if (destMarkerRef.current) {
      destMarkerRef.current.setPosition(activePkg.destination)
    }
  }, [selectedTrackingPkgId])

  // Update map theme mode (Light Minimal vs Dark Studio)
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google?.maps) return
    mapInstanceRef.current.setOptions({
      styles:
        mapThemeMode === "light"
          ? GOOGLE_MAPS_LIGHT_MINIMAL_STYLE
          : GOOGLE_MAPS_DARK_STYLE,
      backgroundColor: mapThemeMode === "light" ? "#F7F8FA" : "#090E12",
    })
  }, [mapThemeMode])

  // Trigger resize when switching back to map or overview or toggling fullscreen
  useEffect(() => {
    if (
      activeSection === "map" ||
      activeSection === "overview" ||
      isMapFullscreen
    ) {
      const timer = setTimeout(() => {
        if (mapInstanceRef.current && window.google?.maps) {
          window.google.maps.event.trigger(mapInstanceRef.current, "resize")
          if (selectedMapLead) {
            mapInstanceRef.current.panTo({
              lat: selectedMapLead.lat,
              lng: selectedMapLead.lng,
            })
          } else {
            mapInstanceRef.current.setCenter(STUDIO_COORDS)
          }
        }
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [activeSection, isMapFullscreen, isLeadListCollapsed])

  // ESC key listener to exit fullscreen map
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMapFullscreen) {
        setIsMapFullscreen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isMapFullscreen])

  // Toggle map type (roadmap with dark style vs satellite)
  const toggleMapType = () => {
    const map = mapInstanceRef.current
    if (!map) return

    if (mapTypeId === "roadmap") {
      map.setMapTypeId("satellite")
      setMapTypeId("satellite")
    } else {
      map.setMapTypeId("roadmap")
      map.setOptions({ styles: GOOGLE_MAPS_DARK_STYLE })
      setMapTypeId("roadmap")
    }
  }

  // Fly to lead from proximity feed
  const flyToLead = (lead: LeadMapPin) => {
    setSelectedMapLead(lead)
    const map = mapInstanceRef.current
    if (!map) return

    map.panTo({ lat: lead.lat, lng: lead.lng })
    map.setZoom(15)

    const marker = markersRef.current.get(lead.id)
    if (marker && infoWindowRef.current) {
      infoWindowRef.current.setContent(getInfoWindowHtml(lead))
      infoWindowRef.current.open(map, marker)
    }
  }

  const resetMapZoom = () => {
    const map = mapInstanceRef.current
    if (!map) return
    map.panTo(STUDIO_COORDS)
    map.setZoom(13)
    infoWindowRef.current?.close()
  }

  const jumpToDistrict = (district: typeof BERLIN_DISTRICTS[0]) => {
    const map = mapInstanceRef.current
    if (!map) return
    map.panTo({ lat: district.lat, lng: district.lng })
    map.setZoom(district.zoom)
    setToast(`Radar focused on ${district.name}`)
  }

  const toggleAutomation = (id: string, e: MouseEvent) => {
    e.stopPropagation()
    setAutomations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    )
    const found = automations.find((a) => a.id === id)
    if (found) {
      setToast(`${found.name} ${!found.active ? "Enabled" : "Paused"}`)
    }
  }

  const handleSidebarNavigate = (page: string) => {
    if (page === "Dashboard") return
    if (page === "Leads") {
      if (onNavigate) onNavigate("/leads")
      else window.location.href = "/leads"
      return
    }
    if (page === "Appointments") {
      if (onNavigate) onNavigate("/appointments")
      else window.location.href = "/appointments"
      return
    }
    if (page === "Tasks") {
      if (onNavigate) onNavigate("/tasks")
      else window.location.href = "/tasks"
      return
    }
    if (page === "Contracts" || page === "/contracts") {
      if (onNavigate) onNavigate("/contracts")
      else window.location.href = "/contracts"
      return
    }
    if (page === "Tattoo Artist" || page === "Artists") {
      if (onNavigate) onNavigate("/artist")
      else window.location.href = "/artist"
      return
    }
    setToast(`${page} module selected`)
  }

  // Filtered leads based on stage and query
  const filteredMapLeads = LEADS_GEODATA.filter((lead) => {
    const matchesStage =
      mapStageFilter === "All" ||
      lead.stage.toLowerCase() === mapStageFilter.toLowerCase()
    const query = mapSearchQuery.trim().toLowerCase()
    const matchesSearch =
      !query ||
      lead.name.toLowerCase().includes(query) ||
      lead.district.toLowerCase().includes(query) ||
      lead.style.toLowerCase().includes(query) ||
      lead.placement.toLowerCase().includes(query) ||
      lead.artist.toLowerCase().includes(query) ||
      lead.address.toLowerCase().includes(query)
    return matchesStage && matchesSearch
  })

  // Sorted map leads based on distance, budget, or recency
  const sortedFilteredMapLeads = useMemo(() => {
    return [...filteredMapLeads].sort((a, b) => {
      if (mapSortBy === "distance") {
        const distA = parseFloat(a.distance) || 0
        const distB = parseFloat(b.distance) || 0
        return distA - distB
      }
      if (mapSortBy === "budget") {
        const budA = parseInt(a.budget.replace(/[^0-9]/g, "")) || 0
        const budB = parseInt(b.budget.replace(/[^0-9]/g, "")) || 0
        return budB - budA
      }
      return 0
    })
  }, [filteredMapLeads, mapSortBy])

  // Monthly Studio Booking & Revenue Analytics Data for Bar Chart
  const MONTHLY_ANALYTICS = [
    {
      month: "Jan",
      revenue: "€12,450",
      sessions: 22,
      conv: "24.5%",
      val: 12.5,
    },
    {
      month: "Feb",
      revenue: "€14,800",
      sessions: 26,
      conv: "26.1%",
      val: 14.8,
    },
    {
      month: "Mar",
      revenue: "€16,200",
      sessions: 29,
      conv: "27.3%",
      val: 16.2,
    },
    {
      month: "Apr",
      revenue: "€17,900",
      sessions: 31,
      conv: "28.0%",
      val: 17.9,
    },
    {
      month: "May",
      revenue: "€18,450",
      sessions: 32,
      conv: "28.4%",
      val: 18.5,
    }, // Active Month (Berlin HQ)
    {
      month: "Jun",
      revenue: "€21,200",
      sessions: 36,
      conv: "29.8%",
      val: 21.2,
    },
    {
      month: "Jul",
      revenue: "€15,600",
      sessions: 27,
      conv: "25.2%",
      val: 15.6,
    },
    {
      month: "Aug",
      revenue: "€19,400",
      sessions: 34,
      conv: "28.7%",
      val: 19.4,
    },
    {
      month: "Sept",
      revenue: "€22,500",
      sessions: 38,
      conv: "30.5%",
      val: 22.5,
    },
    {
      month: "Okt",
      revenue: "€18,900",
      sessions: 33,
      conv: "27.9%",
      val: 18.9,
    },
    {
      month: "Nov",
      revenue: "€23,800",
      sessions: 41,
      conv: "31.8%",
      val: 23.8,
    },
    {
      month: "Dec",
      revenue: "€24,850",
      sessions: 44,
      conv: "33.2%",
      val: 24.85,
    },
  ]

  const activeMonthData =
    MONTHLY_ANALYTICS.find((m) => m.month === activeMonth) ||
    MONTHLY_ANALYTICS[4]

  // 9-Stage Volumetric Funnel Topology & Stage Gates Data (Reference Spec - Calibrated Alignment)
  const FUNNEL_STAGES = [
    {
      id: 1,
      stageNum: "STAGE 1",
      name: "Inquiry",
      shortName: "1. Inquiry",
      leads: 142,
      leadLabel: "142 Leads",
      volumeVal: "€120k",
      subtext: "100% Inflow",
      transRate: "100%",
      dropLabel: "31% drop",
      gateColor: "#52575B",
      phase: "discovery",
      x: 51,
      yTop: 65,
      yBottom: 195,
      height: 130,
    },
    {
      id: 2,
      stageNum: "STAGE 2",
      name: "Contact",
      shortName: "2. Contact",
      leads: 98,
      leadLabel: "98 Leads",
      volumeVal: "€92k",
      subtext: "69% Trans.",
      transRate: "69%",
      gateColor: "#52575B",
      phase: "discovery",
      x: 163,
      yTop: 70,
      yBottom: 190,
      height: 120,
    },
    {
      id: 3,
      stageNum: "STAGE 3",
      name: "Consultation",
      shortName: "3. Consult",
      leads: 74,
      leadLabel: "74 Booked",
      volumeVal: "€70k",
      subtext: "75% Trans.",
      transRate: "75%",
      dropLabel: "24% drop",
      gateColor: "#52575B",
      phase: "quote",
      x: 275,
      yTop: 75,
      yBottom: 185,
      height: 110,
    },
    {
      id: 4,
      stageNum: "STAGE 4",
      name: "Design & Quote",
      shortName: "4. Design",
      leads: 56,
      leadLabel: "56 Pieces",
      volumeVal: "€56k",
      subtext: "76% Trans.",
      transRate: "76%",
      gateColor: "#52575B",
      phase: "quote",
      x: 388,
      yTop: 80,
      yBottom: 180,
      height: 100,
    },
    {
      id: 5,
      stageNum: "STAGE 5",
      name: "Contract",
      shortName: "5. Contract",
      leads: 48,
      leadLabel: "48 Signed",
      volumeVal: "€48k",
      subtext: "86% Trans.",
      transRate: "86%",
      dropLabel: "-8% resched.",
      gateColor: "#52575B",
      phase: "quote",
      x: 500,
      yTop: 84,
      yBottom: 176,
      height: 92,
    },
    {
      id: 6,
      stageNum: "STAGE 6",
      name: "Artist",
      shortName: "6. Artist",
      leads: 42,
      leadLabel: "42 Assigned",
      volumeVal: "€42k",
      subtext: "87% Trans.",
      transRate: "87%",
      gateColor: "#C59B4E",
      isGolden: true,
      phase: "artist",
      x: 612,
      yTop: 88,
      yBottom: 172,
      height: 84,
    },
    {
      id: 7,
      stageNum: "STAGE 7",
      name: "Appointment",
      shortName: "7. Appt.",
      leads: 38,
      leadLabel: "38 Sched.",
      volumeVal: "€37k",
      subtext: "90% Trans.",
      transRate: "90%",
      gateColor: "#C59B4E",
      isGolden: true,
      phase: "artist",
      x: 725,
      yTop: 92,
      yBottom: 168,
      height: 76,
    },
    {
      id: 8,
      stageNum: "STAGE 8",
      name: "Performed",
      shortName: "8. Performed",
      leads: 35,
      leadLabel: "35 In Needle",
      volumeVal: "€34k",
      subtext: "92% Trans.",
      transRate: "92%",
      gateColor: "#C59B4E",
      isGolden: true,
      phase: "artist",
      x: 837,
      yTop: 95,
      yBottom: 165,
      height: 70,
    },
    {
      id: 9,
      stageNum: "STAGE 9",
      name: "Completed",
      shortName: "9. Compl.",
      leads: 32,
      leadLabel: "32 Master",
      volumeVal: "€22.4k",
      subtext: "91% Healed",
      transRate: "91%",
      gateColor: "#F3BF64",
      isGolden: true,
      isFinal: true,
      phase: "healed",
      x: 949,
      yTop: 98,
      yBottom: 162,
      height: 64,
    },
  ]

  return (
    <div className="flex min-h-screen w-full bg-[#090E12] text-[#F1F2F4] antialiased selection:bg-[#F3BF64]/20 selection:text-[#F3BF64] relative">
      {/* Studio Sidebar */}
      <StudioSidebar
        activePage="Dashboard"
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

            <div className="flex items-center gap-2.5">
              <span className="font-bold text-white text-base tracking-tight">
                Supreme Studio
              </span>
              <span className="rounded-full bg-[#302414] px-2.5 py-0.5 text-[11px] font-medium text-[#F3BF64] border border-[#F3BF64]/20 flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#29BA75] animate-pulse" />
                Ink House Berlin (HQ)
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[#2A3034] bg-[#101519] px-3 py-1.5 w-64 md:w-80">
            <svg
              className="size-4 text-[#888F96]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" x2="16.65" y1="21" y2="16.65" />
            </svg>
            <input
              className="w-full bg-transparent text-xs text-white placeholder-[#888F96] outline-none"
              placeholder="Search leads, appointments, artists..."
              type="text"
            />
            <kbd className="hidden lg:inline-flex items-center rounded border border-[#2A3034] bg-[#171D21] px-1.5 py-0.5 text-[9px] font-mono text-[#888F96]">
              ⌘K
            </kbd>
          </div>

          {/* User actions */}
          <div className="flex items-center gap-2.5">
            <button
              aria-label="Customize Widget"
              className="hidden md:flex items-center gap-2 rounded-xl border border-[#2A3034] bg-[#101519] px-3 py-1.5 text-xs font-semibold text-[#B4B9BF] hover:text-white hover:border-[#52575B] transition-all"
              onClick={() => setActiveModal("customize")}
              type="button"
            >
              <svg
                className="size-3.5"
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
              <span>Customize Widget</span>
            </button>

            <button
              aria-label="Notifications"
              className="relative flex size-9 items-center justify-center rounded-lg border border-[#2A3034] bg-[#101519] text-[#B4B9BF] hover:text-white hover:border-[#52575B] transition-colors"
              onClick={() => setToast("3 new client bookings waiting")}
              type="button"
            >
              <svg
                className="size-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#E6444D] text-[9px] font-bold text-white">
                3
              </span>
            </button>

            <div className="flex items-center gap-2 pl-2 border-l border-[#2A3034]">
              <div className="flex size-8 items-center justify-center rounded-full bg-[#2B333C] text-xs font-bold text-[#F3BF64] border border-[#52575B]/40">
                SI
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">
                  Spencer Ink
                </p>
                <p className="text-[10px] text-[#888F96]">Studio Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* SUBHEADER TABS BAR: Image 1 Architecture                      */}
        {/* ───────────────────────────────────────────────────────────── */}
        <div className="border-b border-[#2A3034]/70 bg-[#0A0E12] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Section Navigation Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <button
              className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeSection === "overview"
                  ? "bg-[#171D21] text-white border border-[#52575B] shadow-sm"
                  : "text-[#888F96] hover:text-white hover:bg-[#11181C]"
              }`}
              onClick={() => setActiveSection("overview")}
              type="button"
            >
              <span>⚡ Overview</span>
            </button>

            <button
              className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeSection === "stats"
                  ? "bg-[#F3BF64] text-[#172015] font-bold shadow-md shadow-[#F3BF64]/20"
                  : "text-[#888F96] hover:text-white hover:bg-[#11181C]"
              }`}
              onClick={() => setActiveSection("stats")}
              type="button"
            >
              <svg
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path d="M18 20V10M12 20V4M6 20v-6" />
              </svg>
              <span>All Stats & Metrics</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold ${
                  activeSection === "stats"
                    ? "bg-[#172015]/20 text-[#172015]"
                    : "bg-[#2A3034] text-[#888F96]"
                }`}
              >
                Active Stack
              </span>
            </button>

            <button
              className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeSection === "map"
                  ? "bg-[#2385F4] text-white font-bold shadow-md shadow-[#2385F4]/20"
                  : "text-[#888F96] hover:text-white hover:bg-[#11181C]"
              }`}
              onClick={() => setActiveSection("map")}
              type="button"
            >
              <svg
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                <line x1="8" x2="8" y1="2" y2="18" />
                <line x1="16" x2="16" y1="6" y2="22" />
              </svg>
              <span>Studio Radar & Map</span>
              <span className="flex items-center gap-1 rounded-full bg-[#123E2D] px-1.5 py-0.2 text-[9px] font-bold text-[#29BA75]">
                <span className="size-1 rounded-full bg-[#29BA75] animate-ping" />
                10 Live
              </span>
            </button>

            <button
              className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeSection === "sales"
                  ? "bg-[#171D21] text-white border border-[#52575B] shadow-sm"
                  : "text-[#888F96] hover:text-white hover:bg-[#11181C]"
              }`}
              onClick={() => setActiveSection("sales")}
              type="button"
            >
              <span>Order & Sales</span>
            </button>

            <button
              className="flex items-center gap-1.5 rounded-xl border border-dashed border-[#2A3034] px-3 py-1.5 text-xs font-semibold text-[#888F96] hover:text-white hover:border-[#F3BF64]/50 transition-colors"
              onClick={() => setActiveModal("customize")}
              type="button"
            >
              <span>+ Add Widget</span>
            </button>
          </div>

          {/* Right Subheader Tools */}
          <div className="flex items-center gap-2">
            {/* Filter Period Dropdown */}
            <div className="relative">
              <button
                className="flex items-center gap-1.5 rounded-xl border border-[#2A3034] bg-[#0F1418] px-3 py-1.5 text-xs font-semibold text-[#B4B9BF] hover:text-white hover:border-[#52575B] transition-colors"
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                type="button"
              >
                <svg
                  className="size-3.5 text-[#888F96]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span>Filter: {filterPeriod}</span>
                <svg
                  className="size-3 text-[#888F96]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {isFilterDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-36 rounded-xl border border-[#2A3034] bg-[#0F1418] p-1 shadow-2xl z-40 animate-in fade-in zoom-in-95 duration-150">
                  {(["7 Days", "30 Days", "90 Days", "Year"] as const).map(
                    (period) => (
                      <button
                        className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          filterPeriod === period
                            ? "bg-[#302414] text-[#F3BF64] font-bold"
                            : "text-[#888F96] hover:text-white hover:bg-[#11181C]"
                        }`}
                        key={period}
                        onClick={() => {
                          setFilterPeriod(period)
                          setIsFilterDropdownOpen(false)
                          setToast(`Filtered metrics for ${period}`)
                        }}
                        type="button"
                      >
                        {period}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>

            {/* Export button */}
            <button
              className="flex items-center gap-1.5 rounded-xl bg-[#0F1418] border border-[#2A3034] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#171D21] hover:border-[#52575B] transition-colors"
              onClick={() => setToast("Exporting studio report as PDF...")}
              type="button"
            >
              <svg
                className="size-3.5 text-[#888F96]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Dashboard Main View Container */}
        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto w-full">
          {/* Section Header Title & Quick Action */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {activeSection === "overview" && "Studio Dashboard"}
                  {activeSection === "stats" && "Studio Stats & Analytics"}
                  {activeSection === "map" && "Lead Geolocation & Studio Radar"}
                  {activeSection === "sales" && "Revenue & Orders Ledger"}
                </h1>
                <span className="rounded-full bg-[#11181C] border border-[#2A3034] px-2.5 py-0.5 text-[10px] font-mono text-[#F3BF64]">
                  {filterPeriod}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#888F96] mt-0.5">
                {activeSection === "overview" &&
                  "Executive overview of your Tattoo Studio operations, bookings & analytics"}
                {activeSection === "stats" &&
                  "High-impact studio performance, revenue curves, visit heatmap, and conversion breakdown"}
                {activeSection === "map" &&
                  "Dedicated real-time client & lead positions mapped around Torstraße HQ (Berlin)"}
                {activeSection === "sales" &&
                  "Full financial breakdown, pending deposits, cleared cash, and recent transactions"}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {activeSection !== "map" && (
                <button
                  className="flex items-center gap-2 rounded-xl border border-[#2385F4]/40 bg-[#142332] px-3.5 py-2 text-xs font-semibold text-[#2385F4] hover:bg-[#1d3146] transition-all"
                  onClick={() => setActiveSection("map")}
                  type="button"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                    <line x1="8" x2="8" y1="2" y2="18" />
                    <line x1="16" x2="16" y1="6" y2="22" />
                  </svg>
                  <span>Open Radar Map</span>
                </button>
              )}

              <button
                className="flex items-center gap-2 rounded-xl bg-[#F3BF64] px-4 py-2 text-xs font-bold text-[#172015] hover:bg-[#e0ac50] transition-all shadow-md shadow-[#F3BF64]/10"
                onClick={() => setActiveModal("appointment")}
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
                <span>+ New Booking</span>
              </button>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════ */}
          {/* THE REQUESTED FIRST STACK: Exact Match to User's Image        */}
          {/* Theme: Studio Dark Canvas #090E12, Gold/Flame & Mint Accents  */}
          {/* ═════════════════════════════════════════════════════════════ */}
          {/* ═════════════════════════════════════════════════════════════ */}
          {/* THE REQUESTED FIRST STACK: Exact Match to User's Image        */}
          {/* Authentic Studio CRM Data: Ink House Berlin HQ               */}
          {/* Theme: Studio Dark Canvas #090E12, Gold/Flame & Mint Accents  */}
          {/* ═════════════════════════════════════════════════════════════ */}
          {(activeSection === "overview" || activeSection === "stats") && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* ───────────────────────────────────────────────────────── */}
              {/* TIER 1: 4 TOP KPI CARDS (Active Bookings, Studio Revenue, */}
              {/* Tattoos Inked, Lead Conversion)                           */}
              {/* ───────────────────────────────────────────────────────── */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* 1. Active Bookings */}
                <div
                  className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 flex flex-col justify-between hover:border-[#F3BF64]/50 transition-all group cursor-pointer shadow-lg"
                  onClick={() => setActiveModal("appointment")}
                >
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-[#888F96] group-hover:text-white transition-colors">
                      Active Bookings
                    </span>
                    <button
                      aria-label="Expand"
                      className="text-[#888F96] hover:text-[#F3BF64] transition-colors"
                      type="button"
                    >
                      ↗
                    </button>
                  </div>

                  <div className="flex items-end justify-between my-1">
                    <div>
                      <p className="text-3xl font-extrabold text-white tracking-tight">
                        €24,850
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#123E2D] px-2 py-0.5 text-[10px] font-bold text-[#29BA75]">
                        <span>↑ 12%</span>
                        <span className="font-normal text-[#BDE3D2]/80">
                          vs last month
                        </span>
                      </div>
                    </div>

                    {/* Rising Mini Bar Chart Graphic (Image match) */}
                    <div className="flex items-end gap-1.5 h-10 pb-1">
                      <span className="w-1.5 rounded-t-sm bg-[#F97316]/50 h-3" />
                      <span className="w-1.5 rounded-t-sm bg-[#F97316]/70 h-5" />
                      <span className="w-1.5 rounded-t-sm bg-[#F97316]/90 h-7" />
                      <span className="w-1.5 rounded-t-sm bg-[#F97316] h-9 shadow-sm" />
                    </div>
                  </div>

                  <div className="pt-3 mt-2 border-t border-[#1C2428] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#888F96] group-hover:text-[#F3BF64] transition-colors flex items-center gap-1">
                      <span>See Booking Schedule</span>
                      <span>→</span>
                    </span>
                    <span className="text-[10px] text-[#888F96] font-mono">
                      44 sessions
                    </span>
                  </div>
                </div>

                {/* 2. Studio Revenue */}
                <div
                  className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 flex flex-col justify-between hover:border-[#F3BF64]/50 transition-all group cursor-pointer shadow-lg"
                  onClick={() => setActiveModal("payments")}
                >
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-[#888F96] group-hover:text-white transition-colors">
                      Studio Revenue
                    </span>
                    <button
                      aria-label="Expand"
                      className="text-[#888F96] hover:text-[#F3BF64] transition-colors"
                      type="button"
                    >
                      ↗
                    </button>
                  </div>

                  <div className="flex items-end justify-between my-1">
                    <div>
                      <p className="text-3xl font-extrabold text-white tracking-tight">
                        €18,450
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#123E2D] px-2 py-0.5 text-[10px] font-bold text-[#29BA75]">
                        <span>↑ 9%</span>
                        <span className="font-normal text-[#BDE3D2]/80">
                          vs last month
                        </span>
                      </div>
                    </div>

                    {/* Smooth Curved Line Graphic (Image match) */}
                    <div className="w-16 h-10 flex items-center justify-center">
                      <svg
                        className="w-full h-8 overflow-visible"
                        viewBox="0 0 60 28"
                      >
                        <path
                          d="M 2 24 Q 20 28, 32 14 T 58 4"
                          fill="none"
                          stroke="#F97316"
                          strokeLinecap="round"
                          strokeWidth="2.5"
                        />
                        <circle cx="58" cy="4" fill="#F97316" r="3" />
                      </svg>
                    </div>
                  </div>

                  <div className="pt-3 mt-2 border-t border-[#1C2428] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#888F96] group-hover:text-[#F3BF64] transition-colors flex items-center gap-1">
                      <span>View Payments Breakdown</span>
                      <span>→</span>
                    </span>
                    <span className="text-[10px] text-[#29BA75] font-mono">
                      May Target 92%
                    </span>
                  </div>
                </div>

                {/* 3. Tattoos Inked */}
                <div
                  className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 flex flex-col justify-between hover:border-[#F3BF64]/50 transition-all group cursor-pointer shadow-lg"
                  onClick={() => {
                    if (onNavigate) onNavigate("/artist")
                    else setToast("Navigating to Resident Artists Portfolio")
                  }}
                >
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-[#888F96] group-hover:text-white transition-colors">
                      Tattoos Inked
                    </span>
                    <button
                      aria-label="Expand"
                      className="text-[#888F96] hover:text-[#F3BF64] transition-colors"
                      type="button"
                    >
                      ↗
                    </button>
                  </div>

                  <div className="flex items-end justify-between my-1">
                    <div>
                      <p className="text-3xl font-extrabold text-white tracking-tight">
                        348{" "}
                        <span className="text-lg font-bold text-[#888F96]">
                          Pieces
                        </span>
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#123E2D] px-2 py-0.5 text-[10px] font-bold text-[#29BA75]">
                        <span>↑ 7%</span>
                        <span className="font-normal text-[#BDE3D2]/80">
                          vs last month
                        </span>
                      </div>
                    </div>

                    {/* Circular Arc Ring Graphic (Image match) */}
                    <div className="relative size-10 flex items-center justify-center">
                      <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#2A3034"
                          strokeWidth="3.5"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#F97316"
                          strokeDasharray="72, 100"
                          strokeLinecap="round"
                          strokeWidth="3.5"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="pt-3 mt-2 border-t border-[#1C2428] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#888F96] group-hover:text-[#F3BF64] transition-colors flex items-center gap-1">
                      <span>View Artists Portfolio</span>
                      <span>→</span>
                    </span>
                    <span className="text-[10px] text-[#888F96] font-mono">
                      32 in May
                    </span>
                  </div>
                </div>

                {/* 4. Lead Conversion */}
                <div
                  className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 flex flex-col justify-between hover:border-[#F3BF64]/50 transition-all group cursor-pointer shadow-lg"
                  onClick={() => {
                    if (onNavigate) onNavigate("/leads")
                    else setToast("Navigating to Leads Pipeline")
                  }}
                >
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-[#888F96] group-hover:text-white transition-colors">
                      Lead Conversion
                    </span>
                    <button
                      aria-label="Expand"
                      className="text-[#888F96] hover:text-[#F3BF64] transition-colors"
                      type="button"
                    >
                      ↗
                    </button>
                  </div>

                  <div className="flex items-end justify-between my-1">
                    <div>
                      <p className="text-3xl font-extrabold text-white tracking-tight">
                        28.4%
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#123E2D] px-2 py-0.5 text-[10px] font-bold text-[#29BA75]">
                        <span>↑ 4.2%</span>
                        <span className="font-normal text-[#BDE3D2]/80">
                          vs last month
                        </span>
                      </div>
                    </div>

                    {/* Equalizer Soundwave Graphic (Image match) */}
                    <div className="flex items-center gap-1 h-9">
                      <span className="w-1 rounded-full bg-[#F97316] h-3.5" />
                      <span className="w-1 rounded-full bg-[#F97316] h-6" />
                      <span className="w-1 rounded-full bg-[#F97316] h-9" />
                      <span className="w-1 rounded-full bg-[#F97316] h-5" />
                      <span className="w-1 rounded-full bg-[#F97316] h-2.5" />
                    </div>
                  </div>

                  <div className="pt-3 mt-2 border-t border-[#1C2428] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#888F96] group-hover:text-[#F3BF64] transition-colors flex items-center gap-1">
                      <span>Go to Leads Inbox</span>
                      <span>→</span>
                    </span>
                    <span className="text-[10px] text-[#888F96] font-mono">
                      103 / 364
                    </span>
                  </div>
                </div>
              </div>

              {/* ───────────────────────────────────────────────────────── */}
              {/* TIER 2: 9-STAGE VOLUMETRIC FUNNEL TOPOLOGY & STAGE GATES */}
              {/* (Replaces Studio Performance & Booking Revenue Analytics)  */}
              {/* ───────────────────────────────────────────────────────── */}
              <div className="space-y-4">
                {/* 1. TOP METRICS ROW: Conversion Rate, Avg Response Time, Total Conversations */}
                <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5 sm:p-6 shadow-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1C2428]">
                    {/* Metric 1: Conversion rate */}
                    <div className="sm:pr-6">
                      <p className="text-xs font-semibold text-[#888F96] tracking-wide">
                        Conversion rate
                      </p>
                      <div className="mt-2.5 flex items-baseline gap-1">
                        <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                          60
                        </span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-[#888F96]">
                          %
                        </span>
                      </div>
                    </div>

                    {/* Metric 2: Avg response time */}
                    <div className="pt-4 sm:pt-0 sm:px-6">
                      <p className="text-xs font-semibold text-[#888F96] tracking-wide">
                        Avg response time
                      </p>
                      <div className="mt-2.5 flex items-baseline gap-2">
                        <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                          2.3
                        </span>
                        <span className="text-base sm:text-lg font-bold text-[#888F96]">
                          min
                        </span>
                      </div>
                    </div>

                    {/* Metric 3: Total conversations */}
                    <div className="pt-4 sm:pt-0 sm:pl-6">
                      <p className="text-xs font-semibold text-[#888F96] tracking-wide">
                        Total conversations
                      </p>
                      <div className="mt-2.5 flex items-baseline gap-6 sm:gap-8">
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                            50
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-[#888F96]">
                            active
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                            20
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-[#888F96]">
                            new
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2 & 3. 9-STAGE PIPELINE CARDS & VOLUMETRIC FUNNEL TOPOLOGY (100% Synchronized Alignment) */}
                <div className="overflow-x-auto custom-scrollbar pb-1">
                  <div className="min-w-[960px] space-y-3.5">
                    {/* 9-STAGE PIPELINE CARDS (Grid 9-cols matching funnel gates) */}
                    <div className="grid grid-cols-9 gap-2.5">
                      {FUNNEL_STAGES.map((stage) => {
                        const isSelected = selectedFunnelStage === stage.id
                        const isHovered = hoveredFunnelGate === stage.id

                        return (
                          <div
                            className={`group relative rounded-xl p-3 sm:p-3.5 flex flex-col justify-between cursor-pointer transition-all duration-200 ${
                              stage.isFinal
                                ? "border border-[#F3BF64] bg-[#1A160F] shadow-lg shadow-[#F3BF64]/15 hover:border-[#F3BF64] ring-1 ring-[#F3BF64]/40"
                                : isSelected || isHovered
                                  ? "border border-[#F3BF64] bg-[#161E22] shadow-md shadow-[#F3BF64]/10"
                                  : "border border-[#2A3034] bg-[#11181C] hover:border-[#52575B] hover:bg-[#151C21]"
                            }`}
                            key={stage.id}
                            onClick={() => {
                              setSelectedFunnelStage(
                                isSelected ? null : stage.id,
                              )
                              setToast(
                                `${stage.stageNum}: ${stage.name} · ${stage.leadLabel} (${stage.volumeVal}) · ${stage.subtext}`,
                              )
                            }}
                            onMouseEnter={() => setHoveredFunnelGate(stage.id)}
                            onMouseLeave={() => setHoveredFunnelGate(null)}
                          >
                            <div>
                              <span
                                className={`text-[9px] uppercase font-bold tracking-wider block ${
                                  stage.isFinal
                                    ? "text-[#F3BF64]"
                                    : "text-[#888F96]"
                                }`}
                              >
                                {stage.stageNum}
                              </span>
                              <h4
                                className={`text-xs sm:text-[13px] font-bold mt-1.5 truncate ${
                                  stage.isFinal
                                    ? "text-[#F3BF64]"
                                    : "text-white"
                                }`}
                              >
                                {stage.name}
                              </h4>
                              <p
                                className={`text-sm sm:text-base font-extrabold mt-1 tracking-tight ${
                                  stage.isFinal
                                    ? "text-[#F3BF64]"
                                    : stage.id === 1
                                      ? "text-[#F3BF64]"
                                      : "text-[#F1F2F4]"
                                }`}
                              >
                                {stage.leadLabel}
                              </p>
                            </div>

                            <div className="mt-3 pt-2 border-t border-[#1C2428] flex items-center justify-between">
                              <span
                                className={`text-[10px] font-medium ${
                                  stage.isFinal
                                    ? "text-[#F3BF64] font-semibold"
                                    : "text-[#888F96]"
                                }`}
                              >
                                {stage.subtext}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* VOLUMETRIC FUNNEL TOPOLOGY & STAGE GATES CARD */}
                    <div className="rounded-2xl border border-[#2A3034] bg-[#0A0E11] shadow-xl relative overflow-hidden">
                      {/* Header */}
                      <div className="px-5 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2428]">
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F1F2F4]">
                            9-Stage Volumetric Funnel Topology &amp; Stage Gates
                          </h3>
                          <span className="hidden sm:inline-flex rounded-full bg-[#123E2D] px-2 py-0.5 text-[10px] font-bold text-[#29BA75]">
                            Live Telemetry
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-[#888F96]">
                          <span className="hidden md:inline font-mono text-[11px] text-[#B4B9BF]">
                            142 Leads Inflow → 32 Master Inked
                          </span>
                          <button
                            aria-label="Refresh telemetry"
                            className="flex size-7 items-center justify-center rounded-lg border border-[#2A3034] bg-[#11181C] text-xs text-[#888F96] hover:text-white hover:border-[#52575B] transition-colors"
                            onClick={() => {
                              setSelectedFunnelStage(null)
                              setToast(
                                "Funnel stage gates telemetry refreshed · All 9 nodes synchronized",
                              )
                            }}
                            type="button"
                          >
                            ↻
                          </button>
                        </div>
                      </div>

                      {/* Active Selected Stage Telemetry HUD Bar (Appears when interacting) */}
                      {selectedFunnelStage !== null &&
                        (() => {
                          const activeStage = FUNNEL_STAGES.find(
                            (s) => s.id === selectedFunnelStage,
                          )
                          if (!activeStage) return null
                          return (
                            <div className="mx-5 sm:mx-6 my-2.5 px-3.5 py-2 rounded-xl bg-[#11181C] border border-[#2A3034] flex flex-wrap items-center justify-between text-xs text-[#888F96] gap-2 animate-in fade-in duration-150">
                              <div className="flex items-center gap-2.5">
                                <span className="size-2 rounded-full bg-[#29BA75] animate-pulse" />
                                <span className="font-bold text-white">
                                  {activeStage.stageNum}: {activeStage.name}
                                </span>
                                <span className="text-[#52575B]">·</span>
                                <span className="text-[#F3BF64] font-bold">
                                  {activeStage.leadLabel}
                                </span>
                                <span className="text-[#52575B]">·</span>
                                <span className="font-mono text-white">
                                  {activeStage.volumeVal} Est. Pipeline Value
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span>
                                  Transition Rate:{" "}
                                  <strong className="text-[#29BA75]">
                                    {activeStage.transRate}
                                  </strong>
                                </span>
                                {activeStage.dropLabel && (
                                  <span>
                                    Drop-off:{" "}
                                    <strong className="text-[#E6444D]">
                                      {activeStage.dropLabel}
                                    </strong>
                                  </span>
                                )}
                                <button
                                  className="ml-1 text-[11px] text-[#888F96] hover:text-white"
                                  onClick={() => setSelectedFunnelStage(null)}
                                  type="button"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          )
                        })()}

                      {/* Volumetric Funnel Canvas (SVG - Edge to Edge perfectly matching the 9 cards above) */}
                      <div className="relative pt-6 pb-2 w-full">
                        <svg
                          className="w-full h-auto select-none"
                          fill="none"
                          viewBox="0 0 1000 250"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <defs>
                            {/* Mesh 1-2 Gradient */}
                            <linearGradient
                              id="meshGrad1"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#222C36"
                                stopOpacity="0.85"
                              />
                              <stop
                                offset="100%"
                                stopColor="#1B232C"
                                stopOpacity="0.75"
                              />
                            </linearGradient>
                            {/* Mesh 2-3 Gradient */}
                            <linearGradient
                              id="meshGrad2"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#1B232C"
                                stopOpacity="0.75"
                              />
                              <stop
                                offset="100%"
                                stopColor="#161E26"
                                stopOpacity="0.65"
                              />
                            </linearGradient>
                            {/* Mesh 3-4 Gradient */}
                            <linearGradient
                              id="meshGrad3"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#161E26"
                                stopOpacity="0.65"
                              />
                              <stop
                                offset="100%"
                                stopColor="#131A21"
                                stopOpacity="0.6"
                              />
                            </linearGradient>
                            {/* Mesh 4-5 Gradient */}
                            <linearGradient
                              id="meshGrad4"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#131A21"
                                stopOpacity="0.6"
                              />
                              <stop
                                offset="100%"
                                stopColor="#11171C"
                                stopOpacity="0.55"
                              />
                            </linearGradient>
                            {/* Mesh 5-6 Gradient */}
                            <linearGradient
                              id="meshGrad5"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#11171C"
                                stopOpacity="0.55"
                              />
                              <stop
                                offset="100%"
                                stopColor="#1C1F22"
                                stopOpacity="0.55"
                              />
                            </linearGradient>
                            {/* Mesh 6-7 Gold Warm Gradient */}
                            <linearGradient
                              id="meshGradGold6"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#4A371B"
                                stopOpacity="0.55"
                              />
                              <stop
                                offset="100%"
                                stopColor="#5E451E"
                                stopOpacity="0.6"
                              />
                            </linearGradient>
                            {/* Mesh 7-8 Gold Warm Gradient */}
                            <linearGradient
                              id="meshGradGold7"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#5E451E"
                                stopOpacity="0.6"
                              />
                              <stop
                                offset="100%"
                                stopColor="#7E5C25"
                                stopOpacity="0.68"
                              />
                            </linearGradient>
                            {/* Mesh 8-9 Radiant Gold Masterpiece Gradient */}
                            <linearGradient
                              id="meshGradGold8"
                              x1="0"
                              x2="1"
                              y1="0"
                              y2="0"
                            >
                              <stop
                                offset="0%"
                                stopColor="#7E5C25"
                                stopOpacity="0.68"
                              />
                              <stop
                                offset="100%"
                                stopColor="#D4A346"
                                stopOpacity="0.82"
                              />
                            </linearGradient>

                            {/* Gold Glow Filter */}
                            <filter
                              height="200%"
                              id="goldGlowFinal"
                              width="200%"
                              x="-50%"
                              y="-50%"
                            >
                              <feDropShadow
                                dx="0"
                                dy="0"
                                floodColor="#F3BF64"
                                floodOpacity="0.8"
                                stdDeviation="5"
                              />
                            </filter>
                          </defs>

                          {/* ── Volumetric Mesh Segments between Gates ── */}
                          {/* Segment 1 -> 2 */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGrad1)"
                            onClick={() => {
                              setSelectedFunnelStage(1)
                              setToast(
                                "Stage 1 Inquiry → Stage 2 Contact: 69% transition, 31% drop-off",
                              )
                            }}
                            points="51,65 163,70 163,190 51,195"
                            stroke="#2A3540"
                            strokeWidth="1"
                          />

                          {/* Segment 2 -> 3 */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGrad2)"
                            onClick={() => {
                              setSelectedFunnelStage(2)
                              setToast(
                                "Stage 2 Contact → Stage 3 Consultation: 75% transition",
                              )
                            }}
                            points="163,70 275,75 275,185 163,190"
                            stroke="#252F38"
                            strokeWidth="1"
                          />

                          {/* Segment 3 -> 4 */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGrad3)"
                            onClick={() => {
                              setSelectedFunnelStage(3)
                              setToast(
                                "Stage 3 Consultation → Stage 4 Design & Quote: 76% transition, 24% drop-off",
                              )
                            }}
                            points="275,75 388,80 388,180 275,185"
                            stroke="#212A32"
                            strokeWidth="1"
                          />

                          {/* Segment 4 -> 5 */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGrad4)"
                            onClick={() => {
                              setSelectedFunnelStage(4)
                              setToast(
                                "Stage 4 Design & Quote → Stage 5 Contract: 86% transition",
                              )
                            }}
                            points="388,80 500,84 500,176 388,180"
                            stroke="#1C242A"
                            strokeWidth="1"
                          />

                          {/* Segment 5 -> 6 */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGrad5)"
                            onClick={() => {
                              setSelectedFunnelStage(5)
                              setToast(
                                "Stage 5 Contract → Stage 6 Artist Roster: 87% transition, -8% rescheduled",
                              )
                            }}
                            points="500,84 612,88 612,172 500,176"
                            stroke="#2E281F"
                            strokeWidth="1"
                          />

                          {/* Segment 6 -> 7 (Artist Roster Assigned - Warm Gold) */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGradGold6)"
                            onClick={() => {
                              setSelectedFunnelStage(6)
                              setToast(
                                "Stage 6 Artist → Stage 7 Appointment: 90% transition",
                              )
                            }}
                            points="612,88 725,92 725,168 612,172"
                            stroke="#7A5D2A"
                            strokeWidth="1"
                          />

                          {/* Segment 7 -> 8 */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGradGold7)"
                            onClick={() => {
                              setSelectedFunnelStage(7)
                              setToast(
                                "Stage 7 Appointment → Stage 8 Performed In Needle: 92% transition",
                              )
                            }}
                            points="725,92 837,95 837,165 725,168"
                            stroke="#9C7532"
                            strokeWidth="1"
                          />

                          {/* Segment 8 -> 9 (Healed Masterpiece - Radiant Gold) */}
                          <polygon
                            className="transition-opacity hover:opacity-90 cursor-pointer"
                            fill="url(#meshGradGold8)"
                            onClick={() => {
                              setSelectedFunnelStage(9)
                              setToast(
                                "Stage 8 Performed → Stage 9 Completed Masterpiece: 91% Healed",
                              )
                            }}
                            points="837,95 949,98 949,162 837,165"
                            stroke="#F3BF64"
                            strokeWidth="1.2"
                          />

                          {/* ── Drop-off Annotations with Curved Dotted Arrows ── */}
                          {/* Drop-off 1: 31% drop (between 1 & 2) */}
                          <g
                            className="cursor-pointer"
                            onClick={() =>
                              setToast(
                                "Drop-off after Inquiry: 31% uncontacted leads",
                              )
                            }
                          >
                            <path
                              d="M 107 193 C 107 218, 126 226, 150 226"
                              fill="none"
                              stroke="#52575B"
                              strokeDasharray="2 3"
                              strokeWidth="1.2"
                            />
                            <circle cx="107" cy="193" fill="#52575B" r="2" />
                            <text
                              fill="#888F96"
                              fontFamily="monospace"
                              fontSize="9.5"
                              fontWeight="600"
                              x="154"
                              y="229"
                            >
                              31% drop
                            </text>
                          </g>

                          {/* Drop-off 2: 24% drop (between 3 & 4) */}
                          <g
                            className="cursor-pointer"
                            onClick={() =>
                              setToast(
                                "Drop-off after Consult: 24% pending custom artwork revision",
                              )
                            }
                          >
                            <path
                              d="M 331 183 C 331 208, 350 216, 374 216"
                              fill="none"
                              stroke="#52575B"
                              strokeDasharray="2 3"
                              strokeWidth="1.2"
                            />
                            <circle cx="331" cy="183" fill="#52575B" r="2" />
                            <text
                              fill="#888F96"
                              fontFamily="monospace"
                              fontSize="9.5"
                              fontWeight="600"
                              x="378"
                              y="219"
                            >
                              24% drop
                            </text>
                          </g>

                          {/* Drop-off 3: -8% resched. (between 5 & 6) */}
                          <g
                            className="cursor-pointer"
                            onClick={() =>
                              setToast(
                                "Contract to Artist stage: -8% client rescheduled dates",
                              )
                            }
                          >
                            <path
                              d="M 556 174 C 556 199, 574 207, 598 207"
                              fill="none"
                              stroke="#52575B"
                              strokeDasharray="2 3"
                              strokeWidth="1.2"
                            />
                            <circle cx="556" cy="174" fill="#52575B" r="2" />
                            <text
                              fill="#888F96"
                              fontFamily="monospace"
                              fontSize="9.5"
                              fontWeight="600"
                              x="602"
                              y="210"
                            >
                              -8% resched.
                            </text>
                          </g>

                          {/* ── 9 Stage Gate Vertical Capsule Markers ── */}
                          {FUNNEL_STAGES.map((gate) => {
                            const isSelected = selectedFunnelStage === gate.id
                            const isHovered = hoveredFunnelGate === gate.id
                            const isActive = isSelected || isHovered
                            const centerY = 130

                            return (
                              <g
                                className="cursor-pointer group"
                                key={gate.id}
                                onClick={() => {
                                  setSelectedFunnelStage(
                                    isSelected ? null : gate.id,
                                  )
                                  setToast(
                                    `${gate.stageNum}: ${gate.name} (${gate.leadLabel} · ${gate.volumeVal}) · ${gate.transRate} transition`,
                                  )
                                }}
                                onMouseEnter={() =>
                                  setHoveredFunnelGate(gate.id)
                                }
                                onMouseLeave={() => setHoveredFunnelGate(null)}
                              >
                                {/* Gate Labels Above */}
                                <text
                                  className="transition-colors"
                                  fill={
                                    gate.isFinal
                                      ? "#F3BF64"
                                      : isActive
                                        ? "#F3BF64"
                                        : "#F1F2F4"
                                  }
                                  fontSize="10"
                                  fontWeight="700"
                                  textAnchor="middle"
                                  x={gate.x}
                                  y={gate.yTop - 18}
                                >
                                  {gate.shortName}
                                </text>
                                <text
                                  fill={isActive ? "#F1F2F4" : "#888F96"}
                                  fontFamily="monospace"
                                  fontSize="8.5"
                                  textAnchor="middle"
                                  x={gate.x}
                                  y={gate.yTop - 6}
                                >
                                  ({gate.volumeVal})
                                </text>

                                {/* Capsule Outer Track */}
                                <rect
                                  fill="#0B1014"
                                  height={gate.yBottom - gate.yTop}
                                  rx="4"
                                  stroke={
                                    gate.isFinal
                                      ? "#F3BF64"
                                      : isActive
                                        ? "#F3BF64"
                                        : gate.gateColor
                                  }
                                  strokeWidth={
                                    gate.isFinal ? "2" : isActive ? "2" : "1.8"
                                  }
                                  width="8"
                                  x={gate.x - 4}
                                  y={gate.yTop}
                                />

                                {/* Center Dotted Guide Wire */}
                                <line
                                  stroke={gate.isGolden ? "#8A6D3B" : "#2A3034"}
                                  strokeDasharray="2 2"
                                  strokeWidth="1"
                                  x1={gate.x}
                                  x2={gate.x}
                                  y1={gate.yTop + 5}
                                  y2={gate.yBottom - 5}
                                />

                                {/* Slider Handle in Center */}
                                {gate.isFinal ? (
                                  <circle
                                    cx={gate.x}
                                    cy={centerY}
                                    fill="#FFFFFF"
                                    filter="url(#goldGlowFinal)"
                                    r="5.5"
                                    stroke="#F3BF64"
                                    strokeWidth="2.5"
                                  />
                                ) : (
                                  <circle
                                    cx={gate.x}
                                    cy={centerY}
                                    fill={gate.isGolden ? "#1A160F" : "#11181C"}
                                    r="4"
                                    stroke={
                                      gate.isGolden
                                        ? "#F3BF64"
                                        : isActive
                                          ? "#F3BF64"
                                          : "#888F96"
                                    }
                                    strokeWidth="1.8"
                                  />
                                )}
                              </g>
                            )
                          })}
                        </svg>
                      </div>

                      {/* 4. Bottom Legend Row */}
                      <div className="px-5 sm:px-6 py-3.5 border-t border-[#1C2428] flex flex-wrap items-center justify-between gap-4 text-xs text-[#888F96]">
                        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                          <div className="flex items-center gap-2">
                            <span className="size-3 rounded-sm bg-[#2D3A4B] border border-[#3E4F63]" />
                            <span className="text-[#B4B9BF]">
                              Lead Discovery &amp; Intake
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="size-3 rounded-sm bg-[#354955] border border-[#496575]" />
                            <span className="text-[#B4B9BF]">
                              Creative Brief &amp; Quote
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="size-3 rounded-sm bg-[#8C6D39] border border-[#B08945]" />
                            <span className="text-[#B4B9BF]">
                              Artist Roster Assigned
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="size-3 rounded-sm bg-[#F3BF64] shadow-sm shadow-[#F3BF64]/40" />
                            <span className="text-[#F3BF64] font-semibold">
                              Healed Tattoo Masterpiece
                            </span>
                          </div>
                        </div>

                        <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono text-[#888F96]">
                          <span>Stage Gates: 9 Nodes Synchronized</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ───────────────────────────────────────────────────────── */}
              {/* SALES MONITOR: GERMANY REGIONAL PERFORMANCE & MAP         */}
              {/* (Positioned directly down 9-Stage Volumetric Funnel)       */}
              {/* ───────────────────────────────────────────────────────── */}
              <GermanySalesMonitor
                onSelectCity={(city) =>
                  setToast(`Selected ${city} regional sales telemetry`)
                }
              />

              {/* ───────────────────────────────────────────────────────── */}
              {/* TIER 3: BOTTOM ROW (Studio Inquiries Heatmap + Total      */}
              {/* Client Inquiries Donut with Social & Walk-In Breakdown)   */}
              {/* ───────────────────────────────────────────────────────── */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* 1. Studio Inquiries & Walk-ins by Time Heatmap Matrix (Col 8 / 65%) */}
                <div className="lg:col-span-8 rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 flex flex-col justify-between shadow-xl">
                  <div>
                    {/* Header with Title + Intensity Gradient Legend */}
                    <div className="flex flex-wrap items-center justify-between pb-4 border-b border-[#1C2428] gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          Studio Inquiries &amp; Walk-ins by Time
                        </span>
                        <button
                          aria-label="Expand"
                          className="text-xs text-[#888F96] hover:text-white"
                          type="button"
                        >
                          ↗
                        </button>
                      </div>

                      {/* Legend Bar: 0 to 150+ Inquiries */}
                      <div className="flex items-center gap-2 text-[10px] text-[#888F96]">
                        <span>0</span>
                        <div className="h-2 w-24 rounded-full bg-gradient-to-r from-[#2A3034] via-[#D95F1E] to-[#F97316]" />
                        <span className="font-mono text-[#F97316] font-semibold">
                          150+ Inquiries
                        </span>
                      </div>
                    </div>

                    {/* Heatmap Grid Table */}
                    <div className="mt-5 space-y-3.5">
                      {/* Day Header row */}
                      <div className="grid grid-cols-12 gap-2 text-center text-xs font-semibold text-[#888F96]">
                        <div className="col-span-3 text-left pl-1">
                          Studio Shift
                        </div>
                        <div className="col-span-1">Mon</div>
                        <div className="col-span-1">Tue</div>
                        <div className="col-span-1">Wed</div>
                        <div className="col-span-1">Thu</div>
                        <div className="col-span-1">Fri</div>
                        <div className="col-span-1">Sat</div>
                        <div className="col-span-1">Sun</div>
                        <div className="col-span-2 text-right pr-1">Total</div>
                      </div>

                      {/* Row 1: 10 AM – 2 PM (Morning Flash & Prep) */}
                      <div className="grid grid-cols-12 gap-2 items-center text-xs">
                        <span className="col-span-3 text-[#888F96] text-[11px] font-mono">
                          10 AM – 2 PM
                        </span>
                        {/* Mon */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/50 shadow-sm hover:scale-105 transition-all cursor-pointer"
                          title="Monday Morning Flash: 34 Inquiries"
                        />
                        {/* Tue */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Wed */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Thu */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Fri */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Sat */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316] shadow-sm hover:scale-105 transition-all cursor-pointer"
                          title="Saturday Morning Rush: 88 Inquiries"
                        />
                        {/* Sun */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Total */}
                        <span className="col-span-2 text-right text-[11px] font-mono font-semibold text-white pr-1">
                          338
                        </span>
                      </div>

                      {/* Row 2: 2 PM – 6 PM (Afternoon Realism & Custom Sessions) */}
                      <div className="grid grid-cols-12 gap-2 items-center text-xs">
                        <span className="col-span-3 text-[#888F96] text-[11px] font-mono">
                          2 PM – 6 PM
                        </span>
                        {/* Mon */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316] hover:scale-105 transition-all cursor-pointer"
                          title="Monday Afternoon: 56 Inquiries"
                        />
                        {/* Tue */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/65 hover:scale-105 transition-all cursor-pointer"
                          title="Tuesday Afternoon: 48 Inquiries"
                        />
                        {/* Wed */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316] hover:scale-105 transition-all cursor-pointer"
                          title="Wednesday Afternoon: 62 Inquiries"
                        />
                        {/* Thu */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/40 hover:scale-105 transition-all cursor-pointer"
                          title="Thursday Afternoon: 54 Inquiries"
                        />
                        {/* Fri */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/30 hover:scale-105 transition-all cursor-pointer"
                          title="Friday Afternoon: 94 Inquiries"
                        />
                        {/* Sat */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/75 hover:scale-105 transition-all cursor-pointer"
                          title="Saturday Peak Day: 112 Inquiries"
                        />
                        {/* Sun */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316] hover:scale-105 transition-all cursor-pointer"
                          title="Sunday Afternoon: 98 Inquiries"
                        />
                        {/* Total */}
                        <span className="col-span-2 text-right text-[11px] font-mono font-semibold text-white pr-1">
                          524
                        </span>
                      </div>

                      {/* Row 3: 6 PM – 10 PM (Evening Walk-ins & Consultations) */}
                      <div className="grid grid-cols-12 gap-2 items-center text-xs">
                        <span className="col-span-3 text-[#888F96] text-[11px] font-mono">
                          6 PM – 10 PM
                        </span>
                        {/* Mon */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/40 hover:scale-105 transition-all cursor-pointer"
                          title="Monday Evening: 42 Inquiries"
                        />
                        {/* Tue */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/65 hover:scale-105 transition-all cursor-pointer"
                          title="Tuesday Evening: 38 Inquiries"
                        />
                        {/* Wed */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Thu */}
                        <div className="col-span-1 h-7 rounded-lg bg-transparent" />
                        {/* Fri */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316] hover:scale-105 transition-all cursor-pointer"
                          title="Friday Peak Walk-in Night: 108 Inquiries"
                        />
                        {/* Sat */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/40 hover:scale-105 transition-all cursor-pointer"
                          title="Saturday Evening: 96 Inquiries"
                        />
                        {/* Sun */}
                        <div
                          className="col-span-1 h-7 rounded-lg bg-[#F97316]/75 hover:scale-105 transition-all cursor-pointer"
                          title="Sunday Evening: 40 Inquiries"
                        />
                        {/* Total */}
                        <span className="col-span-2 text-right text-[11px] font-mono font-semibold text-white pr-1">
                          419
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-[#1C2428] flex items-center justify-between text-xs text-[#888F96]">
                    <span>
                      Peak Studio Traffic:{" "}
                      <strong className="text-white">
                        Friday 6 PM – 10 PM &amp; Saturday Afternoons
                      </strong>
                    </span>
                    <button
                      className="text-[#F3BF64] hover:underline"
                      onClick={() =>
                        setToast("Shift hours filtered for Berlin HQ")
                      }
                      type="button"
                    >
                      Filter Studio Slots →
                    </button>
                  </div>
                </div>

                {/* 2. Total Client Inquiries (Col 4 / 35%) with Donut Chart and Channel Breakdown */}
                <div className="lg:col-span-4 rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 flex flex-col justify-between shadow-xl">
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#888F96]">
                        Total Client Inquiries
                      </span>
                      <button
                        aria-label="Expand"
                        className="text-xs text-[#888F96] hover:text-[#F3BF64]"
                        onClick={() => {
                          if (onNavigate) onNavigate("/leads")
                        }}
                        type="button"
                      >
                        ↗
                      </button>
                    </div>

                    {/* Big Value + Badge */}
                    <div className="flex items-baseline gap-2.5">
                      <p className="text-3xl font-extrabold text-white tracking-tight">
                        1,280{" "}
                        <span className="text-sm font-semibold text-[#888F96]">
                          Leads
                        </span>
                      </p>
                      <span className="inline-flex items-center rounded-md bg-[#123E2D] px-2 py-0.5 text-[10px] font-bold text-[#29BA75]">
                        ↑ 14.5%
                      </span>
                    </div>

                    {/* Donut Ring Chart + Metrics Legend (Exact match to image) */}
                    <div className="flex items-center justify-between gap-4 my-6">
                      {/* Donut Chart */}
                      <div className="relative size-28 shrink-0 flex items-center justify-center">
                        <svg
                          className="size-full -rotate-90"
                          viewBox="0 0 36 36"
                        >
                          {/* Background ring (Website & Walk-ins 35%) */}
                          <circle
                            cx="18"
                            cy="18"
                            fill="transparent"
                            r="15.9155"
                            stroke="#3A2416"
                            strokeWidth="4"
                          />
                          {/* Active Flame Arc (Instagram DMs & Social 65%) */}
                          <circle
                            cx="18"
                            cy="18"
                            fill="transparent"
                            r="15.9155"
                            stroke="#F97316"
                            strokeDasharray="65 35"
                            strokeDashoffset="0"
                            strokeLinecap="round"
                            strokeWidth="4"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xs font-extrabold text-white">
                            65%
                          </span>
                          <span className="text-[9px] text-[#888F96]">
                            Social
                          </span>
                        </div>
                      </div>

                      {/* Legend on right */}
                      <div className="space-y-3 flex-1 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="size-2.5 rounded-full bg-[#F97316]" />
                            <span className="text-[#888F96] font-medium">
                              Instagram &amp; Social
                            </span>
                          </div>
                          <span className="font-mono font-bold text-white">
                            832
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="size-2.5 rounded-full bg-[#D4956B]" />
                            <span className="text-[#888F96] font-medium">
                              Website &amp; Walk-ins
                            </span>
                          </div>
                          <span className="font-mono font-bold text-white">
                            448
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-3 border-t border-[#1C2428] flex items-center justify-between text-[11px] text-[#888F96]">
                    <span
                      className="hover:text-white cursor-pointer transition-colors"
                      onClick={() =>
                        setToast(
                          "Direct Instagram Ad campaigns: 580 | Organic: 252",
                        )
                      }
                    >
                      Instagram Ads vs Walk-ins
                    </span>
                    <span className="text-[10px] text-[#29BA75]">
                      Updated live
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═════════════════════════════════════════════════════════════ */}
          {/* SECTION 2: MAP SECTION (Dedicated Radar & Geo Command)        */}
          {/* ═════════════════════════════════════════════════════════════ */}
          <div
            className={`space-y-4 animate-in fade-in duration-200 ${
              activeSection === "map" || activeSection === "overview"
                ? "block"
                : "hidden"
            }`}
          >
            {/* If in Overview mode, show a sleek banner to jump into full dedicated map */}
            {activeSection === "overview" && (
              <div className="flex items-center justify-between p-4 rounded-2xl border border-[#F3BF64]/30 bg-gradient-to-r from-[#302414] via-[#171D21] to-[#0F1418]">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#F3BF64] text-[#172015] font-bold shadow-lg shadow-[#F3BF64]/20">
                    <svg
                      className="size-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                      <line x1="8" x2="8" y1="2" y2="18" />
                      <line x1="16" x2="16" y1="6" y2="22" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Live Geolocation & Studio Radar
                    </h3>
                    <p className="text-xs text-[#B4B9BF]">
                      10 active leads tracked in Berlin radius · Closest client
                      is 0.4 km away
                    </p>
                  </div>
                </div>
                <button
                  className="rounded-xl bg-[#F3BF64] px-4 py-2 text-xs font-bold text-[#172015] hover:bg-[#e0ac50] transition-all flex items-center gap-1.5"
                  onClick={() => setActiveSection("map")}
                  type="button"
                >
                  <span>Switch to Dedicated Full Map View</span>
                  <span>→</span>
                </button>
              </div>
            )}

            {/* RADAR COMMAND STATS STRIP (Shown prominently in Map Section) */}
            {activeSection === "map" && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="p-3.5 rounded-2xl border border-[#2A3034] bg-[#0F1418] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#888F96] font-semibold uppercase tracking-wider">
                      Mapped Active Leads
                    </p>
                    <p className="text-xl font-bold text-white mt-0.5">
                      {filteredMapLeads.length} Clients
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#2385F4]/10 text-[#2385F4] border border-[#2385F4]/20">
                    📍
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#2A3034] bg-[#0F1418] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#888F96] font-semibold uppercase tracking-wider">
                      Closest Lead
                    </p>
                    <p className="text-xl font-bold text-[#29BA75] mt-0.5">
                      0.4 km (Mitte)
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#29BA75]/10 text-[#29BA75] border border-[#29BA75]/20">
                    ⚡
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#2A3034] bg-[#0F1418] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#888F96] font-semibold uppercase tracking-wider">
                      Radar Radius
                    </p>
                    <p className="text-xl font-bold text-[#F3BF64] mt-0.5">
                      {radarRadiusKm} km Coverage
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#F3BF64]/10 text-[#F3BF64] border border-[#F3BF64]/20">
                    📡
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#2A3034] bg-[#0F1418] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#888F96] font-semibold uppercase tracking-wider">
                      Pipeline in Radius
                    </p>
                    <p className="text-xl font-bold text-white mt-0.5">
                      €8,120
                    </p>
                  </div>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#A855F7]/10 text-[#A855F7] border border-[#A855F7]/20">
                    €
                  </span>
                </div>
              </div>
            )}

            {/* FULL MAP CARD CONTAINER */}
            {/* FULL-BLEED DELIVERY TRACKING & MAP CANVAS (Matching Reference Mockup) */}
            <div
              className={`${
                isMapFullscreen
                  ? "fixed inset-0 z-50 bg-[#F7F8FA] w-screen h-screen overflow-hidden p-3 sm:p-5 flex flex-col"
                  : "rounded-[32px] border border-[#2A3034]/80 bg-[#F7F8FA] overflow-hidden shadow-2xl relative " +
                    (activeSection === "map"
                      ? "h-[calc(100vh-140px)] min-h-[720px]"
                      : "h-[580px]")
              }`}
            >
              {/* Full-Bleed Map Canvas */}
              <div className="size-full absolute inset-0 z-0 bg-[#F7F8FA]">
                <div className="size-full" ref={mapContainerRef} />
              </div>

              {/* ───────────────────────────────────────────────────────────── */}
              {/* FLOATING LEFT CARD: Delivery & Lead Tracking                  */}
              {/* ───────────────────────────────────────────────────────────── */}
              <div className="absolute top-4 sm:top-6 left-4 sm:left-6 bottom-4 sm:bottom-6 w-[340px] sm:w-[380px] lg:w-[410px] bg-[#161B20]/95 backdrop-blur-2xl rounded-[28px] p-4 sm:p-5 text-white flex flex-col z-20 shadow-2xl border border-[#2A3034]/70 overflow-hidden">
                {/* Header with Title and Stage Filter */}
                <div className="flex items-center justify-between pb-3.5 border-b border-[#2A3034]/70 shrink-0">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                      <span>Lead Radar Tracking</span>
                      <span className="size-2 rounded-full bg-[#29BA75] animate-pulse" />
                    </h2>
                    <p className="text-[10px] text-[#888F96] mt-0.5">
                      Live tattoo client consultations & pipeline to Berlin HQ
                    </p>
                  </div>

                  {/* Stage Filter Chips */}
                  <div className="flex items-center rounded-xl bg-[#0F1418] p-0.5 border border-[#2A3034]/80 text-[10px]">
                    {(["All", "Consult", "Deposit", "Confirmed"] as const).map(
                      (filter) => (
                        <button
                          key={filter}
                          className={`px-2 py-1 rounded-lg font-semibold transition-all ${
                            leadStageFilter === filter
                              ? "bg-[#851C21] text-white shadow-md font-bold"
                              : "text-[#888F96] hover:text-white"
                          }`}
                          onClick={() => setLeadStageFilter(filter)}
                          type="button"
                        >
                          {filter}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {/* Scrollable Tracking Items */}
                <div className="flex-1 overflow-y-auto pt-3 pb-1 space-y-2.5 no-scrollbar min-h-0">
                  {TRACKING_PACKAGES.filter((pkg) => {
                    if (leadStageFilter === "All") return true
                    if (leadStageFilter === "Consult")
                      return pkg.status === "CONSULTATION"
                    if (leadStageFilter === "Deposit")
                      return pkg.status === "DEPOSIT PAID"
                    if (leadStageFilter === "Confirmed")
                      return (
                        pkg.status === "CONFIRMED" || pkg.status === "IN NEEDLE"
                      )
                    return true
                  }).map((pkg) => {
                    const isActive = selectedTrackingPkgId === pkg.id

                    if (isActive) {
                      /* Active Selected Item: Rich Crimson Card with Tattoo Lead Metrics */
                      return (
                        <div
                          className="bg-gradient-to-br from-[#851C21] to-[#681418] rounded-2xl p-4 text-white shadow-xl border border-[#A5282E]/50 space-y-3 cursor-pointer transition-all ring-1 ring-[#E53E3E]/30"
                          key={pkg.id}
                          onClick={() => setSelectedTrackingPkgId(pkg.id)}
                        >
                          {/* Title & Status */}
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
                              {pkg.title}
                            </h3>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[9px] font-extrabold text-[#851C21] uppercase tracking-wider shadow shrink-0">
                              {pkg.status}
                            </span>
                          </div>

                          <p className="text-[10px] text-[#FCA5A5] -mt-1 font-mono">
                            {pkg.orderId}
                          </p>

                          {/* Progress bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-[#FCA5A5] text-[10px] uppercase font-semibold">
                                Pipeline Completion
                              </span>
                              <span>{pkg.progress}%</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-black/30 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-white transition-all duration-500"
                                style={{ width: `${pkg.progress}%` }}
                              />
                            </div>
                          </div>

                          {/* 4-Column Metric Grid with accurate Tattoo CRM data */}
                          <div className="grid grid-cols-4 gap-2 pt-1 border-t border-white/15 text-center">
                            <div>
                              <p className="text-[9px] text-[#FCA5A5] uppercase font-medium">
                                Client
                              </p>
                              <p className="text-[11px] font-bold text-white truncate mt-0.5">
                                {pkg.customer}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] text-[#FCA5A5] uppercase font-medium">
                                Placement
                              </p>
                              <p className="text-[11px] font-bold text-white mt-0.5">
                                {pkg.weight}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] text-[#FCA5A5] uppercase font-medium">
                                Budget
                              </p>
                              <p className="text-[11px] font-bold text-white mt-0.5">
                                {pkg.price}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] text-[#FCA5A5] uppercase font-medium">
                                Session
                              </p>
                              <p className="text-[11px] font-bold text-white mt-0.5">
                                {pkg.departure}
                              </p>
                            </div>
                          </div>

                          {/* Artist Profile & Action Buttons */}
                          <div className="flex items-center justify-between pt-2 border-t border-white/15">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                alt={pkg.driver.name}
                                className="size-8 rounded-full object-cover border-2 border-white/40 shrink-0"
                                src={pkg.driver.avatar}
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate leading-tight">
                                  {pkg.driver.name}
                                </p>
                                <p className="text-[9px] text-[#FCA5A5]">
                                  {pkg.driver.role}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                aria-label="Send message to client"
                                className="size-7.5 rounded-full bg-white/15 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setToast(`Message sent to ${pkg.customer}`)
                                }}
                                title={`Message ${pkg.customer}`}
                                type="button"
                              >
                                <svg
                                  className="size-3.5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                  <polyline points="22,6 12,13 2,6" />
                                </svg>
                              </button>
                              <button
                                aria-label="Call client"
                                className="size-7.5 rounded-full bg-white/15 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setToast(
                                    `Calling ${pkg.customer} (${pkg.driver.phone})`,
                                  )
                                }}
                                title={`Call ${pkg.customer}`}
                                type="button"
                              >
                                <svg
                                  className="size-3.5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    }

                    /* Inactive Items */
                    return (
                      <div
                        className="bg-[#11161B] hover:bg-[#1C2228] border border-[#252C34] rounded-2xl p-3.5 text-white transition-all cursor-pointer flex items-center justify-between gap-3"
                        key={pkg.id}
                        onClick={() => {
                          setSelectedTrackingPkgId(pkg.id)
                          if (mapInstanceRef.current) {
                            mapInstanceRef.current.panTo(pkg.destination)
                          }
                        }}
                      >
                        <div className="min-w-0">
                          <h3 className="text-xs font-bold text-white truncate">
                            {pkg.title}
                          </h3>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#888F96]">
                            <span className="font-mono text-[#F3BF64]">
                              {pkg.orderId}
                            </span>
                            <span>·</span>
                            <span>{pkg.price}</span>
                            <span>·</span>
                            <span className="text-[#29BA75] font-medium">
                              {pkg.route.kmsLeft} away
                            </span>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider shrink-0 ${
                            pkg.status === "CONSULTATION"
                              ? "bg-[#E53E3E] text-white"
                              : pkg.status === "DEPOSIT PAID"
                                ? "bg-[#8B5CF6] text-white"
                                : pkg.status === "IN NEEDLE"
                                  ? "bg-[#29BA75] text-[#172015] font-bold"
                                  : "bg-[#2563EB] text-white"
                          }`}
                        >
                          {pkg.status}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* ───────────────────────────────────────────────────────────── */}
              {/* FLOATING TOP-RIGHT MAP CONTROLS                               */}
              {/* ───────────────────────────────────────────────────────────── */}
              <div className="absolute top-4 sm:top-6 right-4 sm:right-6 flex items-center gap-2.5 z-20">
                {/* Search / Zoom Button */}
                <button
                  aria-label="Search map"
                  className="size-10 rounded-full bg-[#161B20]/95 backdrop-blur-md text-white border border-[#2A3034] shadow-xl flex items-center justify-center hover:bg-[#20272F] hover:border-[#52575B] transition-all"
                  onClick={() => {
                    const q = prompt("Search city or address:", "Berlin")
                    if (q) setToast(`Searching ${q}...`)
                  }}
                  title="Search Location"
                  type="button"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" x2="16.65" y1="21" y2="16.65" />
                  </svg>
                </button>

                {/* Recenter / Crosshairs Button */}
                <button
                  aria-label="Recenter map"
                  className="size-10 rounded-full bg-[#161B20]/95 backdrop-blur-md text-white border border-[#2A3034] shadow-xl flex items-center justify-center hover:bg-[#20272F] hover:border-[#52575B] transition-all"
                  onClick={() => {
                    if (mapInstanceRef.current) {
                      mapInstanceRef.current.panTo({ lat: 52.48, lng: 13.41 })
                      mapInstanceRef.current.setZoom(11)
                      setToast("Centered on Berlin route")
                    }
                  }}
                  title="Center Route"
                  type="button"
                >
                  <svg
                    className="size-4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="22" x2="18" y1="12" y2="12" />
                    <line x1="6" x2="2" y1="12" y2="12" />
                    <line x1="12" x2="12" y1="6" y2="2" />
                    <line x1="12" x2="12" y1="22" y2="18" />
                  </svg>
                </button>

                {/* Light Minimal / Dark Studio Theme Switcher */}
                <button
                  className="px-3 py-2 rounded-full bg-[#161B20]/95 backdrop-blur-md text-white border border-[#2A3034] shadow-xl text-xs font-semibold hover:bg-[#20272F] transition-all flex items-center gap-1.5"
                  onClick={() => {
                    const next = mapThemeMode === "light" ? "dark" : "light"
                    setMapThemeMode(next)
                    setToast(
                      `Map theme: ${
                        next === "light" ? "Minimalist Light" : "Dark Studio"
                      }`,
                    )
                  }}
                  type="button"
                >
                  <span>
                    {mapThemeMode === "light" ? "☀️ Light" : "🌙 Dark"}
                  </span>
                </button>

                {/* Fullscreen Button */}
                <button
                  aria-label={
                    isMapFullscreen ? "Exit full screen" : "Enter full screen"
                  }
                  className="size-10 rounded-full bg-[#161B20]/95 backdrop-blur-md text-white border border-[#2A3034] shadow-xl flex items-center justify-center hover:bg-[#20272F] hover:text-[#F3BF64] transition-all"
                  onClick={() => setIsMapFullscreen(!isMapFullscreen)}
                  title={
                    isMapFullscreen
                      ? "Exit Fullscreen (Esc)"
                      : "Expand Map to Fullscreen"
                  }
                  type="button"
                >
                  {isMapFullscreen ? (
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="4 14 10 14 10 20" />
                      <polyline points="20 10 14 10 14 4" />
                      <line x1="14" x2="21" y1="10" y2="3" />
                      <line x1="3" x2="10" y1="21" y2="14" />
                    </svg>
                  ) : (
                    <svg
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" x2="14" y1="3" y2="10" />
                      <line x1="3" x2="10" y1="21" y2="14" />
                    </svg>
                  )}
                </button>
              </div>

              {/* ───────────────────────────────────────────────────────────── */}
              {/* FLOATING MID-RIGHT CAPSULE (Heart + Map Fold)                 */}
              {/* ───────────────────────────────────────────────────────────── */}
              <div className="absolute top-1/2 -translate-y-1/2 right-4 sm:right-6 flex flex-col items-center bg-white rounded-2xl p-1.5 shadow-2xl z-20 gap-2.5 border border-[#E5E7EB]">
                <button
                  aria-label="Save to favorites"
                  className="size-9 rounded-full bg-[#F3BF64] text-[#172015] flex items-center justify-center shadow hover:scale-105 transition-transform"
                  onClick={() => setToast("Saved route to favorites")}
                  title="Favorite"
                  type="button"
                >
                  <svg className="size-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </button>

                <button
                  aria-label="Map layers"
                  className="size-7 flex items-center justify-center text-[#888F96] hover:text-[#172015] transition-colors"
                  onClick={toggleMapType}
                  title="Switch Map Type"
                  type="button"
                >
                  <svg
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                    <line x1="8" x2="8" y1="2" y2="18" />
                    <line x1="16" x2="16" y1="6" y2="22" />
                  </svg>
                </button>
              </div>

              {/* ───────────────────────────────────────────────────────────── */}
              {/* FLOATING BOTTOM STRIP (Matching Reference Mockup)             */}
              {/* ───────────────────────────────────────────────────────────── */}
              {(() => {
                const currentPkg =
                  TRACKING_PACKAGES.find(
                    (p) => p.id === selectedTrackingPkgId,
                  ) || TRACKING_PACKAGES[1]

                return (
                  <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-[410px] lg:left-[440px] right-4 sm:right-6 bg-[#161B20]/95 backdrop-blur-2xl rounded-[24px] p-4 sm:p-5 text-white shadow-2xl z-20 border border-[#2A3034]/70 hidden md:flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    {/* Left Order ID & Status */}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-white tracking-wide">
                        {currentPkg.orderId}
                      </span>
                      <span className="rounded-full bg-[#E53E3E] px-2.5 py-0.5 text-[9px] font-extrabold text-white uppercase tracking-wider shadow">
                        {currentPkg.status}
                      </span>
                    </div>

                    {/* 5-Column Metrics accurate to Tattoo Studio Lead */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 lg:gap-8 text-left w-full lg:w-auto">
                      <div>
                        <p className="text-[10px] text-[#888F96] font-medium">
                          Client Origin
                        </p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          {currentPkg.route.from}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#888F96] font-medium">
                          Studio Hub
                        </p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          {currentPkg.route.to}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#888F96] font-medium">
                          Current Transit
                        </p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          {currentPkg.route.currentLocation}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#888F96] font-medium">
                          Distance from HQ
                        </p>
                        <p className="text-xs font-bold text-[#29BA75] mt-0.5 font-mono">
                          {currentPkg.route.kmsLeft}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#888F96] font-medium">
                          Pipeline Stage
                        </p>
                        <p className="text-xs font-bold text-[#F3BF64] mt-0.5">
                          {currentPkg.route.lastStop}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════ */}
          {/* SECTION 3: SALES & TRANSACTIONS SECTION                     */}
          {/* ═════════════════════════════════════════════════════════════ */}
          {activeSection === "sales" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5">
                  <p className="text-xs text-[#888F96]">Gross Studio Revenue</p>
                  <p className="text-3xl font-extrabold text-white mt-2">
                    €24,064
                  </p>
                  <span className="text-[10px] text-[#29BA75] font-semibold">
                    ↑ 12% vs last month
                  </span>
                </div>
                <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5">
                  <p className="text-xs text-[#888F96]">
                    Product / Tattoo Revenue
                  </p>
                  <p className="text-3xl font-extrabold text-[#F97316] mt-2">
                    €15,490
                  </p>
                  <span className="text-[10px] text-[#29BA75] font-semibold">
                    ↑ 9% vs last month
                  </span>
                </div>
                <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5">
                  <p className="text-xs text-[#888F96]">Deposits Cleared</p>
                  <p className="text-3xl font-extrabold text-[#29BA75] mt-2">
                    €4,281
                  </p>
                  <span className="text-[10px] text-[#888F96]">
                    17 deposits paid
                  </span>
                </div>
                <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5">
                  <p className="text-xs text-[#888F96]">Sessions Completed</p>
                  <p className="text-3xl font-extrabold text-[#F3BF64] mt-2">
                    2,355
                  </p>
                  <span className="text-[10px] text-[#29BA75] font-semibold">
                    ↑ 7% vs last month
                  </span>
                </div>
              </div>

              {/* Transaction Ledger Table */}
              <div className="rounded-2xl border border-[#2A3034] bg-[#0F1418] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Recent Tattoo Studio Transactions
                    </h2>
                    <p className="text-xs text-[#888F96]">Statement Ledger</p>
                  </div>
                  <button
                    className="rounded-xl bg-[#F3BF64] px-3.5 py-1.5 text-xs font-bold text-[#172015] hover:bg-[#e0ac50]"
                    onClick={() => setActiveModal("payments")}
                    type="button"
                  >
                    Open Payments Modal
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  {[
                    {
                      client: "Mike Johnson",
                      date: "May 15, 2025",
                      desc: "Japanese Dragon Sleeve - Deposit",
                      amount: "+€350.00",
                      status: "Paid",
                      artist: "Jason Holder",
                    },
                    {
                      client: "Emma Davis",
                      date: "May 15, 2025",
                      desc: "Lion Realism - Session 1 Final",
                      amount: "+€450.00",
                      status: "Paid",
                      artist: "Sophia Turner",
                    },
                    {
                      client: "Daniel Cooper",
                      date: "May 14, 2025",
                      desc: "Portrait Realism - Consultation Deposit",
                      amount: "+€150.00",
                      status: "Paid",
                      artist: "Ahemad InvesQ",
                    },
                    {
                      client: "James Carter",
                      date: "May 14, 2025",
                      desc: "Full Sleeve Realism - Design Fee",
                      amount: "+€200.00",
                      status: "Paid",
                      artist: "Jason Holder",
                    },
                    {
                      client: "Mark Wilson",
                      date: "May 13, 2025",
                      desc: "Darkwork Geometric - Pending balance",
                      amount: "€600.00",
                      status: "Pending",
                      artist: "Noah Brown",
                    },
                  ].map((tx) => (
                    <div
                      className="flex items-center justify-between p-3 rounded-xl bg-[#11181C] border border-[#1C2428]"
                      key={tx.client + tx.desc}
                    >
                      <div>
                        <p className="font-semibold text-white">{tx.client}</p>
                        <p className="text-[10px] text-[#888F96]">
                          {tx.desc} · Artist: {tx.artist}
                        </p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`font-mono font-bold ${
                            tx.status === "Paid"
                              ? "text-[#29BA75]"
                              : "text-[#F5A51B]"
                          }`}
                        >
                          {tx.amount}
                        </span>
                        <p className="text-[10px] text-[#888F96]">{tx.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* FLOATING STUDIO DOCK WIDGET (Exact Match to Image 2)          */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="fixed right-5 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center">
        <div className="rounded-full border border-[#2A3034] bg-[#0F1418]/95 p-2 shadow-2xl backdrop-blur-xl flex flex-col items-center gap-3.5 ring-1 ring-white/5">
          {/* 1. Golden Heart Circle: Studio Favorites / VIPs */}
          <button
            aria-label="Studio Favorites & VIP Clients"
            className="flex size-10 items-center justify-center rounded-full bg-[#F3BF64] text-[#172015] shadow-lg shadow-[#F3BF64]/20 hover:scale-105 active:scale-95 transition-all group relative"
            onClick={() =>
              setActiveDockFlyout(
                activeDockFlyout === "favorites" ? null : "favorites",
              )
            }
            title="Studio VIPs & Favorites"
            type="button"
          >
            <svg className="size-5 fill-[#172015]" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>

          {/* 2. Broadcast / Radar icon: Jump to Map Section */}
          <button
            aria-label="Studio Radar Map View"
            className={`flex size-8 items-center justify-center rounded-full transition-all ${
              activeSection === "map"
                ? "bg-[#2385F4]/20 text-[#2385F4] border border-[#2385F4]/40 scale-105"
                : "text-[#888F96] hover:text-white hover:bg-[#1A2228]"
            }`}
            onClick={() => {
              if (onNavigate) onNavigate("/radar")
              else window.location.href = "/radar"
            }}
            title="Studio Radar Map"
            type="button"
          >
            <svg
              className="size-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M4.93 4.93a10 10 0 0 1 14.14 0" />
              <path d="M7.76 7.76a6 6 0 0 1 8.48 0" />
              <circle cx="12" cy="12" r="2" />
            </svg>
          </button>

          {/* 3. Music note: Tattoo Studio Ambient Sound Lounge */}
          <button
            aria-label="Studio Ambient Sound Lounge"
            className={`flex size-8 items-center justify-center rounded-full transition-all ${
              isPlayingMusic || activeDockFlyout === "music"
                ? "bg-[#A855F7]/20 text-[#A855F7] border border-[#A855F7]/40 scale-105"
                : "text-[#888F96] hover:text-white hover:bg-[#1A2228]"
            }`}
            onClick={() =>
              setActiveDockFlyout(activeDockFlyout === "music" ? null : "music")
            }
            title="Studio Music Lounge"
            type="button"
          >
            <svg
              className="size-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </button>

          {/* 4. Calendar icon: Instant Daily Schedule Drawer */}
          <button
            aria-label="Quick Calendar Schedule"
            className={`flex size-8 items-center justify-center rounded-full transition-all ${
              activeDockFlyout === "schedule"
                ? "bg-[#29BA75]/20 text-[#29BA75] border border-[#29BA75]/40 scale-105"
                : "text-[#888F96] hover:text-white hover:bg-[#1A2228]"
            }`}
            onClick={() =>
              setActiveDockFlyout(
                activeDockFlyout === "schedule" ? null : "schedule",
              )
            }
            title="Quick Today Schedule"
            type="button"
          >
            <svg
              className="size-4.5"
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
          </button>

          {/* 5. Golden Vertical Slider Track (as shown in Image 2) */}
          <div className="flex flex-col items-center gap-1 pt-1 group relative">
            <div
              className="relative h-20 w-1.5 rounded-full bg-[#2A3034] flex flex-col justify-end p-0.5 cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const clickY = e.clientY - rect.top
                const pct = Math.max(
                  0,
                  Math.min(1, (rect.height - clickY) / rect.height),
                )
                const newRadius = Math.round((1 + pct * 9) * 10) / 10
                setRadarRadiusKm(newRadius)
                setToast(`Radar Radius updated to ${newRadius} km`)
              }}
              title="Click/Drag to set Radar Radius"
            >
              {/* Gold fill track */}
              <div
                className="w-full rounded-full bg-[#F3BF64] transition-all"
                style={{ height: `${(radarRadiusKm / 10) * 100}%` }}
              />
              {/* Slider thumb */}
              <div
                className="absolute left-1/2 -translate-x-1/2 size-3 rounded-full bg-[#F3BF64] border-2 border-[#172015] shadow-md transition-all pointer-events-none"
                style={{ bottom: `calc(${(radarRadiusKm / 10) * 100}% - 6px)` }}
              />
            </div>

            {/* Slider tooltip indicator on hover */}
            <span className="text-[8px] font-mono font-bold text-[#F3BF64] mt-0.5">
              {radarRadiusKm}k
            </span>
          </div>
        </div>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* DOCK POPUPS: Studio Favorites Flyout                           */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeDockFlyout === "favorites" && (
          <div className="absolute right-14 top-0 w-72 rounded-2xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-right-3 duration-200 z-50">
            <div className="flex items-center justify-between pb-3 border-b border-[#1C2428]">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-[#F3BF64] text-[#172015] text-xs font-bold">
                  ♥
                </span>
                <p className="text-xs font-bold text-white">VIP Pinned Leads</p>
              </div>
              <button
                className="text-xs text-[#888F96] hover:text-white"
                onClick={() => setActiveDockFlyout(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="py-2 space-y-2">
              {LEADS_GEODATA.slice(0, 3).map((lead) => (
                <div
                  className="flex items-center justify-between p-2 rounded-xl bg-[#11181C] hover:bg-[#171D21] cursor-pointer transition-colors"
                  key={lead.id}
                  onClick={() => {
                    flyToLead(lead)
                    setActiveDockFlyout(null)
                    setActiveSection("map")
                  }}
                >
                  <div className="flex items-center gap-2">
                    <img
                      alt={lead.name}
                      className="size-6 rounded-full object-cover"
                      src={lead.avatar}
                    />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {lead.name}
                      </p>
                      <p className="text-[9px] text-[#F3BF64]">{lead.style}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-white">
                    {lead.budget}
                  </span>
                </div>
              ))}
            </div>
            <button
              className="w-full mt-2 rounded-xl bg-[#F3BF64] py-1.5 text-xs font-bold text-[#172015] hover:bg-[#e0ac50]"
              onClick={() => {
                setActiveDockFlyout(null)
                setActiveModal("appointment")
              }}
              type="button"
            >
              + Add VIP Client
            </button>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* DOCK POPUPS: Studio Sound Lounge Flyout                        */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeDockFlyout === "music" && (
          <div className="absolute right-14 top-12 w-72 rounded-2xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-right-3 duration-200 z-50">
            <div className="flex items-center justify-between pb-3 border-b border-[#1C2428]">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-lg bg-[#A855F7]/20 text-[#A855F7] text-xs">
                  ♪
                </span>
                <div>
                  <p className="text-xs font-bold text-white">
                    Studio Sound Lounge
                  </p>
                  <p className="text-[9px] text-[#888F96]">
                    Tattoo Parlor Lo-Fi & Ambient
                  </p>
                </div>
              </div>
              <button
                className="text-xs text-[#888F96] hover:text-white"
                onClick={() => setActiveDockFlyout(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="py-3 text-center">
              <p className="text-xs font-semibold text-white">
                Berlin Dark Ambient Beats
              </p>
              <p className="text-[10px] text-[#888F96]">
                Ink House Radio · 72 BPM Focus
              </p>

              <div className="flex items-center justify-center gap-3 mt-3">
                <button
                  className="flex size-8 items-center justify-center rounded-full bg-[#171D21] text-white hover:bg-[#2A3034]"
                  onClick={() => setToast("Previous track")}
                  type="button"
                >
                  ⏮
                </button>
                <button
                  className="flex size-10 items-center justify-center rounded-full bg-[#F3BF64] text-[#172015] font-bold shadow-md hover:scale-105"
                  onClick={() => {
                    setIsPlayingMusic(!isPlayingMusic)
                    setToast(
                      isPlayingMusic
                        ? "Studio music paused"
                        : "Playing Ink House Radio",
                    )
                  }}
                  type="button"
                >
                  {isPlayingMusic ? "❚❚" : "▶"}
                </button>
                <button
                  className="flex size-8 items-center justify-center rounded-full bg-[#171D21] text-white hover:bg-[#2A3034]"
                  onClick={() =>
                    setToast("Next track: Kreuzberg Midnight Waves")
                  }
                  type="button"
                >
                  ⏭
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* DOCK POPUPS: Quick Today Schedule Drawer                      */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeDockFlyout === "schedule" && (
          <div className="absolute right-14 top-20 w-80 rounded-2xl border border-[#2A3034] bg-[#0F1418] p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-right-3 duration-200 z-50">
            <div className="flex items-center justify-between pb-3 border-b border-[#1C2428]">
              <div>
                <p className="text-xs font-bold text-white">
                  Today&apos;s Studio Schedule
                </p>
                <p className="text-[10px] text-[#888F96]">3 Sessions Booked</p>
              </div>
              <button
                className="text-xs text-[#888F96] hover:text-white"
                onClick={() => setActiveDockFlyout(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="py-2 space-y-2">
              {[
                {
                  time: "10:00 AM",
                  client: "Mike Johnson",
                  tattoo: "Dragon Chest",
                  artist: "Jason Holder",
                  badge: "Confirmed",
                },
                {
                  time: "12:30 PM",
                  client: "Emma Davis",
                  tattoo: "Lion Sleeve",
                  artist: "Sophia Turner",
                  badge: "In Progress",
                },
                {
                  time: "3:00 PM",
                  client: "Mark Wilson",
                  tattoo: "Darkwork",
                  artist: "Noah Brown",
                  badge: "Confirmed",
                },
              ].map((s) => (
                <div
                  className="p-2.5 rounded-xl bg-[#11181C] border border-[#1C2428] flex items-center justify-between"
                  key={s.time}
                >
                  <div>
                    <span className="text-[10px] font-mono text-[#F3BF64] font-bold">
                      {s.time}
                    </span>
                    <p className="text-xs font-semibold text-white">
                      {s.client}
                    </p>
                    <p className="text-[9px] text-[#888F96]">
                      {s.tattoo} · {s.artist}
                    </p>
                  </div>
                  <span className="rounded bg-[#123E2D] px-2 py-0.5 text-[9px] font-bold text-[#29BA75]">
                    {s.badge}
                  </span>
                </div>
              ))}
            </div>
            <button
              className="w-full mt-2 rounded-xl bg-[#F3BF64] py-1.5 text-xs font-bold text-[#172015] hover:bg-[#e0ac50]"
              onClick={() => {
                setActiveDockFlyout(null)
                setActiveModal("appointment")
              }}
              type="button"
            >
              + Add Appointment
            </button>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* NEW APPOINTMENT MODAL                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeModal === "appointment" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 shadow-2xl flex flex-col"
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
                    <rect height="18" rx="2" ry="2" width="18" x="3" y="4" />
                    <line x1="16" x2="16" y1="2" y2="6" />
                    <line x1="8" x2="8" y1="2" y2="6" />
                    <line x1="3" x2="21" y1="10" y2="10" />
                  </svg>
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">
                    New Tattoo Appointment
                  </h2>
                  <p className="text-xs text-[#888F96]">
                    Schedule session at Ink House Berlin
                  </p>
                </div>
              </div>
              <button
                aria-label="Close"
                className="text-[#888F96] hover:text-white"
                onClick={() => setActiveModal(null)}
                type="button"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-[#888F96] mb-1 font-medium">
                  Select Client / Lead
                </label>
                <select className="w-full rounded-xl border border-[#2A3034] bg-[#11181C] px-3 py-2 text-white outline-none">
                  <option>James Carter (Full Sleeve Realism - Mitte)</option>
                  <option>Olivia Bennett (Minimalist - Kreuzberg)</option>
                  <option>
                    Daniel Cooper (Portrait Realism - Prenzlauer Berg)
                  </option>
                  <option>Isabella Reed (Floral - Friedrichshain)</option>
                  <option>
                    Mike Johnson (Japanese Dragon - Charlottenburg)
                  </option>
                  <option>+ Add Walk-In Customer</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#888F96] mb-1 font-medium">
                    Artist
                  </label>
                  <select className="w-full rounded-xl border border-[#2A3034] bg-[#11181C] px-3 py-2 text-white outline-none">
                    <option>Jason Holder</option>
                    <option>Alex Rivera</option>
                    <option>Jemima Justice</option>
                    <option>Ahemad InvesQ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#888F96] mb-1 font-medium">
                    Date & Time
                  </label>
                  <input
                    className="w-full rounded-xl border border-[#2A3034] bg-[#11181C] px-3 py-2 text-white outline-none"
                    defaultValue="2025-05-15T14:00"
                    type="datetime-local"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#888F96] mb-1 font-medium">
                    Estimated Price
                  </label>
                  <input
                    className="w-full rounded-xl border border-[#2A3034] bg-[#11181C] px-3 py-2 text-white outline-none"
                    defaultValue="€850"
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-[#888F96] mb-1 font-medium">
                    Deposit Required
                  </label>
                  <input
                    className="w-full rounded-xl border border-[#2A3034] bg-[#11181C] px-3 py-2 text-white outline-none"
                    defaultValue="€200"
                    type="text"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#1C2428] flex justify-end gap-2.5">
              <button
                className="rounded-xl border border-[#2A3034] bg-[#11181C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#171D21]"
                onClick={() => setActiveModal(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-xl bg-[#F3BF64] px-4 py-2 text-xs font-bold text-[#172015] hover:bg-[#e0ac50]"
                onClick={() => {
                  setActiveModal(null)
                  setToast("Appointment booked successfully")
                }}
                type="button"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* PAYMENTS DETAILS MODAL                                        */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeModal === "payments" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="w-full max-w-xl rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#1C2428]">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#29BA75]/10 text-[#29BA75] border border-[#29BA75]/20">
                  €
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Studio Revenue & Payments
                  </h2>
                  <p className="text-xs text-[#888F96]">
                    May 2025 statement breakdown
                  </p>
                </div>
              </div>
              <button
                aria-label="Close"
                className="text-[#888F96] hover:text-white"
                onClick={() => setActiveModal(null)}
                type="button"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-[#11181C] border border-[#2A3034]">
                  <p className="text-[10px] text-[#888F96]">Total Gross</p>
                  <p className="text-lg font-bold text-white mt-1">€24,064</p>
                </div>
                <div className="p-3 rounded-xl bg-[#11181C] border border-[#2A3034]">
                  <p className="text-[10px] text-[#888F96]">Deposits Cleared</p>
                  <p className="text-lg font-bold text-[#29BA75] mt-1">
                    €4,281
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#11181C] border border-[#2A3034]">
                  <p className="text-[10px] text-[#888F96]">Pending Payment</p>
                  <p className="text-lg font-bold text-[#F5A51B] mt-1">
                    €2,480
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-bold text-white mb-2">
                  Recent Transactions
                </p>
                <div className="space-y-2">
                  {[
                    {
                      client: "Mike Johnson",
                      date: "May 15, 2025",
                      desc: "Full Sleeve deposit",
                      amount: "+€350.00",
                    },
                    {
                      client: "Emma Davis",
                      date: "May 15, 2025",
                      desc: "Session 1 payment",
                      amount: "+€450.00",
                    },
                    {
                      client: "Daniel Cooper",
                      date: "May 14, 2025",
                      desc: "Design consultation deposit",
                      amount: "+€150.00",
                    },
                  ].map((tx) => (
                    <div
                      className="flex items-center justify-between p-2 rounded-lg bg-[#11181C] border border-[#1C2428]"
                      key={tx.client}
                    >
                      <div>
                        <p className="font-semibold text-white">{tx.client}</p>
                        <p className="text-[10px] text-[#888F96]">
                          {tx.desc} · {tx.date}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[#29BA75]">
                        {tx.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#1C2428] flex justify-end">
              <button
                className="rounded-xl bg-[#F3BF64] px-4 py-2 text-xs font-bold text-[#172015] hover:bg-[#e0ac50]"
                onClick={() => setActiveModal(null)}
                type="button"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* CUSTOMIZE WIDGET MODAL                                        */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeModal === "customize" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="w-full max-w-md rounded-2xl border border-[#2A3034] bg-[#0F1418] p-6 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1C2428]">
              <h2 className="text-base font-bold text-white">
                Customize Studio Dashboard
              </h2>
              <button
                className="text-[#888F96] hover:text-white"
                onClick={() => setActiveModal(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="py-4 space-y-3 text-xs">
              <p className="text-[#888F96]">
                Select which sections and widgets should be active on your
                dashboard:
              </p>
              {[
                {
                  name: "First Stack (4 KPI Cards, Performance Gauge, Analytics, Heatmap & Traffic)",
                  enabled: true,
                },
                { name: "Live Geolocation & Studio Radar Map", enabled: true },
                { name: "Studio Floating Quick Dock", enabled: true },
              ].map((item) => (
                <div
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#11181C] border border-[#1C2428]"
                  key={item.name}
                >
                  <span className="text-white font-medium">{item.name}</span>
                  <span className="text-[#29BA75] font-bold">Active</span>
                </div>
              ))}
            </div>
            <button
              className="mt-2 w-full rounded-xl bg-[#F3BF64] py-2 text-xs font-bold text-[#172015] hover:bg-[#e0ac50]"
              onClick={() => {
                setActiveModal(null)
                setToast("Dashboard layout updated")
              }}
              type="button"
            >
              Save Dashboard Layout
            </button>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-[#F3BF64]/40 bg-[#171D21] px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-lg animate-in slide-in-from-bottom-3 duration-200">
          <span className="flex size-5 items-center justify-center rounded-full bg-[#F3BF64] text-[11px] font-bold text-[#172015]">
            ✓
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
