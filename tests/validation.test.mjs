import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDestination, validateTracking, positiveId } from '../lib/validation.js';
import { destinations } from '../data/destinations.js';
test('all Thailand seed destinations pass form validation', () => {
  for (const d of destinations) {
    assert.equal(validateDestination(d).name, d.name);
  }
});
test('rejects JavaScript image URLs and out-of-scope regions', () => {
  assert.throws(() => validateDestination({
    ...destinations[0],
    image_url: 'javascript:alert(1)'
  }));
  assert.throws(() => validateDestination({
    ...destinations[0],
    region: 'Europe'
  }));
});
test('accepts safe local image paths and strips whitespace', () => {
  assert.equal(validateDestination({
    ...destinations[0],
    name: '  Railay Beach  ',
    image_url: '/images/railay.jpg'
  }).name, 'Railay Beach');
});
test('invalid and fractional destination IDs are rejected', () => {
  for (const id of ['1 OR 1=1', 0, -1, 1.5, 'NaN']) {
    assert.throws(() => positiveId(id));
  }
});
test('wish-list transition clears a previous visit date', () => {
  assert.equal(validateTracking({
    status: 'want_to_visit',
    visited_on: '2026-01-01'
  }).visited_on, null);
});
test('invalid calendar dates and future dates are rejected', () => {
  assert.throws(() => validateTracking({
    status: 'visited',
    visited_on: '2026-02-30'
  }));
  assert.throws(() => validateTracking({
    status: 'visited',
    visited_on: '2099-01-01'
  }));
});
test('valid trip note and date survive validation', () => {
  assert.deepEqual(validateTracking({
    status: 'visited',
    visited_on: '2026-01-10',
    notes: ' Beautiful! '
  }), {
    status: 'visited',
    visited_on: '2026-01-10',
    notes: 'Beautiful!'
  });
});
