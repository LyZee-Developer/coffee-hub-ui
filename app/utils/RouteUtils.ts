/**
 * App routes that more than one file needs (pages and the route guard), so a path is changed in one place.
 */

/**
 * Where a successful sign-in goes: Home (owner's choice 2026-12-21). Every role may open it, and it works
 * without a current branch (choosing a branch is not available while sign-in security is paused).
 */
export const AFTER_LOGIN_PATH = '/'

/** Where the route guard sends a person who opens a page they have no permission for. */
export const NO_ACCESS_PATH = '/no-access'
