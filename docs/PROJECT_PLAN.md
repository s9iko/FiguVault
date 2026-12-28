# FiguVault: Project Plan

Status: draft for review, 28 December 2026. The interface is built, and accounts (M1), the catalog (M2) and photos (M3) are saved in Supabase. Finding things (M4), the totals (M5) and pre-orders (M6) work on that data. Motion and the CSV export are done (M7); going online is what remains.

**Current focus:** a simple personal version first. Features for other users, sharing and scale come after the foundation works.

## 1. Concept

FiguVault is a private digital vault for anything people collect. Its main job is to show what the whole collection is worth. It answers four questions quickly:

1. **What do I own?** A visual catalog that works equally well for a figure, a trading card, a coin or a category the collector made up.
2. **What did it cost me?** The price paid in pesos, as one all-in amount.
3. **What is it worth now?** Values the collector sets once and changes only when they want to.
4. **What is still coming?** Pre-orders, what has been paid, and what is still owed.

**Primary user:** a collector in the Philippines with roughly 20 to 2,000 items, usually on a phone, often currently using a spreadsheet or nothing.

**Principles**

- **Adding an item takes under 30 seconds.** Only name and category are required; everything else can come later.
- **Financial figures never mislead.** Missing data is shown as missing, never counted as zero.
- **Private by default.** A list of valuables and their prices is sensitive, so no collection is public in the first version.
- **One system for all categories.** Adding a category means adding data, not code, so anyone can add their own.
- **Every field earns its place.** Anything that only adds a step is left out.
- **No upkeep.** The app never asks the collector to refresh market values.

## 2. Scope

### First version

| Area | Included |
|---|---|
| Account | Sign up with username, email and password; email verification; forgot password; sign out |
| Catalog | Add, edit, duplicate, delete; starter categories for many kinds of collection, each with up to three fields; user-created categories with their own details |
| Photos | Up to 6 per item, cover photo, on-device compression |
| Finding things | Search, filter by category, sort |
| Finance | Price paid, optional manual values with history, total value |
| Pre-orders | Track price, amount paid, balance, due date and expected release; record payments; move to the vault on arrival |
| Dashboard | Estimated value, total cost, breakdown by category, pre-order balance and next due dates |
| Backup | CSV export of all items |

### Later

| Release | Features | Why it waits |
|---|---|---|
| **Next additions** | Google Sign-In, sold items, extra fields on starter categories, "hide amounts" toggle | Useful, and easy to add once the foundation works |
| **1.1 Collector tools** | CSV import, payment history and email reminders for pre-orders, wishlist, value-over-time chart, tags | Highest-value additions, but each needs a stable item model first |
| **1.2 Opening to others** | Account deletion, privacy notice, own email domain, staging environment, read-only share links with prices hidden by default, insurance-style PDF report, installable app | Needs careful privacy design |
| **2.0 Platform** | Shared product catalog, barcode lookup, public profiles, sets and completion tracking, multiple currencies | Needs moderation and an active user base |

**Pre-orders are the strongest distinctive feature** for this market: deposits, balances and shifting release dates are hard to track in a spreadsheet. They are a main feature of the first version, with their own section in the app.

**Not planned:** profit and loss, automatic price fetching, scraping, a marketplace or payments between users.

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
| Email | Supabase's built-in email | Enough for verifying your own account: it only sends to members of the Supabase organization, two emails an hour. Other users will need a proper email service and domain |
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
- **Totals are calculated in the browser** (`src/lib/finance.ts`), because the whole vault is loaded there, never one page of it. They move to Postgres if the vault is ever loaded in parts.
- User data is never placed in a cache shared between users.

```
src/
  app/page.tsx          landing page, for visitors without an account
  app/(auth)/           sign up, sign in, verify, reset password
  app/(vault)/          overview, items, preorders, settings
  features/             items, photos, preorders, valuations, dashboard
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
  CATEGORIES |o--o{ ITEMS : classifies
  ITEMS ||--o{ ITEM_PHOTOS : has
  ITEMS ||--o{ VALUATIONS : "valued by"
```

| Table | Main columns |
|---|---|
| `profiles` | `id` (same as auth user), `username` (unique, ignoring case), `created_at` |
| `categories` | Only the user's own: `id`, `user_id`, `name`, `details` (labels of its extra fields), `created_at`. The starter categories and their fields are in `src/lib/categories.ts` |
| `items` | See below |
| `item_photos` | `id`, `item_id`, `user_id`, `position` (0 is the cover). Its files are at `{user_id}/{id}/full` and `/thumb` in the private `photos` bucket |
| `valuations` | `id`, `item_id`, `user_id`, `amount_centavos`, `valued_on` (one value per item per day) |

**`items` columns**

- **Identity:** `id`, `user_id`, `starter_category`, `own_category_id`, `name`, `maker`, `series`
- **State:** `status` (`preordered`, `owned`; `sold` later), `condition`, `notes`
- **Purchase:** `purchase_date`, `price_centavos` (everything paid, shipping and fees included)
- **Pre-order:** `paid_centavos`, `balance_due_on`, `expected_release` (month)
- **Sale (added with sold items):** `sold_on`, `sale_price_centavos`, `sale_fees_centavos`
- **Flexible:** `attributes` (JSONB)
- **Timestamps:** `created_at`

### Key decisions

1. **One row is one physical item.** Two copies of the same thing can differ in condition, price, photos and sale date. A quantity field would break all of those, so a **Duplicate** action handles multiples.
2. **Money is stored as whole centavos**, avoiding rounding errors. One module handles all conversion and formatting.
3. **Valuations are a dated history, not one overwritten number.** This costs little now and makes the value-over-time chart possible later. That data cannot be recreated if it is not recorded from day one.
4. **Maker and series are text with autocomplete** from the user's own entries. Normalized brand tables come with the shared catalog.
5. **Permissions are enforced by the database.** Every table has row-level security. Child rows also carry `user_id` with composite foreign keys, so a photo or value cannot be attached to someone else's item.
6. **A pre-order is an item with a different status**, not a separate record. Its photos, details and price carry over when it arrives, with nothing to re-enter.
7. **The shared catalog has a clear path in.** A future nullable `product_id` on `items` can link to it without restructuring existing data.

Index `items` on `user_id` combined with status, category, value and created date. Search, filters and sorting run in the browser (`src/lib/search.ts`), because the vault is already loaded there. Search covers name, maker, series, notes, condition, category and its details, ignores accents and punctuation, and lists matching pre-orders below the vault's own items.

## 6. Flexible cataloging

Every item shares the same core fields. Each category adds its own list of fields, which drives the form and detail page.

| Category | Starter fields |
|---|---|
| Trading cards | Set, card number, grade |
| Coins and banknotes | Year, country, grade |
| Sneakers | Size, colorway, style code |
| Watches | Reference, movement, year |
| Vinyl records | Artist, pressing, year |
| Comics | Issue, year, grade |
| Action figures | Scale, release (first run, reissue, exclusive), accessories complete |
| Funko Pops | Pop number, exclusive sticker, chase |
| Statues and scale figures | Scale, edition, height |
| Model kits | Grade, scale, build status |
| Designer toys | Artist, size, secret or chase |
| Other | None; use notes |

- **Field types:** text, number, yes/no, date, single choice.
- **User-created categories:** a name and an optional list of details, each a text field. Created from the item form or Settings, visible only to their owner. Names are unique per user, ignoring case.
- **Keys** for user-made details carry the prefix `own:` so they never collide with built-in ones. They come from the label, so adding a removed detail back restores its values.
- **Deleting a category** moves its items to Other and keeps their stored values.
- **Fields on starter categories (later):** users can add their own to these too.
- **Removing a field** hides it; existing values stay on the items.
- **Changing an item's category** keeps the old values hidden instead of deleting them.

**Why JSONB:** separate tables per category would need a migration for each new type, and one row per attribute makes filtering slow and awkward. JSONB with a list of fields per category is flexible and simple.

## 7. Financial rules

| Figure | Definition |
|---|---|
| Item cost | The price paid, shipping and fees included |
| Total cost | Sum of cost for owned items with a recorded cost |
| Total estimated value | Sum of current value for owned items with a valuation |

Profit and loss is left out on purpose. It is only right while every market value is current, and keeping them current is too much work for a hobby.

**Pre-orders**

| Figure | Definition |
|---|---|
| Balance | Item cost − amount paid so far |
| Total paid on pre-orders | Sum of amounts paid on open pre-orders |
| Total still owed | Sum of balances on open pre-orders with a recorded price |

- Pre-orders are **kept out of** total cost and estimated value until they arrive. The dashboard shows them in their own panel.
- **Record payment** adds to the amount paid, so a deposit followed by several payments works. The first version keeps the running total, not each payment.
- **Mark as arrived** moves the item into the vault as owned. A remaining balance is marked as paid, and the app says so before confirming. Without a price, the app asks what it cost in total, so payments already recorded are not lost from total cost.
- A cancelled pre-order is simply deleted.
- Balances due within 14 days, or overdue, are highlighted in the app.

**Handling incomplete data**

- **Blank is not zero** for price and current value. Blank means unknown; ₱0 means free, such as a gift.
- **One price field.** Collectors enter everything they spent, shipping included.
- The dashboard states its coverage, for example "Based on 42 of 47 items", and links to the items without a value. Total cost does the same for items without a price. When nothing is recorded it says so instead of showing ₱0.
- Values never expire and nothing reminds the collector to update them.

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
3. Pages point at `/photos/{id}/{size}`, which checks the session and sends the browser on to a signed URL that lasts a day. The browser remembers it while it is valid, so caching still works.
4. Deleting an item or removing a photo deletes its files. Duplicating an item copies them.

Resizing on the device avoids Supabase's image transformation service, which is not available on Free and is charged beyond 100 images on Pro. Two details to handle: Safari may not export WebP, so fall back to JPEG; and HEIC files that a browser cannot open need a clear message.

## 9. Experience and design

**Navigation:** Overview, Vault, Pre-orders and Settings, with Add always reachable. Bottom bar on phones, floating top bar on desktop.

| Screen | Purpose |
|---|---|
| Landing (`/`) | "Open to every collector": type what you collect and the example vault answers; "Create your vault" and "Sign in". From M1, signed-in users go straight to the Overview |
| Overview (`/overview`) | Estimated value as the single dominant number; cost and item count beside it; category breakdown; pre-order balance and next due dates |
| Vault | Photo-first grid or compact list, with search, filters and sort kept in the URL |
| Item | Large photos, key facts, category fields, cost and value, earlier values, quick "Update value" |
| Add item | Owned or pre-order, then photo, name, category (or a new one), value and price; "More details" expands the rest |
| Pre-orders | Total still owed at the top, then cards by due date or expected release, each with payment progress, "Record payment" and "Mark as arrived" |
| Settings | Profile, password, your categories, CSV export |

### Color

The original Obsidian & Champagne palette was replaced on 2026-12-28. The current colors, type and components are in `DESIGN.md`, which wins wherever this section differs.

### Type, glass and motion

- **Type:** Inter, or Geist, with aligned numerals for amounts. Confirm the ₱ glyph renders before committing. Apple's SF Pro is not licensed for general web use.
- **Glass:** only on layers that float over content, such as the navigation bar, sheets and menus. Cards stay solid, which keeps them readable and scrolling smooth.
- **Motion:** 150 to 250 ms. One signature moment: the photo expands from the grid into the item page. Respect the reduced-motion setting.
- **Targets:** WCAG AA contrast, full keyboard use, 44 px touch targets, main content within 2.5 seconds on mobile.

## 10. Roadmap

Times are estimates of my working time if I build it here. Your reviews and external setup, such as creating the Supabase and Vercel accounts, come on top.

**Order of work:** the interface comes first. The milestones then connect those screens to Supabase one by one: M0 to M6 are built, and M7 is ready to deploy. The steps are in `README.md`. M2 also saves values, payments and arrivals, because the same screens collect them; M5 and M6 checked those figures and finished their screens.

| Milestone | Delivers | Done when | Estimate |
|---|---|---|---|
| **M0 Foundation** | Project setup, design tokens, core components | The app runs locally with the Obsidian & Champagne look | 25 min |
| **M1 Accounts** | Sign up, verify email, sign in, reset password, app navigation; signed-out visitors to vault pages go to sign in, signed-in users skip the landing page | You can create an account and sign in; a second test account sees none of your data | 25 min |
| **M2 Catalog** | Categories and their fields, including user-created ones; add, edit, duplicate, delete | An item in every category can be saved and edited | 45 min |
| **M3 Photos** | Compression, upload, cover photo, gallery | Phone photos upload with location data removed | 40 min |
| **M4 Finding things** | Search, filter, sort | You can find any item quickly | 20 min |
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
| Values go stale | Accepted: they are the collector's own estimates, each kept with its date |
| Photo storage grows quickly | On-device compression, six-photo limit, usage monitoring |
| Private data leaks | Database-level permissions, private files, tests on every change |
| Scope grows before launch | New ideas go to 1.1 unless a milestone cannot be completed without them |

## 12. Decisions made

| Decision | Outcome |
|---|---|
| Audience | Personal project for now; the design leaves room to open it to others |
| Sign-in | Username, email and password with email verification; Google later |
| Shipping and fees | Part of the one price field |
| Unnecessary steps | Removed on 28 December 2026: collections, favorites, where an item is kept, box condition, character, product line, seller, cancelled pre-orders, value dates |
| Pre-orders | Main feature of the first version, with their own section |
| Profit and loss | Removed on 28 December 2026: too tiring to keep accurate. Total value is the focus |
| Categories | Anyone can add their own from the first version |

## Sources

- [Supabase pricing](https://supabase.com/pricing)
- [Supabase image transformations](https://supabase.com/docs/guides/storage/serving/image-transformations)
- [Supabase server-side auth for Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Supabase row-level security performance](https://supabase.com/docs/guides/database/postgres/row-level-security-performance)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby) and [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
