// Frontend helper: send an HTTP request and return the API's JSON response.
// Database access stays on the server in app/api/ and lib/db.js.
export async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Unable to complete this request.');
  }
  return data;
}
