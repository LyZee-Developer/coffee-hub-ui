/**
 * The word a person types before "Forgot current password?" lets them set a new one (owner's choice 2026-12-23).
 * It is a speed bump so a password is not reset by accident or too easily. It is NOT a secret and protects
 * nothing: it ships in the browser code, and the reset endpoint (contract 5.4) does not check it.
 * Real protection comes back with sign-in security (contract 5.7, "change your own password").
 */
export const RESET_DEFAULT_PASSWORD = 'Password'
