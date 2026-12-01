function validateProductPayload(body, partial = false) {
  const fields = ["name", "sku", "category", "price", "stock", "status", "description"];
  const values = {};
  for (const key of fields) {
    if (body[key] === undefined && partial) continue;
    if (body[key] !== undefined) values[key] = body[key];
  }
  for (const key of ["name", "sku", "category"]) {
    if (values[key] === undefined && partial) continue;
    if (typeof values[key] !== "string" || !values[key].trim()) return {
      error: `${key} is required.`
    };
    const max = key === "name" ? 120 : key === "sku" ? 40 : 80;
    if (values[key].trim().length > max) return {
      error: `${key} must be ${max} characters or fewer.`
    };
    values[key] = key === "sku" ? values[key].trim().toUpperCase() : values[key].trim();
  }
  if (values.price !== undefined || !partial) {
    const price = Number(values.price);
    if (!Number.isFinite(price) || price < 0) return {
      error: "Price must be zero or greater."
    };
    values.price = price;
  }
  if (values.stock !== undefined || !partial) {
    const stock = Number(values.stock);
    if (!Number.isInteger(stock) || stock < 0) return {
      error: "Stock must be a whole number of zero or greater."
    };
    values.stock = stock;
  }
  if (values.status !== undefined && !["Active", "Draft"].includes(values.status)) return {
    error: "Choose Active or Draft status."
  };
  if (values.description !== undefined) {
    if (typeof values.description !== "string" || values.description.length > 1000) return {
      error: "Description must be 1,000 characters or fewer."
    };
    values.description = values.description.trim();
  }
  return {
    values
  };
}
function validateCustomerPayload(body, partial = false) {
  const values = {};
  for (const key of ["name", "email", "phone", "city", "notes"]) {
    if (body[key] === undefined && partial) continue;
    if (body[key] === undefined && !partial && ["phone", "city", "notes"].includes(key)) {
      values[key] = "";
      continue;
    }
    if (typeof body[key] !== "string") return {
      error: `${key} must be text.`
    };
    const value = body[key].trim();
    const max = key === "name" ? 120 : key === "email" ? 254 : key === "phone" ? 40 : key === "city" ? 100 : 1000;
    if (value.length > max) return {
      error: `${key} must be ${max} characters or fewer.`
    };
    if (key === "name" && value.length < 2) return {
      error: "Name must be at least 2 characters."
    };
    if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return {
      error: "Enter a valid email address."
    };
    values[key] = key === "email" ? value.toLowerCase() : value;
  }
  return {
    values
  };
}
module.exports = {
  validateProductPayload,
  validateCustomerPayload
};
