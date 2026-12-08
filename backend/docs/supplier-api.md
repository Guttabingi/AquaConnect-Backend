# AquaConnect Supplier API

Sign-up, verification and admin review. Draft, last updated 7 December 2026.

Base URL (live): https://aquaconnect-backend-cy49.onrender.com
Base URL (local): http://localhost:3000
Supplier sign-up and verification are available on the live server once they are merged and deployed.

All ids are UUIDs.
All requests except register, resend-verification, verify-email and login need the header:
Authorization: Bearer <token>
Send JSON, except the verification submit, which is multipart form-data.

## 1. Accounts

POST /api/auth/supplier/register (public)
Body: full_name, email, phone, password (at least 8 characters)
201 account created. No token is returned.
400 validation failed, returns a list of errors
409 email or phone already registered

After registering, the supplier must verify the email:
POST /api/auth/resend-verification  body: email
POST /api/auth/verify-email  body: email, code (6 digits, valid 10 minutes)
Login is refused until the email is verified.

POST /api/auth/login
Body: email, password
200 returns user and token (valid 1 hour)
403 email not verified, or account deactivated

Admin accounts are never created through the API. Run node scripts/createAdmin.js once, using ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD from the .env file.

## 2. Supplier profile (existing team routes, role: supplier)

POST /api/suppliers/profile
Body: business_name (required), business_description, business_phone, business_email

## 3. Supplier verification (role: supplier)

POST /api/suppliers/me/verification
Form-data fields:
- water_source (required)
- business_registration_no
- nafdac_registration_no
- water_source_details
- vehicle_details
- evidence (image file, JPG or PNG, up to 5MB)
201 submitted for review
400 water_source missing, or a wrong file type or size
403 supplier account is suspended
404 supplier profile not created yet
409 already verified, or a submission is already under review

GET /api/suppliers/me/verification
200 returns supplier_status and latest_submission.
The evidence file path is never returned. has_evidence says whether a file exists.

## 4. Admin review (role: admin)

GET /api/admin/suppliers
Optional query: status = pending, verified, rejected or suspended

GET /api/admin/suppliers/pending
Suppliers waiting for review, oldest first

GET /api/admin/suppliers/:id/verification
Supplier details and the latest verification, including nafdac_registration_no

GET /api/admin/suppliers/:id/evidence
Returns the evidence image. Admins only.

PATCH /api/admin/suppliers/:id/verify
Body: status (approved or rejected), notes (required when rejected)
Approved stores the supplier as verified. Rejected stores it as rejected.
200 reviewed
400 invalid status, or notes missing on a rejection
404 no pending verification for that supplier

## 5. Rules

- Only verified suppliers appear in the marketplace and can receive orders.
- Only one pending submission per supplier at a time.
- Evidence images are private and visible to admins only.
- A rejected supplier can submit again.
- Supplier routes always use the logged-in user, never an id sent by the client.

## 6. Statuses

Supplier verification_status: pending, verified, rejected, suspended
Submission status: pending, approved, rejected

## 7. Common errors

401 missing, invalid or expired token
403 wrong role for this route
500 unexpected server error

## 8. Open questions for the team

- Can supplier sign-up reuse the team code that emails the verification code?
- Which values does the supplier_profiles verification_status column allow (rejected, suspended)?
- Evidence images are lost when the Render server redeploys.