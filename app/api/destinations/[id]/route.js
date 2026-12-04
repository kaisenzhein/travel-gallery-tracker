import { getPool, destinationSelect, serializeDestination } from '@/lib/db';
import { json, apiError, readJson, sameOrigin } from '@/lib/http';
import { visitor, withVisitor, requireAdmin } from '@/lib/auth';
import { positiveId, validateDestination } from '@/lib/validation';
export const dynamic = 'force-dynamic';

// GET /api/destinations/:id: the folder [id] supplies the requested record ID.
export async function GET(request, context) {
  try {
    const id = positiveId((await context.params).id);
    const identity = visitor(request);
    const [rows] = await getPool().execute(`${destinationSelect} WHERE d.id = ?`, [identity.id, id]);
    if (!rows.length) {
      return json({
        error: 'Destination not found.'
      }, 404);
    }
    return withVisitor(json({
      destination: serializeDestination(rows[0])
    }), request, identity);
  } catch (error) {
    return apiError(error);
  }
}
// PUT /api/destinations/:id: replace a place's editable fields (admin only).
export async function PUT(request, context) {
  try {
    sameOrigin(request);
    const denied = requireAdmin(request);
    if (denied) {
      return denied;
    }
    const id = positiveId((await context.params).id);
    const data = validateDestination(await readJson(request));
    const [result] = await getPool().execute(
      `UPDATE destinations
       SET name = ?, province = ?, region = ?, category_id = ?, description = ?,
           image_url = ?, image_credit = ?, image_source = ?, highlights = ?, featured = ?
       WHERE id = ?`,
      [
        data.name, data.province, data.region, data.category_id, data.description,
        data.image_url, data.image_credit, data.image_source,
        JSON.stringify(data.highlights), data.featured, id,
      ],
    );
    if (!result.affectedRows) {
      return json({
        error: 'Destination not found.'
      }, 404);
    }
    return json({
      message: 'Destination updated.'
    });
  } catch (error) {
    return apiError(error);
  }
}
// DELETE /api/destinations/:id: the database also removes linked travel records.
export async function DELETE(request, context) {
  try {
    sameOrigin(request);
    const denied = requireAdmin(request);
    if (denied) {
      return denied;
    }
    const id = positiveId((await context.params).id);
    const [result] = await getPool().execute('DELETE FROM destinations WHERE id=?', [id]);
    if (!result.affectedRows) {
      return json({
        error: 'Destination not found.'
      }, 404);
    }
    return json({
      message: 'Destination deleted.'
    });
  } catch (error) {
    return apiError(error);
  }
}
