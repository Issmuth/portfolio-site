export const site = {
  name: "Ismael Muzemil",
  handle: "issmuth",
  city: "Addis Ababa",
  intro:
    "Software engineer in Addis Ababa. I make mobile and web apps end to end, from the first screen to the payment flow.",
  email: "", // add your email address here to turn on the email key
  linkedin: "https://www.linkedin.com/in/issmuth",
  github: "https://github.com/Issmuth",
};

/** Where the board hangs. Airports label their boards with the city and its code. */
export const place = { city: "Addis Ababa", code: "ADD", zone: "UTC+3" };

/**
 * The hero is an airport departures board. Each position of the selector knob shows a different board.
 * Field widths (in flaps): code 5, place 12, gate 4, remark 9. Longer text is cut.
 */
export type BoardRow = { code: string; place: string; gate: string; remark: string };
export type BoardMode = { knob: string; title: string; heads: [string, string, string, string]; say: string; rows: BoardRow[] };

export const boardModes: BoardMode[] = [
  {
    knob: "Dep",
    title: "Departures",
    heads: ["Flight", "Destination", "Gate", "Remarks"],
    say: "what I'm building now",
    rows: [
      { code: "RV101", place: "REVET", gate: "PAY", remark: "SCHEDULED" },
      { code: "CR102", place: "CREAD", gate: "APP", remark: "BOARDING" },
      { code: "MN103", place: "MENITOR", gate: "CLI", remark: "GATE OPEN" },
      { code: "TR026", place: "TIRAT AI", gate: "AI", remark: "DEPARTED" },
    ],
  },
  {
    knob: "Arr",
    title: "Arrivals",
    heads: ["Year", "From", "Gate", "Remarks"],
    say: "where I've been",
    rows: [
      { code: "", place: "HAWASSA UNIV", gate: "CS", remark: "LANDED" },
      { code: "2025", place: "ALX AFRICA", gate: "SE", remark: "LANDED" },
      { code: "2025", place: "HULULEARN", gate: "APP", remark: "LANDED" },
      { code: "2026", place: "HADDIS ART", gate: "RN", remark: "AT GATE" },
    ],
  },
  {
    knob: "Cnx",
    title: "Connections",
    heads: ["Ref", "Open to", "Via", "Status"],
    say: "what I'm open to",
    rows: [
      { code: "RMT", place: "REMOTE ROLES", gate: "ANY", remark: "OPEN" },
      { code: "REL", place: "RELOCATION", gate: "VISA", remark: "OPEN" },
      { code: "HI", place: "SAY HELLO", gate: "", remark: "GATE OPEN" },
      { code: "", place: "", gate: "", remark: "" },
    ],
  },
];

export type Project = {
  name: string;
  kind: string;
  what: string;
  stack: string;
  stamp?: string;
  href?: string;
  /**
   * A live page that the monitor shows inside its screen. Only add one for a site that allows being
   * embedded (GitHub pages do not), or the screen shows the browser's "refused to connect" page.
   */
  demo?: string;
};

export const projects: Project[] = [
  {
    name: "Revet",
    kind: "Now building",
    what: "Subscription billing for Ethiopian apps, so developers can charge through M-PESA and telebirr with a few lines of code.",
    stack: "Next.js · Go",
    stamp: "2nd place, M-PESA hackathon 2026",
    href: "https://revet.et",
  },
  {
    name: "Cread",
    kind: "Now building",
    what: "A social reading app with daily streaks, reading races and book clubs. In closed testing on Google Play.",
    stack: "Expo · React Native",
    href: "https://github.com/Issmuth/cread",
  },
  {
    name: "Menitor",
    kind: "Now building",
    what: "A Claude Code plugin that runs your project like a sprint and makes you write the code yourself.",
    stack: "Node.js · Open source",
    href: "https://github.com/Issmuth/menitor",
  },
  {
    name: "Tirat",
    kind: "Hackathon",
    what: "AI voice role-play training for hotel staff, graded against the hotel's own procedures.",
    stack: "AI voice · Supabase",
    stamp: "2nd place, ALX hackathon 2026",
    href: "https://github.com/Issmuth/Tirat",
  },
  {
    name: "StockSmart",
    kind: "Final-year project",
    what: "Stock management for small shops, with restock suggestions based on demand.",
    stack: "React Native · Flask",
    href: "https://github.com/StockSmart-AI/StockSmart-Mobile",
  },
  {
    name: "Rekebot",
    kind: "Back end",
    what: "The server behind a cafe management app, from orders to stock to sales.",
    stack: "TypeScript · PostgreSQL",
    href: "https://github.com/Issmuth/rekebot-backend",
  },
  {
    name: "Grounded",
    kind: "Mobile and API",
    what: "A mobile app with its own Express and PostgreSQL API and Firebase sign-in.",
    stack: "Express · Firebase",
    href: "https://github.com/Issmuth/grounded-backend",
  },
];

/** The ticket section: hackathons, programmes and things I started. Each one is a ticket you can punch. */
export type Milestone = { name: string; kind: string; what: string; field: string; when: string; stamp?: string; paper: string };

export const milestones: Milestone[] = [
  {
    name: "M-PESA hackathon",
    kind: "Hackathon",
    what: "Built Revet, subscription billing for Ethiopian apps that charges through M-PESA and telebirr.",
    field: "Project: Revet",
    when: "2026",
    stamp: "2nd place",
    paper: "#F3E7C9",
  },
  {
    name: "ALX hackathon",
    kind: "Hackathon",
    what: "Built Tirat, AI voice role-play that trains hotel staff against the hotel's own procedures.",
    field: "Project: Tirat",
    when: "2026",
    stamp: "2nd place",
    paper: "#D6E2EE",
  },
  {
    name: "ALX Africa",
    kind: "Programme",
    what: "Completed the ALX Africa software engineering programme.",
    field: "Certificate: Software engineering",
    when: "Feb 2025",
    paper: "#DDE8D2",
  },
  {
    name: "YEEP",
    kind: "Programme",
    what: "Took part in YEEP, a Swiss-Ethiopian entrepreneurship programme in Hawassa.",
    field: "Entrepreneurship",
    when: "",
    paper: "#F2D9CC",
  },
  {
    name: "Peak Craft Club",
    kind: "Founded",
    what: "Founded the Peak Craft Technology and Innovation Club at Hawassa University and served as its president.",
    field: "Role: Founder and president",
    when: "",
    paper: "#F3E7C9",
  },
];

export const timeline = [
  { what: "React Native dev, Haddis Art", when: "2026–" },
  { what: "Mobile and web dev, Hululearn", when: "2025–26" },
  { what: "ALX Africa software engineering", when: "2025" },
  { what: "BSc Computer Science, Hawassa Univ.", when: "" },
];

export const about =
  "I like owning a product from the first screen to the payment flow, and I learn whatever it needs along the way. At Hululearn I was the only mobile developer, and the app I rebuilt has grown to 50,000 users.";

export const openTo = "Open to remote roles, and roles abroad with relocation.";

export const tools = ["React Native", "Expo", "Next.js", "TypeScript", "Node.js", "Go", "PostgreSQL", "Tailwind", "Figma"];
