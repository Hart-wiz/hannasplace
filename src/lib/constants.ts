export type SellingUnit = "yard" | "half_piece" | "full_piece" | "bundle";

export const SELLING_UNITS: {
  id: SellingUnit;
  label: string;
  shortLabel: string;
  yards: number;
  description: string;
}[] = [
  {
    id: "yard",
    label: "By the Yard",
    shortLabel: "1 Yard",
    yards: 1,
    description: "Ideal for trimmings, headties, or custom accents",
  },
  {
    id: "half_piece",
    label: "Half Piece",
    shortLabel: "3 Yards",
    yards: 3,
    description: "Standard cut for a blouse, shirt, or skirt",
  },
  {
    id: "full_piece",
    label: "Full Piece",
    shortLabel: "6 Yards",
    yards: 6,
    description: "Classic African wrapper (Iro & Buba / Agbada / Gown)",
  },
  {
    id: "bundle",
    label: "Bundle",
    shortLabel: "12 Yards",
    yards: 12,
    description: "Best value for Aso-Ebi groups, tailors & bulk outfits",
  },
];

export const FABRIC_TYPES = [
  "Ankara",
  "Aso-Oke",
  "George",
  "French Lace",
  "Swiss Voile Lace",
  "Dutch Wax Print",
  "Adire",
  "Silk",
  "Cotton",
  "Brocade & Jacquard",
  "Bridal Tulle & Beaded Lace",
] as const;

export const OCCASIONS = [
  {
    slug: "weddings-owambe",
    title: "Weddings & Owambe",
    subtitle: "Show-stopping beaded laces, metallic Aso-Oke & royal George wrappers",
    tag: "Weddings/Owambe",
    accent: "#B45309",
  },
  {
    slug: "traditional-rites",
    title: "Traditional Rites",
    subtitle: "Heritage hand-loomed wrappers, authentic Intorica George & coral-ready weaves",
    tag: "Traditional Rites",
    accent: "#1E3A5F",
  },
  {
    slug: "casual-office",
    title: "Casual & Office",
    subtitle: "Breathable 100% cotton Ankara, hand-dyed Adire & crisp Swiss cottons",
    tag: "Casual/Office",
    accent: "#0F766E",
  },
  {
    slug: "gifts",
    title: "Luxury Gifts",
    subtitle: "Presentation-boxed 6-yard Dutch Wax & pure mulberry silk wrappers",
    tag: "Gifts",
    accent: "#7C2D12",
  },
] as const;

export const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface ShippingZone {
  zone: string;
  states: string[];
  fee: number;
  eta: string;
}

export const NIGERIA_SHIPPING_ZONES: ShippingZone[] = [
  {
    zone: "Lagos Metro",
    states: ["Lagos"],
    fee: 3500,
    eta: "1–2 business days",
  },
  {
    zone: "South-West",
    states: ["Ogun", "Oyo", "Osun", "Ondo", "Ekiti"],
    fee: 5500,
    eta: "2–3 business days",
  },
  {
    zone: "FCT & North-Central",
    states: ["FCT Abuja", "Kwara", "Kogi", "Niger", "Nasarawa", "Benue", "Plateau"],
    fee: 6500,
    eta: "2–4 business days",
  },
  {
    zone: "South-South & South-East",
    states: [
      "Rivers",
      "Delta",
      "Edo",
      "Akwa Ibom",
      "Cross River",
      "Bayelsa",
      "Anambra",
      "Enugu",
      "Imo",
      "Abia",
      "Ebonyi",
    ],
    fee: 6500,
    eta: "2–4 business days",
  },
  {
    zone: "Northern States",
    states: [
      "Kano",
      "Kaduna",
      "Katsina",
      "Sokoto",
      "Zamfara",
      "Kebbi",
      "Jigawa",
      "Bauchi",
      "Gombe",
      "Borno",
      "Yobe",
      "Adamawa",
      "Taraba",
    ],
    fee: 7500,
    eta: "3–5 business days",
  },
];

export const NIGERIAN_STATES: string[] = NIGERIA_SHIPPING_ZONES.flatMap(
  (z) => z.states
).sort();

export const SAMPLE_LGAS_BY_STATE: Record<string, string[]> = {
  Lagos: [
    "Ikeja",
    "Eti-Osa (Victoria Island / Lekki)",
    "Lagos Island",
    "Surulere",
    "Yaba / Lagos Mainland",
    "Kosofe",
    "Alimosho",
    "Amuwo-Odofin",
    "Ikorodu",
    "Apapa",
  ],
  "FCT Abuja": [
    "Abuja Municipal (AMAC / Wuse / Maitama / Garki)",
    "Bwari",
    "Gwagwalada",
    "Kuje",
  ],
  Rivers: ["Port Harcourt", "Obio-Akpor", "Eleme", "Oyigbo"],
  Oyo: ["Ibadan North", "Ibadan South-West", "Akinyele", "Egbeda"],
  Ogun: ["Abeokuta South", "Abeokuta North", "Ado-Odo/Ota", "Sagamu", "Ijebu Ode"],
  Kano: ["Kano Municipal", "Nassarawa", "Fagge", "Tarauni"],
  Anambra: ["Awka South", "Onitsha North", "Onitsha South", "Nnewi North"],
  Enugu: ["Enugu North", "Enugu South", "Enugu East", "Nsukka"],
  Delta: ["Warri South", "Oshimili South (Asaba)", "Uvwie", "Sapele"],
  Edo: ["Oredo (Benin City)", "Egor", "Ikpoba-Okha"],
};

export function getShippingQuote(
  state: string,
  subtotal: number,
  deliveryMethod: "doorstep" | "pickup",
  freeThreshold = 150000
): { fee: number; eta: string; zone: string } {
  if (deliveryMethod === "pickup") {
    return {
      fee: 0,
      eta: "Ready in 4 hours (Victoria Island / Balogun Showroom)",
      zone: "Showroom Pickup",
    };
  }
  const match = NIGERIA_SHIPPING_ZONES.find((z) => z.states.includes(state));
  const baseFee = match?.fee ?? 6500;
  return {
    fee: subtotal >= freeThreshold ? 0 : baseFee,
    eta: match?.eta ?? "2–4 business days",
    zone: match?.zone ?? "Nationwide",
  };
}
