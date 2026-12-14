/**
 * All personal copy lives here so it can be edited without touching components.
 * Never add a private email address to this file: it ships to the browser.
 */

export const site = {
  name: "Himsagar Bhandari",
  firstName: "Himsagar",
  lastName: "Bhandari",
  role: "Designer & Email Deliverability Specialist",
  company: { name: "GrowMailers", url: "https://growmailers.com/" },
  location: "Kathmandu, Nepal",
  coordinates: "27.7172° N, 85.3240° E",
  timezone: "Asia/Kathmandu",
  linkedin: "https://www.linkedin.com/in/h1msagar/",
  headline: ["Curious by default.", "Deliberate by design."],
  description:
    "Himsagar Bhandari is a designer and email deliverability specialist at GrowMailers, and a BCA student at Purbanchal University, based in Kathmandu, Nepal.",
  portrait: {
    /** Put the photograph at /public/himsagar.jpg. The site detects it at build time. */
    src: "/himsagar.jpg",
    alt: "Himsagar Bhandari seated in a high-backed chair, one hand resting near his cheek, in a relaxed and confident pose.",
    /** CSS object-position: move the crop focus if the face sits off-centre. */
    focus: "50% 28%",
  },
} as const;

export const intro = {
  paragraphs: [
    "I’m Himsagar, a designer and email deliverability specialist in Kathmandu, and a BCA student at Purbanchal University.",
    "My work moves between two kinds of problems: how something should look and feel, and how the system behind it actually works. That means domains, inboxes, workflows and data. I like the place where those two meet.",
    "I'm early, still learning, and most interested in the questions I haven't answered yet: how to plan better, build cleaner, and make digital things genuinely useful.",
  ],
};

export const journey = {
  title: ["Four decisions", "that set the direction."],
  quote:
    "I wasn’t only thinking about what I wanted to study. I was thinking about how I would build a life around it.",
  milestones: [
    {
      key: "decision",
      label: "The decision",
      period: "Before BCA",
      title: "Study, and stand on my own.",
      body: "Before applying anywhere, I gave myself a harder brief than choosing a course: find a way to keep learning while becoming financially independent. Every choice after that followed from it.",
      figure: { value: "2", caption: "goals · keep learning, become independent" },
    },
    {
      key: "research",
      label: "The research",
      period: "Entrance season",
      title: "Read the fine print first.",
      body: "I looked into scholarship schemes before finishing a single admission form, compared universities, and travelled for entrance exams. At Tribhuvan University I placed around 274th of roughly 6,000 candidates. It was a good result, but that scholarship depended on every semester. I wanted something steadier for the whole degree.",
      figure: { value: "≈274", caption: "of ~6,000 · TU entrance" },
    },
    {
      key: "breakthrough",
      label: "The breakthrough",
      period: "Purbanchal University",
      title: "Rank 1.",
      body: "I sat the Purbanchal University BCA entrance next and placed first. It came with a scholarship guaranteed for all four years, which turned a plan into something I could actually build on.",
      figure: { value: "No.1", caption: "PU BCA entrance · 4-year scholarship" },
    },
    {
      key: "beginning",
      label: "The beginning",
      period: "2026 — now",
      title: "Learn by building.",
      body: "I had learned Figma from tutorials but had nothing real to show for it. That taught me that watching someone build is not the same as building. Then an opportunity came up at GrowMailers. Now I learn the way that suits me best: on real work, alongside my degree.",
      figure: { value: "Now", caption: "Design & deliverability at GrowMailers" },
    },
  ],
} as const;

export const experience = {
  company: "GrowMailers",
  role: "Designer & Email Deliverability Specialist",
  since: "Present",
  summary:
    "My work sits on both sides of an email: how it looks, and whether it arrives. I design interfaces, pages and emails in Figma. I also set up the domains, mailboxes and warm-up routines that decide whether a message reaches the inbox at all. Around both sits an operational layer of research, lead generation and the workflows that keep the system moving.",
  oneLiner: ["Make it look right.", "Make it land.", "Make it repeatable."],
  lanes: [
    { key: "ops", name: "Operations & Automation", short: "Operations" },
    { key: "design", name: "Design", short: "Design" },
    { key: "deliv", name: "Email Deliverability", short: "Deliverability" },
  ],
  stages: [
    {
      name: "Understand",
      lane: "ops",
      items: [
        { title: "Market research", note: "Reading a market before deciding who to talk to." },
        { title: "Lead generation", note: "Building lists that are relevant, not just long." },
        { title: "AI-assisted research & filtering", note: "Using AI to sort and qualify research faster, with judgement kept in the loop." },
      ],
    },
    {
      name: "Shape",
      lane: "design",
      items: [
        { title: "UI/UX design", note: "Structure, hierarchy and flows before decoration." },
        { title: "Web design", note: "Pages that explain an offer clearly." },
        { title: "Email design", note: "Layouts that survive real inboxes and real clients." },
        { title: "Figma workflows", note: "Components and files organised so work can be reused." },
      ],
    },
    {
      name: "Prepare",
      lane: "deliv",
      items: [
        { title: "Domain setup", note: "Sending domains and the DNS records they depend on." },
        { title: "Mailbox management", note: "Keeping sending accounts organised and healthy." },
        { title: "Email infrastructure workflows", note: "Repeatable steps for standing up sending infrastructure." },
      ],
    },
    {
      name: "Deliver",
      lane: "deliv",
      items: [
        { title: "Warm-up operations", note: "Building sender reputation gradually." },
        { title: "Inbox placement testing", note: "Checking where messages actually land before scaling." },
        { title: "Campaign scheduling", note: "Timing and pacing sends." },
      ],
    },
    {
      name: "Improve",
      lane: "ops",
      items: [
        { title: "Opt-in workflows", note: "Clean, consent-based paths into a list." },
        { title: "Sales operations", note: "Supporting the handoff from interest to conversation." },
        { title: "Workflow improvement", note: "Removing steps that don't need a person." },
        { title: "Claude, MCP & tool integrations", note: "Exploring how AI tools can connect to everyday systems." },
      ],
    },
  ],
} as const;

export const education = {
  degree: "Bachelor of Computer Applications",
  short: "BCA",
  university: "Purbanchal University",
  start: { year: 2026, month: 9 },
  end: { year: 2030, month: 9 },
  honours: ["Rank 1 — PU BCA entrance examination", "Four-year scholarship"],
};

export const contact = {
  title: ["Have an idea?", "Let’s make something useful."],
  body: "Whether it's a design problem, an email system that isn't landing, or something you're still figuring out, I'm glad to hear about it.",
};
