import { InputError, regions } from './validation.js';

export function validateDestinationRequest(body) {
  const data = {};
  for (const [field, label, min, max] of [
    ['display_name', 'Your name', 2, 60], ['name', 'Destination name', 2, 100],
    ['province', 'Province', 2, 100], ['reason', 'Your suggestion', 20, 2000],
  ]) {
    const value = typeof body[field] === 'string' ? body[field].trim() : '';
    if (value.length < min || value.length > max) throw new InputError(`${label} must be ${min}-${max} characters.`);
    data[field] = value;
  }
  if (!regions.includes(body.region)) throw new InputError('Choose a valid Thai region.');
  return { ...data, region: body.region };
}

export function publicRequest(row) {
  const { id, display_name, name, province, region, reason, status, admin_note, destination_id } = row;
  return { id, display_name, name, province, region, reason, status, admin_note, destination_id,
    submitted_on: String(row.created_at).slice(0, 10) };
}

export function validateDecline(body) {
  if (body.status !== 'declined') throw new InputError('Use Add to gallery to approve a request.');
  const note = typeof body.admin_note === 'string' ? body.admin_note.trim() : '';
  if (note.length > 500) throw new InputError('Your reply must be under 500 characters.');
  return note;
}

