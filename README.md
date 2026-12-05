# Travel Gallery Tracker — Thailand

A CSC350 school project built with **Next.js, React, JavaScript, CSS, MySQL, and SQL**. Browse Thai destinations, keep a travel wish list, mark places as visited, and manage destination records through a protected admin page.

## Presentation and code navigation

The community upgrade adds private destination requests with admin approval and up to three public memory photos per review. See [Community features and code map](docs/COMMUNITY_FEATURES.md) for the workflow, file locations and database migration.

Open **TravelGalleryTracker.code-workspace** in VS Code. Source files use descriptive names, short explanations, and separate components for the admin login, table, form, and delete dialog. CSS has numbered sections to help you find the design rules.

- **[CODE_MAP.md](docs/CODE_MAP.md):** exact files and function names for each feature, the CRUD API map, and a click-to-database walkthrough.
- **[PRESENTATION_QA.md](docs/PRESENTATION_QA.md):** likely instructor questions with short answers and code references.
- **[PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md):** project scope, a short presentation script, and demo order.
- **[VERIFICATION.md](docs/VERIFICATION.md):** completed checks and limits of what was verified.

## Included features

- Eight sample destinations: Railay Beach, Chiang Mai, Wat Arun, Khao Sok, Ayutthaya, Phi Phi Islands, Phuket Old Town, and Doi Inthanon.
- Photo cards, individual destination pages, photographer credits, and a Google Maps link.
- Search by destination, province, or description; filter by Thai region or category; sort by name or featured status.
- My Trips with Want to Visit and Visited statuses, optional visit dates, and personal notes.
- Public Reviews & memories on each destination: display name, experience text, optional 1-5 star rating, and an average rating.
- Visitors can edit or delete their own public post from the same browser. Signed-in admins can remove posts from any destination page.
- Admin sign-in and destination create, read, update, and delete operations.
- Photo management using an HTTPS image URL or a file placed in `public/images`.
- Responsive desktop/mobile layouts, keyboard focus styles, loading states, and error messages.

## Run on Windows with XAMPP

**Updating an existing copy:** stop its terminal with Ctrl+C. Extract the updated ZIP, then copy the contents of its `Travel_Gallery_Tracker` folder into your existing project folder, replacing matching source files. Keep your existing `.env.local`, `public/images` photos, and MySQL database. Run `START_PROJECT.cmd` again; setup adds the public reviews table without removing your existing destinations or saved trips. The ZIP contains no `.env.local` or database files.

1. Extract the ZIP to a folder and open that folder in VS Code.
2. Open XAMPP Control Panel and start **MySQL**. Apache is needed only if you want to use phpMyAdmin.
3. Double-click **START_PROJECT.cmd**. On the first run it installs packages, creates `.env.local`, creates the database, and adds the eight sample destinations.
4. When the terminal says Ready, open **http://127.0.0.1:3000**.
5. Keep the terminal open while using the website. Press **Ctrl+C** there to stop it.

The default setup expects a local MySQL account named `root`, an empty password, and port `3306`, matching a common fresh XAMPP installation. If your settings differ, edit `.env.local` and run the launcher again.

### The same setup in VS Code Terminal

```powershell
npm install
node scripts/setup-env.mjs
npm run db:setup
npm run dev
```

Use Node.js 22 or newer (a supported LTS release is recommended). Your existing Node.js installation can be used. The database setup keeps existing destination records; it does not overwrite your changes.

### Admin sign-in

Open **http://127.0.0.1:3000/admin**.

The local example password is **TravelThailand2026!**. It is set in `ADMIN_PASSWORD` in `.env.local`; change it before making the app available online. The setup script generates a random session secret. Never upload `.env.local` to GitHub.

### Alternative: import SQL using phpMyAdmin

Start Apache and MySQL in XAMPP, then open http://localhost/phpmyadmin.

1. Import `sql/schema.sql` to create the database and its four tables.
2. Import `sql/seed.sql` to add the Thailand sample records.
3. Create `.env.local` with `node scripts/setup-env.mjs`, check its database settings, and run `npm run dev`.

The default database name is `travel_gallery_tracker`. If you change it, update `DB_NAME` and the `CREATE DATABASE` / `USE` statements when using manual SQL imports.

## How the code works

| Part | Language / tool | Where to find it |
|---|---|---|
| Pages and routing | Next.js App Router, JavaScript | `app/page.js`, `app/my-trips/page.js`, `app/destinations/[id]/page.js`, `app/admin/page.js` |
| Interactive frontend | React, JSX, `useState`, `useEffect` | `components/Gallery.js`, `components/DestinationDetail.js`, `components/Admin.js`, `components/admin/` |
| Browser HTTP requests | JavaScript `fetch` | `lib/api-client.js` |
| Search, filtering, sorting | JavaScript arrays | `lib/gallery-filters.js` |
| Public experiences | React and Next.js API routes | `components/reviews/`, `app/api/destinations/[id]/reviews/route.js`, `app/api/reviews/[id]/route.js` |
| Design and mobile layouts | CSS | `app/globals.css` |
| Backend endpoints | Next.js route handlers | `app/api/` |
| MySQL connection pool | JavaScript, mysql2 | `lib/db.js` |
| Input validation | JavaScript | `lib/validation.js` |
| Admin and visitor cookies | Node.js crypto, signed HTTP-only cookies | `lib/auth.js` |
| Database structure | SQL | `sql/schema.sql` |
| Sample destinations | JavaScript / SQL | `data/destinations.js`, `sql/seed.sql` |

**Example flow:** a user clicks Save to My Trips → React sends a PUT request → the API validates the data → MySQL inserts or updates the record → the API returns JSON → React updates the screen.

All SQL values supplied by visitors or admins use parameterized queries. Destination deletion also deletes related travel records through a foreign key with `ON DELETE CASCADE`.

## Database tables

| Table | Purpose | Important fields |
|---|---|---|
| `categories` | Destination groups | `id`, `name` |
| `destinations` | Places and photo information | `id`, `category_id`, `name`, `province`, `region`, `description`, `image_url` |
| `travel_records` | Saved status, date, and notes for a visitor | `id`, `visitor_id`, `destination_id`, `status`, `visited_on`, `notes` |
| `destination_reviews` | Public experiences and optional ratings | `id`, `destination_id`, `visitor_id`, `display_name`, `rating`, `comment` |

```mermaid
erDiagram
  categories ||--o{ destinations : contains
  destinations ||--o{ travel_records : tracks
  destinations ||--o{ destination_reviews : receives
```

A signed cookie identifies each visitor. The records are stored in MySQL, so refreshes keep the data. A different browser or cleared cookies creates a new travel list. This project does not include registered user accounts or cross-device list syncing.

## Public reviews and private notes

Open a destination and scroll to **Reviews & memories**. Enter a display name or nickname, write an experience, optionally choose a star rating, then click **Publish experience**. The name, text, and rating become visible to every visitor of the same site. A blank rating is excluded from the average.

Each browser visitor can publish one post per destination and edit or delete it later. Clearing cookies or switching between `localhost` and `127.0.0.1` changes the browser identity, so use the same address to manage your post. Display names are nicknames, not verified user accounts. Admins can sign in, open a destination, and use **Remove as admin** to moderate a post.

Private notes in My Trips are stored separately and are never copied into public posts. Public reviews are shared through the MySQL database, not local storage. Other visitors must use the same running/deployed site and database; a localhost address is only accessible on that computer until hosting is configured.

## Backend API

| Method | Endpoint | Action | Access |
|---|---|---|---|
| GET | `/api/destinations` | Read destinations and categories | Visitor |
| GET | `/api/destinations/:id` | Read one destination | Visitor |
| POST | `/api/destinations` | Create a destination | Admin |
| PUT | `/api/destinations/:id` | Update a destination | Admin |
| DELETE | `/api/destinations/:id` | Delete a destination | Admin |
| PUT | `/api/trips/:id` | Save status, date, and notes | Current visitor |
| DELETE | `/api/trips/:id` | Remove from current visitor’s list | Current visitor |
| GET | `/api/destinations/:id/reviews` | Read public experiences | Everyone |
| POST | `/api/destinations/:id/reviews` | Publish one experience | Current visitor |
| PUT | `/api/reviews/:id` | Edit an experience | Original visitor |
| DELETE | `/api/reviews/:id` | Remove a public experience | Original visitor or admin |
| POST | `/api/admin/session` | Admin sign-in | Password required |
| GET | `/api/admin/session` | Check admin session | Current session |
| DELETE | `/api/admin/session` | Sign out | Current session |

See `docs/API_EXAMPLES.md` for Postman examples and `docs/PROJECT_GUIDE.md` for a short presentation explanation.

## Photos

The initial photos load from Unsplash, so an internet connection is needed to see them. Each destination includes its photographer and original source link. A local fallback image is shown if a photo cannot load. The Photo Credits page lists the bundled sample collection’s sources; admin-added records show their own credit on the destination detail page.

To use a photo without an external image connection, put a JPG/PNG/WebP file in `public/images`, then set the destination photo URL to `/images/your-photo.jpg`. Use photos you own or have permission to use.

## Build and tests

```powershell
npm test
npm run build
npm start
```

`npm test` checks validation, authentication, and gallery filtering behavior. `npm run build` verifies the Next.js production compilation. The live browser checks in `docs/TEST_CHECKLIST.md` cover search, tracking, and admin operations against your running MySQL database.

## Deploy using Vercel and a hosted MySQL database

Your XAMPP database is local and cannot be reached from Vercel. Use a hosted MySQL-compatible database, such as the TiDB database from your course setup.

1. Create a separate `travel_gallery_tracker` database on your hosted database service. Run `sql/schema.sql` and `sql/seed.sql` there, or use the setup script with hosted credentials.
2. Push this project to a new GitHub repository. `.env.local`, `node_modules`, and `.next` are already excluded by `.gitignore`.
3. Import the repository into Vercel and select the **Next.js** framework preset. Keep the default output directory.
4. Set these environment variables in Vercel: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.
5. Use the TLS settings required by the database provider. For a TLS MySQL service, set `DB_SSL=true`; the app verifies its certificate.
6. Use a strong private admin password and a random session secret of at least 32 characters. You can generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
7. Deploy. If same-origin form checks need an explicit production origin, set `APP_URL` to the full HTTPS site URL with no trailing slash, then redeploy.

Hosting credentials are not included in the repository. Configure them in your local `.env.local` and in Vercel's project environment variables. Never commit the real environment file.

## Troubleshooting

| Problem | What to check |
|---|---|
| Database unavailable / connection refused | Start MySQL in XAMPP. Check `DB_HOST` and `DB_PORT`. |
| Access denied for user | Correct `DB_USER` and `DB_PASSWORD` in `.env.local`. |
| Unknown database / table missing | Run `npm run db:setup`, or import both SQL files. |
| Admin sign-in fails | Use `ADMIN_PASSWORD` from `.env.local`. Restart Next.js after changing environment variables. |
| "Please submit the form from this website" in an older copy | Open `http://localhost:3000/admin` and sign in there. The updated `lib/http.js` fixes Next.js loopback-address normalization while retaining the origin check. |
| Photos are unavailable | Check internet access or use local photos in `public/images`. |
| Port 3000 is busy | Use the alternative Local URL printed by Next.js, or stop the other development server. |
| Cannot find Node.js/npm | Install Node.js, close VS Code, and open it again. |
| Local MySQL works but deployed app fails | A deployed site needs a reachable hosted database, correct credentials, and provider TLS settings. |
