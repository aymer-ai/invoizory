# Invoizory Backend API Documentation

This document serves as the official API Reference for the **Invoizory** backend service.

---

## 🛠 Tech Stack & Setup Summary
- **Language**: TypeScript
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Atlas) / Mongoose
- **Validation**: Zod (Runtime validations)
- **Base URL**: `http://localhost:5001/` (Local development)

---

## 🔒 Authentication

All protected endpoints require authentication.
- **Access Token**: Sent via the HTTP header:
  `Authorization: Bearer <accessToken>`
  (Expires in **15 minutes**)
- **Refresh Token**: Stored in a secure cookie:
  `HttpOnly; Secure; SameSite=Strict`
  (Expires in **7 days**)

---

## 🛑 Standard Error Response Structure

All client errors (4xx) and server errors (5xx) return a standardized JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable reason",
    "details": [] // Optional Zod validation errors or details
  }
}
```

### Common Error Possibilities
- `400 Bad Request`: Validation failure (missing fields, wrong data type, negative prices).
- `401 Unauthorized`: Token missing, expired, or invalid.
- `403 Forbidden`: Trying to access/edit resource belonging to another user.
- `404 Not Found`: Resource or endpoint does not exist.
- `409 Conflict`: Resource already exists (e.g., registering with an email that is already taken).
- `500 Internal Server Error`: Unhandled database error or server crash.

---

## 🗂 API Endpoint Index

### 1. Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register new user account | No |
| `POST` | `/login` | Log in and receive access token + cookie | No |
| `POST` | `/refresh` | Refresh access token using refresh cookie | No |
| `POST` | `/logout` | Log out and clear refresh cookie | Yes |
| `POST` | `/forgot-password` | Send password reset link | No |
| `POST` | `/reset-password` | Set new password with reset token | No |
| `GET` | `/verify-email` | Verify email via query token | No |
| `POST` | `/resend-verification` | Resend verification email | Yes |

### 2. User Management (`/api/v1/users`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/me` | Get active user profile details | Yes |
| `PATCH` | `/profile` | Update profile information | Yes |
| `PUT` | `/change-password` | Update account password | Yes |
| `DELETE` | `/account` | Permanently delete account | Yes |

### 3. Invoice Management (`/api/v1/invoices`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Create a new invoice (Defaults to `draft`) | Yes |
| `GET` | `/` | Retrieve all active invoices | Yes |
| `GET` | `/:id` | Get details of a specific invoice | Yes |
| `PUT` | `/:id` | Update invoice details | Yes |
| `POST` | `/:id/duplicate` | Duplicate an existing invoice | Yes |
| `PATCH` | `/:id/status` | Update status (`draft`, `published`, `archived`) | Yes |
| `GET` | `/:id/pdf` | Download invoice PDF | Yes |
| `DELETE` | `/:id` | Move invoice to Trash (Soft delete) | Yes |
| `GET` | `/trash` | Retrieve list of soft-deleted invoices | Yes |
| `PATCH` | `/:id/restore` | Restore soft-deleted invoice | Yes |
| `DELETE` | `/:id/permanent` | Permanently delete invoice | Yes |

### 4. Contact & Support (`/api/v1/contact`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Submit a support contact form | No |

### 5. System Health (`/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Server health check | No |
| `GET` | `/ready` | Database connection status readiness check | No |

---

## ⚡ Invoice State Transition Scenarios

The status and existence of an invoice flow through specific stages depending on client actions:

### Scenario A: Create & Approve (Draft ➡️ Published ➡️ Archived)
1. **Creation**:
   - Client sends `POST /api/v1/invoices`.
   - **Response Code**: `201 Created`
   - **Database Status**: `status: "draft"`, `isDeleted: false`
2. **Approval (Publishing)**:
   - Client sends `PATCH /api/v1/invoices/:id/status` with body `{"status": "published"}`.
   - **Response Code**: `200 OK`
   - **Database Status**: `status: "published"`, `isDeleted: false`
3. **Archiving**:
   - Client sends `PATCH /api/v1/invoices/:id/status` with body `{"status": "archived"}`.
   - **Response Code**: `200 OK`
   - **Database Status**: `status: "archived"`, `isDeleted: false`

### Scenario B: Change (Modify Details)
- Client sends `PUT /api/v1/invoices/:id` with updated payload.
- **Constraint**: Cannot modify `invoiceNumber` or `userId`.
- **Response Code**: `200 OK`
- **Error Possibility (400)**: If validation fails (e.g., quantity <= 0, unitPrice < 0, or missing clientName).
- **Error Possibility (403)**: If the invoice belongs to another user.

### Scenario C: Discard (Soft Delete ➡️ Restore OR Permanent Delete)
1. **Discard (Trash)**:
   - Client sends `DELETE /api/v1/invoices/:id`.
   - **Response Code**: `200 OK`
   - **Database Status**: `isDeleted: true`, `deletedAt: <CurrentDate>` (Note: Mongoose TTL index automatically removes this record after 30 days of `deletedAt`).
2. **Option 1: Restore**:
   - Client sends `PATCH /api/v1/invoices/:id/restore`.
   - **Response Code**: `200 OK`
   - **Database Status**: `isDeleted: false`, `deletedAt: null`
3. **Option 2: Permanent Purge**:
   - Client sends `DELETE /api/v1/invoices/:id/permanent`.
   - **Response Code**: `200 OK`
   - **Database Status**: Record is permanently removed from the database collection.

---

## ⚠️ Documentation Maintenance Rule (Mandatory)

> [!IMPORTANT]
> **API Sync Maintenance Rule:**
> Every time a developer or AI assistant updates, adds, or deletes an Express route (`c:\Users\Lapnotek\Invoizory\backend\src\modules\**\*.routes.ts`) or changes a Zod request schema validation (`*.schema.ts`), they **MUST** perform the following tasks before completing the implementation:
> 1. Update this `api_documentation.md` file to reflect the routing, parameters, status codes, and error possibilities.
> 2. Sync the Postman Collection in the Cloud workspace using the `postman-mcp-server` to keep it updated with the local schema templates.
