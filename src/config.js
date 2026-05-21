// Export the API base URL from Vite environment variables
// Falls back to an empty string to use relative paths during local development (Vite proxy handles it)
export const API_URL = import.meta.env.VITE_API_URL || '';
