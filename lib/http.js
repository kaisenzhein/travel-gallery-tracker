import { NextResponse } from 'next/server.js';
import { InputError } from './validation.js';
export function json(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store'
    }
  });
}
export async function readJson(request, maxBytes = 32000) {
  if (Number(request.headers.get('content-length') || 0) > maxBytes) {
    throw new InputError('The form is too large.');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new InputError('Send a valid JSON object.');
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new InputError('The form is too large.');
    }
    chunks.push(Buffer.from(value));
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error();
    }
    return body;
  } catch {
    throw new InputError('Send a valid JSON object.');
  }
}
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  // API clients such as Postman have no Origin. Browser writes must be same-origin.
  if (!origin) return;

  const requestUrl = new URL(request.url);
  // Next.js normalizes loopback URLs to localhost. Host preserves the address
  // actually requested by the browser, including its port (e.g. 127.0.0.1:3000).
  const requestHost = request.headers.get('host') || requestUrl.host;
  const requestOrigin = `${requestUrl.protocol}//${requestHost}`;

  if (origin !== requestOrigin && origin !== process.env.APP_URL) {
    throw new InputError('Please submit the form from this website.');
  }
}
export function apiError(error) {
  if (error instanceof InputError) {
    return json({
      error: error.message
    }, 400);
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return json({
      error: 'This destination or category no longer exists. Refresh and try again.'
    }, 400);
  }
  console.error('Travel API:', error.code || error.message);
  return json({
    error: 'The database is unavailable. Please check MySQL and your database settings, then try again.'
  }, 503);
}
