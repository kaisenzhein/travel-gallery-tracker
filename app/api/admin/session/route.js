import { json, apiError, readJson, sameOrigin } from '@/lib/http';
import { isAdmin, passwordMatches, setAdminCookie, cookieOptions } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const attempts = new Map();

// GET checks the signed admin cookie; it does not return the password.
export async function GET(request) {
  try {
    return json({
      authenticated: isAdmin(request)
    });
  } catch (error) {
    return apiError(error);
  }
}
// POST signs in. The in-memory attempt limit is suitable for this local demo.
export async function POST(request) {
  try {
    sameOrigin(request);
    const key = request.headers.get('x-forwarded-for')?.split(',')[0] || 'local';
    const previous = attempts.get(key);
    const record = previous && previous.expires > Date.now() ? previous : {
      count: 0,
      expires: Date.now() + 10 * 60 * 1000
    };
    if (record.count >= 8) {
      return json({
        error: 'Too many attempts. Please try again in 10 minutes.'
      }, 429);
    }
    const body = await readJson(request);
    if (!passwordMatches(body.password || '')) {
      record.count++;
      attempts.set(key, record);
      return json({
        error: 'Incorrect admin password.'
      }, 401);
    }
    attempts.delete(key);
    const response = json({
      authenticated: true
    });
    setAdminCookie(response, request);
    return response;
  } catch (error) {
    return apiError(error);
  }
}
// DELETE signs out by expiring the browser's admin cookie.
export async function DELETE(request) {
  try {
    sameOrigin(request);
    const response = json({
      authenticated: false
    });
    response.cookies.set('travel_admin', '', cookieOptions(request, 0));
    return response;
  } catch (error) {
    return apiError(error);
  }
}
