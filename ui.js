var STORAGE_KEY = "minikhata.v1";
var SAVE_FAILED_MESSAGE = "Could not save. Your change was not kept.";

function load() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null || raw === "") {
      return null;
    }

    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: SAVE_FAILED_MESSAGE };
  }
}

function startApp() {
  var khata = createKhata(load());
  var messageBar = document.getElementById("message");
  var list = document.getElementById("customer-list");
  var form = document.getElementById("add-customer-form");

  function showMessage(text, kind) {
    messageBar.textContent = text;
    messageBar.className = "message " + (kind || "");
    messageBar.hidden = false;
  }

  function persist() {
    var result = save(khata.getData());

    if (!result.ok) {
      khata = createKhata(load());
      showMessage(result.error, "error");
      render();
      return false;
    }

    return true;
  }

  function todayValue() {
    var now = new Date();
    var local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function field(labelText, input) {
    var label = document.createElement("label");
    label.appendChild(document.createTextNode(labelText));
    label.appendChild(input);
    return label;
  }

  function textInput(placeholder, mode) {
    var input = document.createElement("input");
    input.type = "text";
    input.placeholder = placeholder;

    if (mode) {
      input.inputMode = mode;
    }

    return input;
  }

  function buildEntryForm(title, buttonText, successText, action) {
    var entry = document.createElement("form");
    entry.className = "entry";

    var heading = document.createElement("h3");
    heading.textContent = title;
    entry.appendChild(heading);

    var amount = textInput("e.g. 500", "numeric");
    amount.setAttribute("aria-label", title + " amount in rupees");
    entry.appendChild(field("Amount (Rs)", amount));

    var date = document.createElement("input");
    date.type = "date";
    date.value = todayValue();
    date.setAttribute("aria-label", title + " date");
    entry.appendChild(field("Date", date));

    var button = document.createElement("button");
    button.type = "submit";
    button.textContent = buttonText;
    entry.appendChild(button);

    entry.addEventListener("submit", function (event) {
      event.preventDefault();

      var result = action(amount.value, date.value);

      if (!result.ok) {
        showMessage(result.error, "error");
        return;
      }

      if (!persist()) {
        return;
      }

      showMessage(successText, "success");
      render();
    });

    return entry;
  }

  function stat(labelText, value) {
    var wrap = document.createElement("div");
    wrap.className = "stat";

    var dt = document.createElement("dt");
    dt.textContent = labelText;

    var dd = document.createElement("dd");
    dd.textContent = value;

    wrap.appendChild(dt);
    wrap.appendChild(dd);
    return wrap;
  }

  function render() {
    var data = khata.getData();
    list.innerHTML = "";

    if (data.customers.length === 0) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No customers yet. Add the first one above.";
      list.appendChild(empty);
      return;
    }

    data.customers.forEach(function (customer) {
      var balance = khata.getBalance(customer.phone);
      var remaining = customer.limit - balance;

      var card = document.createElement("section");
      card.className = "customer";

      var heading = document.createElement("h2");
      heading.textContent = customer.name;
      card.appendChild(heading);

      var phone = document.createElement("p");
      phone.className = "phone";
      phone.textContent = "Phone: " + customer.phone;
      card.appendChild(phone);

      var stats = document.createElement("dl");
      stats.className = "stats";
      stats.appendChild(stat("Balance", "Rs " + balance));
      stats.appendChild(stat("Limit", "Rs " + customer.limit));
      stats.appendChild(stat("Remaining credit", "Rs " + remaining));
      card.appendChild(stats);

      card.appendChild(buildEntryForm("Add udhaar", "Add udhaar", "Udhaar recorded.", function (amount, date) {
        return khata.addUdhaar(customer.phone, amount, date);
      }));

      card.appendChild(buildEntryForm("Receive payment", "Receive payment", "Payment received.", function (amount, date) {
        return khata.addPayment(customer.phone, amount, date);
      }));

      list.appendChild(card);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var result = khata.addCustomer({
      name: document.getElementById("customer-name").value,
      phone: document.getElementById("customer-phone").value,
      limit: document.getElementById("customer-limit").value
    });

    if (!result.ok) {
      showMessage(result.error, "error");
      return;
    }

    if (!persist()) {
      return;
    }

    form.reset();
    showMessage("Customer added.", "success");
    render();
  });

  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { load: load, save: save, STORAGE_KEY: STORAGE_KEY };
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp);
  } else {
    startApp();
  }
}
