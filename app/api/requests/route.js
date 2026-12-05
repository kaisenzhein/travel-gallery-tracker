import { getPool, transaction } from '@/lib/db';
import { visitor, withVisitor, isAdmin } from '@/lib/auth';
import { json, readJson, sameOrigin, apiError } from '@/lib/http';
import { InputError } from '@/lib/validation';
import { validateDestinationRequest, publicRequest } from '@/lib/requests';
export const dynamic = 'force-dynamic';

// Visitors see only their requests. Admins see the moderation queue.
export async function GET(request) {
  try {
    const identity = visitor(request);
    const admin = isAdmin(request);
    const [rows] = await getPool().execute(
      `SELECT * FROM destination_requests ${admin ? '' : 'WHERE visitor_id = ?'} ORDER BY status = 'pending' DESC, created_at DESC LIMIT 200`,
      admin ? [] : [identity.id],
    );
    return withVisitor(json({ requests: rows.map(publicRequest), admin }), request, identity);
  } catch (error) { return apiError(error); }
}

export async function POST(request) {
  try {
    sameOrigin(request);
    const identity = visitor(request);
    const data = validateDestinationRequest(await readJson(request));
    const id = await transaction(async connection => {
      // The no-op update takes an exclusive lock before counting concurrent submissions.
      await connection.execute('INSERT INTO community_limits (visitor_id, request_day) VALUES (?, UTC_DATE()) ON DUPLICATE KEY UPDATE visitor_id = VALUES(visitor_id)', [identity.id]);
      const [allowed] = await connection.execute(
        `UPDATE community_limits SET request_count = IF(request_day = UTC_DATE(), request_count + 1, 1),
         request_day = UTC_DATE() WHERE visitor_id = ? AND (request_day <> UTC_DATE() OR request_count < 5)`, [identity.id],
      );
      if (!allowed.affectedRows) throw new InputError('You can send up to 5 requests per day from this browser.');
      const [existing] = await connection.execute('SELECT id FROM destinations WHERE name = ? AND province = ?', [data.name, data.province]);
      if (existing.length) throw new InputError('This place is already in the gallery. Search for it on Discover.');
      const [result] = await connection.execute(
        'INSERT INTO destination_requests (visitor_id, display_name, name, province, region, reason) VALUES (?, ?, ?, ?, ?, ?)',
        [identity.id, data.display_name, data.name, data.province, data.region, data.reason],
      );
      return result.insertId;
    });
    return withVisitor(json({ id, message: 'Your suggestion was sent to the admin.' }, 201), request, identity);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return json({ error: 'You have already requested this destination. Check its status below.' }, 409);
    return apiError(error);
  }
}

