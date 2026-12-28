# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Collectors in the Philippines with roughly 20 to 2,000 items, usually on a phone, and often using a spreadsheet or nothing today. They want to know what they own, what it cost, what it is worth, and what is still on the way.

They collect anything: figures and statues, but also cards, coins, watches or something nobody planned for. Everyone can add their own categories.

FiguVault is a personal hobby project for now, with its owner as the first user. Design it so another collector could pick it up without explanation, but keep features to what one person needs.

## Product Purpose

A private digital vault for anything people collect. Its main job is to show what the whole collection is worth, without upkeep. It answers four questions quickly: What do I own? What did it cost me? What is it worth now? What is still coming? It succeeds when the collector keeps it up to date and trusts its figures.

## Positioning

Compared with a spreadsheet or another collection app, FiguVault must do four things better:

- **Pre-orders:** deposits, balances owed and shifting release dates are a main feature with their own section.
- **Honest money figures:** cost and value in pesos, with missing data shown as missing.
- **Showing the collection:** a photo-first catalog that is enjoyable to browse.
- **Any kind of collection:** ready-made categories are a head start, never a limit.
- **Fast adding:** a new item takes under 30 seconds.

## Operating Context

- Main areas: Overview, Vault, Pre-orders and Settings, with Add always reachable.
- A pre-order goes from deposit, to further payments, to arrival, when it moves into the vault with its details intact.
- Collectors set values themselves, once, and change them only when they want to. The app never asks for an update. Each value is dated and kept as history.

## Capabilities and Constraints

- Accounts work through Supabase. Items still run on sample data that resets on reload, the same for every account, until storage is connected.
- One item is one physical object; duplicates are separate items.
- Only name and category are required when adding an item.
- Anyone can create a category while adding an item, with their own details to track. Settings is where they edit or delete it; items of a deleted category move to Other.
- Blank means unknown and is never counted as zero. ₱0 means free.
- Totals state their coverage, for example "Based on 42 of 47 items".
- Pre-orders stay out of total cost and estimated value until they arrive.
- Currency is Philippine pesos throughout, formatted as `₱12,500`.
- Everything is private; the only public pages are the landing page and the account screens. There is no sharing in the first version.
- Removed as unnecessary steps (owner, 2026-12-28): collections, favorites, where an item is kept, box condition, character, product line, seller, separate shipping and fees, and cancelled pre-orders. Do not bring them back without asking. People who want such a detail can add it to their own category.
- Not planned: profit and loss (keeping market values current is too much work for a hobby; owner, 2026-12-28), automatic price fetching, scraping, a marketplace, or payments between users.
- Full scope and financial rules: `docs/PROJECT_PLAN.md`.

## Brand Commitments

- The FiguVault name and its current wordmark are fixed.
- The current color palette is not a fixed commitment.

## Evidence on Hand

- Sample items only, in `src/lib/sample-data.ts`. They are not real records.
- No testimonials, user numbers, press or real collection photos exist. Do not invent them.

## Product Principles

1. Adding an item stays fast; anything beyond the basics can wait.
2. Financial figures never mislead.
3. Private by default.
4. One system serves every category, including the ones people make themselves.
5. No upkeep: nothing in the app goes stale or nags when it is left alone.
6. Every field and screen must earn its place; when in doubt, leave it out.
7. Build the simple foundation first; defer complex and public-launch features.

## Accessibility & Inclusion

The project plan targets WCAG AA contrast, full keyboard use, 44 px touch targets and respect for the reduced-motion setting. The owner did not mark these targets as fixed.
