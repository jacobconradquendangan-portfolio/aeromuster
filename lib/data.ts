export type Notice = {
  id: string;
  title: string;
  body: string;
  time: string;
  category: "Emergency" | "Advisory" | "Notice";
  read: boolean;
};

export const initialNotices: Notice[] = [
  {
    id: "n1",
    title: "Terminal 1 evacuation drill at 14:00",
    body: "A scheduled evacuation drill will run for 20 minutes. Follow the marshals and the red exit route on the emergency map. This is only a drill.",
    time: "2 min ago",
    category: "Emergency",
    read: false,
  },
  {
    id: "n2",
    title: "Heavy rain advisory — allow extra time",
    body: "Pampanga is under a thunderstorm advisory. Immigration and security queues may be longer than usual. Departing passengers should be at the terminal 3 hours before their flight.",
    time: "32 min ago",
    category: "Advisory",
    read: false,
  },
  {
    id: "n3",
    title: "Lost item turned over at Gate 7",
    body: "A black trolley bag was turned over to the Lost & Found counter on Level 1, Arrivals. Present your baggage tag and a valid ID to claim it.",
    time: "1 hr ago",
    category: "Notice",
    read: false,
  },
  {
    id: "n4",
    title: "Runway maintenance 22:00 – 04:00",
    body: "Runway 02/20 will be closed for scheduled maintenance tonight. Some flights may be retimed; check with your airline for the latest schedule.",
    time: "Yesterday",
    category: "Advisory",
    read: true,
  },
];

export const announcements = [
  {
    id: "a1",
    title: "Free Wi-Fi in all terminals",
    body: "Connect to “CRK Free Wi-Fi” and sign in with your mobile number. Airport staff will never ask for a one-time PIN.",
  },
  {
    id: "a2",
    title: "eGovPH service kiosks are open",
    body: "National certificates, travel clearances and other government services are available at the eGovPH kiosks on Level 1.",
  },
  {
    id: "a3",
    title: "Wheelchair and special assistance",
    body: "Request assistance at any information desk or through your airline at least 48 hours before departure.",
  },
];

// MOCK DATA: every number here is fictional (555-01xx range) and will not connect.
// None of these placeholders reach a real agency — swap in verified hotlines before any real use.
export type Service = {
  slug: string;
  name: string;
  short: string;
  logo: string;
  role: string;
  phone: string;
  phoneLabel: string;
  hours: string;
};

export const emergencyServices: Service[] = [
  {
    slug: "pnp",
    name: "Philippine National Police",
    short: "PNP",
    logo: "/img/svc-pnp.png",
    role: "Airport police, security response and incident reports. CRK Airport Police Station responds through the emergency line.",
    phone: "5550101",
    phoneLabel: "555-0101",
    hours: "24 hours",
  },
  {
    slug: "crk",
    name: "Clark International Airport",
    short: "CRK",
    logo: "/img/svc-crk.png",
    role: "Terminal operations, passenger assistance and flight information. Operated by LIPAD Corp.",
    phone: "0455550102",
    phoneLabel: "(045) 555-0102",
    hours: "24 hours",
  },
  {
    slug: "bfp",
    name: "Bureau of Fire Protection",
    short: "BFP",
    logo: "/img/svc-bfp.png",
    role: "Airport rescue and firefighting (ARFF), fire safety inspections.",
    phone: "5550103",
    phoneLabel: "555-0103",
    hours: "24 hours",
  },
];

export const governmentServices: Service[] = [
  {
    slug: "caap",
    name: "Civil Aviation Authority",
    short: "CAAP",
    logo: "/img/svc-caap.png",
    role: "Aviation safety oversight and passenger rights concerns. 24/7 Operations Center on locals 2234–2235.",
    phone: "025550104",
    phoneLabel: "(02) 555-0104",
    hours: "Mon–Fri, 8:00 – 17:00",
  },
  {
    slug: "bi",
    name: "Bureau of Immigration",
    short: "BI",
    logo: "/img/svc-bi.png",
    role: "Immigration clearance, travel document and visa questions.",
    phone: "025550105",
    phoneLabel: "(02) 555-0105",
    hours: "24 hours",
  },
  {
    slug: "dot",
    name: "Department of Tourism",
    short: "DOT",
    logo: "/img/svc-dot.png",
    role: "Tourist Assistance Call Center, 24/7 — accredited guides and destination information.",
    phone: "5550106",
    phoneLabel: "555-0106",
    hours: "24 hours",
  },
];

export const evacuationSteps = [
  {
    title: "Stop and stay calm",
    body: "Pause what you are doing, stay low and listen for instructions from airport marshals and the public address system.",
  },
  {
    title: "Leave everything behind",
    body: "Do not collect bags, duty-free items or check-in luggage. Carry only your phone and travel documents if they are already with you.",
  },
  {
    title: "Follow the red route",
    body: "Use the signed emergency exits shown in red on the airport emergency map. Never use lifts or escalators.",
  },
  {
    title: "Help others carefully",
    body: "Assist children and passengers with reduced mobility, but do not block the exit path. Airport staff will handle medical cases.",
  },
  {
    title: "Report to the assembly point",
    body: "Proceed to Assembly Area C — the open car park across from the main terminal entrance — and stay clear of the apron.",
  },
  {
    title: "Wait for the all-clear",
    body: "Do not return to the terminal until airport security and the ARFF team announce that it is safe. Follow posted updates in the app.",
  },
];

/* ------------------------------------------------------------------ */
/* Emergency alert system (research function 1)                        */
/* ------------------------------------------------------------------ */

export type AlertSeverity = "critical" | "high" | "moderate" | "info";

export const alertSeverities: { id: AlertSeverity; label: string; note: string }[] = [
  { id: "critical", label: "Critical", note: "Immediate danger to life. Full-screen alert." },
  { id: "high", label: "High", note: "Act now, avoid the affected area." },
  { id: "moderate", label: "Moderate", note: "Be aware, expect disruption." },
  { id: "info", label: "Info", note: "Routine notice, no action needed." },
];

export type AlertKind = "earthquake" | "fire" | "bomb-threat" | "security" | "medical" | "weather" | "drill";

export const alertKinds: { id: AlertKind; label: string; defaultSource: string }[] = [
  { id: "earthquake", label: "Earthquake", defaultSource: "CRK Airport Operations" },
  { id: "fire", label: "Fire / smoke", defaultSource: "Airport Rescue & Firefighting (ARFF)" },
  { id: "bomb-threat", label: "Bomb threat", defaultSource: "PNP AVSEGROUP" },
  { id: "security", label: "Security incident", defaultSource: "PNP Airport Police" },
  { id: "medical", label: "Medical emergency", defaultSource: "CRK Medical Team" },
  { id: "weather", label: "Weather / disruption", defaultSource: "CRK Terminal Operations" },
  { id: "drill", label: "Drill / test", defaultSource: "Airport Emergency Committee" },
];

export type AirportAlert = {
  id: string;
  kind: AlertKind;
  kindLabel: string;
  severity: AlertSeverity;
  headline: string;
  instructions: string;
  area: string;
  source: string;
  issuedAt: string;
  test: boolean;
  acknowledged: boolean;
  reached: number;
  ackCount: number;
};

export const seededAlerts: AirportAlert[] = [
  {
    id: "alert-drill-14",
    kind: "drill",
    kindLabel: "Drill / test",
    severity: "info",
    headline: "Scheduled evacuation drill — Terminal 1, 14:00",
    instructions:
      "Marshals will walk the red exit route for 20 minutes. Stay seated until a marshal reaches your gate, then follow the nearest red exit and gather at Assembly Area C. This is a drill only — no emergency exists and no flights are affected.",
    area: "Terminal 1 · all levels",
    source: "Airport Emergency Committee",
    issuedAt: "Today · 13:40",
    test: true,
    acknowledged: false,
    reached: 1480,
    ackCount: 612,
  },
  {
    id: "alert-weather-02",
    kind: "weather",
    kindLabel: "Weather / disruption",
    severity: "moderate",
    headline: "Thunderstorm advisory — longer immigration queues",
    instructions:
      "Pampanga is under a thunderstorm advisory until 21:00. Allow an extra 45 minutes for security and immigration, and expect ramp activity to pause during lightning. Check the status boards for gate changes.",
    area: "Terminal 1 · departures",
    source: "CRK Terminal Operations",
    issuedAt: "Today · 11:05",
    test: false,
    acknowledged: false,
    reached: 2130,
    ackCount: 1874,
  },
  {
    id: "alert-medical-01",
    kind: "medical",
    kindLabel: "Medical emergency",
    severity: "high",
    headline: "Medical response near Gate 5 — use the west corridor",
    instructions:
      "The Airport Medical Team is attending an incident outside Gate 5. Keep the west corridor clear for the stretcher team and use the central walkway instead. If you need first aid, the clinic on Level 1 near Gate 3 is open.",
    area: "Level 2 · Gate 5 corridor",
    source: "CRK Medical Team",
    issuedAt: "Yesterday · 18:22",
    test: false,
    acknowledged: true,
    reached: 980,
    ackCount: 902,
  },
];

export type AdminLogEntry = {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
};

export const seededAdminLog: AdminLogEntry[] = [
  {
    id: "log-1",
    at: "Yesterday · 18:20",
    actor: "M. Santos · Alert administrator",
    action: "Published alert",
    detail: "Medical response near Gate 5 · Level 2",
  },
  {
    id: "log-2",
    at: "Yesterday · 17:58",
    actor: "M. Santos · Alert administrator",
    action: "Acknowledged delivery",
    detail: "210 recipients acknowledged within 4 minutes",
  },
  {
    id: "log-3",
    at: "Today · 13:38",
    actor: "Airport Emergency Committee",
    action: "Sent test alert",
    detail: "Evacuation drill notice · Terminal 1",
  },
];

export type Role = "passenger" | "admin";

export const demoPasscode = "SAFE-DEMO";

/* ------------------------------------------------------------------ */
/* SOS assistance requests (research function 4)                       */
/* ------------------------------------------------------------------ */

export type SosCategory = {
  id: string;
  label: string;
  routedTo: string;
  desk: string;
  note: string;
};

export const sosCategories: SosCategory[] = [
  {
    id: "medical",
    label: "Medical emergency",
    routedTo: "CRK Medical Team",
    desk: "Airport clinic · Level 1 near Gate 3",
    note: "A responder brings a defibrillator and stretcher to your location.",
  },
  {
    id: "fire",
    label: "Fire or smoke",
    routedTo: "ARFF / Bureau of Fire Protection",
    desk: "Airport rescue & firefighting station",
    note: "ARFF responds from the station beside the apron within 3 minutes.",
  },
  {
    id: "security",
    label: "Security or police",
    routedTo: "PNP Airport Police",
    desk: "PNP desk · Level 2, north concourse",
    note: "Airport police handle fights, theft, threats and unruly passengers.",
  },
  {
    id: "suspicious",
    label: "Suspicious item",
    routedTo: "PNP AVSEGROUP",
    desk: "Security control room · Level 1",
    note: "Never touch or move the item — AVSEGROUP and EOD/K9 are notified.",
  },
  {
    id: "lost-person",
    label: "Lost person",
    routedTo: "Passenger Services",
    desk: "Information desk · Level 1, Arrivals",
    note: "Passenger Services start a PA page and alert the marshals on your level.",
  },
  {
    id: "other",
    label: "Something else",
    routedTo: "CRK Terminal Operations",
    desk: "Operations center · Level 1",
    note: "Operations triage the request and route it to the right desk.",
  },
];

export type SosStatus = "received" | "acknowledged" | "assigned" | "cancelled";

export const sosStatusLabels: Record<SosStatus, string> = {
  received: "Received",
  acknowledged: "Acknowledged",
  assigned: "Responder assigned",
  cancelled: "Cancelled",
};

export type SosRequest = {
  id: string;
  ref: string;
  categoryId: string;
  categoryLabel: string;
  routedTo: string;
  description: string;
  location: string;
  notifyContact: boolean;
  channel: "call" | "message";
  createdAt: string;
  status: SosStatus;
};

export const sosDefaultLocation = "Terminal 1 · Level 2 · near Gate 7";
export const emergencyContactName = "John Doe (brother)";

/* ------------------------------------------------------------------ */
/* Terminal navigation (research function 5)                           */
/* ------------------------------------------------------------------ */

export type NavGroup = "Gates" | "Check-in & immigration" | "Facilities" | "Transport";

export type FloorId = "12" | "3";

export type MapPoint = { x: number; y: number };

export type NavSpot = {
  id: string;
  name: string;
  group: NavGroup;
  level: string;
  landmark: string;
  walk: string;
  directions: string[];
  floor?: FloorId;
  point?: MapPoint;
};

/* Gate positions as percentages of the 1000 x 640 plan grid. */
const gateLayout: Record<number, { floor: FloorId; point: MapPoint }> = {
  1: { floor: "12", point: { x: 15, y: 45.9 } },
  2: { floor: "12", point: { x: 24, y: 45.9 } },
  3: { floor: "12", point: { x: 33, y: 45.9 } },
  4: { floor: "12", point: { x: 42, y: 45.9 } },
  5: { floor: "12", point: { x: 52, y: 49.1 } },
  6: { floor: "12", point: { x: 60, y: 49.1 } },
  7: { floor: "12", point: { x: 68, y: 49.1 } },
  8: { floor: "12", point: { x: 75, y: 49.1 } },
  9: { floor: "3", point: { x: 76, y: 56.4 } },
  10: { floor: "3", point: { x: 76, y: 67.3 } },
  11: { floor: "3", point: { x: 76, y: 78.3 } },
  12: { floor: "3", point: { x: 76, y: 89.2 } },
};

function gateSpot(gate: number): NavSpot {
  const level = gate <= 4 ? "Level 1" : gate <= 8 ? "Level 2" : "Level 3";
  const wing = gate <= 4 ? "south concourse" : gate <= 8 ? "central concourse" : "north concourse";
  const side = gate % 2 === 0 ? "right" : "left";
  return {
    id: `gate-${gate}`,
    name: `Gate ${gate}`,
    group: "Gates",
    level,
    landmark: `${wing}, ${level} departures`,
    walk: `${3 + gate} min from security screening`,
    floor: gateLayout[gate].floor,
    point: gateLayout[gate].point,
    directions: [
      `Clear security on ${level} and turn into the ${wing}.`,
      `Follow the overhead gate numbers along the corridor to Gate ${gate}.`,
      `The boarding counter and waiting seats are on the ${side} of the walkway.`,
      "To return to the main hall, use the central escalators or the lifts.",
    ],
  };
}

export const navSpots: NavSpot[] = [
  ...Array.from({ length: 12 }, (_, index) => gateSpot(index + 1)),
  {
    id: "check-in",
    name: "Check-in hall",
    group: "Check-in & immigration",
    level: "Level 1",
    landmark: "Main entrance, beside the departure ramp",
    walk: "1 min from the terminal entrance",
    directions: [
      "Enter through the main doors on Level 1 and keep the departure ramp on your left.",
      "Airline check-in counters run along the full length of the hall, numbered by airline.",
      "Bag drop and oversized baggage are at the far end, next to the eGovPH kiosks.",
    ],
  },
  {
    id: "immigration",
    name: "Immigration counters",
    group: "Check-in & immigration",
    level: "Level 3",
    landmark: "After security, before the north concourse",
    walk: "4 min from security screening",
    directions: [
      "Clear the security checkpoint on Level 3.",
      "Walk straight past the duty-free walkway to the immigration hall.",
      "Join the lane marked for your passport type — the counters are numbered 1 to 14.",
    ],
  },
  {
    id: "baggage-claim",
    name: "Baggage claim",
    group: "Check-in & immigration",
    level: "Level 1",
    landmark: "Arrivals hall, carousels 1–4",
    walk: "3 min from the arrival gate",
    directions: [
      "Follow the Arrivals signs down the escalators to Level 1.",
      "Carousel numbers are shown on the screens above the belt — check your flight number.",
      "Oversized baggage is delivered at the counter beside carousel 4.",
    ],
  },
  {
    id: "first-aid",
    name: "First aid station & clinic",
    group: "Facilities",
    level: "Level 1",
    landmark: "Near Gate 3, opposite the washrooms",
    walk: "2 min from Arrivals",
    directions: [
      "From Arrivals, walk towards the public transport bay and keep left.",
      "The clinic is the white door beside the first aid sign, next to Gate 3.",
      "Staffed 24 hours — walk in or send an SOS request from the home screen.",
    ],
  },
  {
    id: "lost-found",
    name: "Lost & Found",
    group: "Facilities",
    level: "Level 1",
    landmark: "Arrivals, beside the information desk",
    walk: "2 min from baggage claim",
    directions: [
      "Exit the baggage hall into the Arrivals concourse.",
      "The Lost & Found counter is immediately to the right of the information desk.",
      "Bring your baggage tag and a valid ID to claim an item.",
    ],
  },
  {
    id: "egovph",
    name: "eGovPH kiosk",
    group: "Facilities",
    level: "Level 1",
    landmark: "Arrivals concourse, next to the ATMs",
    walk: "3 min from the main entrance",
    directions: [
      "Walk through the main hall towards the Arrivals concourse.",
      "The eGovPH kiosks are the blue-lit units beside the ATM row.",
      "Bring a valid ID and your reference number for certificate pick-ups.",
    ],
  },
  {
    id: "prayer-room",
    name: "Prayer room",
    group: "Facilities",
    level: "Level 1",
    landmark: "Landside, near the transport bay",
    walk: "5 min from check-in",
    directions: [
      "From the check-in hall, walk towards the west exit and the transport bay.",
      "Turn right before the doors; the prayer room is signposted on the wall.",
      "Abolution areas are next door and are open 24 hours.",
    ],
  },
  {
    id: "washrooms",
    name: "Washrooms & baby care",
    group: "Facilities",
    level: "Level 1 & 3",
    landmark: "Arrivals hall and the departure concourse",
    walk: "Under 2 min from most gates",
    directions: [
      "Level 1: beside the Arrivals information desk and next to Gate 3.",
      "Level 3: behind the central escalators and at the end of the north concourse.",
      "Baby changing is available in the Level 1 accessible washroom.",
    ],
  },
  {
    id: "info-desk",
    name: "Information desk",
    group: "Facilities",
    level: "Level 1",
    landmark: "Arrivals concourse, under the flight boards",
    walk: "1 min from baggage claim",
    directions: [
      "Leave the baggage hall and follow the signs to the Arrivals concourse.",
      "The desk sits directly under the flight information boards.",
      "Staff can page a lost companion and arrange wheelchair assistance.",
    ],
  },
  {
    id: "transport-bay",
    name: "Transport bay (taxi & bus)",
    group: "Transport",
    level: "Level 1",
    landmark: "West exit, outside the Arrivals doors",
    walk: "4 min from baggage claim",
    directions: [
      "Exit the Arrivals hall through the west doors.",
      "Metered taxis queue at bay 1; ride-hailing pick-ups are at bay 3.",
      "The provincial bus stop is across the road, past the covered walkway.",
    ],
  },
  {
    id: "parking",
    name: "Car park & rental desks",
    group: "Transport",
    level: "Level 1",
    landmark: "Opposite the main entrance",
    walk: "6 min from check-in",
    directions: [
      "Exit the terminal through the main entrance on Level 1.",
      "Cross the covered walkway to the multi-level car park.",
      "Rental car desks are on the ground floor, beside the lift lobby.",
    ],
  },
];

export const navGroups: (NavGroup | "All")[] = [
  "All",
  "Gates",
  "Check-in & immigration",
  "Facilities",
  "Transport",
];

/* ------------------------------------------------------------------ */
/* Emergency map plans and pins (research functions 1 and 5)           */
/* ------------------------------------------------------------------ */

export type MapFloor = {
  id: FloorId;
  label: string;
  short: string;
  src: string;
  alt: string;
  detail: string;
  aspect: string;
};

export const mapFloors: MapFloor[] = [
  {
    id: "12",
    label: "Level 1 & 2",
    short: "L1–2",
    src: "/img/crk-level12.svg",
    alt: "SafePass schematic of Levels 1 and 2 showing the check-in hall, west concourse, baggage claim, clinic and Gates 1 to 8 with exits, stairs and assembly routes",
    detail:
      "Arrivals, check-in and the domestic concourse. Primary exits open to the west and south curbside.",
    aspect: "1000 / 640",
  },
  {
    id: "3",
    label: "Level 3",
    short: "L3",
    src: "/img/crk-level3.svg",
    alt: "SafePass schematic of Level 3 showing check-in, security, immigration, duty free and Gates 9 to 12 on the north pier with its stairwells",
    detail:
      "International departures, immigration and the north pier. Use the two stairwells on the pier.",
    aspect: "1000 / 640",
  },
];

export type MapPinKind = "gate" | "extinguisher" | "hose" | "aed" | "exit" | "assembly";

export type MapPin = {
  id: string;
  kind: MapPinKind;
  name: string;
  floor: FloorId;
  point: MapPoint;
  spotId?: string;
  nearest?: string;
  note?: string;
};

const gatePins: MapPin[] = navSpots.flatMap((spot) =>
  spot.group === "Gates" && spot.floor && spot.point
    ? [
        {
          id: `pin-${spot.id}`,
          kind: "gate" as const,
          name: spot.name,
          floor: spot.floor,
          point: spot.point,
          spotId: spot.id,
        },
      ]
    : [],
);

/* Fire-safety equipment positions are simulated for this prototype. */
export const mapPins: MapPin[] = [
  ...gatePins,
  {
    id: "ext-12-concourse",
    kind: "extinguisher",
    name: "Fire extinguisher · west concourse",
    floor: "12",
    point: { x: 11, y: 33.5 },
    nearest: "West concourse stairwell, beside the info desk",
    note: "Mounted beside the west concourse stairwell, next to the info desk.",
  },
  {
    id: "ext-12-clinic",
    kind: "extinguisher",
    name: "Fire extinguisher · clinic",
    floor: "12",
    point: { x: 43.5, y: 33 },
    nearest: "First aid clinic, at the hall end of the west concourse",
    note: "On the wall outside the first aid clinic, facing the main hall.",
  },
  {
    id: "ext-12-hall",
    kind: "extinguisher",
    name: "Fire extinguisher · check-in hall",
    floor: "12",
    point: { x: 64, y: 39.1 },
    nearest: "Seating row, below the end of the check-in counters",
    note: "On the wall beside the seating row, below the check-in counters.",
  },
  {
    id: "ext-12-pier",
    kind: "extinguisher",
    name: "Fire extinguisher · north pier",
    floor: "12",
    point: { x: 86, y: 52.2 },
    nearest: "Pier stairwell, 15 m from the Gate 8 hold room",
    note: "Beside the pier stairwell, 15 m from the Gate 8 hold room.",
  },
  {
    id: "hose-12",
    kind: "hose",
    name: "Fire hose reel · east hall",
    floor: "12",
    point: { x: 90, y: 44.5 },
    nearest: "East wall of the main hall, beside the stair",
    note: "Recessed cabinet on the east wall of the main hall, beside the stair.",
  },
  {
    id: "aed-12-checkin",
    kind: "aed",
    name: "AED · check-in hall",
    floor: "12",
    point: { x: 67, y: 16 },
    nearest: "Head of the check-in counters, above the flight boards",
    note: "Wall-mounted at the head of the check-in counters, above the flight boards.",
  },
  {
    id: "aed-12-info",
    kind: "aed",
    name: "AED · west concourse",
    floor: "12",
    point: { x: 47, y: 36.5 },
    nearest: "Hall end of the west concourse, opposite the clinic",
    note: "Wall cabinet at the hall end of the west concourse, opposite the clinic.",
  },
  {
    id: "exit-12-west",
    kind: "exit",
    name: "West exit · curbside",
    floor: "12",
    point: { x: 8, y: 39.1 },
    nearest: "Public transport bay, west curbside",
    note: "Opens to the public transport bay and the covered walkway.",
  },
  {
    id: "exit-12-south",
    kind: "exit",
    name: "South exit · curbside",
    floor: "12",
    point: { x: 45.5, y: 54.7 },
    nearest: "South curbside, by Assembly Area C",
    note: "Opens to the south curbside and Assembly Area C.",
  },
  {
    id: "assembly-12",
    kind: "assembly",
    name: "Assembly Area C",
    floor: "12",
    point: { x: 35, y: 71.1 },
    nearest: "Open ground beyond the south curbside",
    note: "Open ground beyond the south curbside. Wait for a marshal before re-entering.",
  },
  {
    id: "ext-3-security",
    kind: "extinguisher",
    name: "Fire extinguisher · security screening",
    floor: "3",
    point: { x: 70, y: 20.9 },
    nearest: "Security screening lanes, by the staff door",
    note: "Behind the security lanes, beside the staff door.",
  },
  {
    id: "ext-3-pier-north",
    kind: "extinguisher",
    name: "Fire extinguisher · pier stairwell",
    floor: "3",
    point: { x: 86, y: 52.2 },
    nearest: "North pier stairwell, between Gates 9 and 10",
    note: "At the north pier stairwell, between the Gate 9 and Gate 10 hold rooms.",
  },
  {
    id: "ext-3-pier-south",
    kind: "extinguisher",
    name: "Fire extinguisher · pier end",
    floor: "3",
    point: { x: 86, y: 85.2 },
    nearest: "End-of-pier stairwell, near Gate 12",
    note: "Beside the end-of-pier stairwell, near Gate 12.",
  },
  {
    id: "hose-3",
    kind: "hose",
    name: "Fire hose reel · east hall",
    floor: "3",
    point: { x: 90.5, y: 44.5 },
    nearest: "East wall of the departures hall",
    note: "Recessed cabinet on the east wall of the departures hall.",
  },
  {
    id: "aed-3-immigration",
    kind: "aed",
    name: "AED · immigration hall",
    floor: "3",
    point: { x: 82, y: 23.4 },
    nearest: "End of the immigration counters, by the staff desk",
    note: "At the end of the immigration counters, beside the staff desk.",
  },
  {
    id: "aed-3-pier",
    kind: "aed",
    name: "AED · north pier",
    floor: "3",
    point: { x: 79, y: 52 },
    nearest: "Opposite the Gate 9 lounge seating",
    note: "Wall cabinet opposite the Gate 9 lounge seating.",
  },
  {
    id: "exit-3-hall",
    kind: "exit",
    name: "South exit · departures hall",
    floor: "3",
    point: { x: 45.5, y: 54.7 },
    nearest: "Forecourt, by Assembly Area C",
    note: "Opens onto the forecourt and Assembly Area C.",
  },
  {
    id: "exit-3-pier",
    kind: "exit",
    name: "North pier stairwell exit",
    floor: "3",
    point: { x: 80.6, y: 93.1 },
    nearest: "North pier end, beside the stairwell",
    note: "Stairwell down to the apron exit; do not use the lifts.",
  },
  {
    id: "assembly-3",
    kind: "assembly",
    name: "Assembly Area C",
    floor: "3",
    point: { x: 35, y: 71.1 },
    nearest: "Open ground beyond the forecourt",
    note: "Open ground beyond the forecourt. Wait for a marshal before re-entering.",
  },
];

/* ------------------------------------------------------------------ */
/* Recovery plans (research function 3, Appendix A)                    */
/* ------------------------------------------------------------------ */

export type RecoveryItem = { area: string; action: string; responsible?: string };

export type RecoveryPhase = {
  id: "before" | "during" | "after";
  label: string;
  items: RecoveryItem[];
};

export type RecoveryPlan = {
  id: "earthquake" | "fire" | "medical";
  title: string;
  summary: string;
  objective: string;
  rightNow: string[];
  phases: RecoveryPhase[];
  integration: string[];
};

export const recoveryPlans: RecoveryPlan[] = [
  {
    id: "earthquake",
    title: "Earthquake",
    summary: "Drop, cover and hold on, then evacuate only when the shaking stops.",
    objective:
      "Protect passengers, personnel and stakeholders from earthquake injuries and structural hazards, evacuate safely when needed, and restore operations only after inspections.",
    rightNow: [
      "Drop, cover and hold on. Stay away from glass, windows and hanging fixtures.",
      "Do not run for the exits while the ground is still shaking.",
      "When the shaking stops, leave by the stairs if a marshal directs you and gather at Assembly Area C.",
      "Help children, older passengers and anyone with reduced mobility — do not block the exit path.",
    ],
    phases: [
      {
        id: "before",
        label: "Before — preparedness and prevention",
        items: [
          {
            area: "Risk assessment",
            action: "Conduct earthquake vulnerability assessments of terminal facilities.",
          },
          {
            area: "Structural safety",
            action:
              "Conduct regular structural inspections and ensure compliance with safety requirements.",
          },
          {
            area: "Emergency procedures",
            action: "Develop and disseminate earthquake response and evacuation procedures.",
          },
          {
            area: "Evacuation routes",
            action:
              "Identify safe and accessible evacuation routes, emergency exits, and designated assembly areas.",
          },
          {
            area: "Personnel training",
            action:
              "Conduct earthquake drills and train airport employees in Drop, Cover, and Hold On procedures.",
          },
          {
            area: "Emergency equipment",
            action:
              "Maintain emergency lighting, first-aid kits, flashlights, emergency communication devices, and other necessary supplies.",
          },
          {
            area: "Passenger information",
            action:
              "Provide earthquake safety instructions through terminal announcements, digital displays, and Airport SafePass.",
          },
          {
            area: "Coordination",
            action:
              "Establish communication arrangements with PHIVOLCS, local DRRMO, BFP, PNP, and medical responders as appropriate.",
          },
        ],
      },
      {
        id: "during",
        label: "During — emergency response",
        items: [
          {
            area: "Immediate protection",
            action:
              "Instruct passengers and personnel to Drop, Cover, and Hold On. Stay away from glass panels, windows, hanging objects, and unsecured equipment.",
          },
          {
            area: "Emergency announcement",
            action:
              "Issue appropriate safety announcements. Avoid instructing people to run toward exits while the ground is shaking.",
          },
          {
            area: "Stop nonessential activities",
            action:
              "Suspend nonessential terminal activities and coordinate with air traffic services regarding any necessary restrictions to aircraft or airside operations.",
          },
          {
            area: "Initial assessment",
            action:
              "Identify visible damage, fires, electrical hazards, falling debris, and injured individuals without exposing responders to unnecessary danger.",
          },
          {
            area: "Controlled evacuation",
            action:
              "Once shaking stops, evacuate affected areas if directed by the Incident Commander or when conditions make continued occupancy unsafe. Use designated safe routes.",
          },
          {
            area: "Assistance to vulnerable passengers",
            action:
              "Assist persons with disabilities, elderly passengers, children, pregnant passengers, and individuals requiring additional support.",
          },
          {
            area: "Medical response",
            action:
              "Provide first aid within personnel training and call qualified medical responders for injured individuals.",
          },
          {
            area: "Accountability",
            action:
              "Conduct headcounts and establish a record of evacuated, missing, injured, and unaccounted-for individuals.",
          },
          {
            area: "Coordination",
            action:
              "Coordinate with BFP, PNP, local DRRMO, EMS, and other relevant agencies as required.",
          },
        ],
      },
      {
        id: "after",
        label: "After — recovery and restoration",
        items: [
          {
            area: "Search and rescue",
            action: "Coordinate search-and-rescue operations in damaged areas.",
          },
          {
            area: "Medical assistance",
            action: "Transfer injured passengers and employees to appropriate medical facilities.",
          },
          {
            area: "Structural inspection",
            action:
              "Conduct engineering assessments of terminal buildings, runways, taxiways, aprons, and other facilities.",
          },
          {
            area: "Hazard control",
            action:
              "Inspect electrical systems, fire protection equipment, water supply, communication systems, and other critical utilities.",
          },
          {
            area: "Passenger assistance",
            action:
              "Provide information regarding flight disruptions, accommodation arrangements, baggage concerns, and alternative transportation.",
          },
          {
            area: "Operational restoration",
            action:
              "Resume airport operations only after the appropriate technical inspections, safety assessments, and approvals have been completed.",
          },
          {
            area: "Incident documentation",
            action:
              "Prepare an incident report detailing the earthquake, casualties, damage, response actions, and recovery activities.",
          },
          {
            area: "Evaluation",
            action:
              "Conduct a post-incident review and revise emergency procedures based on identified deficiencies.",
          },
        ],
      },
    ],
    integration: [
      "Authorized earthquake alerts and safety instructions pushed from the Alert Center.",
      "Approved evacuation maps and assembly locations shown for the passenger's level.",
      "SOS and hotline access during the response phase.",
      "Post-earthquake service updates: cancellations, terminal closures, assistance points.",
    ],
  },
  {
    id: "fire",
    title: "Fire",
    summary: "Raise the alarm, leave by the nearest exit and never re-enter for belongings.",
    objective:
      "Protect passengers, personnel and airport assets from fire and smoke, evacuate affected areas safely and restore operations only after fire clearance and inspections.",
    rightNow: [
      "Pull the nearest fire alarm and move away from the fire — do not stop for bags.",
      "Leave by the nearest exit, use the stairs and never the lifts; close doors behind you.",
      "Stay low under smoke and cover your nose and mouth with cloth if you must pass through it.",
      "Gather at Assembly Area C, the open car park across from the terminal entrance, and keep clear of fire vehicles.",
    ],
    phases: [
      {
        id: "before",
        label: "Before — preparedness and prevention",
        items: [
          {
            area: "Fire risk assessment",
            action:
              "Assess terminals, gate lounges, baggage areas, fuel and maintenance areas for fire hazards and ignition sources.",
          },
          {
            area: "Fire protection systems",
            action:
              "Maintain detection, sprinkler, hydrant, extinguisher, emergency lighting and alarm systems, and keep all inspections current.",
          },
          {
            area: "Evacuation routes",
            action:
              "Keep exit signs, fire doors, evacuation routes and assembly areas clear, lit and operational.",
          },
          {
            area: "Housekeeping and storage",
            action:
              "Control combustible materials, waste and storage so they never block exits or accumulate near equipment.",
          },
          {
            area: "Electrical safety",
            action:
              "Inspect wiring, distribution panels and equipment; prohibit unauthorized connections and overloaded outlets.",
          },
          {
            area: "Personnel training",
            action:
              "Train employees on the fire response procedure, extinguisher use and evacuation duties, and keep records current.",
          },
          {
            area: "Fire drills",
            action:
              "Conduct regular fire drills with ARFF, BFP and terminal occupants, and record response times and gaps.",
          },
          {
            area: "Passenger information",
            action:
              "Provide fire safety instructions through terminal announcements, digital displays, and Airport SafePass.",
          },
          {
            area: "Coordination",
            action:
              "Establish response arrangements with ARFF, BFP, PNP, and medical responders, including access routes for fire vehicles.",
          },
        ],
      },
      {
        id: "during",
        label: "During — emergency response",
        items: [
          {
            area: "Alarm activation",
            action:
              "Activate the nearest manual call point and report the fire to the Operations Center and ARFF with the exact location.",
          },
          {
            area: "Rescue, alarm, contain",
            action:
              "Remove anyone in immediate danger, sound the alarm, then contain the fire by closing doors and shutting down equipment where it is safe to do so.",
          },
          {
            area: "Controlled evacuation",
            action:
              "Evacuate the affected area by the nearest exit using the stairs only — never the lifts. Do not re-enter for belongings.",
          },
          {
            area: "Firefighting",
            action:
              "Only trained personnel use an extinguisher on a small fire with a clear escape route; otherwise leave the area to ARFF.",
          },
          {
            area: "Stop nonessential activities",
            action:
              "Halt check-in, boarding and baggage handling in affected areas and coordinate with air traffic services on airside restrictions.",
          },
          {
            area: "Assistance to vulnerable passengers",
            action:
              "Assist persons with disabilities, elderly passengers, children, pregnant passengers, and anyone needing support to reach the assembly area.",
          },
          {
            area: "Assembly and accountability",
            action:
              "Gather at Assembly Area C, keep access clear for fire vehicles, and headcount passengers and personnel by area.",
          },
          {
            area: "Medical response",
            action:
              "Provide first aid within training and request medical assistance for smoke inhalation, burns, or injuries.",
          },
          {
            area: "Coordination",
            action:
              "Brief ARFF and BFP on the fire location, fuel load and access routes, and follow the Incident Commander's directions.",
          },
        ],
      },
      {
        id: "after",
        label: "After — recovery and restoration",
        items: [
          {
            area: "Fire investigation",
            action:
              "Preserve the scene, CCTV and logs while ARFF and BFP determine the cause and declare the area safe.",
          },
          {
            area: "Fire watch",
            action:
              "Maintain a fire watch and re-inspect for hotspots, smoke spread and damaged fire protection systems.",
          },
          {
            area: "Hazard control",
            action:
              "Inspect electrical, fuel, gas and ventilation systems, and isolate damaged services before anyone returns.",
          },
          {
            area: "Structural inspection",
            action:
              "Have engineering assess fire-affected structures, ceilings, boarding bridges and equipment before reuse.",
          },
          {
            area: "Passenger assistance",
            action:
              "Provide information regarding flight disruptions, accommodation arrangements, baggage concerns, and alternative transportation.",
          },
          {
            area: "Operational restoration",
            action:
              "Resume terminal and airside operations only after fire clearance, technical inspections, safety assessments, and approvals.",
          },
          {
            area: "Incident documentation",
            action:
              "Prepare the fire incident report: point of origin, alarm and response times, evacuation, casualties, and damage.",
          },
          {
            area: "Evaluation",
            action:
              "Review the response with ARFF, BFP and terminal teams, then revise procedures, equipment and training.",
          },
        ],
      },
    ],
    integration: [
      "Authorized fire alerts pushed from the Alert Center with the affected terminal area.",
      "Nearest exits and Assembly Area C shown for the passenger's level.",
      "SOS — fire or smoke routes to ARFF / Bureau of Fire Protection with your location.",
      "Post-fire service updates: terminal closures, flight changes, assistance points.",
    ],
  },
  {
    id: "medical",
    title: "Emergency situation",
    summary: "Serious injury or medical emergency — report it, keep the scene safe.",
    objective:
      "Ensure anyone who is seriously injured receives immediate medical attention, medically appropriate transport and continued care while other airport users stay safe.",
    rightNow: [
      "Send an SOS request for medical help — it routes to the CRK Medical Team with your location.",
      "Do not move a seriously injured person unless there is immediate danger.",
      "Do not give food, drink or medication unless a qualified responder directs you.",
      "Keep the area clear and protect the patient's privacy while help arrives.",
    ],
    phases: [
      {
        id: "before",
        label: "Before — preparedness and prevention",
        items: [
          {
            area: "Medical facilities",
            action:
              "Maintain an adequately equipped first-aid station or airport medical facility accessible to everyone.",
          },
          {
            area: "Emergency medical team",
            action:
              "Identify trained first-aid personnel and qualified medical responders who can provide immediate assistance.",
          },
          {
            area: "Medical equipment",
            action:
              "Maintain first-aid kits, automated external defibrillators (AEDs), stretchers, oxygen equipment, and other approved emergency medical supplies.",
          },
          {
            area: "Emergency contacts",
            action:
              "Maintain an updated directory of ambulance services, nearby hospitals, emergency medical personnel, and local emergency hotlines.",
          },
          {
            area: "Personnel training",
            action: "Provide regular first-aid, CPR, and AED training to designated airport personnel.",
          },
          {
            area: "Incident reporting",
            action: "Establish a clear process for reporting injuries, accidents, and medical emergencies.",
          },
          {
            area: "Hospital coordination",
            action:
              "Establish referral and coordination arrangements with nearby hospitals and ambulance providers.",
          },
          {
            area: "Passenger awareness",
            action:
              "Provide information on the locations of first-aid stations and emergency assistance points.",
          },
          {
            area: "Safe environment",
            action:
              "Conduct regular inspections of passenger walkways, escalators, elevators, boarding bridges, and other areas to identify accident hazards.",
          },
        ],
      },
      {
        id: "during",
        label: "During — emergency medical response",
        items: [
          {
            area: "Incident reporting",
            action:
              "Immediately report the injured individual through the airport emergency hotline, security personnel, medical station, or Airport SafePass SOS feature.",
          },
          {
            area: "Emergency notification",
            action:
              "Notify the airport medical team and identify the exact location, nature of the injury, and number of individuals affected.",
          },
          {
            area: "Scene safety",
            action:
              "Assess the surrounding area for hazards such as electrical exposure, fire, moving vehicles, falling objects, or other dangers before approaching the injured person.",
          },
          {
            area: "Initial assessment",
            action:
              "Trained responders assess the individual's condition, responsiveness, breathing, and visible injuries.",
          },
          {
            area: "First aid",
            action:
              "Provide appropriate first aid within the responder's training and established medical protocols. Avoid unnecessary movement of individuals with suspected spinal or major traumatic injuries unless an immediate danger requires relocation.",
          },
          {
            area: "Emergency medical activation",
            action: "Request ambulance services or advanced medical assistance when the condition requires it.",
          },
          {
            area: "Crowd management",
            action:
              "Secure the immediate area and keep unnecessary individuals away to allow medical personnel to work.",
          },
          {
            area: "Passenger assistance",
            action:
              "Identify companions or family members and provide assistance while protecting the injured individual's privacy.",
          },
          {
            area: "Hospital transfer",
            action:
              "Coordinate with the receiving hospital and arrange medically appropriate transportation. Ensure that necessary stabilization and handover procedures are completed.",
          },
          {
            area: "Incident documentation",
            action:
              "Record the incident time, location, initial observations, response actions, and transfer details, subject to privacy requirements.",
          },
        ],
      },
      {
        id: "after",
        label: "After — medical and operational recovery",
        items: [
          {
            area: "Medical continuity",
            action:
              "Coordinate with the receiving hospital to ensure proper medical handover and continuity of care.",
          },
          {
            area: "Family notification",
            action:
              "Assist in contacting the patient's family or designated emergency contact, subject to applicable privacy and consent requirements.",
          },
          {
            area: "Incident documentation",
            action:
              "Prepare a medical incident report containing the circumstances, response timeline, assistance provided, and referral details.",
          },
          {
            area: "Investigation",
            action:
              "Determine the possible cause of the injury, particularly if it resulted from unsafe facilities, equipment malfunction, or operational negligence.",
          },
          {
            area: "Hazard correction",
            action:
              "Repair damaged facilities, remove hazards, and implement appropriate preventive measures before reopening affected areas.",
          },
          {
            area: "Insurance and assistance",
            action:
              "Assist affected passengers with relevant documentation and appropriate claims procedures, when applicable.",
          },
          {
            area: "Personnel support",
            action:
              "Provide debriefing and appropriate support to employees and responders involved in traumatic incidents.",
          },
          {
            area: "Operational restoration",
            action: "Reopen the affected area after confirming that the environment is safe.",
          },
          {
            area: "Evaluation",
            action:
              "Review the effectiveness of the medical response, including response time, communication, equipment availability, and hospital coordination.",
          },
        ],
      },
    ],
    integration: [
      "SOS button for immediate medical assistance with the reported location.",
      "Incident category and description carried into the request reference.",
      "Notification to designated airport emergency personnel (simulated).",
      "Nearby medical station information and post-incident recovery guidance.",
    ],
  },
];


export type AftermathStatus = "Open" | "Partial" | "Closed" | "Info";

export type AftermathUpdate = {
  id: string;
  label: string;
  status: AftermathStatus;
  title: string;
  body: string;
  updated: string;
};

export type AftermathHelp = {
  id: string;
  name: string;
  place: string;
  detail: string;
  href?: string;
  sos?: string;
};

export type RecoveryAftermath = {
  summary: string;
  rebooking: string[];
  updates: AftermathUpdate[];
  help: AftermathHelp[];
  responsible: string[];
};

export const recoveryAftermath: Record<RecoveryPlan["id"], RecoveryAftermath> = {
  earthquake: {
    summary:
      "Once the all-clear is given, recovery is about your flight, your bags and any report you need for insurance.",
    rebooking: [
      "Check the status boards or your airline app first — departures are retimed before any are cancelled.",
      "If your flight was cancelled, take your boarding pass to the airline service desk on Level 1.",
      "Stranded overnight? The Recovery Assistance Desk arranges hotel and meal assistance.",
    ],
    updates: [
      {
        id: "eq-u1",
        label: "Terminal",
        status: "Partial",
        title: "Level 3 closed for inspection",
        body: "Levels 1 and 2 are open. Level 3 stays closed until Engineering clears the ceiling panels and light fittings.",
        updated: "Updated 18 min ago",
      },
      {
        id: "eq-u2",
        label: "Flights",
        status: "Info",
        title: "Departures retimed by 15–25 minutes",
        body: "Nine flights moved while the terminal was evacuated. Airlines are updating gates on the boards now.",
        updated: "Updated 25 min ago",
      },
      {
        id: "eq-u3",
        label: "Baggage",
        status: "Open",
        title: "Reclaim at carousel 2",
        body: "Checked bags from affected flights are being moved to carousel 2 on Level 1. Ground handlers stay until 23:00.",
        updated: "Updated 40 min ago",
      },
    ],
    help: [
      {
        id: "eq-h1",
        name: "Recovery Assistance Desk",
        place: "Level 1, Arrivals",
        detail:
          "File a property or injury report, and ask for hotel or meal assistance if you are stranded.",
        sos: "other",
      },
      {
        id: "eq-h2",
        name: "Lost & Found / baggage claim",
        place: "Level 1, carousel 2",
        detail: "Claim bags left behind during the evacuation — bring your baggage tag or a photo ID.",
        href: "/navigate",
      },
      {
        id: "eq-h3",
        name: "Airport Medical Team / clinic",
        place: "Level 1, near Gate 3",
        detail:
          "Injuries, replacement medication and a medical certificate for your airline or insurer.",
        sos: "medical",
      },
      {
        id: "eq-h4",
        name: "PNP Airport Police",
        place: "Level 2, north concourse",
        detail: "Statement for an insurance claim, or a report for property lost in the evacuation.",
        href: "/services",
      },
    ],
    responsible: [
      "Airport Safety Management Office",
      "Engineering / Facilities",
      "Airport Operations Center",
      "Airline representatives",
      "Airport Medical Team",
      "PNP Airport Police",
    ],
  },
  fire: {
    summary:
      "After the fire is out, recovery is about your flight, your bags and any report you need for insurance.",
    rebooking: [
      "Wait for the all-clear before returning to the terminal — re-entry is only allowed after ARFF and BFP clearance.",
      "Check the boards or your airline app first; departures are retimed and gates reassigned while areas reopen.",
      "Ask the airline desk for a disruption letter if you need it for insurance or a missed connection.",
    ],
    updates: [
      {
        id: "fr-u1",
        label: "Terminal",
        status: "Partial",
        title: "Level 3 closed after a fire",
        body: "ARFF contained a fire in a Level 3 concession. Levels 1 and 2 are open; Level 3 stays closed for fire watch and inspection.",
        updated: "Updated 12 min ago",
      },
      {
        id: "fr-u2",
        label: "Flights",
        status: "Info",
        title: "Departures retimed by 20–40 minutes",
        body: "Boarding paused while the affected pier was evacuated. Airlines are updating gates on the boards now.",
        updated: "Updated 18 min ago",
      },
      {
        id: "fr-u3",
        label: "Baggage",
        status: "Partial",
        title: "Bags held for release",
        body: "Checked bags from the evacuated pier are being moved before release. Collect at carousel 1 once cleared.",
        updated: "Updated 25 min ago",
      },
    ],
    help: [
      {
        id: "fr-h1",
        name: "ARFF fire safety desk",
        place: "Level 1, near the ARFF station",
        detail:
          "Report what you saw, ask about the fire watch, or get a copy of the incident reference for your insurer.",
        href: "/services",
      },
      {
        id: "fr-h2",
        name: "Lost & Found",
        place: "Level 1, Arrivals",
        detail: "Property left behind during the evacuation is held here once the area is cleared.",
        href: "/navigate",
      },
      {
        id: "fr-h3",
        name: "Airline service desk",
        place: "Level 1, check-in hall",
        detail: "Rebook, retag bags and request a written disruption notice.",
        sos: "other",
      },
      {
        id: "fr-h4",
        name: "Recovery Assistance Desk",
        place: "Level 1, Arrivals",
        detail: "Onward travel, accommodation and a record of the disruption.",
        sos: "other",
      },
    ],
    responsible: [
      "Airport Rescue & Firefighting (ARFF)",
      "Bureau of Fire Protection (BFP)",
      "Airport Safety Office",
      "Airport Operations Center",
      "Airline representatives",
      "Airport Emergency Committee",
    ],
  },
  medical: {
    summary:
      "Recovery covers the patient's care, their family, their belongings and the report needed for insurance.",
    rebooking: [
      "Ask the airport clinic for a medical certificate before you travel — airlines may require fitness-to-fly clearance.",
      "Contact your airline to move your flight; Passenger Services can help with the call.",
      "If you are staying in hospital, ask Passenger Services to hold your bags at Lost & Found.",
    ],
    updates: [
      {
        id: "md-u1",
        label: "Clinic",
        status: "Open",
        title: "Open 24 hours",
        body: "Follow-up care, prescriptions and medical certificates at the Level 1 clinic near Gate 3.",
        updated: "Updated 5 min ago",
      },
      {
        id: "md-u2",
        label: "Flights",
        status: "Info",
        title: "Fitness-to-fly checks",
        body: "Airlines may ask for a medical certificate before boarding; the clinic issues one after assessment.",
        updated: "Updated 15 min ago",
      },
      {
        id: "md-u3",
        label: "Baggage",
        status: "Partial",
        title: "Bags held for hospitalised passengers",
        body: "Passenger Services can hold checked bags at Lost & Found until a companion collects them.",
        updated: "Updated 30 min ago",
      },
    ],
    help: [
      {
        id: "md-h1",
        name: "Airport Medical Team / clinic",
        place: "Level 1, near Gate 3",
        detail: "Follow-up care, prescriptions and a medical certificate for your airline.",
        sos: "medical",
      },
      {
        id: "md-h2",
        name: "Receiving hospital",
        place: "Referral coordinated by the clinic",
        detail: "Continuity of care and records transfer; the airport clinic handles the handover.",
      },
      {
        id: "md-h3",
        name: "Passenger Services",
        place: "Level 1, Arrivals",
        detail: "Contact family, collect belongings and rebook with your airline.",
        href: "/navigate",
      },
      {
        id: "md-h4",
        name: "PNP Airport Police",
        place: "Level 2, north concourse",
        detail: "Statement if the injury involved equipment or another person, for insurance.",
        href: "/services",
      },
    ],
    responsible: [
      "Airport Medical Team / EMS",
      "Airport clinic",
      "Passenger Services",
      "Airline representatives",
      "Airport Safety Office",
      "PNP Airport Police",
    ],
  },
};

export type ExploreSpot = {
  id: string;
  label: string;
  /** Approximate map position of the facility; not a survey-grade location. */
  lat: number;
  lng: number;
  /** Which side of the marker dot the label sits on, so neighbouring labels do not collide. */
  labelSide?: "left" | "right" | "top" | "bottom";
  description: string;
  href?: string;
};

export const exploreSpots: ExploreSpot[] = [
  {
    id: "terminal",
    label: "Terminal 1",
    lat: 15.1874,
    lng: 120.5503,
    labelSide: "right",
    description: "Departures on the upper level, arrivals on Level 1. Emergency map and exits available offline.",
    href: "/map",
  },
  {
    id: "arff",
    label: "ARFF station",
    lat: 15.1861,
    lng: 120.5516,
    labelSide: "left",
    description: "Airport rescue and firefighting station. Responds to apron and runway incidents within 3 minutes.",
  },
  {
    id: "clinic",
    label: "Airport clinic",
    lat: 15.1869,
    lng: 120.5503,
    labelSide: "right",
    description: "Walk-in clinic and first aid station inside the terminal, next to the arrivals hall.",
  },
  {
    id: "check-in",
    label: "Check-in hall",
    lat: 15.18755,
    lng: 120.54965,
    labelSide: "bottom",
    description: "Airline check-in counters and bag drop on Level 1, straight in from the main entrance.",
    href: "/navigate?spot=check-in",
  },
  {
    id: "baggage-claim",
    label: "Baggage claim",
    lat: 15.18678,
    lng: 120.55005,
    labelSide: "bottom",
    description: "Arrivals hall carousels 1–4, with oversized baggage handled beside carousel 4.",
    href: "/navigate?spot=baggage-claim",
  },
  {
    id: "transport-bay",
    label: "Transport bay",
    lat: 15.18725,
    lng: 120.5479,
    labelSide: "right",
    description: "Metered taxis at bay 1, ride-hailing at bay 3, and the provincial bus stop across the covered walkway.",
    href: "/navigate?spot=transport-bay",
  },
  {
    id: "parking",
    label: "Car park",
    lat: 15.18835,
    lng: 120.5486,
    labelSide: "top",
    description: "Multi-level car park opposite the main entrance, with rental desks beside the lift lobby.",
    href: "/navigate?spot=parking",
  },
  {
    id: "assembly",
    label: "Assembly Area C",
    lat: 15.1877,
    lng: 120.5484,
    labelSide: "top",
    description: "Primary evacuation assembly point on the forecourt across from the terminal entrance.",
    href: "/evacuation",
  },
];
