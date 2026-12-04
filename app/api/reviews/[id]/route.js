import { getPool } from '@/lib/db';
import { visitor, isAdmin } from '@/lib/auth';
import { json, readJson, sameOrigin, apiError } from '@/lib/http';
import { positiveId } from '@/lib/validation';
import { validateReview } from '@/lib/reviews';

export const dynamic = 'force-dynamic';

// Only the original browser visitor can change a review's writing or rating.
export async function PUT(request, context) {
  try {
    sameOrigin(request);
    const reviewId = positiveId((await context.params).id, 'review');
    const identity = visitor(request);
    const data = validateReview(await readJson(request));
    const [result] = await getPool().execute(
      `UPDATE destination_reviews SET display_name = ?, rating = ?, comment = ?
       WHERE id = ? AND visitor_id = ?`,
      [data.display_name, data.rating, data.comment, reviewId, identity.id],
    );
    if (!result.affectedRows) {
      return json({ error: 'This review is unavailable or belongs to another visitor.' }, 404);
    }
    return json({ message: 'Your public experience was updated.' });
  } catch (error) {
    return apiError(error);
  }
}

// Authors can remove their own post. Signed-in admins can remove any post.
export async function DELETE(request, context) {
  try {
    sameOrigin(request);
    const reviewId = positiveId((await context.params).id, 'review');
    const identity = visitor(request);
    const admin = isAdmin(request);
    const [result] = await getPool().execute(
      admin
        ? 'DELETE FROM destination_reviews WHERE id = ?'
        : 'DELETE FROM destination_reviews WHERE id = ? AND visitor_id = ?',
      admin ? [reviewId] : [reviewId, identity.id],
    );
    if (!result.affectedRows) {
      return json({ error: 'This review is unavailable or you cannot remove it.' }, 404);
    }
    return json({ message: 'The public post was removed.' });
  } catch (error) {
    return apiError(error);
  }
}
