/** User account (login) types, mirroring docs/features/04-organisation/api-contract-management.md, Phase 5. */

/** Body of POST /employees/{id}/user-account/reset-password (contract 5.4). */
export interface ResetPasswordRequest {
  newPassword: string
}
