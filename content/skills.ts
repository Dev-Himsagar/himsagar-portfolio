/**
 * Skills. Levels are descriptive labels, not scores.
 * Review these: change `level` if a label doesn't match your own view of your experience.
 */

export type SkillLevel = "practical" | "working" | "exploring";

export const levelLabels: Record<SkillLevel, string> = {
  practical: "Practical experience",
  working: "Working knowledge",
  exploring: "Currently exploring",
};

export type Skill = {
  id: string;
  name: string;
  level: SkillLevel;
  note: string;
  related: string[];
};

export type SkillGroup = { key: string; index: string; name: string; skills: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    key: "design",
    index: "A",
    name: "Design & digital experience",
    skills: [
      { id: "uiux", name: "UI/UX Design", level: "practical", note: "Structure, flows and hierarchy, decided before visual polish.", related: ["web", "figma", "frontend"] },
      { id: "web", name: "Web Design", level: "practical", note: "Pages that make an offer easy to understand.", related: ["uiux", "frontend", "research"] },
      { id: "emaildesign", name: "Email Design", level: "practical", note: "Layouts built for real inboxes, not just the design file.", related: ["deliverability", "emailmkt", "figma"] },
      { id: "figma", name: "Figma", level: "practical", note: "Day-to-day design tool: components, layouts, prototypes.", related: ["uiux", "web", "emaildesign"] },
    ],
  },
  {
    key: "business",
    index: "B",
    name: "Business & operations",
    skills: [
      { id: "strategy", name: "Strategic Planning", level: "working", note: "Thinking a few moves ahead before committing to one.", related: ["research", "salesops", "automation"] },
      { id: "leadgen", name: "Lead Generation", level: "practical", note: "Finding the right people, not just more of them.", related: ["research", "ai", "salesops"] },
      { id: "research", name: "Market Research", level: "practical", note: "Understanding a market before speaking to it.", related: ["leadgen", "strategy", "ai"] },
      { id: "emailmkt", name: "Email Marketing", level: "working", note: "Campaigns, opt-ins and the timing between them.", related: ["deliverability", "emaildesign", "leadgen"] },
      { id: "salesops", name: "Sales Operations", level: "working", note: "Keeping the path from interest to conversation clear.", related: ["leadgen", "automation", "strategy"] },
      { id: "deliverability", name: "Email Deliverability", level: "practical", note: "Domains, mailboxes, warm-up and placement testing.", related: ["emailmkt", "emaildesign", "automation"] },
    ],
  },
  {
    key: "tech",
    index: "C",
    name: "Technology & exploration",
    skills: [
      { id: "frontend", name: "Front-End Development", level: "exploring", note: "Learning to build the interfaces I design.", related: ["uiux", "web", "emerging"] },
      { id: "automation", name: "Workflow Automation", level: "working", note: "Turning repeated steps into systems.", related: ["salesops", "ai", "mcp"] },
      { id: "ai", name: "AI-assisted Workflows", level: "working", note: "Using AI for research and filtering, with judgement kept in the loop.", related: ["research", "leadgen", "mcp"] },
      { id: "mcp", name: "Claude & MCP", level: "exploring", note: "Connecting AI assistants to real tools and data.", related: ["ai", "automation", "emerging"] },
      { id: "emerging", name: "Emerging Technologies", level: "exploring", note: "Following what's new, and testing what's useful.", related: ["mcp", "frontend", "strategy"] },
    ],
  },
];
