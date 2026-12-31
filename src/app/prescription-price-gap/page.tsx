import { CostOfCareLink } from "@/components/CostOfCareLink";
import { pageMetadata } from "@/lib/page-metadata";
import { PriceComparison } from "./PriceComparison";
import "./price.css";

export const metadata = pageMetadata({
  title: "The Prescription Price Gap",
  description: "Compare insurance and cash quotes for the same prescription across pharmacies. See how fill sizes, delivery and subscriptions change a year’s cost.",
  path: "/prescription-price-gap",
});

export default function PrescriptionPriceGap() {
  return <article className="sos-container">
    <div className="sos-paper rx-gap">
      <div className="no-print">
        <span className="no-print"><CostOfCareLink stage="prices" /> · <a href="/healthcare-navigation" target="_blank" rel="noopener noreferrer">The Healthcare Navigation Playbook ↗</a></span>
      </div>
      <h1>The Prescription Price Gap</h1>
      <p className="rx-lead no-print">The refill is $5 cheaper. Delivery is $6. Over twelve fills, that’s $12 more.</p>
      <p className="no-print">Ask for two prices at the counter. “What would I pay through my plan today? What’s the cash price for the same prescription, including any fees?” Then ask another pharmacy for the same figures.</p>
      <PriceComparison />
      <section className="rx-notes">
        <h2>Before you pay</h2>
        <p>Ask your plan whether a cash purchase counts toward your deductible or out-of-pocket limit, which pharmacies are in network and what the next fill may cost. Ask the pharmacy when a discount ends, whether delivery is optional and how to cancel a subscription.</p>
        <p>These estimates hold prices and fees constant for one year. They exclude insurance premiums, visits and lab work. Confirm fill sizes and availability with your pharmacist. Keep the prescription as written.</p>
        <p className="no-print">US references · HealthCare.gov on <a href="https://www.healthcare.gov/using-marketplace-coverage/prescription-medications/">prescription coverage</a> and <a href="https://www.healthcare.gov/glossary/deductible/">deductibles</a> · FDA <a href="https://www.fda.gov/drugs/besaferx-your-source-online-pharmacy-information/locate-state-licensed-online-pharmacy">pharmacy license lookup</a></p>
      </section>
    </div>
  </article>;
}
