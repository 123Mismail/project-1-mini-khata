const { createKhata } = require('../logic.js');
const { load, save, STORAGE_KEY } = require('../ui.js');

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

function same(got, expected, what) {
  const a = JSON.stringify(got);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error((what || "Result") + ": expected " + b + ", got " + a);
}

function accepted(result, what) {
  if (!result || result.ok !== true) throw new Error((what || "Action") + " should be accepted" + (result && result.error ? " (" + result.error + ")" : ""));
}

function fakeStorage(initial) {
  const map = new Map();

  Object.keys(initial || {}).forEach(key => map.set(key, initial[key]));

  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    }
  };
}

const emptyKhata = () => createKhata(load()).getData();

test("save writes under the key minikhata.v1", () => {
  const storage = fakeStorage();
  global.localStorage = storage;

  accepted(save({ customers: [], transactions: [] }), "save");
  equal(storage.getItem(STORAGE_KEY), '{"customers":[],"transactions":[]}', "stored JSON");
});

test("save then load gives identical data", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 1500, "2026-12-01"), "Udhaar");
  accepted(k.addPayment("0300-1", 500, "2026-12-02"), "Payment");

  const state = k.getData();
  global.localStorage = fakeStorage();

  accepted(save(state), "save");
  same(load(), state, "loaded data");
  equal(createKhata(load()).getBalance("0300-1"), 1000, "balance after reload");
});

test("empty storage loads as an empty khata", () => {
  global.localStorage = fakeStorage();
  equal(load(), null, "load");
  equal(emptyKhata().customers.length, 0, "customers");
  equal(emptyKhata().transactions.length, 0, "transactions");
});

test("broken JSON loads as an empty khata without crashing", () => {
  global.localStorage = fakeStorage({ [STORAGE_KEY]: "{ broken json" });
  equal(load(), null, "load");
  equal(emptyKhata().customers.length, 0, "customers");
});

test("wrong-shape saved data loads as an empty khata", () => {
  global.localStorage = fakeStorage({ [STORAGE_KEY]: JSON.stringify({ customers: "nope" }) });
  equal(emptyKhata().customers.length, 0, "wrong top-level shape");

  global.localStorage = fakeStorage({
    [STORAGE_KEY]: JSON.stringify({
      nextId: 2,
      customers: [{ id: 1, name: "Ahmed" }],
      transactions: []
    })
  });
  equal(emptyKhata().customers.length, 0, "customer missing phone and limit");
});

test("a failed save returns a clear message", () => {
  global.localStorage = {
    getItem() { return null; },
    setItem() { throw new Error("quota full"); }
  };

  const result = save({ customers: [], transactions: [] });
  equal(result.ok, false, "ok");
  if (!result.error) throw new Error("a failed save should give a clear error message");
});

test("a saved transaction keeps its date", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer");
  accepted(k.addUdhaar("0300-1", 500, "2026-12-09"), "Udhaar");

  global.localStorage = fakeStorage();
  accepted(save(k.getData()), "save");

  const reloaded = createKhata(load());
  equal(reloaded.getData().transactions[0].date, "2026-12-09", "date");
});
