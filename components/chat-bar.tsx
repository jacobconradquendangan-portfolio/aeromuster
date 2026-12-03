"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Sheet from "@/components/sheet";
import { AlertTriangle, ArrowLeftIcon, PlusIcon, RobotIcon, SendIcon } from "@/components/icons";
import {
  emergencyServices,
  governmentServices,
  mapFloors,
  mapPins,
  navSpots,
  type FloorId,
} from "@/lib/data";
import {
  useApp,
  useChatTranscript,
  type ChatLanguage,
  type ChatTranscriptMessage,
} from "@/lib/app-context";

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
  "SOS",
  "Evacuation steps",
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
        command: "/extinguisher",
        aliases: ["/fire-extinguisher"],
        usage: "/extinguisher",
        description: "Find marked fire extinguisher locations",
        prompt: "fire extinguisher",
      },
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
function gateOverview(inTagalog = false): ChatSection[] {
  const levels = [...new Set(gateSpots.map((spot) => spot.level))];
  return levels.map((level) => {
    const onLevel = gateSpots.filter((spot) => spot.level === level);
    const numbers = onLevel.map((spot) => spot.name.replace("Gate ", ""));
    const wing = onLevel[0]?.landmark.split(",")[0] ?? level;
    const label = numbers.length > 1 ? "Gates" : "Gate";
    return {
      label: `${level} · ${wing}`,
      text: inTagalog
        ? `${label === "Gates" ? "Mga gate" : "Gate"} ${numbers.join(", ")}`
        : `${label} ${numbers.join(", ")}`,
    };
  });
}

const allServices = [...emergencyServices, ...governmentServices];
const tagalogMarkers =
  /\b(?:ano|paano|saan|nasaan|nasa|sunog|usok|lindol|lumikas|paglikas|tulong|bagahe|pulis|palapag|banyo|pamatay|(?:es|ex)tintor|salamat|kumusta)\b/i;

function requestedChatLanguage(raw: string): ChatLanguage | null {
  const input = raw.toLowerCase().trim();
  const languages = input.match(/\b(?:tagalog|filipino|english)\b/g);
  if (!languages) return null;

  const hasDirective = /\b(?:speak|speaking|talk|talking|respond|reply|answer|use|switch|change|prefer)\b/.test(
    input,
  );
  const standaloneRequest = /^(?:in\s+)?(?:tagalog|filipino|english)(?:[,.]?\s*please)?[.!?]*$/.test(
    input,
  );
  if (!hasDirective && !standaloneRequest) return null;

  return languages[languages.length - 1] === "english" ? "en" : "tl";
}

const spellingFixes: [RegExp, string][] = [
  [/\bnearst\b/g, "nearest"],
  [/\bmedcal\b|\bmedicle\b/g, "medical"],
  [/\bevacuat(?:e|ion)\b/g, "evacuation"],
  [/\bbagggae\b/g, "baggage"],
  [/\bearthqake\b/g, "earthquake"],
  [/\bhotlne\b/g, "hotline"],
  [/\baccesibility\b/g, "accessibility"],
];
const tagalogPhrases: [RegExp, string][] = [
  [/\b(?:nasaan|saan)\s+(?:ang\s+)?(?:pinakamalapit na\s+)?(?:labasan|exit)\b/g, "nearest exit"],
  [/\bpamatay[- ]sunog\b|\b(?:es|ex)tintor(?:es)?\b/g, "fire extinguisher"],
  [/\b(?:sunog|nasusunog)\b/g, "fire"],
  [/\busok\b/g, "smoke"],
  [/\b(?:lindol|lumilindol|yanig)\b/g, "earthquake"],
  [/\b(?:lumikas|paglikas)\b/g, "evacuation"],
  [/\b(?:kailangan ko ng tulong|tulong po)\b/g, "help me"],
  [/\b(?:nasaktan|may sakit)\b/g, "medical help"],
  [/\b(?:pulis|ninakaw|nakawan)\b/g, "police"],
  [/\b(?:nawalang bagahe|nawawala ang bagahe)\b/g, "lost baggage"],
  [/\b(?:nawawalang gamit|nawawala ang gamit)\b/g, "lost baggage"],
  [/\b(?:nawawala ang anak|nawawala ang bata)\b/g, "lost child"],
  [/\b(?:nasaan|saan)\s+(?:ang\s+)?gate\b/g, "where is gate"],
  [/\b(?:nasaan|saan)\s+(?:ang\s+)?(?:mga|lahat ng)\s+gate\b/g, "all gates"],
  [/\b(?:nasaan|saan)\s+(?:ang\s+)?(?:clinic|klinika)\b/g, "medical clinic"],
  [/\bano ang magagawa ng (?:app|safepass)\b/g, "what can the app do"],
  [/\bpaano gamitin (?:ang )?(?:app|safepass)\b/g, "how do i use the app"],
  [/\b(?:banyo|palikuran)\b/g, "restroom"],
  [/\bnumero ng emergency\b/g, "emergency number"],
  [/\b(?:una|unang)\s+palapag\b/g, "level 1"],
  [/\b(?:ikalawa|ikalawang|pangalawa|pangalawang)\s+palapag\b/g, "level 2"],
  [/\b(?:ikatlo|ikatlong|pangatlo|pangatlong)\s+palapag\b/g, "level 3"],
];

const tagalogReplies: Record<string, string> = {
  sos: "Kung may agarang panganib, lumapit agad sa airport staff o marshal. Ang SOS sa demo na ito ay simulation lang; walang alert o tawag na ipinapadala.",
  fire: "Sa sunog o usok, sundin ang mga announcement at marshal. Iwan ang bagahe, gamitin ang hagdan at huwag gumamit ng elevator. Sa demo na ito, hindi totoong nakakatawag ang hotline.",
  earthquake: "Sa lindol, yumuko, sumilong sa matibay na mesa at kumapit. Lumayo sa salamin. Kapag tumigil ang pagyanig, sundin ang staff at gumamit ng hagdan.",
  evacuation: "Iwan ang mga gamit, sundin ang exit signs at gamitin ang hagdan—huwag ang elevator o escalator. Pumunta sa Assembly Area C kung doon kayo itinuturo ng airport staff.",
  medical: "Humingi agad ng tulong sa marshal o airport staff. Kung walang malay o hindi humihinga ang tao, sabihin iyon kaagad. Fictional ang hotline sa demo na ito at walang tawag na ginagawa.",
  police: "Ipaalam agad sa marshal o PNP Airport Police ang krimen o panganib. Ibigay ang oras, lugar at detalye. Demo lamang ang numerong nakalista; hindi ito totoong linya.",
  suspicious: "Huwag hawakan ang kahina-hinalang bagay. Lumayo at ipaalam agad sa marshal o security staff. Huwag gumamit ng cellphone malapit dito.",
  "lost-person": "Ipaalam agad sa marshal o PNP desk ang nawawalang tao. Ibigay ang itsura at huling lokasyon; humingi rin ng tulong sa information desk.",
  baggage: "Ang Lost & Found ay nasa Level 1, Arrivals, katabi ng information desk. Ihanda ang baggage tag at valid ID. Para sa checked bag, makipag-ugnayan sa airline.",
  hotlines: "Fictional placeholder ang lahat ng numerong ito sa demo at hindi sila nakakonekta sa totoong ahensya. Buksan ang Services para makita ang listahan.",
  tutorial: "Ganito ang mabilis na paggamit ng SafePass.",
  features: "Narito ang mga pangunahing feature ng SafePass.",
  flight: "Wala akong live flight data. Tingnan ang flight board o app ng airline. May gabay sa rebooking at karapatan ng pasahero sa Recovery Plan.",
  recovery: "Tinutulungan ka ng Recovery Plan sa mga susunod na hakbang pagkatapos ng insidente, kabilang ang pag-uulat, rebooking at accommodation.",
  facilities: "Nasa Level 1 ang maraming pasilidad, kabilang ang washroom at information desk. Gamitin ang Explore o mapa para maghanap.",
  accessibility: "Humingi ng wheelchair o staff assistance sa information desk o sa airline. Sa emergency, sundin ang gabay ng airport staff.",
  app: "Gumagana offline ang Emergency Map, Evacuation steps at hotline guide kapag nabuksan na. Gamitin ang gear icon para sa text size, notifications at dark theme.",
  mock: "Demo build ito: hindi totoong numero ang hotlines at simulation lang ang SOS. Walang alert o tawag na ipinapadala.",
  greeting:
    "Kumusta! Itanong sa akin ang tungkol sa SafePass—mga feature, screen, mapa, settings o airport safety. Sasagot ako mula sa offline guide, hindi sa live airport data.",
  thanks: "Walang anuman. Nasa isang tap lang ang SOS at Emergency Map kung kailangan mo.",
  bye: "Ingat. Nariyan pa rin ang Emergency Map, Evacuation steps at Services kung kailangan mo.",
  capabilities: "Offline safety guide ito para sa gates, evacuation, pasilidad, hotlines at recovery. Hindi ako nakakakita ng live flights o CCTV at hindi ako real operator.",
  gate: "Para sa direksyon, piliin ang gate o destination sa Navigate. Ipinapakita ng Emergency Map ang exits ayon sa level.",
  navigation: "Gamitin ang Navigate para maghanap ng gate o pasilidad, pumili ng destination at makita ang walking directions. Hindi ito evacuation route.",
  explore: "Ipinapakita ng Explore ang mga lugar sa terminal bilang mga pin. I-tap ang pin para makita ang detalye; kailangan ng internet ang base map.",
  home: "Ang Home ang panimulang screen. Makikita rito ang airport notices at mabilis na links papunta sa Emergency Map, Navigate, Evacuation, Services at Recovery Plan.",
};

const tagalogFollowUps: Record<string, string> = {
  fire: "Kung makapal ang usok, manatiling mababa. Huwag bumalik para sa bagahe at huwag pumasok muli hangga't walang pahintulot ng marshal.",
  medical: "Kung walang malay o hindi humihinga ang tao, sabihin agad ito sa staff para makapagdala sila ng kinakailangang tulong.",
};
const tagalogSections: Record<string, ChatSection[]> = {
  features: [
    { label: "Home", text: "SOS button, airport notices at mabilis na actions." },
    {
      label: "Explore & Navigate",
      text: "Maghanap ng gate, check-in, clinic, Lost & Found at transport; sundan ang directions.",
    },
    {
      label: "Emergency Map",
      text: "Tingnan ang exits, fire equipment, AED at Assembly Area C ayon sa level.",
    },
    {
      label: "Evacuation & Recovery",
      text: "Mga hakbang para sa emergency at mga dapat gawin pagkatapos ng insidente.",
    },
    {
      label: "Alerts & Services",
      text: "Mga notice at service contacts. Fictional ang hotline numbers sa demo.",
    },
    {
      label: "Profile & Settings",
      text: "Saved contacts, requests, text size, notifications at dark theme.",
    },
  ],
  tutorial: [
    { label: "1. Home", text: "Tingnan ang notices, magtanong sa assistant o pumili ng feature." },
    { label: "2. Hanapin ang lugar", text: "Gamitin ang Explore para mag-browse o Navigate para sa direksyon." },
    {
      label: "3. Safety resources",
      text: "Buksan ang Emergency Map, piliin ang level at tingnan ang exits, AED o assembly area.",
    },
    {
      label: "4. Kapag may emergency",
      text: "Unahin ang airport staff at announcements. Naka-simulate lang ang SOS sa demo.",
    },
    {
      label: "5. Humingi ng suporta",
      text: "Tingnan ang Alerts, Services at Recovery. Fictional ang demo hotline numbers.",
    },
    {
      label: "6. I-personalize ang app",
      text: "Nasa Profile ang saved contact at requests. Sa Settings, baguhin ang text size, notifications at theme.",
    },
  ],
};

function normalizeChatInput(raw: string): string {
  let input = raw
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  for (const [pattern, replacement] of spellingFixes) {
    input = input.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of tagalogPhrases) {
    input = input.replace(pattern, replacement);
  }
  return input;
}

function floorFromInput(input: string): FloorId | null {
  if (/^[123]$/.test(input)) return input === "3" ? "3" : "12";
  if (/\b(?:level|floor|l)\s*1\s*(?:&|and|to|\/|-)\s*2\b/.test(input)) return "12";

  const match = input.match(
    /\b(?:level|floor|l)\s*(1|2|3|one|two|three)\b|\b(first|second|third)\s+(?:floor|level)\b/,
  );
  const rawLevel = match?.[1];
  const level =
    rawLevel === "three" || match?.[2] === "third"
      ? "3"
      : rawLevel === "two" || match?.[2] === "second"
        ? "2"
        : rawLevel === "one" || match?.[2] === "first"
          ? "1"
          : rawLevel ?? null;
  return level === "1" || level === "2" ? "12" : level === "3" ? "3" : null;
}

function isExitQuestion(input: string): boolean {
  return /\b(?:exit|exits|labasan)\b/.test(input);
}

function exitLevelPrompt(inTagalog: boolean): Omit<Intent, "id" | "patterns"> {
  return {
    reply: inTagalog
      ? "Hindi ko matutukoy ang pinakamalapit na exit dahil hindi ko alam ang lokasyon mo. Anong level ka? Piliin ang Level 1 or 2 o Level 3 para makita ang mga exit na nakamarka sa mapa. Sundin ang mga exit sign at gabay ng airport staff."
      : "I can't identify the nearest exit without knowing your location. Which level are you on? Choose Level 1 or 2 or Level 3 to see the exits marked on that map. Follow exit signs and airport staff instructions.",
    suggestions: ["Level 1 or 2", "Level 3"],
  };
}

function unsupportedFloorAnswer(inTagalog: boolean): Omit<Intent, "id" | "patterns"> {
  return {
    reply: inTagalog
      ? "Ipinapakita ng demo map ang Level 1 & 2 o Level 3. Piliin ang isa sa mga ito."
      : "The demo map covers Level 1 & 2 or Level 3. Please choose one of those.",
    suggestions: ["Level 1 or 2", "Level 3"],
  };
}

function exitAnswer(floorId: FloorId, inTagalog: boolean): Omit<Intent, "id" | "patterns"> {
  const floor = mapFloors.find((item) => item.id === floorId) ?? mapFloors[0];
  const exits = mapPins.filter((pin) => pin.kind === "exit" && pin.floor === floorId);

  return {
    reply: inTagalog
      ? `Narito ang mga exit na nakamarka sa demo map para sa ${floor.label}. Hindi ipinapakita ng mapa ang live location mo, kaya hindi ko matutukoy kung alin ang pinakamalapit sa iyo. Sundin ang mga exit sign, airport staff at kasalukuyang announcement.`
      : `Here are the exits marked on the demo map for ${floor.label}. The map doesn't show your live location, so I can't tell which exit is closest to you. Follow exit signs, airport staff and current announcements.`,
    sections: exits.map((exit) => ({
      label: exit.name,
      text: [exit.nearest, exit.note].filter(Boolean).join(". "),
    })),
    links: [
      { href: `/map?floor=${floorId}`, label: `Open ${floor.short} map` },
      evacuationLink,
    ],
    suggestions: ["Evacuation steps", "Hotlines"],
  };
}

function fireExtinguisherAnswer(
  floorId: FloorId | null,
  inTagalog: boolean,
): Omit<Intent, "id" | "patterns"> {
  const floors = floorId ? mapFloors.filter((floor) => floor.id === floorId) : mapFloors;

  return {
    reply: inTagalog
      ? "Ang pamatay-sunog (fire extinguisher) ay nakamarka sa demo map sa mga sumusunod na lugar. Simulated ang mga posisyon; kumpirmahin sa airport staff."
      : "Here are the fire extinguisher (pamatay-sunog) locations marked on the prototype map. Positions are simulated; confirm with airport staff.",
    sections: floors.map((floor) => {
      const extinguishers = mapPins.filter(
        (pin) => pin.kind === "extinguisher" && pin.floor === floor.id,
      );
      return {
        label: floor.label,
        text: extinguishers
          .map(
            (pin) =>
              `${pin.name.replace(/^Fire extinguisher · /, "")}: ${pin.nearest ?? pin.note ?? "See the map marker"}`,
          )
          .join("; "),
      };
    }),
    links: floors.map((floor) => ({
      href: `/map?floor=${floor.id}`,
      label: `Open ${floor.short} map`,
    })),
    suggestions: ["Nearest exit", "Evacuation steps", "Hotlines"],
  };
}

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

function carParkAnswer(): Omit<Intent, "id" | "patterns"> {
  const spot = navSpots.find((item) => item.id === "parking");
  if (!spot) {
    return {
      reply: "Car park directions aren't available in the offline guide. Open Navigate to browse destinations.",
      links: [navLink],
    };
  }

  return {
    reply: `${spot.name} is on ${spot.level}, ${spot.landmark.toLowerCase()} (${spot.walk}).`,
    sections: spot.directions.map((direction, index) => ({
      label: `Step ${index + 1}`,
      text: direction,
    })),
    links: [{ href: `/navigate?spot=${spot.id}`, label: "Open car park directions" }],
    suggestions: ["Facilities", "Transport bay", "Nearest exit"],
  };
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
      "Pull the nearest fire alarm, then leave by a marked exit — stairs only, never the lifts. Close doors behind you and gather at Assembly Area C if staff direct you there. Follow airport staff and current announcements. Demo hotline numbers are fictional and no call is placed.",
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
      "The Emergency Map marks exits by level. Choose Levels 1–2 or Level 3 to view them; it does not know your current position.",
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
      /\b(?:tutorial|tour|walkthrough)\b/,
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
      { label: "Home", text: "SOS button, airport notices and quick actions." },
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
        text: "Airport notices and emergency service contacts. Demo hotline numbers are fictional.",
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
    id: "navigation",
    patterns: [/\bnavigation\b/, /\bnavigate\b/, /\bwayfinding\b/, /\bfind (?:a )?way\b/],
    reply:
      "Navigate lets you search gates and facilities, choose a destination, and view walking directions. These are routine directions, not an evacuation route.",
    links: [navLink, mapLink],
    suggestions: ["Explore terminal", "All gates", "Nearest exit"],
  },
  {
    id: "explore",
    patterns: [/\bexplore\b/, /\bbrowse (?:the )?terminal\b/],
    reply:
      "Explore shows terminal places as map pins. Tap a pin for details; the base map needs an internet connection. Use Navigate for walking directions.",
    links: [exploreLink, navLink],
    suggestions: ["Navigate", "Emergency Map", "Home"],
  },
  {
    id: "home",
    patterns: [/\bhome\b/, /\bhomepage\b/, /\bhome screen\b/, /\bhome page\b/],
    reply:
      "Home is your starting screen. It shows airport notices and quick links to the Emergency Map, Navigate, Evacuation, Services, and Recovery Plan.",
    links: [homeLink, navLink],
    suggestions: ["Explore terminal", "App features", "Emergency Map"],
  },
  {
    id: "profile",
    patterns: [
      /\bprofile\b/,
      /\bmy account\b/,
      /\bwhere (?:is|can i find)\b[^.?!]*\bprofile\b/,
    ],
    reply:
      "Your Profile holds your saved emergency contact and requests. Tap the profile icon in the Home header, or open it below.",
    links: [profileLink],
    suggestions: ["Settings", "App features"],
  },
  {
    id: "gate",
    patterns: [/\bgates?\b/, /terminal/, /concourse/, /\bfloors?\b/, /\blevels?\b/, /where (?:is|are|can i)/, /\bmap\b/, /directions?/, /arrivals/, /departures/],
    reply:
      "Gate 7 is on Level 2, Domestic Departures, at the central concourse. The Emergency Map shows marked exits on Levels 1–2 and Level 3 — switch floors just under the plan.",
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
    patterns: [
      /\bfacilit(?:y|ies)\b/,
      /toilet/,
      /washroom/,
      /restroom/,
      /bathroom/,
      /\bwifi\b/,
      /wi-fi/,
      /charg/,
      /socket/,
      /\batm\b/,
      /\bcash\b/,
      /money chang/,
      /\bfood\b/,
      /\brestaurants?\b/,
      /\bcafe\b/,
      /\bwater\b/,
      /prayer/,
      /smoking/,
      /\btaxi\b/,
      /parking/,
      /\bbus\b/,
    ],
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
      "I'm the SafePass assistant. Ask me anything about SafePass—its features, screens, maps, settings, or airport safety. I answer from the offline guide, not live airport data.",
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
    "I don't have that in the offline guide. I can list all 12 gates, explain each app screen, and help with evacuations, exits, medical help, lost items, hotlines, flight disruptions, accessibility and SOS — or open the Emergency Map to view exits by level.",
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

function initialMessage(displayName: string): ChatTranscriptMessage {
  const greeting = displayName ? `Hi ${displayName}` : "Hello";
  return {
    id: 0,
    from: "bot",
    text: `${greeting}, I'm the SafePass assistant. Ask me anything about SafePass—its features, screens, maps, settings, or airport safety. I can understand some Tagalog. I answer from the offline guide, not live airport data.`,
    suggestions: ["/help", "App tutorial"],
  };
}

const ackPattern = /^(?:yes|yeah|yep|ok(?:ay)?|sure|more|go on|and|then|next)[\s!?.,]*$/;

export default function ChatBar({ placeholder = "Ask SafePass" }: { placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const { profile, profileReady } = useApp();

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
      <ChatSheet
        open={open}
        onClose={() => setOpen(false)}
        displayName={profileReady ? profile.name : ""}
      />
    </>
  );
}

function ChatSheet({
  open,
  onClose,
  displayName,
}: {
  open: boolean;
  onClose: () => void;
  displayName: string;
}) {
  const {
    messages: transcript,
    setMessages: setTranscript,
    language,
    setLanguage,
  } = useChatTranscript();
  const messages = useMemo(
    () => (transcript.length > 0 ? transcript : [initialMessage(displayName)]),
    [displayName, transcript],
  );
  const [value, setValue] = useState("");
  const [thinking, setThinking] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);
  const [quickPromptsVisible, setQuickPromptsVisible] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(
    messages.reduce((next, message) => Math.max(next, message.id + 1), 1),
  );
  const lastIntent = useRef<Intent | null>(null);
  const timers = useRef<number[]>([]);
  const pendingExitLanguage = useRef<"en" | "tl" | null>(null);

  useEffect(() => {
    if (transcript.length === 0) setTranscript([initialMessage(displayName)]);
  }, [displayName, setTranscript, transcript.length]);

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
    const requestedLanguage = requestedChatLanguage(raw);
    if (requestedLanguage) {
      setLanguage(requestedLanguage);
      lastIntent.current = null;
      pendingExitLanguage.current = null;
      return {
        reply:
          requestedLanguage === "tl"
            ? "Sige, sasagot ako sa Tagalog. Ano ang maitutulong ko?"
            : "Sure, I'll reply in English. What can I help with?",
        suggestions: ["Nearest exit", "All gates", "Medical help"],
      };
    }

    const inTagalog = language === "tl" || tagalogMarkers.test(raw);
    let input = normalizeChatInput(raw);

    if (pendingExitLanguage.current) {
      const floor = floorFromInput(input);
      if (floor) {
        const language = pendingExitLanguage.current;
        pendingExitLanguage.current = null;
        lastIntent.current = null;
        return exitAnswer(floor, language === "tl");
      }

      if (/\b(?:level|floor|l)\s*\d+\b/.test(input)) {
        return unsupportedFloorAnswer(pendingExitLanguage.current === "tl");
      }

      pendingExitLanguage.current = null;
    }

    const commandMatch = input.match(/^\/([a-z-]+)(?:\s+(.*))?$/);
    let requestedTutorial = false;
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

      requestedTutorial = commandName === "/tutorial" || commandName === "/tour";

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

    if (isExitQuestion(input)) {
      const floor = floorFromInput(input);
      if (floor) {
        lastIntent.current = null;
        return exitAnswer(floor, inTagalog);
      }

      if (/\b(?:level|floor|l)\s*\d+\b/.test(input)) {
        pendingExitLanguage.current = inTagalog ? "tl" : "en";
        return unsupportedFloorAnswer(inTagalog);
      }

      pendingExitLanguage.current = inTagalog ? "tl" : "en";
      lastIntent.current = null;
      return exitLevelPrompt(inTagalog);
    }

    if (/\b(?:fire\s+)?extinguishers?\b|\bpamatay[- ]sunog\b|\b(?:es|ex)tintor(?:es)?\b/.test(input)) {
      lastIntent.current = null;
      return fireExtinguisherAnswer(floorFromInput(input), inTagalog);
    }

    if (ackPattern.test(input) && lastIntent.current?.followUp) {
      return {
        reply: lastIntent.current.followUp,
        links: lastIntent.current.links,
        suggestions: lastIntent.current.suggestions,
      };
    }

    const gateNumber = input.match(/\bgates?\s*(?:number\s*)?(\d{1,2})\b/);
    const gate = gateNumber
      ? gateSpots.find((spot) => spot.id === `gate-${gateNumber[1]}`)
      : undefined;
    if (gate) {
      lastIntent.current = null;
      return {
        reply: inTagalog
          ? `${gate.name} ay nasa ${gate.landmark} — ${gate.walk}. ${gate.directions[1] ?? gate.directions[0]}`
          : `${gate.name} is in the ${gate.landmark} — ${gate.walk}. ${gate.directions[1] ?? gate.directions[0]}`,
        links: [navLink, mapLink],
        suggestions: ["All gates", "Nearest exit", "Hotlines"],
      };
    }

    if (/\bcar\s*park\b|\bparking\b/.test(input)) {
      lastIntent.current = null;
      return carParkAnswer();
    }

    if (allGatesPattern.some((pattern) => pattern.test(input))) {
      lastIntent.current = null;
      return {
        reply: inTagalog
          ? `May ${gateSpots.length} gate ang Terminal 1. Narito ang mga ito ayon sa level:`
          : `Terminal 1 has ${gateSpots.length} gates. Here they are by level:`,
        sections: gateOverview(inTagalog),
        links: [mapLink, navLink],
        suggestions: ["Nearest exit", "Hotlines"],
      };
    }

    const matchedIntent = requestedTutorial
      ? intents.find((intent) => intent.id === "tutorial") ?? null
      : pickIntent(input);
    if (!matchedIntent) {
      lastIntent.current = null;
      return inTagalog
        ? {
            ...fallback,
            reply: "Hindi ko nakita iyan sa offline guide. Itanong ang tungkol sa gate, exit, medical help, hotlines o app features.",
          }
        : fallback;
    }

    const intent = inTagalog
      ? {
          ...matchedIntent,
          reply: tagalogReplies[matchedIntent.id] ?? matchedIntent.reply,
          followUp: tagalogFollowUps[matchedIntent.id] ?? matchedIntent.followUp,
          sections: tagalogSections[matchedIntent.id] ?? matchedIntent.sections,
        }
      : matchedIntent;
    const response =
      intent.id === "greeting"
        ? {
            ...intent,
            reply: inTagalog
              ? `${displayName ? `Kumusta, ${displayName}!` : "Kumusta!"} Makakatulong ako sa mga gate, evacuation, medical help, hotlines at paggamit ng SafePass. Ano ang kailangan mo?`
              : `${displayName ? `Hi ${displayName} —` : "Hello —"} I'm the SafePass assistant. Ask me anything about SafePass—its features, screens, maps, settings, or airport safety. I can understand some Tagalog. I answer from the offline guide, not live airport data.`,
          }
        : intent;
    lastIntent.current = response;
    return response;
  }

  function send(raw: string) {
    const text = raw.trim().slice(0, 280);
    if (!text || thinking) return;

    setValue("");
    setCommandMenuOpen(false);
    setTranscript((current) => [...current, { id: nextId.current++, from: "user", text }]);
    setThinking(true);

    const result = respond(text);
    const delay = Math.min(1100, 420 + result.reply.length * 5);
    const timer = window.setTimeout(() => {
      setTranscript((current) => [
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
    pendingExitLanguage.current = null;
    setThinking(false);
    setValue("");
    setCommandMenuOpen(false);
    setQuickPromptsVisible(true);
    nextId.current = 1;
    setLanguage("en");
    setTranscript([initialMessage(displayName)]);
  }

  function completeCommand(command: ChatCommand) {
    const currentValue = value.trimStart();
    const typedCommand = currentValue.match(/^\/[a-z-]+/i)?.[0] ?? "";
    const argument = currentValue.slice(typedCommand.length).trim();
    const nextValue = `${command.command}${argument ? ` ${argument}` : command.command === "/gate" ? " " : ""}`;
    setValue(nextValue);
    inputRef.current?.focus();
  }

  // Every label already offered in the panel — the quick prompts and any link chip — so a
  // suggestion button never repeats something the user can already see.
  const shownLabels = new Set(
    [...quickPrompts, ...messages.flatMap((message) => (message.links ?? []).map((link) => link.label))]
      .map((label) => label.toLowerCase()),
  );
  const commandQuery = value.trimStart().toLowerCase();
  const commandToken = commandQuery.match(/^\/[a-z-]*/)?.[0];
  const hasCommandArgument = /^\S+\s/.test(commandQuery);
  const commandSuggestions = commandToken
    ? allCommands
        .filter((command) =>
          [command.command, ...(command.aliases ?? [])].some((name) =>
            hasCommandArgument
              ? name === commandToken
              : name.startsWith(commandToken),
          ),
        )
        .slice(0, 6)
    : [];
  const quickPromptsExpanded = !commandMenuOpen && quickPromptsVisible;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="SafePass Assistant"
      subtitle="Ask about SafePass · offline guide, not live support"
    >
      <div className="flex h-[58dvh] flex-col">
        <div className="mb-2 flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => setCommandMenuOpen((current) => !current)}
            aria-expanded={commandMenuOpen}
            className="inline-flex w-[88px] shrink-0 items-center justify-center rounded-full border border-[var(--sp-brand-line)]/50 px-1.5 py-1 text-center text-[10.5px] font-semibold whitespace-nowrap text-[var(--sp-brand-ink)] active:scale-95 sm:w-[96px] sm:px-2.5"
          >
            {commandMenuOpen ? "Hide commands" : "Commands"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (quickPromptsExpanded) {
                setQuickPromptsVisible(false);
              } else {
                setCommandMenuOpen(false);
                setQuickPromptsVisible(true);
              }
            }}
            aria-expanded={quickPromptsExpanded}
            aria-label={quickPromptsExpanded ? "Hide quick actions" : "Show quick actions"}
            className="inline-flex w-[114px] shrink-0 items-center justify-center rounded-full border border-[var(--sp-line-strong)] px-1.5 py-1 text-center text-[10.5px] whitespace-nowrap text-[var(--sp-muted)] active:scale-95 sm:w-[140px] sm:px-2.5"
          >
            {quickPromptsExpanded ? "Hide quick actions" : "Show quick actions"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="shrink-0 rounded-full border border-[var(--sp-line-strong)] px-2.5 py-1 text-[10.5px] text-[var(--sp-muted)] active:scale-95"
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
                {message.id === 0
                  ? initialMessage(displayName).text
                  : message.text}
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
        ) : quickPromptsExpanded ? (
          <div
            id="chat-quick-prompts"
            className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto pb-3 md:flex-wrap md:overflow-visible"
          >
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
        ) : null}

        {commandSuggestions.length > 0 && (
          <div
            id="chat-command-suggestions"
            className="no-scrollbar mb-2 max-h-28 overflow-y-auto rounded-xl border border-[var(--sp-line)] bg-[var(--sp-tint)] p-2"
            aria-label="Slash command suggestions"
          >
            <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--sp-muted)]">
              Tap to complete a command
            </p>
            <div className="grid grid-cols-2 gap-1">
              {commandSuggestions.map((command) => (
                <button
                  key={command.command}
                  type="button"
                  onClick={() => completeCommand(command)}
                  aria-label={`${command.usage}: ${command.description}`}
                  className="flex min-w-0 flex-col items-start rounded-lg border border-[var(--sp-line)] bg-[var(--sp-bg)] px-2 py-1.5 text-left"
                >
                  <span className="max-w-full truncate text-[10px] font-semibold text-[var(--sp-brand-ink)]">
                    {command.usage}
                  </span>
                  <span className="mt-0.5 truncate text-[9px] text-[var(--sp-muted)]">
                    {command.description}
                  </span>
                </button>
              ))}
            </div>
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
            placeholder="Ask about SafePass or airport safety…"
            aria-label="Message SafePass"
            aria-autocomplete="list"
            aria-controls={commandSuggestions.length > 0 ? "chat-command-suggestions" : undefined}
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
          Demo only · no live dispatch or flight data · hotlines are fictional
        </div>
      </div>
    </Sheet>
  );
}
