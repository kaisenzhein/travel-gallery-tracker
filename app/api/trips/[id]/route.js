import { getPool } from '@/lib/db';
import { json, apiError, readJson, sameOrigin } from '@/lib/http';
import { visitor, withVisitor } from '@/lib/auth';
import { positiveId, validateTracking } from '@/lib/validation';
export const dynamic = 'force-dynamic';

// PUT /api/trips/:id: create or update the current visitor's saved trip.
export async function PUT(request, context) {
  try {
    sameOrigin(request);
    const id = positiveId((await context.params).id);
    const identity = visitor(request);
    const data = validateTracking(await readJson(request));
    // The unique key prevents duplicate saves. Visitor identity comes only from a signed cookie.
    await getPool().execute(
      `INSERT INTO travel_records (visitor_id, destination_id, status, visited_on, notes)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status), visited_on = VALUES(visited_on), notes = VALUES(notes)`,
      [identity.id, id, data.status, data.visited_on, data.notes],
    );
    return withVisitor(json({
      message: data.status === 'visited' ? 'Marked as visited.' : 'Added to your travel list.',
      ...data
    }), request, identity);
  } catch (error) {
    return apiError(error);
  }
}
// DELETE /api/trips/:id: only remove this visitor's record, not the destination.
export async function DELETE(request, context) {
  try {
    sameOrigin(request);
    const id = positiveId((await context.params).id);
    const identity = visitor(request);
    await getPool().execute('DELETE FROM travel_records WHERE visitor_id=? AND destination_id=?', [identity.id, id]);
    return withVisitor(json({
      message: 'Removed from your travel list.'
    }), request, identity);
  } catch (error) {
    return apiError(error);
  }
}
