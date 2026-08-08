export const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  // Use relative URL if NEXT_PUBLIC_API_URL is just a path, or absolute if provided
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'omit', 
  });

  if (options.credentials !== 'omit') {
    (options as any).credentials = 'include';
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'API Error');
  }

  return data;
}
