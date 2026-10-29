const assetPathPrefix = "/assets/leads"

export type LeadItem = {
  id: string

  name: string

  avatar: string

  email: string

  phone: string

  source: string

  interest: string

  createdOn: string

  placement: string

  scale: string
}

export const initialLeads: LeadItem[] = [
  {
    id: "TS-084",

    name: "James Carter",

    avatar: `${assetPathPrefix}/b476f.png`,

    email: "jamescarter@gmail.com",

    phone: "+1 234 567 8901",

    source: "Website Enquiry",

    interest: "Full Sleeve Tattoo",

    createdOn: "May 15, 2025",

    placement: "Full Left Arm",

    scale: "Large Scale",
  },

  {
    id: "TS-083",

    name: "Olivia Bennett",

    avatar: `${assetPathPrefix}/3c701.png`,

    email: "oliviabennett@gmail.com",

    phone: "+1 234 567 8902",

    source: "Instagram Ad",

    interest: "Geometric Mandala",

    createdOn: "May 14, 2025",

    placement: "Upper Back",

    scale: "Medium Piece",
  },

  {
    id: "TS-082",

    name: "Daniel Cooper",

    avatar: `${assetPathPrefix}/29086.png`,

    email: "danielcooper@gmail.com",

    phone: "+1 234 567 8903",

    source: "Referral",

    interest: "Realism Portrait",

    createdOn: "May 13, 2025",

    placement: "Outer Forearm",

    scale: "Custom Single",
  },

  {
    id: "TS-081",

    name: "Isabella Reed",

    avatar: `${assetPathPrefix}/8d408.png`,

    email: "isabellareed@gmail.com",

    phone: "+1 234 567 8904",

    source: "Instagram Ad",

    interest: "Floral Watercolor",

    createdOn: "May 12, 2025",

    placement: "Collarbone / Shoulder",

    scale: "Delicate Work",
  },

  {
    id: "TS-080",

    name: "Liam Anderson",

    avatar: `${assetPathPrefix}/3eac1.png`,

    email: "liamanderson@gmail.com",

    phone: "+1 234 567 8905",

    source: "Walk-in",

    interest: "Japanese Dragon",

    createdOn: "May 11, 2025",

    placement: "Full Back Piece",

    scale: "Multi-Session",
  },

  {
    id: "TS-079",

    name: "Sophia Turner",

    avatar: `${assetPathPrefix}/cf24d.png`,

    email: "sophiaturner@gmail.com",

    phone: "+1 234 567 8906",

    source: "Website Enquiry",

    interest: "Fine Line Script",

    createdOn: "May 10, 2025",

    placement: "Inner Wrist",

    scale: "Micro Fine",
  },

  {
    id: "TS-078",

    name: "Noah Brown",

    avatar: `${assetPathPrefix}/9da09.png`,

    email: "noahbrown@gmail.com",

    phone: "+1 234 567 8907",

    source: "Instagram Ad",

    interest: "Neo Traditional",

    createdOn: "May 09, 2025",

    placement: "Thigh Panel",

    scale: "Half Day",
  },

  {
    id: "TS-077",

    name: "Ava Mitchell",

    avatar: `${assetPathPrefix}/178f1.png`,

    email: "avamitchell@gmail.com",

    phone: "+1 234 567 8908",

    source: "Referral",

    interest: "Blackwork Arm",

    createdOn: "May 08, 2025",

    placement: "Lower Leg",

    scale: "Solid Fill",
  },
]
