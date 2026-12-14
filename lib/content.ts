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

/** Each knob position sets rows 2 and 3 of the board. Keep rows to 20 characters. */
export const knobPositions = [
  { label: "Apps", row2: "I BUILD MOBILE APPS", row3: "IN REACT NATIVE", say: "mobile apps" },
  { label: "Web", row2: "I BUILD WEB APPS", row3: "WITH NEXT.JS AND GO", say: "web apps" },
  { label: "Pay", row2: "I BUILD PAYMENTS", row3: "ON M-PESA & TELEBIRR", say: "payments" },
  { label: "Tools", row2: "I BUILD DEV TOOLS", row3: "FOR CLAUDE CODE", say: "developer tools" },
];

export const boardRow1 = "HI, I'M ISMAEL";

export type Project = {
  name: string;
  kind: string;
  what: string;
  stack: string;
  stamp?: string;
  href?: string;
  paper: string;
};

export const projects: Project[] = [
  {
    name: "Revet",
    kind: "Now building",
    what: "Subscription billing for Ethiopian apps, so developers can charge through M-PESA and telebirr with a few lines of code.",
    stack: "Next.js · Go",
    stamp: "2nd place\nM-PESA hackathon 2026",
    href: "https://revet.et",
    paper: "#F3E7C9",
  },
  {
    name: "Cread",
    kind: "Now building",
    what: "A social reading app with daily streaks, reading races and book clubs. In closed testing on Google Play.",
    stack: "Expo · React Native",
    href: "https://github.com/Issmuth/cread",
    paper: "#DDE8D2",
  },
  {
    name: "Menitor",
    kind: "Now building",
    what: "A Claude Code plugin that runs your project like a sprint and makes you write the code yourself.",
    stack: "Node.js · Open source",
    href: "https://github.com/Issmuth/menitor",
    paper: "#F2D9CC",
  },
  {
    name: "Tirat",
    kind: "Hackathon",
    what: "AI voice role-play training for hotel staff, graded against the hotel's own procedures.",
    stack: "AI voice · Supabase",
    stamp: "2nd place\nALX hackathon 2026",
    href: "https://github.com/Issmuth/Tirat",
    paper: "#D6E2EE",
  },
  {
    name: "StockSmart",
    kind: "Final-year project",
    what: "Stock management for small shops, with restock suggestions based on demand.",
    stack: "React Native · Flask",
    href: "https://github.com/StockSmart-AI/StockSmart-Mobile",
    paper: "#F3E7C9",
  },
  {
    name: "Rekebot",
    kind: "Back end",
    what: "The server behind a cafe management app, from orders to stock to sales.",
    stack: "TypeScript · PostgreSQL",
    href: "https://github.com/Issmuth/rekebot-backend",
    paper: "#DDE8D2",
  },
  {
    name: "Grounded",
    kind: "Mobile and API",
    what: "A mobile app with its own Express and PostgreSQL API and Firebase sign-in.",
    stack: "Express · Firebase",
    href: "https://github.com/Issmuth/grounded-backend",
    paper: "#F2D9CC",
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
