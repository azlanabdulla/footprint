export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    // Include credentials so the HTTP-only cookie is sent
    credentials: 'omit', // In Next.js App Router server components we might handle this differently, but for client-side we use 'include'
  });

  // Default to include if not specified, required for cookies cross-origin
  if (options.credentials !== 'omit') {
    (options as any).credentials = 'include';
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'API Error');
  }

  return data;
}
