import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { NextRequest } from 'next/server.js';
import { isAdmin, passwordMatches, requireAdmin, setAdminCookie, visitor, withVisitor } from '../lib/auth.js';
import { json, readJson, sameOrigin } from '../lib/http.js';
process.env.SESSION_SECRET = 'automated-test-secret-at-least-32-characters-long';
process.env.ADMIN_PASSWORD = 'Test-only-password-2026!';
const makeRequest = (cookie = '', origin = 'http://localhost:3000') => new NextRequest('http://localhost:3000/api/destinations', {
  headers: {
    cookie,
    origin
  }
});
test('admin rejects anonymous requests and incorrect passwords', () => {
  assert.equal(requireAdmin(makeRequest()).status, 401);
  assert.equal(passwordMatches('wrong'), false);
  assert.equal(passwordMatches(process.env.ADMIN_PASSWORD), true);
});
test('issued admin session works, tampered and expired sessions fail', () => {
  const response = json({
    ok: true
  });
  setAdminCookie(response, makeRequest());
  const cookie = response.cookies.get('travel_admin');
  assert.equal(isAdmin(makeRequest(`travel_admin=${cookie.value}`)), true);
  assert.equal(isAdmin(makeRequest(`travel_admin=${cookie.value}tampered`)), false);
  const expired = Date.now() - 1000;
  const signature = createHmac('sha256', process.env.SESSION_SECRET).update(`admin.${expired}`).digest('hex');
  assert.equal(isAdmin(makeRequest(`travel_admin=${expired}.${signature}`)), false);
  const header = response.headers.get('set-cookie');
  assert.match(header, /HttpOnly/i);
  assert.match(header, /SameSite=lax/i);
});
test('visitor identity is stable and cannot be changed by editing the cookie', () => {
  const request = makeRequest();
  const identity = visitor(request);
  const response = withVisitor(json({
    ok: true
  }), request, identity);
  const cookie = response.cookies.get('travel_visitor');
  assert.deepEqual(visitor(makeRequest(`travel_visitor=${cookie.value}`)), {
    id: identity.id,
    fresh: false
  });
  const forged = cookie.value.replace(identity.id, '00000000-0000-0000-0000-000000000000');
  const changed = visitor(makeRequest(`travel_visitor=${forged}`));
  assert.equal(changed.fresh, true);
  assert.notEqual(changed.id, identity.id);
});
test('HTTPS production responses use Secure cookies', () => {
  const request = new NextRequest('https://example.com/api/destinations');
  const response = withVisitor(json({
    ok: true
  }), request, visitor(request));
  assert.match(response.headers.get('set-cookie'), /Secure/i);
});
test('cross-origin form submissions are rejected', () => {
  assert.doesNotThrow(() => sameOrigin(makeRequest()));
  assert.throws(() => sameOrigin(makeRequest('', 'https://unrelated.example')));
});

test('local IPv4 sign-in works after Next.js normalizes the request URL', () => {
  const request = new NextRequest('http://127.0.0.1:3000/api/admin/session', {
    headers: { host: '127.0.0.1:3000', origin: 'http://127.0.0.1:3000' },
  });
  assert.equal(new URL(request.url).hostname, 'localhost');
  assert.doesNotThrow(() => sameOrigin(request));
});

test('localhost and IPv6 work when Origin matches the requested Host', () => {
  for (const host of ['localhost:3000', '[::1]:3000']) {
    const request = new NextRequest(`http://${host}/api/admin/session`, {
      headers: { host, origin: `http://${host}` },
    });
    assert.doesNotThrow(() => sameOrigin(request));
  }
});

test('wrong hosts, ports, and schemes remain rejected', () => {
  for (const origin of [
    'https://unrelated.example',
    'http://127.0.0.1:3001',
    'https://127.0.0.1:3000',
    'http://localhost:3000',
    'null',
  ]) {
    const request = new NextRequest('http://127.0.0.1:3000/api/admin/session', {
      headers: { host: '127.0.0.1:3000', origin },
    });
    assert.throws(() => sameOrigin(request));
  }
});

test('forwarded host does not authorize a foreign origin', () => {
  const request = new NextRequest('http://127.0.0.1:3000/api/admin/session', {
    headers: {
      host: '127.0.0.1:3000',
      origin: 'https://unrelated.example',
      'x-forwarded-host': 'unrelated.example',
    },
  });
  assert.throws(() => sameOrigin(request));
});

test('explicit APP_URL allows the configured deployment origin only', () => {
  const previous = process.env.APP_URL;
  process.env.APP_URL = 'https://travel.example';
  try {
    assert.doesNotThrow(() => sameOrigin(makeRequest('', 'https://travel.example')));
    assert.throws(() => sameOrigin(makeRequest('', 'https://other.example')));
  } finally {
    if (previous === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previous;
  }
});

test('API clients without an Origin header still work', () => {
  const request = new NextRequest('http://127.0.0.1:3000/api/trips/1', {
    headers: { host: '127.0.0.1:3000' },
  });
  assert.doesNotThrow(() => sameOrigin(request));
});
test('JSON bodies must be objects, not null or arrays', async () => {
  for (const payload of [null, [], 'text']) {
    const request = new Request('http://localhost:3000', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    await assert.rejects(readJson(request));
  }
  assert.deepEqual(await readJson(new Request('http://localhost:3000', {
    method: 'POST',
    body: '{"name":"Railay"}'
  })), {
    name: 'Railay'
  });
});
