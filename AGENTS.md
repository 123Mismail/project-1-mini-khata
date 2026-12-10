# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createKhata(savedData)` returns an object with the functions below. `savedData` is optional.
- `addCustomer({ name, phone, limit })`
- `addUdhaar(phone, amount, date)` (date looks like "2026-12-09")
- `addPayment(phone, amount, date)`
- `getBalance(phone)` returns a number
- `getData()` returns the data to save
- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
Write rules about HOW AI should work, not new features.
Never update the client-brief.md file its only for read.
Always write and run test cases after completing the feature and run that test.
use npm for installing 
