# Verification record

Updated for public Reviews & memories on **4 December 2026 (Thailand time)**.

## Passed

- Next.js production build: compilation, page generation, and API route compilation completed successfully.
- Automated tests: 29 passed, including review validation, optional ratings, public response privacy, author/admin permissions, destination validation, visit dates, sessions, signed cookies, same-origin checks, and gallery filtering.
- An isolated MariaDB upgrade test applied the new schema to an existing database. Existing destinations and private notes remained intact; no private note became a public review.
- Review database checks passed: public reads across two visitors, averages excluding unrated posts, unique posts, owner-scoped edits/deletes, rejecting another visitor's changes, admin deletion, and cascade deletion with the destination.
- Twelve requests to the actual compiled API handlers passed using a controlled database adapter: publish/read/update/delete, forged author fields, duplicate posts, invalid ratings, author ownership, admin moderation, missing destinations, and cross-origin rejection. Real SQL behavior was checked separately with MariaDB as described above.
- Reproduced the sign-in failure: NextRequest normalizes 127.0.0.1 to localhost while the browser Origin remains 127.0.0.1. The origin check now uses the actual Host header and port. Regression tests cover IPv4, localhost, IPv6, wrong ports and schemes, foreign origins, forwarded-host spoofing, and an explicit APP_URL.
- User screenshot confirmed successful local startup and database setup with eight destinations on 4 December. A full live browser CRUD check has not been completed by the assistant.
- The final Next.js production build passed after clearing its generated cache. All page and API routes compiled successfully.
- CSS formatting preserved the parsed selectors, declarations, values, nesting, and rule order.
- Isolated MariaDB 10.11 schema test: schema creation and all eight Thailand seed records loaded successfully.
- Database operations: destination insertion and update, unique visitor/destination constraint, Want to Visit → Visited update, and deletion with foreign-key cascade all passed.
- The sample destination collection remained intact after test data was removed.
- Package lock contains registry integrity metadata for its dependency packages.

## Not verified here

- A live browser session against the updated app and MySQL has not been completed. Earlier execution attempts returned EACCES for local connections and browser control was unavailable. Check the new public-post flows using the two-browser steps in TEST_CHECKLIST.md after updating the running copy.
- Opening the project in VS Code from this session returned EPERM. The included `TravelGalleryTracker.code-workspace` file can be opened directly on the user's computer.
- The TiDB database was created on 5 December 2026 (Thailand time). Migration checks confirmed four categories, eight destinations, four tables, three foreign keys, and valid highlight JSON for all eight destinations. The user confirmed that the local gallery loads with its TiDB connection settings. Vercel deployment is the next step.
- All eight external photo URLs have source credits, but full image rendering in the finished app has not been visually checked here.

Follow `docs/TEST_CHECKLIST.md` after launching with local MySQL or TiDB. Passing build and automated checks do not replace live browser testing.
