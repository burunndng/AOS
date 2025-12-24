/**
 * Client-side auth utilities
 * Handles token storage and retrieval for authenticated API calls
 */

export interface AuthData {
  token: string;
  userId: string;
  email: string;
}

/**
 * Get auth token from localStorage
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

/**
 * Get user ID from localStorage
 */
export function getUserId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('userId');
}

/**
 * Get user email from localStorage
 */
export function getUserEmail(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('email');
}

/**
 * Get all auth data
 */
export function getAuthData(): AuthData | null {
  const token = getAuthToken();
  const userId = getUserId();
  const email = getUserEmail();
  
  if (!token || !userId || !email) return null;
  
  return { token, userId, email };
}

/**
 * Save auth data to localStorage
 */
export function saveAuthData(data: AuthData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', data.token);
  localStorage.setItem('userId', data.userId);
  localStorage.setItem('email', data.email);
}

/**
 * Clear auth data from localStorage
 */
export function clearAuthData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('email');
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}

/**
 * Get Authorization headers for API calls
 * Returns headers object with Authorization bearer token if available
 */
export function getAuthHeaders(): HeadersInit {
  const token = getAuthToken();
  if (!token) {
    return {};
  }
  
  return {
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Create fetch options with auth headers
 */
export function createAuthFetchOptions(
  options: RequestInit = {}
): RequestInit {
  const authHeaders = getAuthHeaders();
  
  return {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      ...authHeaders,
    },
  };
}
