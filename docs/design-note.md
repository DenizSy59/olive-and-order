# Olive & Order — design note

## Problem
A customer wants to send back items. The shop must never accept more than was ordered, must
apply a return window the customer cannot fake, and must show where each request is.

## Architecture
UI → Server Action or route handler → Zod → service → repository → Drizzle → PostgreSQL.

**One path, start to finish (start a return):** `ReturnForm` posts FormData to
`startReturn`; Zod checks the shape; `createReturn` opens a transaction, locks the order
row, checks owner, lines, quantities and window from database values; the repository saves
the request, its lines and the first history row; `revalidatePath` refreshes the pages and
the customer is sent to the status page.

**Rendering:** every screen with data is rendered on the server for each request, because it is
private and differs per user. Only the forms are Client Components.

## Tables
`users`, `orders`, `order_lines`, `return_requests`, `return_lines`, `notes`,
`status_history`, `special_decisions`, `settings`, `sessions`.
Added to the SRS list: `sessions` and `users.password_hash` (login),
`return_requests.reason_category` (the monthly report must count something fixed; the free
text is kept in `reason`) and `return_lines.order_id` (see decision 1).

## Key decisions
1. **The database enforces R1.** `return_lines` carries `order_id` and has two composite
   foreign keys, so a line from another order cannot be saved. Rejected: checking only in
   TypeScript, where one bug would save bad data.
2. **Lock the order row while creating a return.** Two simultaneous requests are handled one
   after the other, so they cannot both take the last item. Rejected: check, then insert,
   without a lock.
3. **"Already returned" is calculated, not stored.** A request that was ever rejected is
   skipped, also after it is closed (its status alone no longer says so).
4. **One list of status changes** (`lib/domain/status.ts`), used by both the buttons and the
   server check.
5. **Notes cannot leak:** the customer view is built field by field. The escalation note is
   left out too; the customer sees only the final decision and its reason.

## How data is protected
Every service call checks role and owner. Passwords are hashed with scrypt; the session
cookie is httpOnly and SameSite=Lax; only a hash of the token is stored. Database errors are
logged on the server and replaced by a general message.

## Risks and limits
- No limit on repeated lookup-code or password attempts. Needed before real use.
- The sample lookup codes are easy to guess; real ones must be random.
- Rule R3 as written means one approved special case lets the customer return other items of
  the same order later, also outside the window.
- Pages show "not allowed" as a screen with HTTP 200; the exact status codes come from the API.
- Not deployed. Over HTTPS set `COOKIE_SECURE=true`.
