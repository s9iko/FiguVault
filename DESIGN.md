---
name: FiguVault
description: A lit showroom stage above a dark collector's archive
colors:
  obsidian: "#0b0b0d"
  surface: "#17181b"
  elevated: "#2a2b30"
  elevated-bright: "#373940"
  ivory: "#f4f4f6"
  soft: "#b4b6bd"
  muted: "#a0a2a9"
  ink: "#101113"
  loss: "#ffa297"
  ember: "#ffb16b"
  wordmark-gold: "#c6a875"
  wordmark-ivory: "#f1ede5"
typography:
  display:
    fontFamily: "DM Sans, Inter, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "DM Sans, Inter, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  amount:
    fontFamily: "DM Sans, Inter, sans-serif"
    fontSize: "3rem"
    fontWeight: 300
    fontFeature: "tnum"
  body:
    fontFamily: "DM Sans, Inter, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "DM Sans, Inter, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  field: "1rem"
  card: "1.75rem"
  panel: "2rem"
  stage: "2.5rem"
  pill: "9999px"
components:
  button-primary:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.pill}"
    height: "2.75rem"
  button-secondary:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.pill}"
    height: "2.75rem"
  button-secondary-hover:
    backgroundColor: "{colors.elevated-bright}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.field}"
    height: "3rem"
---

# Design System: FiguVault

## Overview

**Creative North Star: "The Lit Stage and the Archive"**

A premium digital showroom that is also a personal archive. One thing at a time stands on a pale, brightly lit stage; everything else waits in the dark around it. The owner's photos supply the color, so the interface itself stays black, white and glass.

It must not look like inventory software, an online shop or a generic dashboard.

**Key Characteristics:**
- Real product photos lead every page. Interface sits on top of them as smoked glass.
- Light capitals for titles, large rounded corners, wide spacing.
- One lit area per page at most.

## Colors

Black, white and glass. Color comes from photos and from two meanings.

- **Obsidian** (#0b0b0d): the page.
- **Surface** (#17181b): fields and solid panels.
- **Ivory** (#f4f4f6): text, primary buttons, the active state, progress.
- **Soft** (#b4b6bd) and **Muted** (#a0a2a9): secondary text.
- **Loss** (#ffa297): errors and delete buttons.
- **Ember** (#ffb16b): something is due soon or needs attention. Nothing else.
- **Wordmark gold** (#c6a875): the wordmark only.

**The Same Names Rule.** On the stage the color names keep their meaning and switch to dark values; glass and display cases switch them back. Use the names, never a fixed color, so a component works in both places.

## Typography

**Font:** DM Sans, with Inter behind it. DM Sans has no peso sign, so Inter supplies ₱. The wordmark is always Inter semibold.

- **Display** (300, capitals, up to 4.5rem; 6rem for the Vault title): page titles and item names.
- **Headline** (300, capitals, 2 to 2.75rem): section titles.
- **Amount** (300, 1.5 to 3rem, aligned numerals): money that leads a panel.
- **Body** (400 to 500, 1rem) and **Label** (0.875rem): sentence case.

## Layout

Content runs to 96rem wide. Inner pages start 8rem from the top on desktop, clear of the floating nav. Desktop pairs a title or photo that stays in place on the left with content on the right; phones stack to one column. Photo grids are 2, 3, then 4 across. Breakpoints: 640, 768, 1024 and 1280px.

## Elevation & Depth

Depth comes from smoked glass: a dark translucent fill, 20px blur, a thin white edge and one soft shadow (`0 24px 48px -24px rgb(0 0 0 / 0.55)`). Glass gets denser where text needs it (`--smoke`: 0.74 over photos, 0.88 for navigation, 0.92 for sheets).

**The Something Behind It Rule.** Glass sits over a photo, the stage or moving content. On a plain background use Surface.

## Shapes

Buttons, filters and navigation are full pills. Fields are 1rem, cards 1.75rem, panels 2rem, the stage 2.5rem. Corners inside a panel are smaller than the panel's own. The angled cut belongs to the Overview stage only.

## Components

- **Stage:** pale lit area with a band of light behind the piece. Used for the Overview, the value or pre-order panel on an item, sign-in, and the value section of the landing page.
- **Piece card:** a photo filling a tall rounded case, with name, maker and value on a glass label.
- **Empty case:** dark, softly lit, "No photo yet". Never an illustration.
- **Navigation:** a floating glass bar on top for desktop, a glass pill at the bottom for phones. Active item has a white tint.
- **Buttons:** primary is solid Ivory, secondary is Elevated, quiet has no fill. All are at least 44px tall.
- **Fields:** Surface fill with a thin border that turns Ivory on focus and Loss on error, with the message below.
- **Sheets:** from the bottom on phones, centered on larger screens.
- **Motion:** pieces turn into the light on the stage (620ms). Everything else is 200 to 300ms. Reduced motion is respected.

## Landing Page

The landing page (`/`) uses the app's own type, colors, pills and panels, with a lighter, iOS-style glass. It adds:

- **3D pieces:** seven objects, one per category, modeled in code (`src/components/landing/pieces/models.ts`) from the owner's reference photos: a blank jointed figure, a graded card, a high-top, a chrome block bear, a blind box, an eight-sided watch and an unpainted big-head figure. All share one look: molded satin plastic, steel and flat print, with soft edges and the same studio light. They bring the page its color. Shapes may be familiar; names, logos and artwork are always our own, and never inside the app, where photos belong.
- **Carousel:** the pieces stand in a ring over a soft pool of light and turn by drag, tap, arrows or keys. Nothing else shares the stage with them: no scenery, no vault door.
- **Clear glass** (`glass`): a bright upper rim and a light tint, for the nav, the carousel's dock and labels over a piece. The app itself keeps smoked glass (`smoke`).
- **"What do you collect?":** a search field over a home screen of boxes, one per category. Picking or typing opens a box; an unknown word gets a box of its own. Labeled as an example.
- **Value bar:** one bar split by category, each part in its piece's color, with the list below as the key.
- **On the way:** pre-orders show only the piece's silhouette until it arrives.

`public/pieces/*.webp` are renders of the same models at 1000px. Render them again when a model changes. The value section is the page's one stage.

## Do's and Don'ts

### Do:
- **Do** let the photo take the most space.
- **Do** keep capitals to titles and item names.
- **Do** show missing data in words, such as "Not valued yet".

### Don't:
- **Don't** use illustrated or generated figures in place of photos. The landing page's 3D pieces are the one exception.
- **Don't** use Ember as decoration.
- **Don't** put more than one stage on a page.
- **Don't** change the wordmark's font or colors.
