/**
 * Shared HTTP client for the Coffee Hub API. All API calls go through this.
 * Requests go to the Nuxt server at /api/v1, which proxies them to Spring Boot.
 * `credentials: 'include'` lets the httpOnly auth cookie flow once login exists (Feature 1).
 */
export function useApi() {
  return $fetch.create({
    baseURL: '/api/v1',
    credentials: 'include'
  })
}
