# School project guide

**Project name:** Travel Gallery Tracker

**Scope:** A website for exploring destinations in Thailand with photos, searching by region or category, and tracking places to visit or already visited. Admins can add, edit, and delete destinations.

**New feature:** Visitors can publish reviews, memories, or experiences for a destination. Everyone can read these posts; authors can edit or delete their own post, and admins can remove posts. Ratings are optional. Personal travel notes remain private.

Use **CODE_MAP.md** to find the exact files and functions during questions. Use **PRESENTATION_QA.md** to practise explaining the code and technology choices.

## Short presentation script

“My project is called Travel Gallery Tracker. It helps users explore destinations in Thailand through photos and descriptions. Users can search for places, filter by region or category, and save destinations as Want to Visit or Visited. They can also record a visit date and personal notes.

I used Next.js and React to build the website. JavaScript handles the interactions, and CSS controls the design and responsive layout. The backend uses Next.js API routes, and MySQL stores the destinations, categories, and travel records.

The admin page demonstrates CRUD. An admin can create a destination, read its details, update the information and photo, and delete the record. The frontend communicates with the backend using fetch requests, and the backend runs parameterized SQL queries.”

## Explain the languages and tools

| Technology | Why it is used | Example in the project |
|---|---|---|
| JavaScript | Controls frontend behavior and backend processing | Search filtering, form submission, API handlers |
| JSX | Describes the interface in React components | Destination cards and admin forms |
| CSS | Controls colours, spacing, typography, and mobile layout | `app/globals.css` |
| SQL | Creates tables and reads or changes stored records | `sql/schema.sql`, API queries |
| React | Builds reusable interface components | Gallery, cards, detail view, admin |
| Next.js | Provides page routing, API routes, and build tools | `app/` folder and `app/api/` |
| MySQL / MariaDB | Stores relational records persistently | Categories, destinations, travel_records |
| mysql2 | Connects the JavaScript backend to MySQL | `lib/db.js` |

React and Next.js are frameworks/libraries; JavaScript, CSS, and SQL are the languages used. JSX is a syntax extension for JavaScript.

## CRUD demo order

1. Open Discover and show the photo gallery.
2. Search for “Krabi,” then filter Beaches.
3. Open Railay Beach and save it as Want to Visit.
4. Open My Trips and show the saved destination.
5. Change it to Visited, add a past visit date and a note, then refresh.
6. Sign in to Manage Destinations and add your own example place.
7. Edit that example, then delete it after showing the confirmation dialog.
8. Explain the tables and the GET, POST, PUT, and DELETE API methods.

## Main relationships

The new `destination_reviews` table has a many-to-one relationship with destinations. Public reviews and private travel records are separate tables. Each visitor can have one public review for a destination, enforced by a unique key.

One category can contain many destinations. One destination can appear in many visitors’ travel records. A unique constraint on visitor ID plus destination ID prevents a visitor from saving the same place twice. A foreign key removes related travel records when an admin deletes a destination.

## Honest project limitations

- This is a gallery and travel-list project; it does not sell tickets or make bookings.
- Visitor identity is tied to a browser cookie. Cross-device accounts are a possible future enhancement.
- Photo management uses URLs or files placed in `public/images`; there is no upload service.
- The admin password and session secret are environment settings. The included password is only for a local demonstration.
- The local login attempt limit is intended for the class demo; a larger public service would use a shared rate limiter and individual admin accounts.
