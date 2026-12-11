const { parseAmount, normalizePhone, createKhata } = require('../logic.js');

function test(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (e) {
    console.error(`FAIL: ${name} - ${e.message}`);
    process.exitCode = 1;
  }
}

function equal(got, expected, what) {
  if (got !== expected) throw new Error((what || "Result") + ": expected " + expected + ", got " + got);
}

function accepted(result, what) {
  if (!result || result.ok !== true) throw new Error((what || "Action") + " should be accepted" + (result && result.error ? " (" + result.error + ")" : ""));
}

function refused(result, what) {
  if (!result || result.ok !== false) throw new Error((what || "Action") + " should be refused");
  if (!result.error) throw new Error((what || "Action") + " should give a clear error message");
}

const errorMsg = "Enter whole rupees above 0, with no commas or decimals.";

test("parseAmount accepts '500'", () => {
  const r = parseAmount("500");
  accepted(r, "parseAmount('500')");
  equal(r.value, 500, "value");
});

test("parseAmount refuses empty string", () => {
  const r = parseAmount("");
  refused(r, "parseAmount('')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses '0'", () => {
  const r = parseAmount("0");
  refused(r, "parseAmount('0')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses '-5'", () => {
  const r = parseAmount("-5");
  refused(r, "parseAmount('-5')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses '50.5'", () => {
  const r = parseAmount("50.5");
  refused(r, "parseAmount('50.5')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses 'abc'", () => {
  const r = parseAmount("abc");
  refused(r, "parseAmount('abc')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses '1,000'", () => {
  const r = parseAmount("1,000");
  refused(r, "parseAmount('1,000')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses '500.0'", () => {
  const r = parseAmount("500.0");
  refused(r, "parseAmount('500.0')");
  equal(r.error, errorMsg, "error message");
});

// Task 2 (R1): normalizePhone and addCustomer

test("normalizePhone turns '+92 300 1234567' into '03001234567'", () => {
  const r = normalizePhone("+92 300 1234567");
  accepted(r, "normalizePhone('+92 300 1234567')");
  equal(r.value, "03001234567", "phone");
});

test("normalizePhone turns '0300-1234567' into '03001234567'", () => {
  const r = normalizePhone("0300-1234567");
  accepted(r, "normalizePhone('0300-1234567')");
  equal(r.value, "03001234567", "phone");
});

test("normalizePhone adds a missing leading 0", () => {
  const r = normalizePhone("3001234567");
  accepted(r, "normalizePhone('3001234567')");
  equal(r.value, "03001234567", "phone");
});

test("normalizePhone refuses a phone with no digits", () => {
  refused(normalizePhone("abc"), "normalizePhone('abc')");
  refused(normalizePhone("   "), "normalizePhone('   ')");
  refused(normalizePhone(""), "normalizePhone('')");
});

test("createKhata starts with an empty khata", () => {
  const k = createKhata();
  equal(k.getData().customers.length, 0, "customers");
  equal(k.getData().transactions.length, 0, "transactions");
});

test("a valid customer is added", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1234567", limit: 5000 }), "Add customer");
  const data = k.getData();
  equal(data.customers.length, 1, "customer count");
  equal(data.customers[0].name, "Ahmed", "name");
  equal(data.customers[0].phone, "03001234567", "phone");
  equal(data.customers[0].limit, 5000, "limit");
});

test("a short phone like '0300-1' is accepted (T1 uses it)", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  equal(k.getData().customers[0].phone, "03001", "phone");
});

test("a missing name is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ phone: "0300-1", limit: 5000 }), "Missing name");
  equal(k.getData().customers.length, 0, "customers");
});

test("a spaces-only name is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "   ", phone: "0300-1", limit: 5000 }), "Spaces-only name");
  equal(k.getData().customers.length, 0, "customers");
});

test("a bad phone is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Ahmed", phone: "", limit: 5000 }), "Empty phone");
  refused(k.addCustomer({ name: "Ahmed", phone: "abc", limit: 5000 }), "Phone with no digits");
  equal(k.getData().customers.length, 0, "customers");
});

test("limits of 0, -5 and 50.5 are refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 0 }), "Limit 0");
  refused(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: -5 }), "Limit -5");
  refused(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 50.5 }), "Limit 50.5");
  equal(k.getData().customers.length, 0, "customers");
});

test("the same phone in two formats is refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1234567", limit: 5000 }), "First customer");
  refused(k.addCustomer({ name: "Sara", phone: "+92 300 1234567", limit: 3000 }), "Duplicate phone");
  equal(k.getData().customers.length, 1, "customer count");
  equal(k.getData().customers[0].name, "Ahmed", "existing customer unchanged");
});

test("the same name with different phones is allowed", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "First customer");
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-2", limit: 3000 }), "Second customer");
  equal(k.getData().customers.length, 2, "customer count");
});

test("getData returns a copy, not the live data", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  const data = k.getData();
  data.customers[0].name = "Changed";
  equal(k.getData().customers[0].name, "Ahmed", "stored name");
});

// Task 3 (R3): getBalance

function khataWithBalances() {
  return createKhata({
    nextId: 10,
    customers: [
      { id: 1, name: "Ahmed", phone: "03001234567", limit: 5000 },
      { id: 2, name: "Sara", phone: "03001234568", limit: 3000 },
      { id: 3, name: "Bilal", phone: "03001234569", limit: 2000 }
    ],
    transactions: [
      { id: 4, customerId: 1, type: "udhaar", amount: 1500, date: "2026-12-01" },
      { id: 5, customerId: 1, type: "payment", amount: 500, date: "2026-12-02" },
      { id: 6, customerId: 2, type: "udhaar", amount: 700, date: "2026-12-01" },
      { id: 7, customerId: 2, type: "payment", amount: 200, date: "2026-12-03" }
    ]
  });
}

test("each customer has its own balance (udhaar minus payments)", () => {
  const k = khataWithBalances();
  equal(k.getBalance("0300-1234567"), 1000, "Ahmed");
  equal(k.getBalance("0300-1234568"), 500, "Sara");
});

test("a new customer with no transactions shows 0", () => {
  const k = khataWithBalances();
  equal(k.getBalance("0300-1234569"), 0, "Bilal");
});

test("a customer is found whatever the phone format", () => {
  const k = khataWithBalances();
  equal(k.getBalance("+92 300 1234567"), 1000, "+92 format");
  equal(k.getBalance("0300-1234567"), 1000, "dashed format");
});

test("an unknown phone shows 0", () => {
  const k = khataWithBalances();
  equal(k.getBalance("0399-9999999"), 0, "unknown phone");
  equal(k.getBalance("abc"), 0, "bad phone");
});

test("the balance is not saved in the data", () => {
  const k = khataWithBalances();
  k.getBalance("0300-1234567");
  const data = k.getData();
  equal(data.customers[0].balance, undefined, "no stored balance");
  equal(data.transactions.length, 4, "transactions untouched");
});

// Task 4 (R2, R4): addUdhaar

function includes(text, part, what) {
  if (text.indexOf(part) === -1) throw new Error((what || "Message") + ": expected to include '" + part + "', got '" + text + "'");
}

test("udhaar allowed up to the limit, one rupee more refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 4000, "2026-12-01"), "Udhaar 4000");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-02"), "Udhaar 1000 (exactly at limit)");
  equal(k.getBalance("0300-1"), 5000, "balance at limit");

  const r = k.addUdhaar("0300-1", 1, "2026-12-03");
  refused(r, "Udhaar 1 over limit");
  equal(k.getBalance("0300-1"), 5000, "balance after refusal");

  includes(r.error, "Rs 1", "amount in message");
  includes(r.error, "Rs 5001", "new balance in message");
  includes(r.error, "Rs 5000", "limit in message");
  includes(r.error, "Rs 0 more", "remaining credit in message");
});

test("udhaar for an unknown phone is refused", () => {
  const k = createKhata();
  refused(k.addUdhaar("0399-9999999", 100, "2026-12-01"), "Unknown phone");
  equal(k.getData().transactions.length, 0, "transactions");
});

test("udhaar with a bad amount is refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0");
  refused(k.addUdhaar("0300-1", -5, "2026-12-01"), "Amount -5");
  refused(k.addUdhaar("0300-1", 50.5, "2026-12-01"), "Amount 50.5");
  refused(k.addUdhaar("0300-1", "abc", "2026-12-01"), "Amount abc");
  refused(k.addUdhaar("0300-1", "", "2026-12-01"), "Amount empty");
  equal(k.getBalance("0300-1"), 0, "balance");
});

test("udhaar keeps its date", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 500, "2026-12-09"), "Udhaar");
  equal(k.getData().transactions[0].date, "2026-12-09", "date");
});

test("a payment frees up limit for more udhaar", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 5000, "2026-12-01"), "Udhaar at limit");
  accepted(k.addPayment("0300-1", 1000, "2026-12-02"), "Payment 1000");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-03"), "Udhaar after payment");
  equal(k.getBalance("0300-1"), 5000, "balance");
});

// Task 5 (R2, R5): addPayment

test("paying the full balance leaves 0", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-01"), "Udhaar 1000");
  accepted(k.addPayment("0300-1", 1000, "2026-12-02"), "Payment 1000");
  equal(k.getBalance("0300-1"), 0, "balance");
});

test("a payment one rupee over the balance is refused with a clear message", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-01"), "Udhaar 1000");

  const r = k.addPayment("0300-1", 1001, "2026-12-02");
  refused(r, "Payment 1001");
  equal(r.error, "Payment of Rs 1001 is more than the balance of Rs 1000.", "message");
  equal(k.getBalance("0300-1"), 1000, "balance");
});

test("a payment on a zero balance is refused with its own message", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");

  const r = k.addPayment("0300-1", 100, "2026-12-02");
  refused(r, "Payment on zero balance");
  includes(r.error, "no balance", "message");
});

test("a payment for an unknown phone is refused", () => {
  const k = createKhata();
  refused(k.addPayment("0399-9999999", 100, "2026-12-01"), "Unknown phone");
  equal(k.getData().transactions.length, 0, "transactions");
});

test("a payment with a bad amount is refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-01"), "Udhaar 1000");
  refused(k.addPayment("0300-1", 0, "2026-12-02"), "Amount 0");
  refused(k.addPayment("0300-1", -5, "2026-12-02"), "Amount -5");
  refused(k.addPayment("0300-1", 50.5, "2026-12-02"), "Amount 50.5");
  refused(k.addPayment("0300-1", "abc", "2026-12-02"), "Amount abc");
  equal(k.getBalance("0300-1"), 1000, "balance");
});

// Task 6 (R6): a refusal changes nothing

test("every refusal leaves the data exactly the same", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add Ahmed");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-01"), "Udhaar 1000");
  accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 }), "Add Sara");

  const before = JSON.stringify(k.getData());

  const refusals = [
    ["missing name", k.addCustomer({ phone: "0300-3", limit: 1000 })],
    ["spaces-only name", k.addCustomer({ name: "   ", phone: "0300-3", limit: 1000 })],
    ["bad phone", k.addCustomer({ name: "Bilal", phone: "abc", limit: 1000 })],
    ["bad limit 0", k.addCustomer({ name: "Bilal", phone: "0300-3", limit: 0 })],
    ["bad limit -5", k.addCustomer({ name: "Bilal", phone: "0300-3", limit: -5 })],
    ["bad limit 50.5", k.addCustomer({ name: "Bilal", phone: "0300-3", limit: 50.5 })],
    ["duplicate phone", k.addCustomer({ name: "Bilal", phone: "+92 300 1", limit: 1000 })],
    ["udhaar 0", k.addUdhaar("0300-1", 0, "2026-12-02")],
    ["udhaar -5", k.addUdhaar("0300-1", -5, "2026-12-02")],
    ["udhaar 50.5", k.addUdhaar("0300-1", 50.5, "2026-12-02")],
    ["udhaar abc", k.addUdhaar("0300-1", "abc", "2026-12-02")],
    ["udhaar over limit", k.addUdhaar("0300-1", 4001, "2026-12-02")],
    ["udhaar unknown phone", k.addUdhaar("0399-9999999", 100, "2026-12-02")],
    ["payment 0", k.addPayment("0300-1", 0, "2026-12-02")],
    ["payment -5", k.addPayment("0300-1", -5, "2026-12-02")],
    ["payment 50.5", k.addPayment("0300-1", 50.5, "2026-12-02")],
    ["payment abc", k.addPayment("0300-1", "abc", "2026-12-02")],
    ["payment over balance", k.addPayment("0300-1", 1001, "2026-12-02")],
    ["payment on zero balance", k.addPayment("0300-2", 100, "2026-12-02")],
    ["payment unknown phone", k.addPayment("0399-9999999", 100, "2026-12-02")]
  ];

  refusals.forEach(item => {
    refused(item[1], item[0]);
    equal(JSON.stringify(k.getData()), before, item[0] + " must not change the data");
  });

  accepted(k.addUdhaar("0300-1", 4000, "2026-12-02"), "Successful udhaar");
  if (JSON.stringify(k.getData()) === before) {
    throw new Error("A successful udhaar should change the data");
  }
});


