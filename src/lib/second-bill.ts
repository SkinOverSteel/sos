import { cents } from "./provider-quote";

export const labels = {
  share: "Patient responsibility on the EOB",
  paid: "Your payments for this claim",
  balance: "Current balance on the provider’s bill",
};
export type Amount = keyof typeof labels;
export const fields = Object.keys(labels) as Amount[];
export type Bill = Record<Amount, string>;
export const blankBill: Bill = { share: "", paid: "", balance: "" };

export function reconcile(bill: Bill, matched: boolean) {
  const share = cents(bill.share);
  const paid = cents(bill.paid);
  const balance = cents(bill.balance);
  if (!matched || share === null || paid === null || balance === null) return null;
  if (paid > share) return { kind: "check" as const, excess: paid - share };
  const remaining = share - paid;
  return { kind: "compare" as const, remaining, difference: balance - remaining };
}
