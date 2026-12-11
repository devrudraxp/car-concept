export function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatLakh(value) {
  const num = Number(value) || 0;
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Crore`;
  }
  return `₹${(num / 100000).toFixed(2)} Lakh`;
}

export function fullName(car) {
  if (!car) return "";
  return `${car.brand} ${car.model}`;
}
