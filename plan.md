# plan.md: HOW we will build it

## Files
(What does each file do?)
- `index.html`: the page. Holds the layout, the styles, and the code that connects buttons to functions. It has no rules in it. It only calls `khata.js`, then shows the message or the updated list.
- `khata.js`: all the rules (R1 to R6). It only works on data and never touches the page or the browser storage. This keeps every rule easy to test.
- `store.js`: saves and loads the data in the browser's `localStorage` (R7). If nothing is saved yet, or the saved data is broken, it starts with an empty khata instead of crashing.
- `tests/khata.test.js`: automatic tests for `khata.js`, run with `node --test`.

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
      { "id": 1, "customerId": 1, "type": "udhaar",  "amount": 3000 },
      { "id": 2, "customerId": 1, "type": "payment", "amount": 1000 }
    ]
  }
  ```
- All money is whole rupees (integers). No decimals anywhere.
- The balance is NOT saved. It is worked out every time from the transactions: all udhaar minus all payments, for that one customer (R3). So it can never drift out of step.
- Phone numbers are saved in one clean form (`03001234567`), so `0300-1234567` and `+92 300 1234567` are seen as the same number.
- Nothing is ever edited or deleted. We only add.

## Functions
(Which function follows which rule?)
- `parseAmount(text)`: **R2**. Accepts only digits, whole rupees, more than 0. Refuses empty, 0, negative, decimals, letters and commas.
- `normalizePhone(text)`: **R1**. Turns any common Pakistani format into `03XXXXXXXXX`, or says it is invalid.
- `addCustomer(state, input)`: **R1**. Refuses a missing or blank name, a bad phone, a limit that is not a whole number above 0, and a phone that already belongs to another customer.
- `balanceOf(state, customerId)`: **R3**. Udhaar minus payments for that customer only.
- `addUdhaar(state, customerId, text)`: **R2 and R4**. Checks the amount, then refuses if balance + amount is above the limit. Exactly at the limit is allowed.
- `receivePayment(state, customerId, text)`: **R2 and R5**. Checks the amount, then refuses if it is more than the balance. Paying the full balance is allowed.
- **R6** (refusal changes nothing): every function above returns either `{ ok: true, state: newState }` or `{ ok: false, error: "clear message" }`. It builds a new state and never changes the old one. The page saves and redraws only when `ok` is true. On a refusal it shows the message and touches nothing.
- `load()` and `save(state)` in `store.js`: **R7**.
- Messages say the real problem with the real numbers, for example: "Payment of Rs 3,000 is more than the balance of Rs 2,500."

## How we will test
- Automatic tests on `khata.js` (one or more per rule):
  - **R1:** valid customer is added. Empty name, spaces-only name, bad phone, limit of 0 / -5 / 50.5 are refused. Same phone in a different format is refused. Same name with a different phone is allowed.
  - **R2:** amounts `0`, `-5`, `50.5`, `abc`, empty and `1,000` are refused.
  - **R3:** two customers with different udhaar and payments keep separate balances.
  - **R4:** limit 5,000 and balance 4,000: udhaar 1,000 is allowed (exactly at the limit), then 1 more rupee is refused.
  - **R5:** payment equal to the balance is allowed. One rupee more is refused. Any payment on a zero balance is refused.
  - **R6:** after every refusal, the state is exactly the same as before, and an error message is returned.
  - **R7:** save then load gives back identical data. Empty or broken saved data loads as an empty khata.
- Manual check in the browser (on a phone-size screen):
  - Add three customers, do udhaar and payments, check each balance.
  - Trigger every refusal and read the message.
  - Refresh after a refusal, and nothing has changed.
  - Refresh after a success, and everything is still there.
- Done when all automatic tests pass and the manual check is complete.