import { getPool, transaction } from '@/lib/db';
import { visitor, withVisitor, isAdmin } from '@/lib/auth';
import { json, readJson, sameOrigin, apiError } from '@/lib/http';
import { positiveId } from '@/lib/validation';
import { validateReview, publicReview } from '@/lib/reviews';
import { prepareReviewPhotos, saveReviewPhotos, attachReviewPhotos } from '@/lib/review-photos';
import { MAX_REVIEW_BODY_BYTES } from '@/lib/photo-limits';

export const dynamic = 'force-dynamic';

// GET is public: every visitor reads the same destination reviews.
export async function GET(request, context) {
  try {
    const destinationId = positiveId((await context.params).id);
    const identity = visitor(request);
    const [destinations] = await getPool().execute('SELECT id FROM destinations WHERE id = ?', [destinationId]);
    if (!destinations.length) return json({ error: 'Destination not found.' }, 404);

    const [rows] = await getPool().execute(
      'SELECT * FROM destination_reviews WHERE destination_id = ? ORDER BY created_at DESC, id DESC',
      [destinationId],
    );
    const admin = isAdmin(request);
    const reviews = await attachReviewPhotos(getPool(), destinationId, rows.map((row) => publicReview(row, identity.id, admin)));
    return withVisitor(json({ reviews }), request, identity);
  } catch (error) {
    return apiError(error);
  }
}

// POST publishes an explicitly submitted review, not the user's private notes.
export async function POST(request, context) {
  try {
    sameOrigin(request);
    const destinationId = positiveId((await context.params).id);
    const identity = visitor(request);
    const body = await readJson(request, MAX_REVIEW_BODY_BYTES);
    const data = validateReview(body);
    const photos = await prepareReviewPhotos(body.photos);
    const [destinations] = await getPool().execute('SELECT id FROM destinations WHERE id = ?', [destinationId]);
    if (!destinations.length) return json({ error: 'Destination not found.' }, 404);

    // The unique key also prevents duplicate posts if Publish is clicked twice.
    const result = await transaction(async connection => {
      const [created] = await connection.execute(
      `INSERT INTO destination_reviews (destination_id, visitor_id, display_name, rating, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [destinationId, identity.id, data.display_name, data.rating, data.comment],
      );
      await saveReviewPhotos(connection, created.insertId, photos);
      return created;
    });
    return withVisitor(json({ id: result.insertId, message: 'Your experience is now public.' }, 201), request, identity);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return json({ error: 'You already shared an experience here. Refresh and use Edit your post.' }, 409);
    }
    return apiError(error);
  }
}
