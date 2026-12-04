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
export async function readJson(request) {
  if (Number(request.headers.get('content-length') || 0) > 32000) {
    throw new InputError('The form is too large.');
  }
  try {
    const body = await request.json();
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
