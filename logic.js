function parseAmount(text) {
  if (typeof text !== "string") {
    return { ok: false, error: "Enter whole rupees above 0, with no commas or decimals." };
  }

  const trimmed = text.trim();

  if (trimmed === "") {
    return { ok: false, error: "Enter whole rupees above 0, with no commas or decimals." };
  }

  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, error: "Enter whole rupees above 0, with no commas or decimals." };
  }

  const value = parseInt(trimmed, 10);

  if (value <= 0) {
    return { ok: false, error: "Enter whole rupees above 0, with no commas or decimals." };
  }

  return { ok: true, value };
}

function normalizePhone(text) {
  if (typeof text !== "string") {
    return { ok: false, error: "Enter a valid phone number." };
  }

  const digits = text.replace(/\D/g, "");

  if (digits === "") {
    return { ok: false, error: "Enter a valid phone number." };
  }

  let phone = digits;

  if (phone.startsWith("92")) {
    phone = "0" + phone.slice(2);
  } else if (!phone.startsWith("0")) {
    phone = "0" + phone;
  }

  return { ok: true, value: phone };
}

function emptyState() {
  return { nextId: 1, customers: [], transactions: [] };
}

function isSavedState(value) {
  if (
    value === null ||
    typeof value !== "object" ||
    typeof value.nextId !== "number" ||
    !isFinite(value.nextId) ||
    !Array.isArray(value.customers) ||
    !Array.isArray(value.transactions)
  ) {
    return false;
  }

  const customersOk = value.customers.every(customer =>
    customer !== null &&
    typeof customer === "object" &&
    typeof customer.id === "number" &&
    typeof customer.name === "string" &&
    typeof customer.phone === "string" &&
    typeof customer.limit === "number"
  );

  const transactionsOk = value.transactions.every(transaction =>
    transaction !== null &&
    typeof transaction === "object" &&
    typeof transaction.id === "number" &&
    typeof transaction.customerId === "number" &&
    (transaction.type === "udhaar" || transaction.type === "payment") &&
    typeof transaction.amount === "number"
  );

  return customersOk && transactionsOk;
}

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function findCustomer(state, phone) {
  return state.customers.find(customer => customer.phone === phone);
}

function balanceOf(state, customerId) {
  return state.transactions.reduce((balance, transaction) => {
    if (transaction.customerId !== customerId) {
      return balance;
    }

    if (transaction.type === "udhaar") {
      return balance + transaction.amount;
    }

    if (transaction.type === "payment") {
      return balance - transaction.amount;
    }

    return balance;
  }, 0);
}

function addCustomerToState(state, input) {
  if (input === null || typeof input !== "object") {
    return { ok: false, error: "Enter a name, phone number and limit." };
  }

  if (typeof input.name !== "string" || input.name.trim() === "") {
    return { ok: false, error: "Enter the customer's name." };
  }

  const phoneResult = normalizePhone(input.phone);

  if (!phoneResult.ok) {
    return { ok: false, error: phoneResult.error };
  }

  const limitText = typeof input.limit === "number" ? String(input.limit) : input.limit;
  const limitResult = parseAmount(limitText);

  if (!limitResult.ok) {
    return { ok: false, error: limitResult.error };
  }

  if (findCustomer(state, phoneResult.value)) {
    return { ok: false, error: "Phone number " + phoneResult.value + " is already in use." };
  }

  state.customers.push({
    id: state.nextId,
    name: input.name.trim(),
    phone: phoneResult.value,
    limit: limitResult.value
  });
  state.nextId += 1;

  return { ok: true };
}

function parseAmountInput(input) {
  const text = typeof input === "number" ? String(input) : input;
  return parseAmount(text);
}

function customerForPhone(state, phone) {
  const phoneResult = normalizePhone(phone);

  if (!phoneResult.ok) {
    return { ok: false, error: phoneResult.error };
  }

  const customer = findCustomer(state, phoneResult.value);

  if (!customer) {
    return { ok: false, error: "No customer found with phone number " + phoneResult.value + "." };
  }

  return { ok: true, customer };
}

function addUdhaarToState(state, phone, amountInput, date) {
  const found = customerForPhone(state, phone);

  if (!found.ok) {
    return found;
  }

  const amountResult = parseAmountInput(amountInput);

  if (!amountResult.ok) {
    return amountResult;
  }

  const customer = found.customer;
  const amount = amountResult.value;
  const balance = balanceOf(state, customer.id);
  const newBalance = balance + amount;

  if (newBalance > customer.limit) {
    const remaining = customer.limit - balance;

    return {
      ok: false,
      error:
        "Udhaar of Rs " + amount +
        " would take the balance to Rs " + newBalance +
        ", above the limit of Rs " + customer.limit +
        ". You can add up to Rs " + remaining + " more."
    };
  }

  state.transactions.push({
    id: state.nextId,
    customerId: customer.id,
    type: "udhaar",
    amount: amount,
    date: date === undefined ? "" : date
  });
  state.nextId += 1;

  return { ok: true };
}

function addPaymentToState(state, phone, amountInput, date) {
  const found = customerForPhone(state, phone);

  if (!found.ok) {
    return found;
  }

  const amountResult = parseAmountInput(amountInput);

  if (!amountResult.ok) {
    return amountResult;
  }

  const customer = found.customer;
  const amount = amountResult.value;
  const balance = balanceOf(state, customer.id);

  if (balance === 0) {
    return {
      ok: false,
      error: "This customer has no balance, so there is no payment to receive."
    };
  }

  if (amount > balance) {
    return {
      ok: false,
      error: "Payment of Rs " + amount + " is more than the balance of Rs " + balance + "."
    };
  }

  state.transactions.push({
    id: state.nextId,
    customerId: customer.id,
    type: "payment",
    amount: amount,
    date: date === undefined ? "" : date
  });
  state.nextId += 1;

  return { ok: true };
}

function createKhata(savedData) {
  const state = isSavedState(savedData) ? copy(savedData) : emptyState();

  return {
    addCustomer(input) {
      return addCustomerToState(state, input);
    },
    addUdhaar(phone, amount, date) {
      return addUdhaarToState(state, phone, amount, date);
    },
    addPayment(phone, amount, date) {
      return addPaymentToState(state, phone, amount, date);
    },
    getBalance(phone) {
      const phoneResult = normalizePhone(phone);

      if (!phoneResult.ok) {
        return 0;
      }

      const customer = findCustomer(state, phoneResult.value);

      if (!customer) {
        return 0;
      }

      return balanceOf(state, customer.id);
    },
    getData() {
      return copy(state);
    }
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { parseAmount, normalizePhone, createKhata };
}
