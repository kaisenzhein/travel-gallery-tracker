# Destination requests and memory photos

Visitors choose **Suggest a place**, enter a Thailand destination and a reason, and see its status in the same browser. The request is visible only to its author and signed-in admins. Admins review requests under **Manage destinations → Destination requests**. **Add to gallery** opens the existing destination form with the suggestion prefilled; the admin supplies a category, photo URL and credits. Saving creates the destination and approves the request in one database transaction. Declining can include a reply. Duplicate requests from the same browser for the same name/province are rejected, with five new suggestions per browser per UTC day.

On a destination page, **Reviews & memories → Memory photos** accepts up to three JPEG, PNG or WebP images, each original up to 10 MB. The browser resizes them to fit a 1200-pixel box and compresses each to at most 300 KB before sending. HEIC must first be converted to JPEG. The server independently decodes and re-encodes each image with Sharp, removes metadata including GPS, and validates dimensions and size. Photos and review text save in a single transaction. Authors can keep, remove or replace their photos while editing; admins can remove the whole public post. Deleting a post removes its photo records via a foreign key.

## Code map

| Responsibility | File |
| --- | --- |
| Visitor form and request history | components/requests/DestinationRequests.js |
| Admin moderation queue | components/admin/RequestQueue.js |
| Request rules | lib/requests.js |
| Requests API | app/api/requests/route.js and app/api/requests/[id]/route.js |
| Atomic approval and destination creation | app/api/destinations/route.js |
| Image picker and previews | components/reviews/MemoryPhotos.js |
| Browser image compression | lib/prepare-photo.js |
| Server image validation and persistence | lib/review-photos.js |
| Public image response | app/api/photos/[id]/route.js |
| Additive database migration | sql/community-upgrade.sql |
| Automated validation tests | tests/community.test.mjs |
| Isolated database/API regression test | scripts/test-community.mjs |

## Storage and privacy

Compressed JPEG bytes live in the TiDB review_photos MEDIUMBLOB column. This deliberately uses the existing database for a small school gallery; no extra upload service, API key, or paid storage account is needed. Public review responses contain only image IDs/URLs, not image bytes or visitor IDs. Images are fetched individually with no-store caching so a deleted photo is not served from our application cache.

This uses the existing signed browser cookie, not registered accounts. Changing browser/device or clearing cookies loses access to the original request history and author controls. The per-browser request quota is a basic safeguard, not protection against determined users who reset cookies. Database image storage and unpaginated review lists are appropriate for this small project; a large public service would need object storage, account-based quotas, moderation and pagination.

## Upgrade order

1. Run the additive migration against the existing TiDB database before the new code is deployed:
   `node --env-file=PATH_TO_YOUR_ENV scripts/migrate-community.mjs`
2. Run `npm test` and `npm run build`.
3. Push the source to GitHub; Vercel builds the update with the existing production variables.
4. Verify the live request workflow and photo upload.

For a fresh local installation, `npm run db:setup` includes the new schema automatically. No existing destinations, trip notes or reviews are removed by the migration.

## Verification (5 December 2026)

- 33 automated unit/validation checks passed.
- 32 integration checks passed against a disposable local MySQL database using a production server: request privacy, duplicate handling, concurrent approval, concurrent daily quota, moderation permissions, public image retrieval, author-only edits, foreign photo rejection, transactional rollback, photo removal, and text-only compatibility.
- Optimized Next.js production compilation and route generation passed. Windows generated-directory permission errors required a temporary alternate build directory, precreated output folders and one build worker for local verification; the deployed Next.js configuration remains unchanged.
- Browser UI interaction has not been verified for this upgrade in this session.
- npm audit also reports existing Next.js/PostCSS dependency advisories; a major framework upgrade was not bundled with these features. User-provided CSS is not processed by this application.

