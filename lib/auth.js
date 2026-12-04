import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { json } from './http.js';

// Server-only helpers: the secret and password never go into frontend JavaScript.
function secret() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET.startsWith('replace-this')) {
    throw new Error('Run the environment setup to generate a SESSION_SECRET.');
  }
  return process.env.SESSION_SECRET;
}
// A signature detects changed cookies. It does not encrypt their contents.
function sign(value) {
  return createHmac('sha256', secret()).update(value).digest('hex');
}
function equal(a, b) {
  const left = Buffer.from(a || '');
  const right = Buffer.from(b || '');
  return left.length === right.length && timingSafeEqual(left, right);
}
export function passwordMatches(value) {
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error('Configure ADMIN_PASSWORD (12+ characters).');
  }
  return equal(sign(String(value)), sign(process.env.ADMIN_PASSWORD));
}
export function isAdmin(request) {
  const value = request.cookies.get('travel_admin')?.value || '';
  const [expiry, signature] = value.split('.');
  return Number(expiry) > Date.now() && equal(signature, sign(`admin.${expiry}`));
}
export function requireAdmin(request) {
  return isAdmin(request) ? null : json({
    error: 'Please sign in as admin to manage destinations.'
  }, 401);
}
export function cookieOptions(request, maxAge) {
  const hostname = new URL(request.url).hostname;
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: !['localhost', '127.0.0.1'].includes(hostname),
    path: '/',
    maxAge
  };
}
export function setAdminCookie(response, request) {
  const expiry = Date.now() + 8 * 60 * 60 * 1000;
  response.cookies.set('travel_admin', `${expiry}.${sign(`admin.${expiry}`)}`, cookieOptions(request, 8 * 60 * 60));
}
// This ID identifies a browser's list; it is not a registered user account.
export function visitor(request) {
  const value = request.cookies.get('travel_visitor')?.value || '';
  const [id, signature] = value.split('.');
  if (/^[a-f0-9-]{36}$/.test(id) && equal(signature, sign(`visitor.${id}`))) {
    return {
      id,
      fresh: false
    };
  }
  return {
    id: randomUUID(),
    fresh: true
  };
}
export function withVisitor(response, request, identity) {
  if (identity.fresh) {
    response.cookies.set('travel_visitor', `${identity.id}.${sign(`visitor.${identity.id}`)}`, cookieOptions(request, 60 * 60 * 24 * 365));
  }
  return response;
}
