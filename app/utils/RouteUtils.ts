/**
 * App routes that more than one file needs (pages and the route guard), so a path is changed in one place.
 */

/**
 * Where a successful sign-in goes (owner's choice 2026-12-13). The route guard sends anyone who may not see
 * this page (non-owners) on to `/`, or to `/select-branch` when they have no current branch.
 */
export const AFTER_LOGIN_PATH = '/employees'
