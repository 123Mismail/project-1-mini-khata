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

module.exports = { parseAmount };