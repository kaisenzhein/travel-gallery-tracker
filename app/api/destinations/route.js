import { getPool, destinationSelect, serializeDestination } from '@/lib/db';
import { json, apiError, readJson, sameOrigin } from '@/lib/http';
import { visitor, withVisitor, requireAdmin } from '@/lib/auth';
import { validateDestination } from '@/lib/validation';
export const dynamic = 'force-dynamic';

// GET /api/destinations: gallery data, categories, and this visitor's saved status.
export async function GET(request) {
  try {
    const identity = visitor(request);
    const [rows] = await getPool().execute(`${destinationSelect} ORDER BY d.featured DESC, d.id ASC`, [identity.id]);
    const [categories] = await getPool().query('SELECT id, name FROM categories ORDER BY id');
    return withVisitor(json({
      destinations: rows.map(serializeDestination),
      categories
    }), request, identity);
  } catch (error) {
    return apiError(error);
  }
}
// POST /api/destinations: validate and create a place (admin only).
export async function POST(request) {
  try {
    sameOrigin(request);
    const denied = requireAdmin(request);
    if (denied) {
      return denied;
    }
    const data = validateDestination(await readJson(request));
    // The question marks bind values separately from SQL instructions.
    const [result] = await getPool().execute(
      `INSERT INTO destinations (
        name, province, region, category_id, description,
        image_url, image_credit, image_source, highlights, featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name, data.province, data.region, data.category_id, data.description,
        data.image_url, data.image_credit, data.image_source,
        JSON.stringify(data.highlights), data.featured,
      ],
    );
    return json({
      id: result.insertId,
      message: 'Destination added.'
    }, 201);
  } catch (error) {
    return apiError(error);
  }
}
