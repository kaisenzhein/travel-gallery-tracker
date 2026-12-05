import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { InputError } from './validation.js';
import { MAX_PHOTOS, MAX_PHOTO_BYTES } from './photo-limits.js';

// Decode and re-encode on the server. Never trust a filename or MIME type alone.
export async function prepareReviewPhotos(value) {
  if (value === undefined) return undefined; // Older text-only clients keep existing photos.
  if (!Array.isArray(value) || value.length > MAX_PHOTOS) throw new InputError('Attach up to 3 photos.');
  const ids = new Set();
  const photos = [];
  for (const item of value) {
    if (item && typeof item.id === 'string' && /^[a-f0-9-]{36}$/.test(item.id) && !item.data) {
      if (ids.has(item.id)) throw new InputError('A photo was included twice.');
      ids.add(item.id);
      photos.push({ id: item.id });
      continue;
    }
    if (!item || typeof item.data !== 'string' || item.data.length > 410000 ||
        !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(item.data)) {
      throw new InputError('Choose a JPEG, PNG or WebP photo.');
    }
    const buffer = Buffer.from(item.data.split(',')[1], 'base64');
    if (buffer.length > MAX_PHOTO_BYTES) throw new InputError('A photo is too large. Choose it again to resize it.');
    try {
      const input = sharp(buffer, { limitInputPixels: 16000000, failOn: 'warning' });
      const metadata = await input.metadata();
      if (!['jpeg', 'png', 'webp'].includes(metadata.format) || (metadata.pages || 1) !== 1) throw new Error();
      const data = await input.rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 78 }).toBuffer(); // Removes EXIF, including GPS metadata.
      if (data.length > MAX_PHOTO_BYTES) throw new Error();
      photos.push({ id: randomUUID(), data });
    } catch {
      throw new InputError('A photo could not be read. Choose a smaller JPEG, PNG or WebP photo.');
    }
  }
  return photos;
}

// Called within the same transaction as the review: failed saves leave no orphan photos.
export async function saveReviewPhotos(connection, reviewId, photos) {
  if (photos === undefined) return;
  const [existing] = await connection.execute('SELECT id FROM review_photos WHERE review_id = ?', [reviewId]);
  const owned = new Set(existing.map(photo => photo.id));
  if (photos.some(photo => !photo.data && !owned.has(photo.id))) {
    throw new InputError('A selected photo does not belong to this post.');
  }
  const retained = new Set(photos.filter(photo => !photo.data).map(photo => photo.id));
  for (const photo of existing) {
    if (!retained.has(photo.id)) await connection.execute('DELETE FROM review_photos WHERE id = ? AND review_id = ?', [photo.id, reviewId]);
  }
  for (const photo of photos) {
    if (photo.data) await connection.execute('INSERT INTO review_photos (id, review_id, image_data) VALUES (?, ?, ?)', [photo.id, reviewId, photo.data]);
  }
}

export async function attachReviewPhotos(pool, destinationId, reviews) {
  const [photos] = await pool.execute(
    'SELECT p.id, p.review_id FROM review_photos p JOIN destination_reviews r ON r.id = p.review_id WHERE r.destination_id = ? ORDER BY p.created_at, p.id',
    [destinationId],
  );
  return reviews.map(review => ({ ...review, photos: photos.filter(photo => photo.review_id === review.id)
    .map(photo => ({ id: photo.id, url: `/api/photos/${photo.id}` })) }));
}

