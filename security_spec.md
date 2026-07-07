# Security Specification - Elara Luxury Wellness

## Data Invariants
1. **Uniqueness**: Every booking document must be stored under a document ID matching its unique `id` field.
2. **Immutability**: Once a booking is created, critical fields like `id`, `fullName`, `email`, and `paymentMethod` must not be tampered with or modified by clients.
3. **Temporal Integrity**: All submissions and updates should track timestamps cleanly using ISO-8601 strings or request context time.
4. **Secret-Key Authorization**: Customers log in and subscribe to real-time updates via their unique, unguessable `bookingId` and matching `email`.

## The "Dirty Dozen" Threat Payloads
These payloads attempt to exploit access gaps, but will be strictly blocked by our hardened rules:

1. **Spoofed ID (Integrity Bypass)**: Creating a booking document where the document ID does not match the nested `id` field.
2. **Missing Required Field**: Submitting a booking without a `fullName` or `email`.
3. **Ghost Field Injection (Shadow Update)**: Attempting to write an un-approved schema key like `isVerifiedBySystem` on booking creation.
4. **Negative Value / Overflow Attack**: Submitting a gift card value of `-500` or `10000000`.
5. **Unauthorized Status Elevation**: A public user trying to mark their own booking status as `Approved` or `Completed`.
6. **PII Exfiltration**: Publicly scanning/listing all bookings to find other customers' emails and phones.
7. **Junk String ID Poisoning**: Submitting a 2KB junk string as the document ID.
8. **Tampering with Submission Date**: Modifying the original `submissionDate` during a status update.
9. **Malicious Notes Inject**: Injecting HTML/scripts into `customerNotes` or `internalNotes`.
10. **Orphaned Logs Creation**: Appending mock system activity logs directly via client-side code.
11. **Immutability Tamper**: Changing the `paymentMethod` from `crypto` to `apple_gift_card` post-creation.
12. **Wrong Email Match**: Accessing booking `book_xyz` with a non-matching email `hacker@evil.com`.

## Test Runner Architecture
The test runner is simulated via E2E testing which verifies both normal operation and secure rejection of unauthorized requests.
