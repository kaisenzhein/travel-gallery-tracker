# Where to find the code

Use this page during your presentation. In VS Code, press **Ctrl+P**, paste a file path below, and press Enter. Press **Ctrl+F** to find the function or text in the last column. File paths are relative to the project folder.

## Start here

1. Open `TravelGalleryTracker.code-workspace` in VS Code.
2. Read `app/page.js`: it displays the Gallery component.
3. Read `components/Gallery.js`: it fetches destinations and displays the interface.
4. Follow `lib/api-client.js` to `app/api/destinations/route.js`.
5. Follow `getPool()` to `lib/db.js` and the tables in `sql/schema.sql`.

The workspace hides generated dependencies and build output from Explorer. They still exist; you normally do not edit them.

## Folder responsibilities

| Folder | Responsibility |
|---|---|
| `app/` | Next.js pages, layout, URL routing, and global CSS |
| `app/api/` | Backend HTTP endpoints; validates requests and runs SQL |
| `components/` | Reusable React interfaces and event handlers |
| `components/admin/` | Login, destination table, add/edit form, delete confirmation |
| `components/reviews/` | Public experience list, publish/edit form, and review cards |
| `lib/` | Shared functions for API requests, filtering, database, validation, and cookies |
| `data/` | Eight Thailand sample records for initial setup |
| `sql/` | Database tables and portable seed data for phpMyAdmin |
| `scripts/` | Environment and database setup commands |
| `public/images/` | Local images, accessible at `/images/filename` |
| `tests/` | Automated validation, authentication, and filtering tests |
| `docs/` | Presentation script, questions, API examples, and testing notes |

## Feature-to-code map

| Instructor asks about... | Open this file | Find this function / text |
|---|---|---|
| Home page URL | `app/page.js` | `Home` |
| Header, logo, and navigation | `components/Shell.js` | `Shell`, `usePathname` |
| Shared layout and page title | `app/layout.js` | `RootLayout`, `metadata` |
| Loading the gallery from MySQL | `components/Gallery.js` | `loadDestinations` |
| Search, category, and region filtering | `lib/gallery-filters.js` | `filterDestinations` |
| A-Z / featured sorting | `lib/gallery-filters.js` | `matchingDestinations.sort` |
| Photo cards and bookmark button | `components/DestinationCard.js` | `DestinationCard` |
| Quick save / remove from a card | `components/Gallery.js` | `toggleSavedDestination` |
| Reusing the gallery for My Trips | `app/my-trips/page.js` | `savedOnly` |
| Dynamic destination URL | `app/destinations/[id]/page.js` | `DestinationPage`, `params` |
| Loading a destination | `components/DestinationDetail.js` | `loadDestination` |
| Saving status, visit date, and notes | `components/DestinationDetail.js` | `saveTrip` |
| Removing a saved trip | `components/DestinationDetail.js` | `removeTrip` |
| Public experience list and rating average | `components/reviews/ReviewSection.js` | `loadReviews`, `ratedReviews`, `average` |
| Publishing and updating a review | `components/reviews/ReviewSection.js` | `publishReview` |
| Display name, rating, and public writing form | `components/reviews/ReviewForm.js` | `handleSubmit` |
| Displaying each public review | `components/reviews/ReviewCard.js` | `ReviewCard` |
| Review validation and ownership flags | `lib/reviews.js` | `validateReview`, `reviewPermissions`, `publicReview` |
| Styling the reviews section | `app/reviews.css` | `.reviews-layout`, `.review-card`, `.review-form` |
| Google Maps link | `components/DestinationDetail.js` | `mapQuery` |
| Handling a missing photo | `components/Photo.js` | `failedSource` |
| Frontend HTTP / fetch requests | `lib/api-client.js` | `apiRequest` |
| Admin password form | `components/admin/AdminLogin.js` | `handleLogin` |
| Admin create / update requests | `components/Admin.js` | `handleSaveDestination` |
| Admin delete request | `components/Admin.js` | `handleDeleteDestination` |
| Add / edit form fields | `components/admin/DestinationForm.js` | `updateField`, `handleSubmit` |
| Admin destination table | `components/admin/DestinationTable.js` | `DestinationTable` |
| Delete confirmation | `components/admin/DeleteDestinationDialog.js` | `handleDelete` |
| Frontend notifications | `components/ui.js` | `Toast`, `ErrorBox`, `LoadingCards` |
| MySQL connection settings | `lib/db.js` | `getPool` |
| Joining the three tables | `lib/db.js` | `destinationSelect` |
| Converting SQL fields to frontend values | `lib/db.js` | `serializeDestination` |
| Destination input rules | `lib/validation.js` | `validateDestination` |
| Visit-date and note rules | `lib/validation.js` | `validateTracking` |
| Signed browser identity | `lib/auth.js` | `visitor`, `withVisitor` |
| Admin access control | `lib/auth.js` | `requireAdmin`, `isAdmin` |
| JSON responses and errors | `lib/http.js` | `json`, `apiError` |
| Database structure and relationships | `sql/schema.sql` | `CREATE TABLE`, `FOREIGN KEY`, `UNIQUE KEY` |
| Thailand sample data and photo sources | `data/destinations.js` | `destinations` |
| Initial database setup | `scripts/setup-db.mjs` | `setupDatabase` |
| Password and database configuration | `.env.local` | Environment variable names only; keep values private |
| Installed frameworks and npm commands | `package.json` | `dependencies`, `scripts` |

## Backend CRUD map

| Method and URL | File and exported function | SQL operation |
|---|---|---|
| GET `/api/destinations` | `app/api/destinations/route.js` — `GET` | SELECT all places, category names, and visitor status |
| GET `/api/destinations/:id` | `app/api/destinations/[id]/route.js` — `GET` | SELECT one place |
| POST `/api/destinations` | `app/api/destinations/route.js` — `POST` | INSERT destination; requires admin |
| PUT `/api/destinations/:id` | `app/api/destinations/[id]/route.js` — `PUT` | UPDATE destination; requires admin |
| DELETE `/api/destinations/:id` | `app/api/destinations/[id]/route.js` — `DELETE` | DELETE destination; requires admin |
| PUT `/api/trips/:id` | `app/api/trips/[id]/route.js` — `PUT` | INSERT or UPDATE the visitor's travel record |
| DELETE `/api/trips/:id` | `app/api/trips/[id]/route.js` — `DELETE` | DELETE only the visitor's travel record |
| GET / POST `/api/destinations/:id/reviews` | `app/api/destinations/[id]/reviews/route.js` | SELECT public experiences / INSERT a new one |
| PUT / DELETE `/api/reviews/:id` | `app/api/reviews/[id]/route.js` | UPDATE own review / DELETE own review or moderate as admin |
| GET / POST / DELETE `/api/admin/session` | `app/api/admin/session/route.js` | Check session / sign in / sign out |

## CSS map

`app/globals.css` uses plain CSS, with numbered section comments. There is no Tailwind or Bootstrap dependency.

| Section / search text | Controls |
|---|---|
| `1. Theme` / `:root` | Colour variables and fonts |
| `2. Shared header` / `.site-header` | Header and navigation |
| `3. Gallery hero` / `.hero` | Large Thailand photo and heading |
| `4. Search` / `.search-toolbar` | Search, filters, and buttons |
| `5. Destination cards` / `.card-grid` | Card layout and photo sizing |
| `6. Gallery banner` / `.footer` | Banner and footer |
| `7. Notifications` / `.toast` | Notifications, errors, and loading placeholders |
| `8. My Trips` / `.trips-hero` | Saved-trip counts and status tabs |
| `9. Destination detail` / `.tracking-panel` | Destination page and travel form |
| `10. Admin` / `.admin-table` | Login, table, and dialogs |
| `11. Responsive layouts` / `@media` | Tablet and mobile layout changes |

## Trace one feature from click to database

Example: mark Railay Beach as Visited.

1. `DestinationDetail.js`: the Visited button calls `setStatus('visited')`.
2. The form submits to `saveTrip(event)`; `preventDefault()` stops a full page reload.
3. `apiRequest()` sends JSON with HTTP PUT to `/api/trips/1`.
4. `app/api/trips/[id]/route.js`: `PUT` reads the route ID, signed visitor cookie, and JSON body.
5. `validateTracking()` validates the status, date, and notes.
6. `getPool().execute()` inserts or updates a row in `travel_records` using SQL placeholders.
7. The API returns JSON. React updates its state after the database write succeeds.
8. Refreshing calls GET again and loads the saved row from MySQL.

```mermaid
sequenceDiagram
  participant UI as React form
  participant API as Next.js API
  participant DB as MySQL
  UI->>API: PUT trip status, date, notes
  API->>API: Check cookie and validate input
  API->>DB: Parameterized INSERT or UPDATE
  DB-->>API: Write result
  API-->>UI: JSON response
  UI->>UI: Update screen state
```

## Public review walkthrough

1. `ReviewForm.js` collects a nickname, text, and optional rating. Its notice explains that submission is public.
2. `ReviewSection.js` sends POST to `/api/destinations/:id/reviews`, or PUT to `/api/reviews/:id` when editing.
3. The API validates the input with `validateReview()` and takes the visitor ID from the signed cookie.
4. MySQL stores the post in `destination_reviews`. A unique key allows one post per visitor per destination.
5. GET reads every review for that destination; it does not filter the public list by visitor. `publicReview()` returns only public fields and ownership flags.
6. Updating a post requires matching both its review ID and the cookie visitor ID. An admin may delete another post but cannot rewrite it.
7. Private `travel_records.notes` are never selected by the public review endpoint.

## Files you normally leave alone

`node_modules/` contains installed packages. `.next/` contains generated build output. `package-lock.json` locks package versions; npm maintains it. These are not where your gallery features are implemented. `.env.local` stores private configuration and is excluded from the downloadable ZIP and Git.
