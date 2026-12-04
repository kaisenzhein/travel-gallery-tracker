export const regions = ['Central', 'Northern', 'Northeastern', 'Eastern', 'Southern', 'Western'];
export class InputError extends Error {}
export function positiveId(value, label = 'destination') {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new InputError(`A valid ${label} ID is required.`);
  }
  return id;
}
function cleanString(value, label, min, max) {
  if (typeof value !== 'string') {
    throw new InputError(`${label} is required.`);
  }
  const result = value.trim();
  if (result.length < min || result.length > max) {
    throw new InputError(`${label} must be ${min}–${max} characters.`);
  }
  return result;
}
export function imagePath(value) {
  const path = cleanString(value, 'Photo', 1, 2000);
  if (/^\/images\/[a-z0-9][a-z0-9._-]*\.(jpg|jpeg|png|webp|svg)$/i.test(path)) {
    return path;
  }
  try {
    const parsed = new URL(path);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) {
      return path;
    }
  } catch {}
  throw new InputError('Use a bundled /images/ filename or an HTTPS photo URL.');
}
// Backend rules for both the create and update destination endpoints.
export function validateDestination(body) {
  const name = cleanString(body.name, 'Destination name', 2, 100);
  const province = cleanString(body.province, 'Province', 2, 100);
  if (!regions.includes(body.region)) {
    throw new InputError('Choose a valid Thai region.');
  }
  const category_id = positiveId(body.category_id);
  const description = cleanString(body.description, 'Description', 20, 2000);
  const image_url = imagePath(body.image_url);
  const image_credit = cleanString(body.image_credit || 'Personal photo', 'Photo credit', 1, 150);
  const image_source = typeof body.image_source === 'string' ? body.image_source.trim() : '';
  if (image_source) {
    try {
      if (new URL(image_source).protocol !== 'https:') {
        throw new Error();
      }
    } catch {
      throw new InputError('Photo source must be an HTTPS link.');
    }
  }
  if (image_source.length > 2000) {
    throw new InputError('Photo source is too long.');
  }
  const highlights = Array.isArray(body.highlights) ? body.highlights.filter(h => typeof h !== 'string' || h.trim() !== '') : [];
  if (highlights.length > 5 || highlights.some(h => typeof h !== 'string' || h.trim().length < 1 || h.length > 120)) {
    throw new InputError('Add up to five highlights, each under 120 characters.');
  }
  return {
    name,
    province,
    region: body.region,
    category_id,
    description,
    image_url,
    image_credit,
    image_source,
    highlights: highlights.map(h => h.trim()),
    featured: body.featured === true ? 1 : 0
  };
}
// A wish-list entry has no visit date; visited dates cannot be in the future.
export function validateTracking(body) {
  if (!['want_to_visit', 'visited'].includes(body.status)) {
    throw new InputError('Choose Want to Visit or Visited.');
  }
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 1000) {
    throw new InputError('Notes must be under 1,000 characters.');
  }
  let visited_on = body.status === 'visited' && body.visited_on ? body.visited_on : null;
  if (visited_on) {
    if (typeof visited_on !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(visited_on)) {
      throw new InputError('Use a valid visit date.');
    }
    const date = new Date(`${visited_on}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== visited_on) {
      throw new InputError('Use a valid visit date.');
    }
    const todayThailand = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
    if (visited_on > todayThailand) {
      throw new InputError('A visited date cannot be in the future.');
    }
  }
  return {
    status: body.status,
    visited_on,
    notes
  };
}
