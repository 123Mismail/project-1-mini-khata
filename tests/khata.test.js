const { parseAmount } = require('../logic.js');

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

test("parseAmount refuses ' 500 ' (with spaces)", () => {
  const r = parseAmount(" 500 ");
  refused(r, "parseAmount(' 500 ')");
  equal(r.error, errorMsg, "error message");
});

test("parseAmount refuses '500.0'", () => {
  const r = parseAmount("500.0");
  refused(r, "parseAmount('500.0')");
  equal(r.error, errorMsg, "error message");
});