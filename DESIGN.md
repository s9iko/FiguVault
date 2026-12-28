---
name: FiguVault
description: Charcoal boxes on black, with gold for what is yours
colors:
  obsidian: "#060607"
  surface: "#131415"
  slab: "#232526"
  ivory: "#f3f4f1"
  soft: "#adb0b1"
  dim: "#75787b"
  ink: "#101113"
  gold: "#dcbc7f"
  loss: "#ffa297"
  ember: "#ffb16b"
  wordmark-gold: "#c6a875"
  wordmark-ivory: "#f1ede5"
typography:
  display:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.038em"
  headline:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.038em"
  title:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  mono:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  well: "0.8rem"
  control: "0.75rem"
  tile: "1rem"
  box: "1.25rem"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "3rem"
  button-secondary:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.control}"
    height: "3rem"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.control}"
    height: "3rem"
---

# Design System: FiguVault

## Overview

**Creative North Star: "A Box for Every Piece"**

A black page holds thin pale frames and charcoal boxes. Each piece sits in a hollow pressed into its box, and one gold card marks what is yours. The landing page set this look (2026-12-28); since 2026-12-29 every page uses it, from the same components.

It must not look like inventory software, an online shop or a generic dashboard.

It draws on two references the owner chose: Shaga Odyssey for the frame, nav, list and dot field, and Meme Mafia for the cards.

## Colors

Black, charcoal and one accent. All other hue comes from photos and pieces.

- **Obsidian** (#060607): the page. **Surface** (#131415): fields.
- **Ivory** (#f3f4f1): text, the current item, progress. **Soft** (#adb0b1): secondary text. **Dim** (#75787b): waiting items in a list.
- **Gold** (#dcbc7f): the wordmark's hue made brighter.
- **Loss** (#ffa297): errors and delete buttons.
- **Ember** (#ffb16b): something is due soon. Nothing else.

**The Gold Is Yours Rule.** Gold marks what belongs to the visitor (their total, a piece's value, the box waiting for their next item) and the one main action of a view. One lit card per group. A pre-order is not theirs yet, so its card stays charcoal. Nav links and fields may turn gold on hover or focus.

**The Same Names Rule.** On a lit card the color names keep their meaning and switch to ink. Use the names, never a fixed color.

## Typography

**Hanken Grotesk** in sentence case for everything, **Geist Mono** only for the top nav and the small detail line under a list's current item. Both have a peso sign. The wordmark is always Inter semibold.

- **Titles** (`headline`, 500, 2.75 to 6rem): page and section titles use `heading` from `page-header.tsx`.
- **Card titles** (500, 1.5rem), **body** (400, 1 to 1.125rem), **labels** (0.875rem).

## Layout

Content runs to 96rem (`wrap`). Pages are one of three kinds:

- **Showcase:** a full-screen frame with a card in the middle and something on each side. The landing page and the Overview.
- **Split** (`SplitPage`): the title stays in place on the left, cards pass on the right. Pre-orders and Settings.
- **Page:** a title, then boxes or a form. Vault, Add, Edit and an item.

Boxes sit 0.75rem apart. Breakpoints: 640, 768, 1024 and 1280px.

## Elevation & Depth

Depth comes from light on edges, not glass. A **slab** is raised with a lit top edge; a **well** is pressed in. Only the bars that stay in place (`bar`) blur what passes under them.

## Shapes

Boxes 1.25rem, tiles 1rem, wells 0.8rem, buttons, fields and frames 0.75rem. Only icon buttons are round.

## Components

- **Nav** (`nav.tsx`): one bar for every page, set into the top edge and becoming a bar of its own on scroll. Links left, wordmark in the middle, one action right. The current page has a line under it. In the app, phones also get a bar at the bottom with a gold Add button.
- **Showcase, FrontCard, IndexList, Lineup** (`showcase.tsx`): the framed screen, the outlined card with its arrows, names beside a hairline, and the row of 3D pieces.
- **Piece card** (`piece.tsx`): a slab with the photo in a well and the name, maker and value below.
- **Empty well:** softly lit, "No photo yet". Never a stand-in picture.
- **Pre-order card** (`preorder-card.tsx`): the same box with progress.
- **Category slabs** (`category-slabs.tsx`): each about as large as its share of the total. Phones stack them.
- **Lit tile** (`lit-tile.tsx`): the gold box at the end of a wall of boxes, for one more of yours.
- **Buttons** (`ui/button.tsx`): primary is a gold key. `forward` splits it into label and arrow, for actions that move to the next screen. Secondary is a slab with a thin edge, ink is for gold cards, quiet has no fill. At least 44px tall.
- **Fields** (`ui/field.tsx`): Surface with a pale edge that turns gold on focus and Loss on error, with the message below. `SearchField` is the large one.
- **Fact list** (`page-header.tsx`): label left, value right, a hairline between.
- **Sheets** (`ui/sheet.tsx`): from the bottom on phones, centered on larger screens.
- **Motion:** a piece turns into the light when the Overview changes piece (620ms). Everything else is 200 to 300ms. Reduced motion is respected.

## The 3D Pieces

Seven objects, one per category, modeled in code (`src/components/landing/pieces/models.ts`) from the owner's reference photos. Shapes may be familiar; names, logos and artwork are always our own. `public/pieces/*.webp` are renders of them at 1000px. Render them again when a model changes.

They may stand for a **category** (the landing page, the account screens, Value by category), never for an item someone owns: those show their own photo or an empty well.

## Landing Page

- **Carousel:** the front piece stands out of its card, two smaller ones on each side. Turns by drag, tap, arrows, keys or the category list. Behind them only a dim field of rolling dots: no scenery, no vault door.
- **"What do you collect?":** a search field over boxes of uneven size. Picking or typing opens a box; an unknown word gets a gold one. Labeled as an example.
- **On the way:** pre-orders show only the piece's silhouette until it arrives.

## Do's and Don'ts

### Do:
- **Do** let the photo take the most space.
- **Do** reuse the shared components before making a new one.
- **Do** show missing data in words, such as "Not valued yet".

### Don't:
- **Don't** use a 3D piece or any other picture in place of an item's photo.
- **Don't** use Ember or gold as decoration.
- **Don't** bring back the pale stage, smoked glass, pill buttons or thin capitals.
- **Don't** change the wordmark's font or colors.
