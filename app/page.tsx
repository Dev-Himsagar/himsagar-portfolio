import { existsSync } from "node:fs";
import { join } from "node:path";
import { Contact, Footer } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Journey } from "@/components/Journey";
import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";
import { Skills } from "@/components/Skills";
import { Work } from "@/components/Work";
import { education, site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** True once /public/himsagar.jpg exists. Checked at build time. */
const portraitAvailable = existsSync(join(process.cwd(), "public", site.portrait.src.replace(/^\//, "")));

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: siteUrl(),
  jobTitle: site.role,
  description: site.description,
  ...(portraitAvailable ? { image: `${siteUrl()}${site.portrait.src}` } : {}),
  worksFor: { "@type": "Organization", name: site.company.name, url: site.company.url },
  affiliation: { "@type": "CollegeOrUniversity", name: education.university },
  address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
  sameAs: [site.linkedin],
  knowsAbout: ["UI/UX design", "Web design", "Email design", "Email deliverability", "Workflow automation"],
};

export default function Home() {
  return (
    <Providers>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main">
        <Hero portraitAvailable={portraitAvailable} />
        <Intro />
        <Journey />
        <Experience />
        <Work />
        <Education />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </Providers>
  );
}
