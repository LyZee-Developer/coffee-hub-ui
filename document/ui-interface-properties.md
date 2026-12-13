# UI interface properties — Employee, Shop (branch), User account

Status: REFERENCE (derived from the code on 2026-12-13; not a new contract).
Sources: `api-contract.md` (Feature 1 and 2, APPROVED), `coffee-hub-api` models/DTOs/requests, `V1`/`V2` migrations, `coffee-hub-ui/app/types/{auth,employee,problem}.ts`, `ui-spec.md`.
If this file and `api-contract.md` disagree, the contract wins.

> **"Branch" = Shop.** The system has no separate branch entity. A business (tenant) owns several **shops**; each shop is one branch. The UI says "Shop".

## 1. Entity map

```
Business (tenant) 1 ──< Shop (branch)
Business          1 ──< Employee >──< Shop      (via employee_shops)
Employee          1 ──  UserAccount            (login of the employee)
```

| Entity (table) | What the UI sees | Never sent to the UI |
|---|---|---|
| Business (`businesses`) | `BusinessSummary` | `createdAt`, `updatedAt` |
| Shop (`shops`) | `ShopSummary` | `businessId`, `active`, `createdAt`, `updatedAt` |
| Employee (`employees`) | `EmployeeSummary`, `EmployeeResponse` | `businessId` |
| EmployeeShop (`employee_shops`) | `EmployeeResponse.shops[]`, request `shopIds[]` | the rows themselves |
| UserAccount (`user_accounts`) | `EmployeeResponse.login` (`EmployeeLogin`) | `id`, `passwordHash`, `failedLoginAttempts`, `passwordChangedAt`, `createdAt`, `updatedAt` |

Common rules: ids are `number`; instants are ISO-8601 UTC `string`s (`"2026-12-13T08:30:00Z"`); nullable fields are `T | null` (always present, never omitted).

## 2. Enums and display labels

| Type | Values | UI label |
|---|---|---|
| `EmployeeRole` | `OWNER`, `MANAGER`, `CASHIER` | Owner, Manager, Cashier (plain text, not a chip) |
| `EmployeeStatus` (list filter only) | `ACTIVE`, `INACTIVE` | Active, Inactive (filter "All statuses") |
| `EmployeeSortField` | `fullName`, `email`, `role`, `createdAt` (+ `,asc`/`,desc`) | Name A-Z (default `fullName,asc`), Name Z-A, Email A-Z, Role, Newest first, Oldest first |

## 3. Shop (branch)

### `ShopSummary` — `app/types/auth.ts`
| Property | TS type | Null | DB column | UI label / use |
|---|---|---|---|---|
| `id` | `number` | no | `shops.id` | value of shop pickers, `shopId` filter, `shopIds[]` |
| `name` | `string` | no | `shops.name` (1–150, unique per business, case-insensitive) | Shop name |

Where it appears:
- `SessionResponse.shops` — the signed-in employee's shops (owner: all **active** shops of the business). Feeds the shop picker and the Shops checkboxes on the employee form.
- `SessionResponse.currentShop` — selected shop, `null` until chosen. Set with `CurrentShopRequest { shopId: number }`.
- `EmployeeResponse.shops` — assigned shops, sorted by name, **inactive shops included** (shown as checked + "Closed" in the edit form); `[]` for an owner (list shows "All shops").

Not available yet: shop `active` flag, shop create/edit endpoints (no shop-management feature yet).

## 4. Employee

### `EmployeeSummary` — `app/types/auth.ts` (session header)
| Property | TS type | Null | UI label |
|---|---|---|---|
| `id` | `number` | no | — |
| `fullName` | `string` | no | name / avatar initials |
| `email` | `string` | no | Email |
| `phone` | `string \| null` | yes | Phone |
| `role` | `EmployeeRole` | no | Role |

### `EmployeeResponse` — `app/types/employee.ts` (list row, detail, result of every write)
| Property | TS type | Null | DB column | UI label / use |
|---|---|---|---|---|
| `id` | `number` | no | `employees.id` | row key, route param |
| `fullName` | `string` | no | `full_name` (150) | Full name; table "Employee" column |
| `email` | `string` | no | `email` (254, unique case-insensitive) | Email; under the name in the table |
| `phone` | `string \| null` | yes | `phone` (32) | Phone (optional) |
| `role` | `EmployeeRole` | no | `role` | Role column |
| `active` | `boolean` | no | `active` | `false` → **Inactive** chip (shown alone) |
| `shops` | `ShopSummary[]` | no | `employee_shops` → `shops` | Shops column: owner "All shops"; 1 → name; 2 → "A, B"; 3+ → "A, B" + "+N" chip |
| `login` | `EmployeeLogin` | no | `user_accounts` | Status column (section 5) |
| `createdAt` | `string` (instant) | no | `created_at` | sort "Newest/Oldest first" |
| `updatedAt` | `string` (instant) | no | `updated_at` | — |

### `PageResponse<T>` — list wrapper
| Property | TS type | Notes |
|---|---|---|
| `content` | `T[]` | rows |
| `page` | `number` | zero-based |
| `size` | `number` | default 20, 1–100 |
| `totalElements` | `number` | count chip |
| `totalPages` | `number` | pagination |

### `EmployeeListQuery` — `GET /api/v1/employees` (mirrored in the page URL)
| Property | TS type | Default | Rules |
|---|---|---|---|
| `page` | `number?` | `0` | ≥ 0 |
| `size` | `number?` | `20` | 1–100 |
| `sort` | `` `${EmployeeSortField},${'asc'\|'desc'}` ``? | `fullName,asc` | ties by id |
| `search` | `string?` | — | trimmed, max 100, contains on name **or** email |
| `role` | `EmployeeRole?` | — | |
| `shopId` | `number?` | — | employees assigned to that shop (owner never matches) |
| `status` | `EmployeeStatus?` | — | filters `active` only |

## 5. User account (login)

### `EmployeeLogin` — `EmployeeResponse.login`
| Property | TS type | Null | DB source | UI (Status column chip, priority order) |
|---|---|---|---|---|
| `enabled` | `boolean` | no | `user_accounts.enabled` | `false` → **Login disabled** (neutral) |
| `locked` | `boolean` | no | computed: `now < locked_until` | `true` → **Locked until HH:mm** (warning); trust the flag, don't recompute |
| `lockedUntil` | `string \| null` | yes | `locked_until` | `null` unless locked; if null while locked → "Locked" |
| `passwordChangeRequired` | `boolean` | no | `must_change_password` | `true` → **Password change pending** (info) |
| `lastLoginAt` | `string \| null` | yes | `last_login_at` | edit slide-over only; `null` = never signed in |

No chip at all → "Active" text with green dot. Order: Inactive (alone) > Login disabled > Locked > Password change pending.

### Session flag
`SessionResponse.passwordChangeRequired: boolean` — while `true` the UI must route to the set-password screen; other API calls return 403 `PASSWORD_CHANGE_REQUIRED`.

## 6. Request bodies (forms)

Text fields are trimmed by the server; passwords never are. "Set" passwords: min 8 characters, max **72 bytes UTF-8** (contract 3.9a). "Checked" passwords: max 128.

### `CreateEmployeeRequest` — `POST /api/v1/employees` (Add employee slide-over)
| Property | TS type | Required | Rules | Field label / control |
|---|---|---|---|---|
| `fullName` | `string` | yes | 1–150 | Full name — `UInput` |
| `email` | `string` | yes | valid email, max 254, unique (409 `EMAIL_TAKEN` on this field) | Email — `UInput type="email"` |
| `phone` | `string \| null` | no | max 32; blank → `null` | Phone (optional) — `UInput type="tel"` |
| `role` | `'MANAGER' \| 'CASHIER'` | yes | no OWNER; no default on add | Role — `URadioGroup` |
| `shopIds` | `number[]` | yes | ≥ 1, each an active shop of the business | Shops — `UCheckboxGroup` from `session.shops` |
| `temporaryPassword` | `string` | yes | 8 chars / 72 bytes | Temporary password — `TemporaryPasswordField` (Generate, Copy) |

→ 201 `EmployeeResponse` (`active: true`, `login.enabled: true`, `login.passwordChangeRequired: true`).

### `UpdateEmployeeRequest` — `PUT /api/v1/employees/{id}` (Edit slide-over)
Same as create **without** `temporaryPassword`; `role: EmployeeRole`. Already-assigned inactive shops may stay. OWNER record: `role` must be `OWNER` and `shopIds` `[]` (else 409 `SELF_CHANGE_NOT_ALLOWED`).

### Account actions (row menu → confirm dialog)
| Action | Endpoint | Body type | Property |
|---|---|---|---|
| Deactivate / Reactivate | `PATCH /employees/{id}/status` | `EmployeeStatusRequest` | `active: boolean` |
| Disable / Enable login | `PATCH /employees/{id}/login-status` | `LoginStatusRequest` | `enabled: boolean` |
| Reset password | `POST /employees/{id}/password-reset` | `PasswordResetRequest` | `temporaryPassword: string` (8 chars / 72 bytes) |
| Unlock account | `POST /employees/{id}/unlock` | none | — |

All return 200 `EmployeeResponse`. Status, login-status and reset on an OWNER record → 409 `SELF_CHANGE_NOT_ALLOWED`.

### Auth forms — `app/types/auth.ts`
| Interface | Property | TS type | Rules | Label |
|---|---|---|---|---|
| `LoginRequest` | `email` | `string` | required, email, max 254 | Email |
| | `password` | `string` | required, max 128 | Password |
| `ChangePasswordRequest` | `currentPassword` | `string` | required, max 128 | Temporary password |
| | `newPassword` | `string` | required, 8 chars / 72 bytes | New password (+ "Confirm new password", UI only) |
| `CurrentShopRequest` | `shopId` | `number` | required, positive, one of `session.shops` | shop picker |

## 7. Errors shown on forms — `Problem` (`app/types/problem.ts`)
| Property | TS type | Use |
|---|---|---|
| `status` | `number` | HTTP status |
| `code` | `ProblemCode` | e.g. `VALIDATION_FAILED`, `EMAIL_TAKEN`, `SELF_CHANGE_NOT_ALLOWED`, `ACCOUNT_LOCKED`, `SHOP_NOT_ALLOWED` |
| `title`, `detail`, `type`, `instance` | `string` | alert text |
| `errors?` | `FieldError[]` (`field`, `message`) | map to `UFormField` errors by `field` name (= request property name above) |
| `lockedUntil?` | `string` | login screen, with `ACCOUNT_LOCKED` |
