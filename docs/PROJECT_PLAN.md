# FiguVault: Project Plan

Status: draft for review, 28 December 2026. The interface is built and runs on sample data; Supabase is not connected yet.

**Current focus:** a simple personal version first. Features for other users, sharing and scale come after the foundation works.

## 1. Concept

FiguVault is a private digital vault for collectors. It answers four questions quickly:

1. **What do I own?** A visual catalog that works equally well for an SHF figure, a Funko Pop, a statue or a Gunpla kit.
2. **What did it cost me?** The price paid in pesos, with shipping and customs added only when the collector wants to track them.
3. **What is it worth now?** Values the collector sets, with a history of how they changed.
4. **What is still coming?** Pre-orders, what has been paid, and what is still owed.

**Primary user:** a collector in the Philippines with roughly 20 to 2,000 items, usually on a phone, often currently using a spreadsheet or nothing.

**Principles**

- **Adding an item takes under 30 seconds.** Only name and category are required; everything else can come later.
- **Financial figures never mislead.** Missing data is shown as missing, never counted as zero.
- **Private by default.** A list of valuables and their prices is sensitive, so nothing is public in the first version.
- **One system for all categories.** Adding a category means adding data, not code.

## 2. Scope

### First version

| Area | Included |
|---|---|
| Account | Sign up with username, email and password; email verification; forgot password; sign out |
| Catalog | Add, edit, duplicate, delete; seven starter categories with their own fields |
| Photos | Up to 6 per item, cover photo, on-device compression |
| Organization | Named collections, favorites, storage location, search, filter, sort |
| Finance | Price paid with optional extras, manual valuations with history, profit/loss per item and overall |
| Pre-orders | Track price, amount paid, balance, due date and expected release; record payments; move to the vault on arrival |
| Dashboard | Total cost, estimated value, profit/loss, breakdown by category, items needing a valuation, pre-order balance and next due dates |
| Backup | CSV export of all items |

### Later

| Release | Features | Why it waits |
|---|---|---|
| **Next additions** | Google Sign-In, sold items with realized profit, custom fields, "hide amounts" toggle, top gainers and losers | Useful, and easy to add once the foundation works |
| **1.1 Collector tools** | CSV import, payment history and email reminders for pre-orders, wishlist, value-over-time chart, tags, user-created categories | Highest-value additions, but each needs a stable item model first |
| **1.2 Opening to others** | Account deletion, privacy notice, own email domain, staging environment, read-only share links with prices hidden by default, insurance-style PDF report, installable app | Needs careful privacy design |
| **2.0 Platform** | Shared product catalog, barcode lookup, public profiles, sets and completion tracking, multiple currencies | Needs moderation and an active user base |

**Pre-orders are the strongest distinctive feature** for this market: deposits, balances and shifting release dates are hard to track in a spreadsheet. They are a main feature of the first version, with their own section in the app.

**Not planned:** automatic price fetching, scraping, a marketplace or payments between users.

## 3. Technology

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript strict | One codebase for UI and server; no separate API to maintain |
| Styling | Tailwind CSS 4 with design tokens; accessible headless primitives | The palette lives in one place; accessible dialogs and menus without a stock look |
| Animation | React view transitions and CSS | Shared photo transitions are built in, so no animation library is needed |
| Database, auth, files | Supabase, Singapore region | Postgres, login and private storage under one permission model, close to PH users |
| Validation | Zod | The same rules in the form and on the server |
| Charts | Simple CSS bars; Recharts when the value-over-time chart arrives | No chart library needed yet |
| Hosting | Vercel, functions in Singapore | Direct Next.js support; functions sit beside the database |
| Email | Supabase's built-in email | Enough for verifying your own account; other users will need a proper email service and domain |
| Tests | Vitest, Playwright, database permission tests | See section 10 |

**Alternative considered:** Better Auth, Drizzle and separate file storage. It reduces vendor dependence but means assembling and securing three services. Supabase is ordinary Postgres underneath, so the data stays portable.

**Data access rule:** all reads and writes use the Supabase client with the user's session, so database permissions always apply. The first version does not need the privileged key at all.

### Hosting cost

| Stage | Setup | Cost |
|---|---|---|
| Personal use (now) | Supabase Free, Vercel Hobby | $0 |
| Other people rely on it | Supabase Pro, own domain, email service | From $25/month |
| Commercial use | Vercel paid plan as well | Check price at launch |

- Supabase Free includes 500 MB of database, 1 GB of files and 5 GB of egress. It **pauses after a week of inactivity and has no automatic backups**, so export a CSV regularly. The CSV covers item details, not photos; keep the originals.
- Vercel Hobby is limited to personal, non-commercial use.
- At about 450 KB per photo (both sizes), 1 GB holds roughly 2,200 photos. **Photos will reach a limit long before the database does.**

## 4. Architecture

```mermaid
flowchart LR
  B[Browser] -->|pages and server actions| N[Next.js on Vercel]
  B -->|compressed photos, direct upload| S[(Supabase Storage, private)]
  N -->|user session| P[(Postgres with row-level security)]
  N --> A[Supabase Auth]
  N -->|short-lived signed URLs| S
```

- **Reads** happen in Server Components. **Writes** go through Server Actions that check the session, validate with Zod, then write.
- **Totals are calculated in Postgres**, never by adding up rows in the browser. Results stay correct when a list is paginated.
- User data is never placed in a cache shared between users.

```
src/
  app/(auth)/           sign up, sign in, verify, reset password
  app/(vault)/          overview, items, preorders, collections, settings
  features/             items, photos, preorders, collections, valuations, dashboard
    <feature>/          components, actions, queries, schema
  components/ui/        design system
  lib/                  supabase clients, money, dates
supabase/migrations/    schema, permissions, starter categories
tests/                  unit, database, end-to-end
```

## 5. Database

```mermaid
erDiagram
  PROFILES ||--o{ ITEMS : owns
  PROFILES ||--o{ COLLECTIONS : owns
  CATEGORIES ||--o{ ITEMS : classifies
  CATEGORIES ||--o{ ATTRIBUTE_DEFINITIONS : defines
  ITEMS ||--o{ ITEM_PHOTOS : has
  ITEMS ||--o{ VALUATIONS : "valued by"
  ITEMS ||--o{ COLLECTION_ITEMS : "placed in"
  COLLECTIONS ||--o{ COLLECTION_ITEMS : contains
```

| Table | Main columns |
|---|---|
| `profiles` | `id` (same as auth user), `username` (unique), `display_name`, `avatar_url`, `currency` (default `PHP`) |
| `categories` | `id`, `user_id` (null for built-in), `slug`, `name`, `icon`, `sort_order` |
| `attribute_definitions` | `id`, `category_id`, `user_id` (null for built-in), `key`, `label`, `type`, `options`, `unit`, `sort_order`, `archived_at` |
| `items` | See below |
| `item_photos` | `id`, `item_id`, `user_id`, `storage_path`, `width`, `height`, `position` (0 is the cover) |
| `valuations` | `id`, `item_id`, `user_id`, `amount_centavos`, `valued_on`, `note`, `created_at` |
| `collections` | `id`, `user_id`, `name`, `description`, `cover_item_id`, `sort_order` |
| `collection_items` | `collection_id`, `item_id`, `user_id`, `position` |

**`items` columns**

- **Identity:** `id`, `user_id`, `category_id`, `name`, `character`, `series`, `manufacturer`, `product_line`, `release_year`
- **State:** `status` (`preordered`, `owned`, `cancelled`; `sold` later), `condition`, `box_condition`, `is_favorite`, `location`, `notes`
- **Purchase:** `purchase_date`, `purchased_from`, `price_centavos`, `shipping_centavos`, `fees_centavos`, and a generated `total_cost_centavos`
- **Pre-order:** `paid_centavos`, `balance_due_on`, `expected_release` (month), `arrived_on`
- **Value:** `current_value_centavos`, `valued_on` (copied from the latest valuation by a trigger)
- **Sale (added with sold items):** `sold_on`, `sale_price_centavos`, `sale_fees_centavos`
- **Flexible:** `attributes` (JSONB)
- **Timestamps:** `created_at`, `updated_at`

### Key decisions

1. **One row is one physical item.** Two copies of a figure can differ in condition, price, photos and sale date. A quantity field would break all of those, so a **Duplicate** action handles multiples.
2. **Money is stored as whole centavos**, avoiding rounding errors. One module handles all conversion and formatting.
3. **Valuations are a dated history, not one overwritten number.** This costs little now and makes the value-over-time chart possible later. That data cannot be recreated if it is not recorded from day one.
4. **Manufacturer, line and series are text with autocomplete** from built-in suggestions and the user's own entries. Normalized brand tables come with the shared catalog.
5. **Permissions are enforced by the database.** Every table has row-level security. Child rows also carry `user_id` with composite foreign keys, so an item cannot be attached to someone else's collection.
6. **A pre-order is an item with a different status**, not a separate record. Its photos, details and price carry over when it arrives, with nothing to re-enter.
7. **The shared catalog has a clear path in.** A future nullable `product_id` on `items` can link to it without restructuring existing data.

Index `items` on `user_id` combined with status, category, value and created date. Basic text search across name, character, series, manufacturer and line is enough at personal scale.

## 6. Flexible cataloging

Every item shares the same core fields. Each category adds its own through `attribute_definitions`, which drives the form, validation, detail page and filters.

| Category | Starter fields |
|---|---|
| Action figures | Scale, release type (first run, reissue, exclusive), accessories complete, joint condition |
| Funko Pops | Pop number, sub-line, exclusive sticker, chase, protector |
| Statues | Scale, material, edition size, edition number, height |
| Scale figures | Scale, sculptor, height, bonus part included |
| Model kits | Grade, scale, build status, paint and finish |
| Designer toys | Artist, size, colorway, blind-box or secret |
| Other | None; use notes |

SHF, MAFEX and Revoltech are **product lines** within Action figures, not categories.

- **Field types:** text, number, yes/no, date, single choice.
- **Custom fields (later):** users can add fields to any category, visible only to them. Their keys carry a prefix so they never collide with built-in ones.
- **Removing a field** archives it, so existing values are kept.
- **Changing an item's category** keeps the old values hidden instead of deleting them.

**Why JSONB:** separate tables per category would need a migration for each new type, and one row per attribute makes filtering slow and awkward. JSONB with stored definitions is flexible while still being validated.

## 7. Financial rules

| Figure | Definition |
|---|---|
| Item cost | Price paid, plus shipping and fees or customs if the user added any |
| Item profit/loss | Current value − item cost |
| Item return | Profit/loss ÷ item cost; shown as "—" when the cost is zero |
| Total cost | Sum of cost for owned items with a recorded cost |
| Total estimated value | Sum of current value for owned items with a valuation |
| Overall profit/loss | Sum of profit/loss for owned items that have **both** figures |
| Realized profit/loss (later) | Sale price − sale fees − item cost, for sold items; shown separately |

**Pre-orders**

| Figure | Definition |
|---|---|
| Balance | Item cost − amount paid so far |
| Total paid on pre-orders | Sum of amounts paid on open pre-orders |
| Total still owed | Sum of balances on open pre-orders with a recorded price |

- Pre-orders are **kept out of** total cost, estimated value and profit/loss until they arrive. The dashboard shows them in their own panel.
- **Record payment** adds to the amount paid, so a deposit followed by several payments works. The first version keeps the running total, not each payment.
- **Mark as arrived** moves the item into the vault as owned. If a balance remains, the app asks whether it has been paid.
- **Cancel** keeps the record but removes it from all totals. Forfeited deposits are not counted as losses yet; that comes with sold items.
- Balances due within 14 days, or overdue, are highlighted in the app.

**Handling incomplete data**

- **Blank is not zero** for price and current value. Blank means unknown; ₱0 means free, such as a gift.
- **Shipping and fees are optional.** The form shows one "Price paid" field, with an "Add shipping or fees" link that reveals the rest. Left blank, they add nothing to the cost and trigger no missing-data warning. Users can also enter one all-in amount as the price.
- An item without a valuation is left out of profit/loss. Counting it as zero would show a false loss.
- The dashboard states its coverage, for example "Based on 42 of 47 items", and links to the rest. When coverage is partial, overall profit/loss will not equal total value minus total cost, and this label explains why.
- Valuations older than six months are marked as due for review.

**Currency:** PHP throughout, formatted as `₱12,500`, with centavos shown only when there are any. For overseas purchases the user enters the pesos actually paid.

## 8. Accounts, privacy and photos

**Sign-up:** username, email and password. Supabase emails a verification link, and the vault opens only after the email is verified.

**Sign-in:** email and password. Usernames are unique but are display names, not login names. Google Sign-In can be added later without changing existing accounts.

- **Forgot password** sends a reset link by email.
- Supabase handles passwords and stores them only in hashed form; they never enter our own tables.
- The server verifies the token on every protected page and action using `getClaims()`.
- Once your own account exists, sign-ups can be switched off in Supabase to keep the app personal.
- **Before opening to others:** add account deletion and a privacy notice, and review obligations under the Philippine Data Privacy Act of 2012.

**Photo pipeline**

1. The browser resizes each photo to 1600 px and 480 px versions, which also strips location metadata. Home addresses must not leak through photos.
2. Files upload directly to a private bucket under the user's own folder, with limits on size and type.
3. Pages display them through signed URLs that expire and are reused while valid, so browser caching still works.
4. Deleting an item deletes its files.

Resizing on the device avoids Supabase's image transformation service, which is not available on Free and is charged beyond 100 images on Pro. Two details to handle: Safari may not export WebP, so fall back to JPEG; and HEIC files that a browser cannot open need a clear message.

## 9. Experience and design

**Navigation:** Overview, Vault, Pre-orders, Collections, with Add always reachable. Bottom bar on phones, slim sidebar on desktop. Settings opens from the profile icon.

| Screen | Purpose |
|---|---|
| Overview | Estimated value as the single dominant number; cost and profit/loss beneath; category breakdown; pre-order balance and next due dates; items to review |
| Vault | Photo-first grid or compact list, with search, filters and sort kept in the URL |
| Item | Large photos, key facts, category fields, cost and value, valuation history, quick "Update value" |
| Add item | Owned or pre-order, then photo, name, category and price; "More details" expands the rest |
| Pre-orders | Total still owed at the top, then cards by due date or expected release, each with payment progress, "Record payment" and "Mark as arrived" |
| Collections | Cover cards with item count and value |
| Settings | Profile, password, CSV export |

### Color

Your palette is used as specified, with three adjustments based on measured contrast:

- **Muted gray on elevated surfaces is too faint.** `#858585` on `#242629` measures 4.11:1, below the 4.5:1 accessibility minimum for normal text. Use `#9A9A9A` there (5.39:1). The original gray passes on the other two surfaces.
- **Gold buttons need Obsidian text** (8.26:1). Ivory on gold is only 1.94:1.
- **Profit and loss need their own colors**, so gold can stay reserved for actions. Proposed: soft sage `#8FB996` and muted rose `#D98F86`. Always pair them with a + or − sign, never color alone.

### Type, glass and motion

- **Type:** Inter, or Geist, with aligned numerals for amounts. Confirm the ₱ glyph renders before committing. Apple's SF Pro is not licensed for general web use.
- **Glass:** only on layers that float over content, such as the navigation bar, sheets and menus. Cards stay solid, which keeps them readable and scrolling smooth.
- **Motion:** 150 to 250 ms. One signature moment: the photo expands from the grid into the item page. Respect the reduced-motion setting.
- **Targets:** WCAG AA contrast, full keyboard use, 44 px touch targets, main content within 2.5 seconds on mobile.

## 10. Roadmap

Times are estimates of my working time if I build it here. Your reviews and external setup, such as creating the Supabase and Vercel accounts, come on top.

**Order of work:** the interface comes first. Every screen below exists with sample data that resets on reload. The milestones now connect those screens to Supabase one by one: M0 is done, and M1 is next.

| Milestone | Delivers | Done when | Estimate |
|---|---|---|---|
| **M0 Foundation** | Project setup, design tokens, core components | The app runs locally with the Obsidian & Champagne look | 25 min |
| **M1 Accounts** | Sign up, verify email, sign in, reset password, app navigation | You can create an account and sign in; a second test account sees none of your data | 25 min |
| **M2 Catalog** | Categories and their fields; add, edit, duplicate, delete | An item in every category can be saved and edited | 45 min |
| **M3 Photos** | Compression, upload, cover photo, gallery | Phone photos upload with location data removed | 40 min |
| **M4 Organization** | Collections, favorites, search, filter, sort | You can find any item quickly | 30 min |
| **M5 Finance** | Valuations and dashboard | Every figure matches a hand-checked sample, including missing values | 30 min |
| **M6 Pre-orders** | Pre-order section, payments, due dates, arrival, dashboard panel | A pre-order can go from deposit to paid to arrived, and totals are right at each step | 35 min |
| **M7 Finish** | Motion polish, CSV export, deployment | The live site works on your phone and desktop, behind your login | 30 min |

That is roughly 4.5 hours of build time, one milestone at a time with your review between them.

**Testing priorities**

1. **Database permissions:** user A cannot read or change user B's rows or files. Runs on every change.
2. **Financial rules:** every definition in section 7, including blanks, zeros and pre-orders.
3. **Main journeys:** sign in, add an item with a photo, update its value, see the dashboard change; take a pre-order from deposit to arrival.

**Environments:** one Supabase project online, with no local database. Test data is cleared before real items are added.

## 11. Main risks

| Risk | Response |
|---|---|
| Users tire of data entry | Four-field quick add, Duplicate, autocomplete; CSV import first in 1.1 |
| Valuations go stale | Review reminders and one-tap value updates |
| Photo storage grows quickly | On-device compression, six-photo limit, usage monitoring |
| Private data leaks | Database-level permissions, private files, tests on every change |
| Scope grows before launch | New ideas go to 1.1 unless a milestone cannot be completed without them |

## 12. Decisions made

| Decision | Outcome |
|---|---|
| Audience | Personal project for now; the design leaves room to open it to others |
| Sign-in | Username, email and password with email verification; Google later |
| Shipping and fees | Optional on every item |
| Pre-orders | Main feature of the first version, with their own section |

## Sources

- [Supabase pricing](https://supabase.com/pricing)
- [Supabase image transformations](https://supabase.com/docs/guides/storage/serving/image-transformations)
- [Supabase server-side auth for Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Supabase row-level security performance](https://supabase.com/docs/guides/database/postgres/row-level-security-performance)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby) and [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
