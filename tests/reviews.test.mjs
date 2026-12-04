import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReview, publicReview, reviewPermissions } from '../lib/reviews.js';

test('a public memory can be posted without a rating and is trimmed', () => {
  assert.deepEqual(validateReview({ display_name: '  May  ', comment: '  A peaceful afternoon by the sea.  ' }), {
    display_name: 'May', comment: 'A peaceful afternoon by the sea.', rating: null,
  });
});

test('ratings must be integer numbers from one to five', () => {
  const form = { display_name: 'Traveller', comment: 'A beautiful place to visit.' };
  for (const rating of [1, 2, 3, 4, 5, null]) {
    assert.equal(validateReview({ ...form, rating }).rating, rating);
  }
  for (const rating of [0, 6, -1, 2.5, '5', true, {}, NaN]) {
    assert.throws(() => validateReview({ ...form, rating }));
  }
});

test('blank or excessive names and comments are rejected', () => {
  const form = { display_name: 'Traveller', comment: 'A beautiful place to visit.' };
  for (const display_name of ['', ' ', 'A', 'a'.repeat(61), null, {}]) {
    assert.throws(() => validateReview({ ...form, display_name }));
  }
  for (const comment of ['', '    ', 'Four', 'a'.repeat(2001), null, []]) {
    assert.throws(() => validateReview({ ...form, comment }));
  }
});

test('visitor identity and admin flags from the submitted form are ignored', () => {
  const data = validateReview({
    display_name: 'May', comment: 'A memory worth keeping.', rating: 5,
    visitor_id: 'someone-else', is_admin: true, can_delete: true,
  });
  assert.deepEqual(Object.keys(data).sort(), ['comment', 'display_name', 'rating']);
});

test('review authors can edit; other visitors cannot; admins can delete', () => {
  const review = { visitor_id: 'author' };
  assert.deepEqual(reviewPermissions(review, 'author'), { is_owner: true, can_delete: true });
  assert.deepEqual(reviewPermissions(review, 'other'), { is_owner: false, can_delete: false });
  assert.deepEqual(reviewPermissions(review, 'other', true), { is_owner: false, can_delete: true });
});

test('public responses exclude visitor IDs and private trip notes', () => {
  const row = {
    id: 4, destination_id: 1, display_name: 'May', rating: 5,
    comment: 'A beautiful sunset.', created_at: '2026-12-04 20:00:00',
    visitor_id: 'private-cookie-id', notes: 'Private note never published',
  };
  const result = publicReview(row, 'another-visitor');
  assert.equal(result.comment, row.comment);
  assert.equal(result.posted_on, '2026-12-04');
  assert.equal(result.is_owner, false);
  assert.equal('visitor_id' in result, false);
  assert.equal('notes' in result, false);
  assert.equal(publicReview({ ...row, rating: null }, 'another-visitor').rating, null);
});

test('different visitors receive the same public content but different permissions', () => {
  const row = {
    id: 1, destination_id: 2, display_name: 'May', comment: 'Loved the old city.',
    rating: null, visitor_id: 'author', created_at: '2026-12-04 20:00:00',
  };
  const authorView = publicReview(row, 'author');
  const otherView = publicReview(row, 'other');
  assert.equal(authorView.comment, otherView.comment);
  assert.equal(authorView.display_name, otherView.display_name);
  assert.equal(authorView.is_owner, true);
  assert.equal(otherView.is_owner, false);
});
