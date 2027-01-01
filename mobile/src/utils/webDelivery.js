/** Validate before advancing to payment. Keep international postal codes and dialling prefixes intact. */
export function webContactErrors(address, nameKey = "fullName") {
  const text = key => String(address[key] ?? "").trim();
  const india = /^(india|in)?$/i.test(text("country"));
  const phone = text("phone").replace(/[\s().-]/g, "");
  const errors = {};
  if (!text(nameKey)) errors[nameKey] = "Enter your full name.";
  if (!(india ? /^(?:\+?91|0)?\d{10}$/ : /^\+?\d{7,15}$/).test(phone)) {
    errors.phone = india ? "Enter a 10-digit mobile number." : "Enter a valid phone number.";
  }
  return errors;
}

export function webAddressErrors(address) {
  const text = key => String(address[key] ?? "").trim();
  const india = /^(india|in)?$/i.test(text("country"));
  const errors = {};
  if (!text("houseNumber")) errors.houseNumber = "Enter your house or flat number.";
  if (!text("line1")) errors.line1 = "Enter your street or area.";
  if (!text("city")) errors.city = "Enter your city.";
  if (!text("postalCode") || (india && !/^\d{6}$/.test(text("postalCode")))) {
    errors.postalCode = india ? "Enter a 6-digit PIN code." : "Enter a postal code.";
  }
  return errors;
}

export function webDeliveryErrors(address) {
  return { ...webContactErrors(address), ...webAddressErrors(address) };
}
