import { getPool } from '@/lib/db';
import { json, apiError } from '@/lib/http';
export const dynamic = 'force-dynamic';

export async function GET(request, context) {
  try {
    const { id } = await context.params;
    if (!/^[a-f0-9-]{36}$/.test(id)) return json({ error: 'Photo not found.' }, 404);
    const [rows] = await getPool().execute('SELECT image_data FROM review_photos WHERE id = ?', [id]);
    if (!rows.length) return json({ error: 'Photo not found.' }, 404);
    return new Response(new Uint8Array(rows[0].image_data), {
      headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store', 'Content-Disposition': 'inline' },
    });
  } catch (error) { return apiError(error); }
}

