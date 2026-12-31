import { cents } from "./provider-quote";

export type Payment = "Insurance" | "Cash";
export const labels = {
  quantity: "Units per fill",
  price: "Your price per fill (USD)",
  delivery: "Delivery per fill (USD)",
  monthly: "Monthly subscription (USD)",
  annual: "Other fees for the year (USD)",
};
export type CostKey = keyof typeof labels;
export const fields = Object.keys(labels) as CostKey[];
export type PharmacyQuote = Record<CostKey, string> & { payment: Payment };

export function blankQuote(payment: Payment): PharmacyQuote {
  return { payment, quantity: "", price: "", delivery: "", monthly: "", annual: "" };
}

export function units(input: string) {
  const value = input.trim();
  return /^\d{1,6}$/.test(value) && Number(value) > 0 ? Number(value) : null;
}

export function parseCost(key: CostKey, input: string) {
  return key === "quantity" ? units(input) : cents(input);
}

export function projectPrice(quote: PharmacyQuote, target: number | null) {
  const quantity = units(quote.quantity);
  const price = cents(quote.price);
  const delivery = cents(quote.delivery);
  const monthly = cents(quote.monthly);
  const annual = cents(quote.annual);
  if (!target || !Number.isSafeInteger(target) || target < 1 || target > 999999 ||
      quantity === null || price === null || delivery === null || monthly === null || annual === null) return null;

  // Unit prices are display-only. Calculate in cents from whole quoted fills.
  const fills = Math.ceil(target / quantity);
  const medication = fills * price;
  const shipping = fills * delivery;
  const subscription = monthly * 12;
  const fees = shipping + subscription + annual;
  const total = medication + fees;
  if (!Number.isSafeInteger(total)) return null;
  return { quantity, price, delivery, monthly, annual, fills, purchased: fills * quantity,
    medication, shipping, subscription, fees, total };
}

export type Projection = NonNullable<ReturnType<typeof projectPrice>>;

export function priceGap(a: Projection, b: Projection) {
  const medication = a.medication - b.medication;
  const fees = a.fees - b.fees;
  return { medication, fees, total: medication + fees };
}
