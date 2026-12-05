import { getPool } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { json, readJson, sameOrigin, apiError } from '@/lib/http';
import { positiveId } from '@/lib/validation';
import { validateDecline } from '@/lib/requests';
export const dynamic = 'force-dynamic';

// Approval happens atomically when the admin saves a complete destination.
export async function PATCH(request, context) {
  try {
    sameOrigin(request);
    const denied = requireAdmin(request);
    if (denied) return denied;
    const id = positiveId((await context.params).id, 'request');
    const note = validateDecline(await readJson(request));
    const [result] = await getPool().execute(
      "UPDATE destination_requests SET status = 'declined', admin_note = ? WHERE id = ? AND status = 'pending'", [note, id],
    );
    if (!result.affectedRows) return json({ error: 'This request has already been reviewed or is unavailable.' }, 409);
    return json({ message: 'Request declined. Your reply is visible to the requester.' });
  } catch (error) { return apiError(error); }
}

