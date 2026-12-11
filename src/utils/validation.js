export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validEmail(value) {
  return typeof value === "string" && value.length <= 160 && emailPattern.test(value);
}

export function validIndianPhone(value) {
  const digits = String(value || "")
    .replace(/\D/g, "")
    .replace(/^91(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits);
}

export function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}
