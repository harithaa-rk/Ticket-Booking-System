import apiClient from '../../../services/apiClient.js';

/**
 * Registers a new user account and establishes an authenticated session cookie.
 */
export async function registerUser({ name, email, password, confirmPassword }) {
  const response = await apiClient.post('/auth/register', {
    name,
    email,
    password,
    confirmPassword,
  });
  return response.data?.data?.user ?? null;
}

/**
 * Authenticates an existing user and sets the HttpOnly JWT session cookie.
 */
export async function loginUser({ email, password }) {
  const response = await apiClient.post('/auth/login', {
    email,
    password,
  });
  return response.data?.data?.user ?? null;
}

/**
 * Retrieves the currently authenticated user from the backend session.
 * Returns null when unauthenticated or when session verification fails.
 */
export async function fetchCurrentUser() {
  try {
    const response = await apiClient.get('/auth/me');
    return response.data?.data?.user ?? null;
  } catch (error) {
    if (error?.response?.status === 401) {
      return null;
    }
    return null;
  }
}

/**
 * Clears the current authentication cookie on the backend.
 */
export async function logoutUser() {
  await apiClient.post('/auth/logout');
}
