# Design plan — Himsagar Bhandari

## 1. Concept: "An ocean of snow"

*Him* (हिम) means snow. *Sagar* (सागर) means ocean. The name gives the site an idea that is
personal and not decorative: a field of points that moves slowly like a sea, and whose far
edge rises into ridgelines, like the horizon north of Kathmandu.

That single idea carries the signature 3D piece (the hero "snow sea"), the static fallback
(SVG ridgelines), and a quiet visual thread through the page. Nothing else is themed.
The king-style chair in the portrait is treated as a photograph, not a theme.

## 2. Directions explored

| Direction | What it gives | Why not alone |
|---|---|---|
| A — Editorial luxury | Ivory paper, ink, whitespace, serif display, captions | On its own it can read as a fashion magazine. It needs a point of view |
| B — Digital studio | Dark charcoal, cinematic image treatment, spatial layout | Full-dark sites are the default "creative dev" look. Used only for rhythm |
| C — Experimental | Oversized type, layered composition, scroll storytelling | Easy to become noise. Used in the hero and the journey only |

**Chosen:** A as the base, C for the hero and the journey, and B for two dark "chapters":
Experience (the systems side) and Contact (the close). The page alternates paper → ink → paper
→ ink, like the turn of a magazine spread.

## 3. Design system

**Colour**

| Token | Value | Use |
|---|---|---|
| `paper` | `#EEE9DF` | Base background, warm ivory |
| `paper-2` | `#E4DED1` | Insets, placeholder art |
| `ink` | `#151412` | Text, dark chapters |
| `ink-2` | `#24221F` | Raised surfaces on dark |
| `muted` | `#6B665D` | Captions on paper (AA on paper) |
| `muted-dark` | `#9A948A` | Captions on ink (AA on ink) |
| `accent` | `#D4471B` | Vermilion, used sparingly: numerals, active state, the "today" marker |
| `accent-ink` | `#A93A14` | Accent for small text on paper (AA) |

Vermilion is a nod to sindoor and the Nepali flag's crimson without quoting either. It is
used on fewer than ten elements across the page.

**Type.** Instrument Serif (display, italic for emphasis) and Manrope (text, UI, labels).
Two families only.

| Role | Size | Notes |
|---|---|---|
| Display | `clamp(4.5rem, 15.5vw, 16rem)` / 0.82 | Name only |
| H2 | `clamp(2.75rem, 6.4vw, 6rem)` / 0.95 | Section titles, serif |
| H3 | `clamp(1.6rem, 2.6vw, 2.4rem)` / 1.05 | Milestones, items |
| Lead | `clamp(1.2rem, 1.7vw, 1.6rem)` / 1.4 | Manrope 400 |
| Body | `1rem` / 1.65 | Manrope 400 |
| Label | `0.7rem`, +0.16em, uppercase, 600 | Eyebrows, captions |

**Spacing.** 4 px base. Page margin `clamp(20px, 4vw, 64px)`. Section padding
`clamp(6rem, 14vh, 11rem)`.
**Grid.** 12 columns, gutter `clamp(16px, 2vw, 32px)`; 4 columns under 768 px.
**Borders.** 1 px hairlines (`ink / 14%`) only. No cards with drop shadows and no rounded boxes.
The only round shapes are pill buttons and dots.
**Buttons.** Primary: an ink pill whose arrow swaps on hover, magnetic only in the hero and
contact. Secondary: a text link with an underline that draws in from the left.

**Motion.**
- Ease `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out). Durations 0.6–1.2 s. Stagger 60–90 ms.
- Headlines reveal through a line mask (they rise from behind a baseline). Body text fades up 16 px.
- Motion runs once per element. Scroll is never hijacked, with no smooth-scroll library.
- `prefers-reduced-motion`: reveals become instant, the 3D piece is replaced by static
  ridgelines, and the magnetic effect is off.

**Responsive.**
- **Desktop:** the name runs behind the portrait, with a ghost outline of the letters drawn over it.
- **Tablet:** the name stacks and the portrait moves beside the intro.
- **Mobile:** a single column, with the portrait full-bleed under the name. Timelines turn
  vertical. The pipeline becomes stacked lanes and the 3D piece is swapped for SVG.

## 4. Sections

1. **Hero:** the name, the layered portrait, the snow sea, the role and location, and two actions.
2. **Introduction:** about 85 words, with a margin note on the name.
3. **Journey:** "Four decisions": a sticky numeral, a scroll-driven line and four milestones.
4. **Experience (dark):** "Where design meets delivery": three lanes across five stages, with one
   signal path showing how design, deliverability and operations connect.
5. **Selected work:** a filterable gallery of placeholder slots with a shared-element detail view.
6. **Education:** a live four-year timeline calculated from today's date.
7. **Skills:** typographic clusters with experience labels; hovering shows related skills.
8. **Contact (dark):** a server-side form through Resend, plus LinkedIn.
9. **Footer:** live Kathmandu time, links and back to top.
