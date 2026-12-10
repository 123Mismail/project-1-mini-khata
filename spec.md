# spec.md: WHAT we are building

Source: `client-brief.md` (Mini Khata). Rule numbers R1–R7 are the same as in the brief.

## Goal

A small shop owner in Karachi currently writes udhaar (credit given to customers) in a paper khata and makes mistakes. This app replaces that paper record with a simple page that shows, for every customer, who owes the shop how much.

It solves this by:

- Keeping a separate balance for each customer.
- Allowing udhaar only up to that customer's limit.
- Allowing a payment only up to the amount the customer actually owes.
- Showing a clear message when an entry is refused, instead of silently recording a mistake.
- Keeping the data after the page is refreshed.

## Features

- F1 — Add a customer: name, phone number, and udhaar limit.
- F2 — Add udhaar: record credit given to a customer, with an amount and a date.
- F3 — Receive a payment: record a payment from a customer, with an amount and a date.
- F4 — Show every customer with their balance: the list shows each customer and how much they currently owe. A customer with no udhaar yet, or who has paid in full, shows a balance of 0.
- F5 — Refusal messages: when an entry is refused under R1–R6, the page shows a clear message explaining why, and nothing changes (R6).
- F6 — Persistence: all customers and entries are still there after refreshing the page (R7).

Dates on udhaar/payment entries look like `2026-12-09` (YYYY-MM-DD).

Example flow: Ahmed (phone `0300-1`, limit Rs 5,000) is added. Udhaar of Rs 1,500 makes his balance Rs 1,500. A payment of Rs 500 then makes his balance Rs 1,000.

## Rules

- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0).
  - All three are required; a missing or empty name or phone cannot be added.
  - The limit must be a whole number of rupees greater than 0 (so 0, a negative limit, or a fractional limit is refused).
  - No two customers can have the same phone number. A second customer with an existing phone number is refused, whatever name or limit is given for them.
  - Only the phone number must be unique: two customers with the same name but different phone numbers are different customers.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
  - An amount of 0, a negative amount, or a fractional amount is refused, for both udhaar and payment.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
  - A new customer's balance is 0.
  - One customer's udhaar or payment never changes another customer's balance.
  - Because of R5, a balance can never go below 0.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
  - Example: with a Rs 5,000 limit and a balance of Rs 4,000, udhaar of Rs 1,000 is accepted (balance becomes exactly Rs 5,000), but udhaar of Rs 1,001 is refused.
  - The balance before the new udhaar is what counts: a payment that lowers the balance frees up limit again, so further udhaar up to the limit is then allowed.
- R5: A payment cannot be more than the balance.
  - A payment exactly equal to the balance is allowed and brings the balance to 0.
  - Example: with a balance of Rs 1,000, a payment of Rs 1,001 is refused; a payment of Rs 1,000 is accepted.
- R6: If something is refused, nothing changes and the page shows a clear message.
  - "Nothing changes" means: no customer is added, no udhaar or payment is recorded, and no balance moves.
  - The message must say what was refused and why (for example, that the amount would go over the limit, or that the phone number is already in use).
- R7: The data is still there after refreshing the page.
  - Customers, their limits, and their udhaar/payment entries survive a refresh, so every balance is the same before and after.

## Edge cases

- Duplicate phone (R1): adding "Sara" with a phone number that already belongs to "Ahmed" is refused; the existing customer is unchanged.
- Bad limit (R1): a limit of 0, a negative limit, or a fractional limit (for example 500.5) is refused; no customer is added.
- Blank name or phone (R1): an empty name or phone is refused; no customer is added.
- Bad amounts (R2): udhaar or payment of 0 or a negative amount is refused and the balance stays the same (for example, udhaar of 0 and of -100 both leave the balance at 0). Fractional amounts are also refused because amounts are whole rupees.
- Exactly at the limit (R4): udhaar that takes the balance exactly to the limit is accepted; Rs 1 more is refused and the balance does not move.
- Payment too big (R5): a payment larger than the balance is refused and the balance does not move, even by Rs 1.
- Payment with nothing owed (R5, R3): if a customer's balance is 0, any payment (which must be more than 0 under R2) is refused, because it would be more than the balance.
- Paying in full (R5): a payment exactly equal to the balance is accepted and the balance becomes 0.
- Unknown customer: udhaar or a payment for a phone number that belongs to no customer cannot be recorded against anyone, so it is refused and nothing changes. Balances are per customer (R3), so an entry must belong to an existing customer.
- Separate balances (R3): udhaar of Rs 700 for one customer and Rs 200 for another leaves their balances at 700 and 200 respectively; neither affects the other.
- Refresh (R7): after adding customers, udhaar, and payments, refreshing the page shows the same customers with the same balances.

## Not included

From the brief:

- Login (no accounts, no passwords).
- Online payment (payments are only recorded when money is received; the app itself takes no money).
- SMS (no messages sent to customers).

Also not in version 1, because they are not in the brief's features: editing or deleting customers or entries, transaction history/reports, reminders, and multi-device or online sync. Nothing beyond F1–F6 above will be built in this version.

## Unclear in the brief (to confirm, not guessed)

These points are not decided by the brief. They are listed here so they can be asked about before `plan.md` is written, instead of being guessed:

- Phone format: is any non-empty phone number acceptable, or must it follow a pattern (length, digits, country code)? Are `0300-1`, `0300 1`, and `0300-1 ` with different spacing the same number or different numbers?
- Name handling: are leading/trailing spaces in a name removed before saving?
- Dates: is a date required for every udhaar/payment, and what happens if the date is missing or is not a real calendar date?
- Correction of mistakes: the owner makes mistakes on paper, but the brief gives no way to edit or delete a wrong entry. Is recording a compensating entry the intended fix, or is this needed in version 1?
- Display details: in what order are customers shown, and should the page also show each customer's limit or a total owed by everyone? The brief only requires every customer with their balance.

## Change log

- Version 1 (2026-12-10): first version, written from `client-brief.md`.
