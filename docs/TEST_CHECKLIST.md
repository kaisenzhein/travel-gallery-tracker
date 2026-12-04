# Live demonstration checks

These are the remaining browser checks to perform with MySQL and Next.js running on your computer. They are not a claim that live browser testing has already passed.

| Check | Expected result |
|---|---|
| Open the homepage | Eight sample destinations, photos, search, region selection, and category buttons appear. |
| Search Krabi | Railay Beach and Phi Phi Islands appear. |
| Filter Northern + Nature | Doi Inthanon appears. |
| Search an unmatched word | A clear empty state and Clear Filters button appear. |
| Open a destination | Photo, description, credit, highlights, and tracking form appear. |
| Save Want to Visit | The destination appears under My Trips. |
| Change to Visited with a past date and note | Status, date, and note remain after refresh. |
| Select a future visited date | The app rejects the date. |
| Remove a saved place | It leaves My Trips but stays in the gallery. |
| Open in a different browser | The gallery remains available and the personal list starts empty. |
| Try incorrect admin password | An error appears and management remains unavailable. |
| Sign in correctly | The destination table and Add Destination button appear. |
| Create and edit a test destination | The gallery shows the new information after refresh. |
| Delete the test destination | Confirmation is required and the test record disappears. |
| Sign out and try an admin API write | The API returns 401. |
| Stop MySQL, then reload | A useful database error and retry action appear. |
| Narrow the browser to mobile width | Cards become a single column and navigation/forms remain usable. |

Run `npm test` for automated validation and authentication tests, and `npm run build` for production compilation.
# Public reviews and memories

- On a destination page, submit a display name and public experience without a rating; verify the post appears and is excluded from the rating average.
- Add a rating with Edit your post; refresh and check that the edited post remains.
- Open the same destination in a different browser or an incognito window, using the exact same site address; verify the public post is visible and that the second visitor cannot edit/delete it.
- Publish a second visitor's experience; verify both are visible and the average uses rated posts only.
- Try blank names, short comments, and oversized comments; verify validation errors.
- Cancel a delete confirmation; verify the post remains. Confirm author deletion and verify removal.
- Sign in as admin in another browser and reload the destination; verify Remove as admin is available, but editing another person's post is not.
- Save a private trip note; verify it does not appear in Reviews & memories or the public reviews API.
- Run setup on an existing database; verify its destinations and saved trips remain and the reviews section starts empty.
