# Postman examples

Base URL: `http://127.0.0.1:3000`. Use the JSON body format and the header `Content-Type: application/json`. Keep Postman’s cookie jar enabled.

## 1. Read the gallery

`GET /api/destinations`

The response contains a `destinations` array and a `categories` array. The response also sets your visitor cookie if one does not exist.

## 2. Save a destination

`PUT /api/trips/1`

```json
{"status":"want_to_visit","notes":"Save for my next holiday."}
```

## 3. Mark it visited

`PUT /api/trips/1`

```json
{"status":"visited","visited_on":"2026-01-10","notes":"Beautiful limestone cliffs."}
```

Use a date on or before today. `GET /api/destinations/1` should return the saved status and notes for the same cookie.

## 4. Sign in as admin

`POST /api/admin/session`

```json
{"password":"TravelThailand2026!"}
```

Replace the password if you changed it in `.env.local`. The HTTP-only admin cookie is returned automatically. Admin writes return HTTP 401 without a valid session.

## 5. Add a destination

`POST /api/destinations`

```json
{
  "name":"My Thailand Example",
  "province":"Chiang Mai",
  "region":"Northern",
  "category_id":3,
  "description":"A sample destination created to demonstrate the school project's CRUD feature.",
  "image_url":"/images/photo-unavailable.svg",
  "image_credit":"School demonstration",
  "image_source":"",
  "highlights":["An example for the presentation"],
  "featured":false
}
```

The response returns the new `id`. Use that returned ID for update and delete; do not assume a particular number.

## 6. Update and delete

Send `PUT /api/destinations/{returned_id}` with the complete destination JSON and your changes. Then send `DELETE /api/destinations/{returned_id}` to remove that test destination and its related travel records.

To remove a place only from your personal travel list, use `DELETE /api/trips/1`.

## Public reviews and memories

`GET /api/destinations/1/reviews` returns public posts for Railay Beach, including `is_owner` and `can_delete` flags for the current cookie. It does not expose visitor IDs or private notes.

`POST /api/destinations/1/reviews` publishes an experience:

```json
{
  "display_name": "May",
  "rating": 5,
  "comment": "The sunset by the limestone cliffs was the highlight of my trip."
}
```

Use `"rating": null` to share writing without stars. Save the returned review `id`. Send a complete review body with PUT to `/api/reviews/{id}` to edit it, or DELETE to remove it. The original visitor cookie is required for edits. A signed-in admin can delete another visitor's post.

Use a separate cookie jar or browser to check that another visitor can read the post but cannot edit or delete it. A second POST for the same visitor and destination returns 409; use PUT to update the existing post.

## Status codes

| Code | Meaning |
|---|---|
| 200 | Read/update/delete/sign-in succeeded |
| 201 | Destination created |
| 400 | Invalid submitted data |
| 401 | Admin sign-in required or password incorrect |
| 404 | Destination does not exist |
| 409 | This visitor already has a review for this destination |
| 429 | Too many admin sign-in attempts |
| 503 | Database or server configuration unavailable |
