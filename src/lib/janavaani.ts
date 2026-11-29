export type CivicCategory = "electricity" | "municipal" | "water" | "schemes";

export type CivicChannel = {
  category: CivicCategory;
  title: string;
  titleTe: string;
  department: string;
  departmentTe: string;
  portal: string;
  portalLabel: string;
  helpline?: "1902" | "1912";
  urgency: "Routine" | "Moderate" | "High";
};

export const civicChannels: Record<CivicCategory, CivicChannel> = {
  electricity: {
    category: "electricity",
    title: "Electricity & streetlights",
    titleTe: "విద్యుత్ & వీధి దీపాలు",
    department: "APSPDCL / Municipal Electrical Wing",
    departmentTe: "APSPDCL / మున్సిపల్ ఎలక్ట్రికల్ విభాగం",
    portal: "https://www.apspdcl.in/ConsumerDashboard/CccLodgeComplaint.jsp",
    portalLabel: "APSPDCL complaint portal",
    helpline: "1912",
    urgency: "Moderate",
  },
  municipal: {
    category: "municipal",
    title: "Roads, drainage & sanitation",
    titleTe: "రోడ్లు, డ్రైనేజ్ & పారిశుద్ధ్యం",
    department: "Municipal / Panchayat Engineering & Sanitation (CDMA)",
    departmentTe: "మున్సిపల్ / పంచాయతీ ఇంజినీరింగ్ & పారిశుద్ధ్య విభాగం (CDMA)",
    portal: "https://cdma.ap.gov.in/services/grievances/",
    portalLabel: "CDMA grievances portal",
    helpline: "1902",
    urgency: "Moderate",
  },
  water: {
    category: "water",
    title: "Drinking water & general grievances",
    titleTe: "తాగునీరు & సాధారణ ఫిర్యాదులు",
    department: "AP PGRS (Meekosam / Spandana)",
    departmentTe: "AP PGRS (మీకోసం / స్పందన)",
    portal: "https://meekosam.ap.gov.in",
    portalLabel: "Meekosam / Spandana portal",
    helpline: "1902",
    urgency: "Moderate",
  },
  schemes: {
    category: "schemes",
    title: "Government schemes & certificates",
    titleTe: "ప్రభుత్వ పథకాలు & ధృవపత్రాలు",
    department: "AP Seva / Grama Ward Sachivalayam",
    departmentTe: "AP సేవ / గ్రామ వార్డు సచివాలయం",
    portal: "https://apseva.ap.gov.in/",
    portalLabel: "AP Seva portal",
    urgency: "Routine",
  },
};

const schemeTerms = [
  "scheme",
  "schemes",
  "certificate",
  "certificates",
  "welfare",
  "pension",
  "eligibility",
  "పథకం",
  "పథకాలు",
  "సంక్షేమం",
  "ధృవపత్రం",
  "ధృవపత్రాలు",
];

const electricityTerms = [
  "streetlight",
  "street light",
  "electricity",
  "power cut",
  "power outage",
  "electric pole",
  "విద్యుత్",
  "కరెంటు",
  "వీధి దీపం",
  "వీధి దీపాలు",
];

const municipalTerms = [
  "drain",
  "drainage",
  "sewage",
  "sanitation",
  "garbage",
  "pothole",
  "potholes",
  "road",
  "roads",
  "రోడ్డు",
  "రోడ్లు",
  "గుంత",
  "గుంతలు",
  "డ్రైనేజ్",
  "మురుగు",
  "చెత్త",
  "పారిశుద్ధ్యం",
];

const waterTerms = [
  "water",
  "drinking water",
  "borewell",
  "bore well",
  "water pipe",
  "నీరు",
  "తాగునీరు",
  "నీటి పైపు",
  "బోర్‌వెల్",
];

export function classifyCivicRequest(message: string): CivicChannel {
  const normalizedMessage = message.toLocaleLowerCase();
  const includesAny = (terms: string[]) => terms.some((term) => normalizedMessage.includes(term));

  if (includesAny(schemeTerms)) return civicChannels.schemes;
  if (includesAny(electricityTerms)) return civicChannels.electricity;
  if (includesAny(waterTerms)) return civicChannels.water;
  if (includesAny(municipalTerms)) return civicChannels.municipal;
  return civicChannels.water;
}

export function extractLocation(message: string): string {
  const englishLocation = message.match(/\b(?:near|at|in|village|mandal|ward)\s+([^,.!?]+)/i)?.[1];
  const teluguLabelLocation = message.match(
    /(?:ప్రాంతం|గ్రామం|వార్డు|మండలం)\s*[:-]?\s*([^,.!?]+)/u,
  )?.[1];
  const teluguNearbyLocation = message.match(/([^,.!?]+?)\s+(?:దగ్గర|సమీపంలో|వద్ద)/u)?.[1];
  const rawCandidate = englishLocation ?? teluguLabelLocation ?? teluguNearbyLocation;
  const candidate = rawCandidate?.trim().replace(/\s+/g, " ");
  const genericLocations = /^(our|my|the)?\s*(street|area|locality|village|ward|mandal)$/i;
  const genericTeluguLocations = /^(మన|మా|నా)?\s*(వీధి|ప్రాంతం|గ్రామం|వార్డు|మండలం)$/u;
  const cleanedCandidate =
    teluguNearbyLocation && !englishLocation && !teluguLabelLocation
      ? candidate?.split(" ").slice(-2).join(" ")
      : candidate;

  if (
    cleanedCandidate &&
    cleanedCandidate.length <= 56 &&
    !genericLocations.test(cleanedCandidate) &&
    !genericTeluguLocations.test(cleanedCandidate)
  ) {
    return cleanedCandidate.replace(/\s+(street|area|locality)$/i, "");
  }

  return "Local Ward / Mandal";
}

export function getUrgency(
  message: string,
  defaultUrgency: CivicChannel["urgency"],
): CivicChannel["urgency"] {
  const normalizedMessage = message.toLocaleLowerCase();
  const urgentTerms = [
    "danger",
    "dangerous",
    "emergency",
    "sparking",
    "fire",
    "accident",
    "ప్రమాదం",
  ];

  if (urgentTerms.some((term) => normalizedMessage.includes(term))) return "High";
  return defaultUrgency;
}

export function createTrackingId(randomValue = Math.random(), now = new Date()): string {
  const serial = Math.floor(randomValue * 900) + 100;
  return `#JV-${now.getFullYear()}-${serial}`;
}
