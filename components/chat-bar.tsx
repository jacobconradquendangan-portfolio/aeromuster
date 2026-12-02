"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Sheet from "@/components/sheet";
import { AlertTriangle, ArrowLeftIcon, PlusIcon, RobotIcon, SendIcon } from "@/components/icons";
import { emergencyServices, governmentServices, navSpots } from "@/lib/data";

type ChatLink = { href: string; label: string };

type ChatSection = { label: string; text: string };

type ChatCommand = {
  command: string;
  aliases?: string[];
  usage: string;
  example?: string;
  description: string;
  prompt?: string;
  link?: ChatLink;
  reply?: string;
};

type ChatCommandGroup = { label: string; commands: ChatCommand[] };

type Message = {
  id: number;
  from: "bot" | "user";
  text: string;
  sections?: ChatSection[];
  links?: ChatLink[];
  suggestions?: string[];
  showCommands?: boolean;
};
type Intent = {
  id: string;
  patterns: RegExp[];
  reply: string;
  sections?: ChatSection[];
  links?: ChatLink[];
  suggestions?: string[];
  followUp?: string;
  showCommands?: boolean;
};

const quickPrompts = [
  "All gates",
  "App features",
  "App tutorial",
  "Nearest exit",
  "Medical help",
  "Lost baggage",
];

const mapLink: ChatLink = { href: "/map", label: "Open map" };
const evacuationLink: ChatLink = { href: "/evacuation", label: "Evacuation steps" };
const servicesLink: ChatLink = { href: "/services", label: "Hotlines" };
const recoveryLink: ChatLink = { href: "/recovery", label: "Recovery plan" };
const navLink: ChatLink = { href: "/navigate", label: "Find a gate" };
const exploreLink: ChatLink = { href: "/explore", label: "Explore terminal" };
const alertsLink: ChatLink = { href: "/alerts", label: "View alerts" };
const homeLink: ChatLink = { href: "/", label: "Home" };
const profileLink: ChatLink = { href: "/profile", label: "Open profile" };

const commandGroups: ChatCommandGroup[] = [
  {
    label: "Emergency",
    commands: [
      { command: "/sos", usage: "/sos", description: "How the SOS request works", prompt: "sos" },
      { command: "/fire", usage: "/fire", description: "Fire and smoke guidance", prompt: "fire" },
      {
        command: "/earthquake",
        usage: "/earthquake",
        description: "Earthquake safety steps",
        prompt: "earthquake",
      },
      {
        command: "/evacuate",
        aliases: ["/evacuation"],
        usage: "/evacuate",
        description: "Evacuation steps and exits",
        prompt: "evacuation",
      },
      {
        command: "/medical",
        usage: "/medical",
        description: "Find medical help",
        prompt: "medical help",
      },
      {
        command: "/police",
        usage: "/police",
        description: "Airport police and security",
        prompt: "police",
      },
      {
        command: "/suspicious",
        aliases: ["/suspicious-item"],
        usage: "/suspicious",
        description: "What to do about an unattended item",
        prompt: "suspicious item",
      },
      {
        command: "/lost-person",
        usage: "/lost-person",
        description: "Help finding someone",
        prompt: "missing person",
      },
      {
        command: "/exit",
        usage: "/exit",
        description: "Exit and assembly guidance",
        prompt: "nearest exit",
      },
    ],
  },
  {
    label: "Find your way",
    commands: [
      {
        command: "/gates",
        aliases: ["/all-gates"],
        usage: "/gates",
        description: "List every gate by level",
        prompt: "all gates",
      },
      {
        command: "/gate",
        usage: "/gate <number>",
        example: "/gate 7",
        description: "Get directions to a gate",
      },
      {
        command: "/map",
        usage: "/map",
        description: "Open the emergency map",
        link: mapLink,
        reply: "Open the Emergency Map.",
      },
      {
        command: "/explore",
        usage: "/explore",
        description: "Browse terminal places",
        link: exploreLink,
        reply: "Browse places and facilities in Explore.",
      },
      {
        command: "/navigate",
        usage: "/navigate",
        description: "Open gate and destination directions",
        link: navLink,
        reply: "Choose a destination in Navigate for directions.",
      },
      {
        command: "/facilities",
        usage: "/facilities",
        description: "Find terminal facilities",
        prompt: "facilities",
      },
      {
        command: "/accessibility",
        usage: "/accessibility",
        description: "Accessibility and mobility help",
        prompt: "accessibility",
      },
    ],
  },
  {
    label: "Support",
    commands: [
      {
        command: "/hotlines",
        usage: "/hotlines",
        description: "Show emergency contact numbers",
        prompt: "hotlines",
      },
      {
        command: "/lost-baggage",
        aliases: ["/baggage"],
        usage: "/lost-baggage",
        description: "Lost & Found and baggage help",
        prompt: "lost baggage",
      },
      {
        command: "/flight",
        usage: "/flight",
        description: "Flight disruption guidance",
        prompt: "flight disruption",
      },
      {
        command: "/recovery",
        usage: "/recovery",
        description: "Steps after an incident",
        prompt: "recovery plan",
      },
      {
        command: "/alerts",
        usage: "/alerts",
        description: "Open airport notices",
        link: alertsLink,
        reply: "View the latest airport notices.",
      },
      {
        command: "/services",
        usage: "/services",
        description: "Open emergency and government services",
        link: servicesLink,
        reply: "Browse airport and government service contacts.",
      },
    ],
  },
  {
    label: "SafePass app",
    commands: [
      {
        command: "/features",
        aliases: ["/app-features"],
        usage: "/features",
        description: "Summarize what the app can do",
        prompt: "App features",
      },
      {
        command: "/tutorial",
        aliases: ["/tour"],
        usage: "/tutorial",
        description: "Step-by-step app walkthrough",
        prompt: "App tutorial",
      },
      {
        command: "/settings",
        usage: "/settings",
        description: "Explain text, notification and theme settings",
        prompt: "settings",
      },
      {
        command: "/profile",
        usage: "/profile",
        description: "Open saved contacts and requests",
        link: profileLink,
        reply: "Open your SafePass profile.",
      },
      {
        command: "/home",
        usage: "/home",
        description: "Return to the home screen",
        link: homeLink,
        reply: "Return to the SafePass home screen.",
      },
      { command: "/demo", usage: "/demo", description: "Explain demo limitations", prompt: "demo" },
      {
        command: "/hello",
        aliases: ["/hi"],
        usage: "/hello",
        description: "Say hello",
        prompt: "hello",
      },
      { command: "/thanks", usage: "/thanks", description: "Say thanks", prompt: "thanks" },
      {
        command: "/bye",
        aliases: ["/goodbye"],
        usage: "/bye",
        description: "End the chat",
        prompt: "bye",
      },
      {
        command: "/help",
        aliases: ["/commands"],
        usage: "/help",
        description: "List every chatbot command",
      },
    ],
  },
];

const allCommands = commandGroups.flatMap((group) => group.commands);

const gateSpots = navSpots.filter((spot) => spot.group === "Gates");

const allGatesPattern = [
    /\ball (?:the |12 )?gates?\b/,
  /\b(?:the|all) gates\b/,
  /\bevery gate\b/,
  /\b(?:which|what|list|how many)\b[^.?!]*\bgates\b/,
  /\bgates? (?:list|numbers)\b/,
  /\bgate list\b/,
];

/* Built from navSpots so the answer stays in step with the gates on the map. */
function gateOverview(): ChatSection[] {
  const levels = [...new Set(gateSpots.map((spot) => spot.level))];
  return levels.map((level) => {
    const onLevel = gateSpots.filter((spot) => spot.level === level);
    const numbers = onLevel.map((spot) => spot.name.replace("Gate ", ""));
    const wing = onLevel[0]?.landmark.split(",")[0] ?? level;
    const label = numbers.length > 1 ? "Gates" : "Gate";
    return {
      label: `${level} · ${wing}`,
      text: `${label} ${numbers.join(", ")}`,
    };
  });
}

const allServices = [...emergencyServices, ...governmentServices];

function hotlineFor(slug: string): string {
  return allServices.find((service) => service.slug === slug)?.phoneLabel ?? "the hotline";
}

function numberList(slugs: string[]): string {
  return slugs
    .map((slug) => {
      const service = allServices.find((item) => item.slug === slug);
      return service ? `${service.short} ${service.phoneLabel}` : null;
    })
    .filter((entry): entry is string => entry !== null)
    .join(" · ");
}

const SOS_SUGGESTIONS = ["Medical help", "Evacuation steps", "Hotlines"];

const intents: Intent[] = [
  {
    id: "sos",
    patterns: [/\bsos\b/, /\bhelp me\b/, /\bin danger\b/, /\bunsafe\b/, /being attacked/, /\battacked\b/],
    reply:
      "Tap the red SOS button — it sits on every screen. In this demo build it only simulates the alert: it shows your terminal level and a reference number, but nothing is transmitted or dialled. If someone is hurt, say that first when you reach a marshal.",
    links: [servicesLink],
    suggestions: SOS_SUGGESTIONS,
    followUp:
      "While you wait, move away from the immediate danger if you can, stay on a lit concourse and keep your phone in hand. Marshals are picked out by their red vests.",
  },
  {
    id: "fire",
    patterns: [/fire/, /smoke/, /burning/, /flames?/, /\barff\b/],
    reply:
      "Pull the nearest fire alarm, then leave by the closest red exit — stairs only, never the lifts. Close doors behind you and gather at Assembly Area C, the open car park across from the terminal entrance. ARFF and BFP crews respond through the emergency line.",
    links: [evacuationLink, servicesLink],
    suggestions: ["Evacuation steps", "Medical help", "Hotlines"],
    followUp:
      "If smoke is thick, stay low and breathe through fabric. Never go back for bags, and do not re-enter until a marshal gives the all-clear.",
  },
  {
    id: "earthquake",
    patterns: [/earthquake/, /tremor/, /\bshake/, /aftershock/],
    reply:
      "Drop, cover and hold on under sturdy furniture, away from glass and ceiling fittings. Once the shaking stops, follow the marshals out by the stairs and gather at Assembly Area C. Expect aftershocks before re-entry.",
    links: [evacuationLink],
    suggestions: ["Evacuation steps", "Medical help", "Hotlines"],
  },
  {
    id: "evacuation",
    patterns: [/evacuat/, /\bevac\b/, /\bexits?\b/, /\bescape\b/, /assembly area/, /leave the (?:terminal|building)/],
    reply:
      "Leave your bags, follow the red exit signs and use the stairs — never the lifts or escalators. Assembly Area C is the open car park across from the terminal entrance. Airport marshals give the all-clear there.",
    links: [evacuationLink, mapLink],
    suggestions: ["All gates", "Medical help", "Hotlines"],
    followUp:
      "Exits are numbered by level on the Emergency Map: open it and pick Levels 1–2 or Level 3 to see the two closest to you.",
  },
  {
    id: "medical",
    patterns: [/medical/, /\bclinic\b/, /first aid/, /\bdoctors?\b/, /\bnurses?\b/, /ambulance/, /\binjur/, /\bhurt\b/, /\bsick\b/, /\bfaint/, /unconscious/, /\bbleed/, /chest pain/, /allerg/, /\bhospital\b/],
    reply: `The airport clinic is on Level 1 near Gate 3 and is staffed 24 hours. Sit the person down, keep them warm and call a marshal or the emergency line, ${hotlineFor("crk")}. In this demo build that number is a placeholder and no call is placed.`,
    links: [servicesLink],
    suggestions: ["Hotlines", "Nearest exit", "Recovery plan"],
    followUp:
      "If the person is unconscious or not breathing, say so immediately when you reach staff — they will bring a defibrillator and stretcher to you.",
  },
  {
    id: "police",
    patterns: [/\bpolice\b/, /\bpnp\b/, /security/, /stolen/, /\btheft\b/, /robb/, /\bfight\b/, /harass/, /assault/, /pickpocket/],
    reply: `The PNP Airport Police Station is on Level 2 near the north concourse and is staffed 24 hours. Report theft, threats or a fight there, and note the time, level and what was taken. The mock police line in this demo is ${hotlineFor("pnp")}.`,
    links: [servicesLink],
    suggestions: ["Lost baggage", "Hotlines", "Nearest exit"],
  },
  {
    id: "suspicious",
    patterns: [/suspicious/, /unattended/, /unclaimed/, /\bbomb\b/, /explosive/, /\bpackage\b/, /threat/],
    reply:
      "Don't touch it and don't use your phone right next to it — move at least 30 metres away. Tell the nearest marshal or security officer and point out exactly where the item is. Leave the area clear for the ARFF and PNP teams.",
    links: [servicesLink],
    suggestions: ["Hotlines", "Evacuation steps", "Nearest exit"],
  },
  {
    id: "lost-person",
    patterns: [
      /lost (?:my )?(?:child|kid|son|daughter|baby|wife|husband|friend|parent|mother|father)/,
      /separated/,
      /missing person/,
      /can'?t find (?:my )?(?:child|kid|son|daughter|wife|husband|friend|parent)/,
    ],
    reply:
      "Tell the nearest marshal or the PNP desk on Level 2 immediately, with a description and their last known location. Ask the information desk on Level 1, Arrivals, to page them over the public address system.",
    links: [servicesLink],
    suggestions: ["Lost baggage", "Hotlines", "Nearest exit"],
  },
  {
    id: "baggage",
    patterns: [/\bbags?\b/, /baggage/, /luggage/, /lost (?:and )?found/, /lost property/, /suitcase/, /left (?:my|it) (?:at|on)/],
    reply:
      "Lost & Found is on Level 1, Arrivals, beside the information desk. Bring your baggage tag and a valid ID; for items left at security, ask the PNP desk on Level 2. Report a missing checked bag to your airline's baggage desk before you leave the terminal.",
    links: [servicesLink],
    suggestions: ["Hotlines", "All gates", "Recovery plan"],
  },
  {
    id: "tutorial",
    patterns: [
      /\b(?:app|safepass)\s+(?:features?|screens?)\s+(?:flow|tour|tutorial)\b/,
      /\b(?:app|safepass)\s+(?:tutorial|tour)\b/,
      /how (?:do|can) i use (?:the )?(?:app|safepass)\b/,
      /how does (?:the )?(?:app|safepass) work/,
      /walk me through (?:the )?(?:app|safepass)/,
      /where should i start with (?:the )?(?:app|safepass)/,
    ],
    reply: "Follow this quick path to get familiar with SafePass.",
    sections: [
      {
        label: "1. Start at Home",
        text: "Check the latest notices, open the assistant for a question, or choose a feature card to continue.",
      },
      {
        label: "2. Find your way",
        text: "Use Explore to browse terminal places, or Navigate to choose a gate or destination and get directions.",
      },
      {
        label: "3. Locate safety resources",
        text: "Open the Emergency Map, choose a floor and look for exits, fire equipment, AEDs or the assembly area.",
      },
      {
        label: "4. If an emergency happens",
        text: "Follow airport staff and announcements first. The Evacuation screen has prepared steps; SOS is only simulated in this demo.",
      },
      {
        label: "5. Get support",
        text: "Alerts show notices, Services lists contacts and Recovery explains what to do after an incident. Demo hotline numbers are fictional and do not reach agencies.",
      },
      {
        label: "6. Make it yours",
        text: "Profile holds your saved contact and requests. Settings can change text size, notifications and the dark theme.",
      },
    ],
    links: [exploreLink, navLink, mapLink, evacuationLink, alertsLink, servicesLink, recoveryLink],
    suggestions: ["App features", "Nearest exit", "How does SOS work?"],
  },
  {
    id: "features",
    patterns: [
      /feature/,
      /what can (?:this|the) app do/,
      /what does (?:this|the) app do/,
      /what (?:can|does) safepass do/,
      /what(?:'s| is) in (?:this|the) app/,
      /app (?:features|screens|pages|tabs)/,
      /(?:all|every|list) (?:the )?(?:screens|pages|tabs)/,
      /what (?:screens|pages)/,
      /how (?:do|can) i use (?:this|the) app/,
    ],
    reply: "Here's what's inside SafePass.",
    sections: [
      { label: "Home", text: "SOS button, live notices and quick actions." },
      {
        label: "Explore & Navigate",
        text: "All 12 gates, check-in, immigration, clinic, Lost & Found and transport — with step-by-step directions.",
      },
      {
        label: "Emergency Map",
        text: "Levels 1–2 and 3 with exits, extinguishers, hose reels, AEDs and Assembly Area C.",
      },
      {
        label: "Evacuation & Recovery",
        text: "What to do step by step, plus the earthquake, fire and emergency-situation plans.",
      },
      {
        label: "Alerts & Services",
        text: "Official-style updates and every emergency hotline in one list.",
      },
      {
        label: "Profile & Settings",
        text: "Your requests, emergency contact, text size, notifications and dark theme.",
      },
    ],
    links: [mapLink, servicesLink],
    suggestions: ["App tutorial", "All gates", "Nearest exit", "Hotlines"],
  },
  {
    id: "gate",
    patterns: [/\bgates?\b/, /terminal/, /concourse/, /\bfloors?\b/, /\blevels?\b/, /where (?:is|are|can i)/, /\bmap\b/, /directions?/, /arrivals/, /departures/],
    reply:
      "Gate 7 is on Level 2, Domestic Departures, at the central concourse. The Emergency Map shows Levels 1–2 and Level 3 with the nearest exits in red — switch floors just under the plan.",
    links: [mapLink, navLink],
    suggestions: ["All gates", "Nearest exit", "Hotlines"],
    followUp:
      "Arrivals, Lost & Found and the clinic are all on Level 1; Level 3 holds the international departures hall and the north exits.",
  },
  {
    id: "hotlines",
    patterns: [/hotline/, /phone (?:number|line)/, /contact (?:number|details)/, /\bnumber for\b/, /\bcall\b/, /\bdial\b/, /\bemergency\b/],
    reply: `Emergency services: ${numberList(["pnp", "crk", "bfp"])}. Government authorities: ${numberList(["caap", "bi", "dot"])}. Every number here is a fake placeholder in this demo build, so none of them reaches a real agency — the full list is on Services.`,
    links: [servicesLink],
    suggestions: ["Medical help", "Nearest exit", "Are these numbers real?"],
  },
  {
    id: "flight",
    patterns: [/\bflights?\b/, /delay/, /cancel/, /airline/, /boarding/, /check[- ]?in/, /departure time/, /status board/, /gate change/],
    reply:
      "I can't read live flight data. Check the status boards in the departures hall or your airline's app. If a delay or cancellation strands you, the Recovery Plan screen covers rebooking, accommodation and your passenger rights.",
    links: [recoveryLink],
    suggestions: ["Recovery plan", "Hotlines", "Lost baggage"],
  },
  {
    id: "recovery",
    patterns: [/recovery/, /after (?:an )?incident/, /rebook/, /stranded/, /compensation/, /passenger rights/, /missed connection/],
    reply:
      "The Recovery Plan screen walks you through the first hours after an incident: report and reference number, airline rebooking, accommodation, and the assistance desk on Level 1, Arrivals. Keep your boarding pass and any incident reference with you.",
    links: [recoveryLink, servicesLink],
    suggestions: ["Hotlines", "Lost baggage", "All gates"],
  },
  {
    id: "facilities",
    patterns: [/toilet/, /washroom/, /restroom/, /bathroom/, /\bwifi\b/, /wi-fi/, /charg/, /socket/, /\batm\b/, /\bcash\b/, /money chang/, /\bfood\b/, /\brestaurants?\b/, /\bcafe\b/, /\bwater\b/, /prayer/, /smoking/, /\btaxi\b/, /parking/, /\bbus\b/],
    reply:
      "Most facilities are on Level 1: washrooms near Arrivals and Departures, charging points and the information desk in the main hall, and ATMs and currency exchange on the landside concourse. Prayer rooms and the smoking area are outside the secured area.",
    links: [mapLink],
    suggestions: ["All gates", "Nearest exit", "Hotlines"],
  },
  {
    id: "accessibility",
    patterns: [/wheelchair/, /accessib/, /disabled/, /\bpwd\b/, /pregnan/, /elderly/, /special (?:assistance|needs)/, /mobility/],
    reply:
      "Wheelchairs and staff assistance are free — request them at any information desk or through your airline at least 48 hours before departure. Lifts are the step-free route between levels; during an evacuation staff guide you to the nearest refuge point.",
    links: [servicesLink],
    suggestions: ["Nearest exit", "Hotlines", "All gates"],
  },
  {
    id: "app",
    patterns: [/\bapp\b/, /profile/, /notification/, /settings/, /large text/, /offline/, /download/, /language/, /account/, /log ?out/],
    reply:
      "The Emergency Map, Evacuation steps and hotlines keep working offline once you've opened them. Use the gear icon for text size, notifications and the dark theme, and the Profile screen for your saved emergency contact.",
    links: [mapLink],
    suggestions: ["Nearest exit", "Hotlines", "All gates"],
  },
  {
    id: "mock",
    patterns: [/\bmock\b/, /\bdemo\b/, /\bfake\b/, /real (?:number|hotline)/, /numbers? real/, /(?:numbers|hotlines) (?:real|fake)/, /does (?:this|it) (?:work|dial)/, /555/, /not dial/],
    reply:
      "This is a demo build: every hotline shown is a made-up number and none of them belongs to a real agency. The SOS flow, dispatch messages and reference numbers are simulated end to end — nothing is sent from your device.",
    links: [servicesLink],
    suggestions: ["Hotlines", "How does SOS work?", "Evacuation steps"],
  },
  {
    id: "greeting",
    patterns: [/^(?:hi|hello|hey|yo|good (?:morning|afternoon|evening)|kumusta|kamusta)\b/],
    reply:
      "Hi Jane — I'm the SafePass assistant. I can list all 12 gates, run through the app's screens, walk you through an evacuation, find the right hotline or help after an incident. What do you need?",
    suggestions: ["All gates", "App features", "Nearest exit", "Hotlines"],
  },
  {
    id: "thanks",
    patterns: [/thank/, /salamat/, /appreciate/, /^ty\b/],
    reply:
      "Anytime. The SOS button and the Emergency Map stay one tap away if anything changes.",
    suggestions: ["Nearest exit", "Hotlines", "Recovery plan"],
  },
  {
    id: "bye",
    patterns: [/\bbye\b/, /goodbye/, /see you/, /that'?s all/],
    reply:
      "Take care. The Emergency Map, Evacuation steps and Services are still one tap away if you need them.",
    suggestions: ["Nearest exit", "Hotlines", "Evacuation steps"],
  },
  {
    id: "capabilities",
    patterns: [/^help\b/, /what can you do/, /who are you/, /what do you know/],
    reply:
      "I answer from this app's built-in safety guide: the full list of gates and levels, what each screen of SafePass does, evacuation steps, facilities, hotlines, post-incident recovery and how the SOS alert works. I can't see live flights, CCTV or a real operator — this is a demo build.",
    suggestions: ["Nearest exit", "Medical help", "Hotlines", "Are these numbers real?"],
  },
];

const fallback: Omit<Intent, "id" | "patterns"> = {
  reply:
    "I don't have that in the offline guide. I can list all 12 gates, explain what each screen of the app does, and help with evacuations, exits, medical help, lost items, hotlines, flight disruptions, accessibility and the SOS alert — or open the Emergency Map for the nearest way out.",
  links: [mapLink, servicesLink],
  suggestions: ["Nearest exit", "Medical help", "Hotlines", "All gates"],
};

function pickIntent(input: string): Intent | null {
  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of intents) {
    const score = intent.patterns.reduce((total, pattern) => (pattern.test(input) ? total + 1 : total), 0);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  return best;
}

function initialMessage(): Message {
  return {
    id: 0,
    from: "bot",
    text: "Hi Jane, I'm the SafePass assistant. Ask a question, tap Commands to browse topics, or type /help to see every slash command.",
    suggestions: ["/help", "App tutorial"],
  };
}

const ackPattern = /^(?:yes|yeah|yep|ok(?:ay)?|sure|more|go on|and|then|next)[\s!?.,]*$/;

export default function ChatBar({ placeholder = "Ask SafePass" }: { placeholder?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-12 flex-1 items-center gap-3 rounded-full border border-[var(--sp-line-strong)] bg-[linear-gradient(180deg,#e4d6d6,#cdbcbd)] px-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,.6)] active:scale-[.995]"
        >
          <PlusIcon className="h-5 w-5 shrink-0 text-[var(--sp-brand-strong)]" />
          <span className="font-display text-[16px] tracking-[0.04em] text-[var(--sp-on-chip)]">{placeholder}</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open SafePass assistant"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[var(--sp-brand-line)]/35 bg-[var(--sp-brand-fill)] text-[var(--sp-on-brand)] active:scale-95"
        >
          <RobotIcon className="h-6 w-6" />
        </button>
      </div>
      <ChatSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function ChatSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([initialMessage()]);
  const [value, setValue] = useState("");
  const [thinking, setThinking] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const lastIntent = useRef<Intent | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 320);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  function respond(raw: string): Omit<Intent, "id" | "patterns"> {
    let input = raw
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ")
      .trim();

    const commandMatch = input.match(/^\/([a-z-]+)(?:\s+(.*))?$/);
    if (commandMatch) {
      const commandName = `/${commandMatch[1]}`;
      const argument = commandMatch[2]?.trim();

      if (commandName === "/help" || commandName === "/commands") {
        lastIntent.current = null;
        return {
          reply: "Choose a command below to run it. For a specific gate, use /gate <number>.",
          showCommands: true,
        };
      }

      const command = allCommands.find(
        (item) => item.command === commandName || item.aliases?.includes(commandName),
      );
      if (!command) {
        lastIntent.current = null;
        return {
          reply: `I don't recognize ${commandName}. Type /help to see the available commands.`,
          suggestions: ["/help"],
        };
      }

      if (commandName === "/gate") {
        const gateNumber = argument?.match(/^\d{1,2}$/)?.[0];
        const gate = gateNumber
          ? gateSpots.find((spot) => spot.id === `gate-${gateNumber}`)
          : undefined;
        if (!gate) {
          lastIntent.current = null;
          return {
            reply: "Use /gate followed by a valid gate number, such as /gate 7. Type /gates to see all gates.",
            suggestions: ["/gates"],
          };
        }
        input = `gate ${gateNumber}`;
      } else {
        if (argument) {
          lastIntent.current = null;
          return {
            reply: `${command.usage} doesn't take an extra value. Type /help to see command formats.`,
            suggestions: ["/help"],
          };
        }
        if (commandName === "/settings") {
          lastIntent.current = null;
          return {
            reply: "Close this assistant and tap the gear icon in the header to change text size, notifications or the dark theme.",
          };
        }
        if (command.link) {
          lastIntent.current = null;
          return {
            reply: command.reply ?? `Opening ${command.link.label}.`,
            links: [command.link],
          };
        }
        input = command.prompt ?? "";
      }
    }

    if (ackPattern.test(input) && lastIntent.current?.followUp) {
      return { reply: lastIntent.current.followUp, links: lastIntent.current.links };
    }

    const gateNumber = input.match(/\bgates?\s*(?:number\s*)?(\d{1,2})\b/);
    const gate = gateNumber
      ? gateSpots.find((spot) => spot.id === `gate-${gateNumber[1]}`)
      : undefined;
    if (gate) {
      return {
        reply: `${gate.name} is in the ${gate.landmark} — ${gate.walk}. ${gate.directions[1] ?? gate.directions[0]}`,
        links: [navLink, mapLink],
        suggestions: ["All gates", "Nearest exit", "Hotlines"],
      };
    }

    if (allGatesPattern.some((pattern) => pattern.test(input))) {
      return {
        reply: `Terminal 3 has ${gateSpots.length} gates. Here they are by level:`,
        sections: gateOverview(),
        links: [mapLink, navLink],
        suggestions: ["Nearest exit", "Hotlines"],
      };
    }

    const intent = pickIntent(input);
    lastIntent.current = intent;
    return intent ?? fallback;
  }

  function send(raw: string) {
    const text = raw.trim().slice(0, 280);
    if (!text || thinking) return;

    setValue("");
    setCommandMenuOpen(false);
    setMessages((current) => [...current, { id: nextId.current++, from: "user", text }]);
    setThinking(true);

    const result = respond(text);
    const delay = Math.min(1100, 420 + result.reply.length * 5);
    const timer = window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          from: "bot",
          text: result.reply,
          sections: result.sections,
          links: result.links,
          suggestions: result.suggestions,
          showCommands: result.showCommands,
        },
      ]);
      setThinking(false);
    }, delay);
    timers.current.push(timer);
  }

  function reset() {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    lastIntent.current = null;
    setThinking(false);
    setValue("");
    setCommandMenuOpen(false);
    setMessages([initialMessage()]);
  }

  // Every label already offered in the panel — the quick prompts and any link chip — so a
  // suggestion button never repeats something the user can already see.
  const shownLabels = new Set(
    [...quickPrompts, ...messages.flatMap((message) => (message.links ?? []).map((link) => link.label))]
      .map((label) => label.toLowerCase()),
  );

  return (
    <Sheet open={open} onClose={onClose} title="SafePass Assistant" subtitle="Offline safety guide · not a live operator">
      <div className="flex h-[58dvh] flex-col">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCommandMenuOpen((current) => !current)}
            aria-expanded={commandMenuOpen}
            className="rounded-full border border-[var(--sp-brand-line)]/50 px-2.5 py-1 text-[10.5px] font-semibold text-[var(--sp-brand-ink)] active:scale-95"
          >
            {commandMenuOpen ? "Hide commands" : "Commands"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-[var(--sp-line-strong)] px-2.5 py-1 text-[10.5px] text-[var(--sp-muted)] active:scale-95"
          >
            New chat
          </button>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="no-scrollbar flex-1 space-y-3 overflow-y-auto pb-3"
        >
          {messages.map((message) => {
            const suggestions = (message.suggestions ?? []).filter((suggestion) => {
              const key = suggestion.toLowerCase();
              if (shownLabels.has(key)) return false;
              shownLabels.add(key);
              return true;
            });
            return (
              <div
                key={message.id}
                className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  message.from === "bot"
                    ? "bg-[var(--sp-tint)] text-[var(--sp-body)] ring-1 ring-[var(--sp-line)]"
                    : "ml-auto ribbon text-[var(--sp-on-brand)]"
                }`}
              >
                {message.text}
                {message.from === "bot" && message.showCommands && (
                  <div className="mt-2 space-y-1.5">
                    {commandGroups.map((group) => (
                      <div
                        key={group.label}
                        className="rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)]/70 px-2.5 py-2"
                      >
                        <span className="block text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-brand-ink)]">
                          {group.label}
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {group.commands.map((command) => (
                            <button
                              key={command.command}
                              type="button"
                              onClick={() => send(command.example ?? command.command)}
                              aria-label={`${command.usage}: ${command.description}`}
                              className="rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-tint)] px-2 py-1 text-[10px] text-[var(--sp-body)] active:scale-95"
                            >
                              {command.usage}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {message.from === "bot" && (message.sections?.length ?? 0) > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {message.sections?.map((section) => (
                      <li
                        key={section.label}
                        className="rounded-xl border border-[var(--sp-line)] bg-[var(--sp-bg)]/70 px-2.5 py-2"
                      >
                        <span className="block text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-brand-ink)]">
                          {section.label}
                        </span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-[var(--sp-body)]">
                          {section.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {message.from === "bot" &&
                  ((message.links?.length ?? 0) > 0 || suggestions.length > 0) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.links?.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className="rounded-full border border-[var(--sp-brand-line)]/40 px-2.5 py-1 text-[11px] font-semibold text-[var(--sp-brand-ink)]"
                        >
                          {link.label}
                        </Link>
                      ))}
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => send(suggestion)}
                          className="rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-tint)] px-2.5 py-1 text-[11px] text-[var(--sp-body)] active:scale-95"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            );
          })}

          {thinking && (
            <div
              role="status"
              aria-label="Assistant is typing"
              className="flex w-[62px] items-center justify-center gap-1 rounded-2xl bg-[var(--sp-tint)] px-3 py-3.5 ring-1 ring-[var(--sp-line)]"
            >
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--sp-brand-fill)]"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          )}
        </div>

        {commandMenuOpen ? (
          <div className="no-scrollbar mb-3 max-h-40 space-y-1.5 overflow-y-auto">
            {commandGroups.map((group) => (
              <details
                key={group.label}
                className="overflow-hidden rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)]"
              >
                <summary className="flex cursor-pointer items-center justify-between px-3 py-2 text-[11px] font-semibold text-[var(--sp-ink)]">
                  {group.label}
                  <span className="text-[10px] font-normal text-[var(--sp-muted)]">
                    {group.commands.length} commands
                  </span>
                </summary>
                <div className="grid grid-cols-2 gap-1.5 border-t border-[var(--sp-line)] p-2">
                  {group.commands.map((command) => (
                    <button
                      key={command.command}
                      type="button"
                      onClick={() => send(command.example ?? command.command)}
                      aria-label={`${command.usage}: ${command.description}`}
                      className="flex min-w-0 flex-col items-start rounded-lg border border-[var(--sp-line)] bg-[var(--sp-bg)] px-2.5 py-2 text-left active:scale-[.99]"
                    >
                      <span className="max-w-full truncate text-[11px] font-semibold text-[var(--sp-brand-ink)]">
                        {command.usage}
                      </span>
                      <span className="mt-0.5 text-[10px] leading-tight text-[var(--sp-muted)]">
                        {command.description}
                      </span>
                    </button>
                  ))}
                </div>
              </details>
            ))}
          </div>
        ) : (
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto pb-3">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => send(prompt)}
                className="shrink-0 rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-tint)] px-3 py-1.5 text-[11px] text-[var(--sp-body)] active:scale-95"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(value);
          }}
          className="flex items-center gap-2 border-t border-[var(--sp-line)] pt-3"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[var(--sp-muted)]"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Type your question…"
            aria-label="Message SafePass"
            maxLength={280}
            className="h-11 min-w-0 flex-1 rounded-full border border-[var(--sp-line-strong)] bg-[var(--sp-bg)] px-4 text-sm text-[var(--sp-ink)] placeholder:text-[var(--sp-subtle)] focus:border-[var(--sp-brand-line)]/60 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={thinking}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full ribbon text-[var(--sp-on-brand)] active:scale-95 disabled:opacity-50"
          >
            <SendIcon className="h-5 w-5" />
          </button>
        </form>

        <div className="mt-2 flex items-center justify-center gap-1.5 pb-1 text-[10px] uppercase tracking-[0.12em] text-[var(--sp-subtle)]">
          <AlertTriangle className="h-3 w-3" />
          Demo build · hotlines are fictional
        </div>
      </div>
    </Sheet>
  );
}
