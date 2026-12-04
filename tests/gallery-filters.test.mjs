import test from 'node:test';
import assert from 'node:assert/strict';
import { filterDestinations } from '../lib/gallery-filters.js';

const places = [
  { id: 1, name: 'Railay Beach', province: 'Krabi', description: 'Limestone cliffs', category: 'Beaches', region: 'Southern', featured: true, status: 'want_to_visit' },
  { id: 2, name: 'Chiang Mai', province: 'Chiang Mai', description: 'Temples', category: 'Culture', region: 'Northern', featured: true, status: 'visited' },
  { id: 3, name: 'Phi Phi Islands', province: 'Krabi', description: 'Island scenery', category: 'Beaches', region: 'Southern', featured: false, status: null },
];

test('search ignores case and spaces and combines with category and region', () => {
  assert.deepEqual(filterDestinations(places, {
    search: '  KRABI ', category: 'Beaches', region: 'Southern',
  }).map((place) => place.id), [1, 3]);
  assert.equal(filterDestinations(places, { search: 'Krabi', region: 'Northern' }).length, 0);
  assert.equal(filterDestinations(places, { search: 'limestone' })[0].id, 1);
});

test('My Trips excludes unsaved places and applies the status filter', () => {
  assert.deepEqual(filterDestinations(places, { savedOnly: true }).map((place) => place.id), [1, 2]);
  assert.deepEqual(filterDestinations(places, { savedOnly: true, status: 'visited' }).map((place) => place.id), [2]);
});

test('sort orders change without mutating the original data', () => {
  const originalOrder = places.map((place) => place.id);
  assert.deepEqual(filterDestinations(places, { sort: 'az' }).map((place) => place.id), [2, 3, 1]);
  assert.deepEqual(filterDestinations(places, { sort: 'za' }).map((place) => place.id), [1, 3, 2]);
  assert.deepEqual(places.map((place) => place.id), originalOrder);
});
