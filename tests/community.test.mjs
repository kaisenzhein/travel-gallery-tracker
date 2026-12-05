import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { validateDestinationRequest, publicRequest, validateDecline } from '../lib/requests.js';
import { prepareReviewPhotos } from '../lib/review-photos.js';
import { readJson } from '../lib/http.js';

test('requests validate Thai region and ignore forged approval and identity fields', () => {
  const input = { display_name: ' May ', name: ' Erawan Waterfall ', province: ' Kanchanaburi ', region: 'Western', reason: 'A beautiful waterfall surrounded by forest.', visitor_id: 'forged', status: 'approved' };
  const result = validateDestinationRequest(input);
  assert.equal(result.name, 'Erawan Waterfall');
  assert.equal(result.display_name, 'May');
  assert.equal('status' in result, false);
  assert.equal('visitor_id' in result, false);
  for (const change of [{ region: 'Europe' }, { name: '' }, { reason: 'Short' }, { province: 'x'.repeat(101) }]) {
    assert.throws(() => validateDestinationRequest({ ...input, ...change }));
  }
  assert.equal('visitor_id' in publicRequest({ ...input, created_at: '2026-12-05' }), false);
  assert.throws(() => validateDecline({ status: 'approved' }));
  assert.throws(() => validateDecline({ status: 'declined', admin_note: 'a'.repeat(501) }));
});

test('photo decoder rejects fake images, SVG, too many files and oversized encoded input', async () => {
  for (const photos of [null, {}, [{ data: 'data:image/jpeg;base64,aGVsbG8=' }], [{ data: 'data:image/svg+xml;base64,PHN2Zz4=' }], Array(4).fill({}), [{ data: 'a'.repeat(410001) }]]) {
    await assert.rejects(prepareReviewPhotos(photos));
  }
  const id = '11111111-1111-1111-1111-111111111111';
  await assert.rejects(prepareReviewPhotos([{ id }, { id }]));
});

test('photos are decoded, resized and stored without EXIF metadata', async () => {
  const image = await sharp({ create: { width: 1800, height: 1400, channels: 3, background: '#28604c' } })
    .withMetadata({ exif: { IFD0: { Artist: 'Private test metadata' } } }).jpeg().toBuffer();
  const [photo] = await prepareReviewPhotos([{ data: 'data:image/jpeg;base64,' + image.toString('base64') }]);
  const metadata = await sharp(photo.data).metadata();
  assert.equal(metadata.format, 'jpeg');
  assert.ok(metadata.width <= 1200 && metadata.height <= 1200);
  assert.equal(metadata.exif, undefined);
  assert.ok(photo.data.length < 300 * 1024);
});

test('body limits apply even when Content-Length is omitted or forged', async () => {
  for (const headers of [{}, { 'content-length': '1' }]) {
    const request = new Request('http://localhost/test', { method: 'POST', headers, body: JSON.stringify({ content: 'a'.repeat(100) }) });
    await assert.rejects(readJson(request, 40), /too large/);
  }
  assert.deepEqual(await readJson(new Request('http://localhost/test', { method: 'POST', body: '{"ok":true}' })), { ok: true });
});

