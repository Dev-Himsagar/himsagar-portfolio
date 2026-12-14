/**
 * Selected work.
 *
 * These are placeholder slots, not real projects. To publish a real project:
 *  1. Put screenshots in /public/work/<slug>/ (e.g. cover.jpg, 01.jpg, 02.jpg).
 *  2. Fill in the fields below and set `placeholder: false`.
 * A slot with `placeholder: true` shows designed placeholder art and a "case study in preparation" note.
 */

export type ProjectCategory = "uiux" | "web" | "email";

export const categoryLabels: Record<ProjectCategory, string> = {
  uiux: "UI/UX",
  web: "Web",
  email: "Email",
};

export type Project = {
  slug: string;
  category: ProjectCategory;
  placeholder: boolean;
  title: string;
  year?: string;
  /** One sentence shown on the card and in the detail view. */
  summary: string;
  /** Short role description, e.g. "UI design, prototyping". */
  role?: string;
  tools?: string[];
  /** Path inside /public, e.g. "/work/my-project/cover.jpg". Recommended 1600×1200 (4:3). */
  cover?: string;
  /** Additional screenshots shown in the detail view. */
  gallery?: { src: string; alt: string }[];
  /** Optional link to a live site or Figma prototype. */
  link?: string;
};

const pending = "Screenshots and notes for this project are being prepared. Check back soon.";

export const projects: Project[] = [
  { slug: "uiux-01", category: "uiux", placeholder: true, title: "Interface study", summary: pending },
  { slug: "web-01", category: "web", placeholder: true, title: "Website design", summary: pending },
  { slug: "email-01", category: "email", placeholder: true, title: "Email template", summary: pending },
  { slug: "uiux-02", category: "uiux", placeholder: true, title: "Product flow", summary: pending },
  { slug: "email-02", category: "email", placeholder: true, title: "Newsletter layout", summary: pending },
  { slug: "web-02", category: "web", placeholder: true, title: "Landing page", summary: pending },
];
