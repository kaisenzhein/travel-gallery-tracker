# Presentation questions and short answers

Practise answering in your own words, then open the matching code using `docs/CODE_MAP.md`. This is a guide to understanding the project; do not claim a test or deployment that has not been completed.

## What did you use?

| Question | Short answer | Code to show |
|---|---|---|
| What is your project? | Travel Gallery Tracker is a photo-based website for exploring Thailand and tracking places I want to visit or have visited. | `app/page.js`, `components/Gallery.js` |
| What languages did you use? | JavaScript for logic, JSX for React interfaces, CSS for styling, and SQL for the database. | A component, `app/globals.css`, `sql/schema.sql` |
| What is React? | A UI library. I divide the screen into reusable components and use state to update the screen when users interact. | `components/DestinationCard.js` |
| Why Next.js? | It provides page routing, backend API routes, and the build system in one JavaScript project. | `app/`, `app/api/` |
| What is the frontend? | The React components that display the gallery, forms, and buttons in the browser. | `components/` |
| What is the backend? | Next.js route handlers process requests, check input and permission, and communicate with MySQL. | `app/api/` |
| What does mysql2 do? | It lets server-side JavaScript connect to MySQL and execute queries. | `lib/db.js` |
| Why XAMPP? | It provides the local MySQL/MariaDB server. Apache is used for phpMyAdmin; the Next.js website runs with Node.js. | `README.md`, `package.json` |
| Do you use PHP or TypeScript? | No. The application uses JavaScript and Next.js API routes. XAMPP does not mean the website itself uses PHP. | `.js` files, `package.json` |
| Do you use Bootstrap or Tailwind? | No. The design uses plain CSS. | `app/globals.css` |

## React and frontend questions

**What does `useState` do?**

It stores a value that affects the screen. For example, `search` stores what the user types. `setSearch` changes it and triggers a render. Show the state declarations in `components/Gallery.js`.

**What does `useEffect` do here?**

It starts data loading after the component mounts. The gallery effect calls `loadDestinations()`, which requests `/api/destinations`.

**What are props?**

They are values passed from a parent to a child. Gallery passes a `destination` and an `onSave` function to DestinationCard. The card displays that destination and calls the supplied function when its bookmark button is clicked.

**Why is there `'use client'` at the top?**

It marks components that need browser interaction, event handlers, or React hooks. The simple `app/page.js` remains a server component and renders the interactive Gallery component.

**Why use `useMemo` and `useCallback`?**

`useMemo` keeps the filtered list until its inputs change. `useCallback` keeps function references stable for effects and child components. They are helpers for React; the search logic itself is in `filterDestinations()`.

**Where is search implemented? Does every keystroke query MySQL?**

`lib/gallery-filters.js` searches the already fetched records by name, province, and description. It combines this with category, region, and status filters. Typing does not query the database again. This is appropriate for the small school collection; a much larger collection would benefit from server-side search and pagination.

**How are photos stored?**

The database stores image URLs and credits. `Photo.js` displays them with an HTML image element and a fallback. The sample photos are external, so they need internet access. Local photos can be placed in `public/images`. There is no file-upload service.

**Why does My Trips use the same gallery?**

`app/my-trips/page.js` passes the `savedOnly` prop to Gallery. It reuses the card layout and filters while showing only records with a saved status.

**What is `[id]`?**

It is a dynamic Next.js route segment. A URL such as `/destinations/1` supplies `1` as `params.id`, which is used to load that destination.

## Backend and database questions

**What is an API?**

It is the interface between the frontend and server. The frontend sends HTTP requests; route handlers return JSON. `lib/api-client.js` wraps the browser's `fetch()` function.

**Explain CRUD.**

Create adds a destination using POST and INSERT. Read loads destinations using GET and SELECT. Update changes a destination using PUT and UPDATE. Delete removes a destination using DELETE and SQL DELETE. Show the destination API route files from the CRUD map.

**What happens when I save a trip?**

The form sends PUT with status, date, and notes. The backend checks the signed visitor cookie and validates the input. It inserts or updates the record, then returns JSON. React updates the screen after the request succeeds. See the trace in `CODE_MAP.md`.

**Why four tables?**

`categories` stores groups, `destinations` stores shared place information, `travel_records` stores private status and notes, and `destination_reviews` stores public experiences. Keeping private and public writing separate prevents a personal note from becoming public by mistake.

**How can everyone see a review?**

The GET reviews API selects all posts for that destination from MySQL, without filtering by the current visitor. It returns public fields only. Visitors of the same site and database see the same content after loading or refreshing the page.

**How do you stop someone from editing another visitor's review?**

The backend takes the visitor ID from a signed cookie and includes it in the UPDATE query: `WHERE id = ? AND visitor_id = ?`. It never accepts the author ID from the submitted form. Deletion uses the same rule unless the server verifies an admin session.

**Are reviewers registered users?**

No. They enter a display name and are identified by a browser cookie. Clearing cookies loses access to edit the old post. A future version could use registered accounts for cross-device ownership. Admins can remove unwanted posts.

**How is the average rating calculated?**

`ReviewSection.js` filters out posts with a null rating, adds the remaining ratings, and divides by the number of rated posts. A written memory without stars does not lower the average.

**What are the primary and foreign keys?**

Each table has an `id` primary key. `destinations.category_id` references `categories.id`. `travel_records.destination_id` references `destinations.id`. Show `sql/schema.sql`.

**What prevents duplicate saved trips?**

The unique key on `(visitor_id, destination_id)` allows only one travel record for that combination. PUT uses `ON DUPLICATE KEY UPDATE` to change the existing row instead of adding another.

**Why use JOIN and LEFT JOIN?**

The JOIN adds the category name. The LEFT JOIN attaches the current visitor's saved record when it exists, while still showing unsaved destinations. Show `destinationSelect` in `lib/db.js`.

**What happens when an admin deletes a destination?**

The database removes its linked travel records because of `ON DELETE CASCADE`. Removing a destination from My Trips only deletes the current visitor's travel record; the destination stays in the gallery.

**Does data remain after refreshing?**

Yes, after a successful database write. React state is temporary, but MySQL stores the record. A signed cookie identifies the browser so the API can retrieve its travel list again. Clearing cookies or switching browsers creates a different list.

**Where are credentials stored?**

In `.env.local` for local use, and environment settings when deployed. They are read by server code. Show `.env.example` during the presentation rather than exposing private values.

## Validation and access questions

**How do you validate forms?**

Inputs have browser constraints such as `required` and `maxLength`. The backend separately calls `validateDestination()` or `validateTracking()` because requests can bypass the interface. For example, it rejects future visit dates and invalid regions.

**How do you protect admin operations?**

The sign-in API checks the environment password and issues a signed, expiring, HTTP-only cookie. Each destination write API calls `requireAdmin()`. Hiding an admin button alone would not protect a backend endpoint.

**Are the cookies encrypted?**

No. They are signed with HMAC so the server can detect changes. The admin cookie contains an expiry, and the visitor cookie contains a random ID. The signing secret remains on the server. HTTP-only prevents ordinary page JavaScript from reading the cookies.

**What are SQL placeholders?**

The `?` markers represent values supplied separately to `execute()`. This keeps user data separate from SQL instructions. Show the INSERT or UPDATE query and its accompanying values array.

**What happens when a request fails?**

The API returns an appropriate error status and JSON message. `apiRequest()` throws an Error for a failed response. The component catches it and displays an error or notification. A failed save does not update the screen as if it succeeded.

## Demo and limitations

Use the demonstration sequence in `PROJECT_GUIDE.md`: gallery, search, save a trip, mark visited, refresh, and admin create/edit/delete with a clearly named demo record.

**What testing did you do?**

Refer to `VERIFICATION.md` for the current recorded results. The automated tests cover validation, cookies, and filtering. The production build checks compilation. The isolated database test checks SQL behavior. Live browser testing is a separate check and was blocked in the assistant's environment.

**What could you improve later?**

Registered user accounts and cross-device lists, photo uploads, pagination for large collections, and a hosted database. The current version intentionally focuses on the gallery, travel tracking, and destination CRUD.

**Can this be hosted on Vercel?**

It can be configured for Next.js hosting with a reachable hosted MySQL-compatible database and the required environment variables. Vercel cannot connect to XAMPP running only on a laptop. This package does not include an online deployment.
