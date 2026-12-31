/** Leave the current worksheet and any unsaved amounts in their own tab. */
export function CostOfCareLink({ stage }: { stage: "prices" | "bill" }) {
  return <a className="no-print" href={"/cost-of-care#" + stage} target="_blank" rel="noopener noreferrer">
    The Cost of Care <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
  </a>;
}
