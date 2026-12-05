// End-to-end API tests against a disposable LOCAL database. Never uses DB_* cloud settings.
import mysql from 'mysql2/promise';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:net';
import assert from 'node:assert/strict';
import { destinations } from '../data/destinations.js';

const database = 'tgt_test_' + randomBytes(6).toString('hex');
const portProbe = createServer();
await new Promise(resolve => portProbe.listen(0, '127.0.0.1', resolve));
const port = portProbe.address().port;
await new Promise(resolve => portProbe.close(resolve));
const origin = 'http://127.0.0.1:' + port;
let db, server;
let log = '';
let checks = 0;
function equal(actual, expected, label) { assert.deepEqual(actual, expected, label); checks++; }

try {
  db = await mysql.createConnection({ host: '127.0.0.1', port: 3306, user: 'root', password: '', multipleStatements: true });
  await db.query('CREATE DATABASE ' + database + ' CHARACTER SET utf8mb4');
  await db.query('USE ' + database);
  const schema = (await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8'))
    .replace(/^CREATE DATABASE[^\n]+\n/m, '').replace(/^USE[^\n]+\n/m, '');
  await db.query(schema);
  const upgrade = await readFile(new URL('../sql/community-upgrade.sql', import.meta.url), 'utf8');
  await db.query(upgrade);
  await db.query(upgrade); // Applying an upgrade twice must preserve data.
  const adminPassword = randomBytes(20).toString('hex');
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: new URL('..', import.meta.url), windowsHide: true,
    env: { ...process.env, DB_HOST: '127.0.0.1', DB_PORT: '3306', DB_USER: 'root', DB_PASSWORD: '',
      DB_NAME: database, DB_SSL: 'false', SESSION_SECRET: randomBytes(32).toString('hex'), ADMIN_PASSWORD: adminPassword, APP_URL: origin },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', data => { log += data.toString(); });
  server.stderr.on('data', data => { log += data.toString(); });
  server.on('error', error => { log += error.message; });
  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) break;
    try { if ((await fetch(origin + '/api/admin/session', { signal: AbortSignal.timeout(1000) })).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, 'Local production server started: ' + log);
  function client() {
    const cookies = new Map();
    return async (path, method = 'GET', body, extraHeaders = {}) => {
      const response = await fetch(origin + path, {
        method, headers: { Origin: origin, 'Content-Type': 'application/json', Cookie: [...cookies].map(([k,v]) => k+'='+v).join('; '), ...extraHeaders },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      for (const cookie of response.headers.getSetCookie()) {
        const pair = cookie.split(';')[0]; const index = pair.indexOf('=');
        cookies.set(pair.slice(0,index), pair.slice(index+1));
      }
      const type = response.headers.get('content-type');
      return { status: response.status, data: type?.includes('application/json') ? await response.json() : Buffer.from(await response.arrayBuffer()), headers: response.headers };
    };
  }
  const admin = client(), author = client(), stranger = client();
  equal((await admin('/api/admin/session', 'POST', { password: adminPassword })).status, 200, 'Admin login');
  const place = { ...destinations[0], name: 'Test beach' };
  const created = await admin('/api/destinations', 'POST', place);
  equal(created.status, 201, 'Create fixture destination');
  const id = created.data.id;
  equal((await author('/api/requests')).status, 200, 'Establish author identity');
  await stranger('/api/requests');
  const suggestion = { display_name: 'Test traveller', name: 'Test waterfall', province: 'Kanchanaburi', region: 'Western', reason: 'A beautiful waterfall worth adding to the Thailand collection.' };
  const request = await author('/api/requests', 'POST', suggestion);
  equal(request.status, 201, 'Create request');
  equal((await stranger('/api/requests')).data.requests.length, 0, 'Requests are private');
  equal((await author('/api/requests', 'POST', suggestion)).status, 409, 'Duplicate request');
  equal((await stranger('/api/requests/' + request.data.id, 'PATCH', { status: 'declined' })).status, 401, 'Admin moderation only');
  const approve = { ...place, name: suggestion.name, province: suggestion.province, region: suggestion.region, request_id: request.data.id };
  const approvals = await Promise.all([admin('/api/destinations', 'POST', approve), admin('/api/destinations', 'POST', approve)]);
  equal(approvals.map(r => r.status).sort(), [201, 400], 'Concurrent approval creates one destination');
  const history = (await author('/api/requests')).data.requests[0];
  equal(history.status, 'approved', 'Requester sees approval');
  assert.ok(history.destination_id); checks++;
  equal('visitor_id' in history, false, 'Private visitor ID hidden');
  const second = await author('/api/requests', 'POST', { ...suggestion, name: 'Another test place' });
  equal((await admin('/api/requests/' + second.data.id, 'PATCH', { status: 'declined', admin_note: 'Not enough details yet.' })).status, 200, 'Decline with reply');
  equal((await author('/api/requests')).data.requests.find(r => r.id === second.data.id).admin_note, 'Not enough details yet.', 'Requester sees reply');
  const attempts = await Promise.all(Array.from({ length: 5 }, (_, n) => author('/api/requests', 'POST', { ...suggestion, name: 'Quota test ' + n })));
  equal(attempts.filter(r => r.status === 201).length, 3, 'Concurrent quota is enforced: ' + JSON.stringify(attempts.map(r => ({ status: r.status, error: r.data.error }))));
  equal((await author('/api/requests', 'POST', { ...suggestion, name: 'Foreign origin' }, { Origin: 'https://unrelated.invalid' })).status, 400, 'Foreign origin rejected');

  const jpeg = await sharp({ create: { width: 80, height: 60, channels: 3, background: '#34634a' } }).jpeg().toBuffer();
  const photo = { data: 'data:image/jpeg;base64,' + jpeg.toString('base64') };
  const review = { display_name: 'Test author', comment: 'A memory with a photo.', rating: 5, photos: [photo, photo, photo] };
  const published = await author('/api/destinations/' + id + '/reviews', 'POST', review);
  equal(published.status, 201, 'Publish memory with three photos');
  const reviewId = published.data.id;
  let publicPost = (await stranger('/api/destinations/' + id + '/reviews')).data.reviews[0];
  equal(publicPost.photos.length, 3, 'Photos visible to other visitors');
  equal(publicPost.is_owner, false, 'Stranger cannot edit');
  const photoUrl = publicPost.photos[0].url;
  const fetched = await stranger(photoUrl);
  equal(fetched.headers.get('content-type'), 'image/jpeg', 'Image is served as JPEG');
  assert.ok(fetched.data.length > 0); checks++;
  equal((await stranger('/api/reviews/' + reviewId, 'PUT', review)).status, 404, 'Foreign edit denied');
  equal((await stranger('/api/reviews/' + reviewId, 'DELETE')).status, 404, 'Foreign delete denied');
  const copied = await stranger('/api/destinations/' + id + '/reviews', 'POST', { ...review, photos: [{ id: publicPost.photos[0].id }] });
  equal(copied.status, 400, 'Cannot claim another review photo');
  equal((await author('/api/destinations/' + id + '/reviews')).data.reviews.length, 1, 'Failed photo save rolls back review');
  equal((await author('/api/reviews/' + reviewId, 'PUT', { ...review, photos: [{ id: publicPost.photos[0].id }] })).status, 200, 'Retain one photo while removing others');
  equal((await stranger('/api/destinations/' + id + '/reviews')).data.reviews[0].photos.length, 1, 'Removed photos disappear');
  equal((await author('/api/reviews/' + reviewId, 'PUT', { ...review, photos: [{ data: 'data:image/jpeg;base64,aGVsbG8=' }] })).status, 400, 'Malformed photo rejected');
  equal((await stranger(photoUrl)).status, 200, 'Failed edit keeps existing image');
  equal((await admin('/api/reviews/' + reviewId, 'DELETE')).status, 200, 'Admin can remove public memory');
  equal((await stranger(photoUrl)).status, 404, 'Photo removed with deleted review');
  equal((await author('/api/destinations/' + id + '/reviews', 'POST', { ...review, photos: [] })).status, 201, 'Text-only posts still work');
  equal((await author('/requests')).status, 200, 'Suggestion page renders');
  console.log('PASS: ' + checks + ' database/API integration checks, including concurrent approval and quotas.');
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await new Promise(resolve => { server.once('exit', resolve); setTimeout(resolve, 3000).unref(); });
  }
  if (db) {
    if (!/^tgt_test_[a-f0-9]{12}$/.test(database)) throw new Error('Refusing unsafe test database cleanup.');
    await db.query('DROP DATABASE IF EXISTS ' + database);
    await db.end();
  }
}

