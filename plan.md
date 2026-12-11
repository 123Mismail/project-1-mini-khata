# plan.md: HOW we will build it

## Files
(What does each file do?)
- `index.html`: the page. Holds the layout, the styles, and the script tags that load `logic.js` and then `ui.js`. It has no rules in it. It only shows the message or the updated list.
- `logic.js`: all the rules (R1 to R6). It only works on data and never touches the page or the browser storage. This keeps every rule easy to test.
- `ui.js`: the buttons, the message bar, the redraw, and saving/loading the data in the browser's `localStorage` (R7). If nothing is saved yet, or the saved data is broken, it starts with an empty khata instead of crashing.
- `tests/khata.test.js`: automatic tests for `logic.js` (and `ui.js` load/save with a fake `localStorage`), run with `node --test`.
- `tests.js`, `tests.html`, `test-tool.js`: the given tests T1 to T8 and their harness. These are never changed.

## Data
(What do we save, and what does it look like?)
- One saved value in `localStorage`, under the key `minikhata.v1`, written as JSON.
- Shape:
  ```
  {
    "nextId": 3,
    "customers": [
      { "id": 1, "name": "Ahmed", "phone": "03001234567", "limit": 5000 }
    ],
    "transactions": [
      { "id": 2, "customerId": 1, "type": "udhaar",  "amount": 3000, "date": "2026-12-01" },
      { "id": 3, "customerId": 1, "type": "payment", "amount": 1000, "date": "2026-12-02" }
    ]
  }
  ```
- All money is whole rupees (integers). No decimals anywhere.
- The balance is NOT saved. It is worked out every time from the transactions: all udhaar minus all payments, for that one customer (R3). So it can never drift out of step.
- Phone numbers are saved in one clean form, so `0300-1234567` and `+92 300 1234567` are seen as the same number (both become `03001234567`). Short test numbers such as `0300-1` are also accepted.
- Dates are stored with each entry as given (for example `2026-12-09`). Version 1 does not check that a date is a real calendar date.
- Nothing is ever edited or deleted. We only add.

## Functions
(Which function follows which rule?)
- `createKhata(savedData)`: builds the one khata object the page uses. It holds the data and returns the functions below. `savedData` is optional; empty, missing or wrong-shape data starts an empty khata.
- `parseAmount(text)`: **R2**. Accepts only digits, whole rupees, more than 0. Refuses empty, 0, negative, decimals, letters and commas.
- `normalizePhone(text)`: **R1**. Removes spaces and dashes, turns `+92…` into `0…`, adds a leading `0` when it is missing, and refuses a phone with no digits.
- `addCustomer({ name, phone, limit })`: **R1**. Refuses a missing or blank name, a bad phone, a limit that is not a whole number above 0 (numbers or text), and a phone that already belongs to another customer.
- `getBalance(phone)`: **R3**. Udhaar minus payments for that customer only. A phone that belongs to no customer gives 0.
- `addUdhaar(phone, amount, date)`: **R2 and R4**. Refuses an unknown phone, checks the amount, then refuses if balance + amount is above the limit. Exactly at the limit is allowed.
- `addPayment(phone, amount, date)`: **R2 and R5**. Refuses an unknown phone, checks the amount, then refuses if it is more than the balance. Paying the full balance is allowed.
- `getData()`: returns a copy of the data to save.
- `load()` and `save(state)` in `ui.js`: **R7**.
- **R6** (refusal changes nothing): every "add" function returns either `{ ok: true }` or `{ ok: false, error: "clear message" }`. It checks everything first and changes the data only when all checks pass. The page saves and redraws only when `ok` is true. On a refusal it shows the message and touches nothing.
- Messages say the real problem with the real numbers, for example: "Payment of Rs 3,000 is more than the balance of Rs 2,500."

## How we will test
- Automatic tests on `logic.js` (one or more per rule):
  - **R1:** valid customer is added. Empty name, spaces-only name, bad phone, limit of 0 / -5 / 50.5 are refused. Same phone in a different format is refused. Same name with a different phone is allowed.
  - **R2:** amounts `0`, `-5`, `50.5`, `abc`, empty and `1,000` are refused.
  - **R3:** two customers with different udhaar and payments keep separate balances.
  - **R4:** limit 5,000 and balance 4,000: udhaar 1,000 is allowed (exactly at the limit), then 1 more rupee is refused.
  - **R5:** payment equal to the balance is allowed. One rupee more is refused. Any payment on a zero balance is refused.
  - **R6:** after every refusal, the saved data is exactly the same as before, and an error message is returned.
  - **R7:** save then load gives back identical data. Empty or broken saved data loads as an empty khata. A failed save returns a message.
- Manual check in the browser (on a phone-size screen):
  - Add three customers, do udhaar and payments, check each balance.
  - Trigger every refusal and read the message.
  - Refresh after a refusal, and nothing has changed.
  - Refresh after a success, and everything is still there.
- Done when all automatic tests pass and the manual check is complete.
