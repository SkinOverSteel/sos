import { CostOfCareLink } from "@/components/CostOfCareLink";
import { pageMetadata } from "@/lib/page-metadata";
import { BillWorksheet } from "./BillWorksheet";
import "../prescription-price-gap/price.css";
import "./bill.css";

export const metadata = pageMetadata({
  title: "The Second Bill — How to Read an EOB",
  description: "Read a sample explanation of benefits, compare one claim with a provider bill and print questions about payments or unexpected charges.",
  path: "/second-bill",
});

const example = [
  ["Provider charge", "$240", "The price the lab submitted. Look for the same service and date on your itemized bill."],
  ["Allowed amount", "$140", "In this example, the plan and the lab agreed on $140. The lab adjusted the charge down by $100."],
  ["Plan payment", "$100", "The plan paid the lab this amount. Check that the lab recorded it."],
  ["Patient responsibility", "$40", "The plan assigns you this share. Check your receipts before comparing it with the latest bill."],
];

export default function SecondBill() {
  return <article className="sos-container">
    <div className="sos-paper rx-gap second-bill">
      <span className="no-print"><CostOfCareLink stage="bill" /> · <a href="/healthcare-navigation" target="_blank" rel="noopener noreferrer">The Healthcare Navigation Playbook ↗</a></span>
      <h1>The Second Bill</h1>
      <section className="no-print" aria-labelledby="sample-eob">
        <p className="rx-lead">You paid $15 at the desk. Six weeks later the lab asks for $40. Where did the first $15 go?</p>
        <p>Your health plan’s explanation of benefits (EOB) describes how it processed a claim. The provider sends the bill. The EOB may leave out payments you made at the desk.</p>
        <h2 id="sample-eob">Read a sample EOB</h2>
        <p>Open each line of this fictional US lab claim to see how the numbers fit together.</p>
        {example.map(([label, amount, note]) => <details key={label}>
          <summary>{label} <b>{amount}</b></summary>
          <p>{note}</p>
        </details>)}
        <p>If the $15 receipt belongs to this claim, $40 minus $15 leaves $25. A bill still showing $40 gives you a specific question to ask about the payment.</p>
      </section>
      <BillWorksheet />
      <section className="rx-notes">
        <h2>Who to call</h2>
        <p><strong>Billing office</strong> · “Can you send me an itemized statement showing the services, adjustments, insurance payments and my payments? Is there an earlier balance on this bill? What’s the due date while you check?”</p>
        <p><strong>Health plan</strong> · “Is this the latest EOB? Can you explain the remark codes and my share? If a service was denied, what are my options and deadlines for a review?”</p>
        <p><strong>Another bill for the same visit</strong> · “Who performed this service and which claim does it belong to? Was this billed separately by the draw site or the lab?”</p>
        <p>Write down the date, who you spoke with, the call reference and when to follow up. Ask for any correction in writing.</p>
        <p className="no-print">US Centers for Medicare &amp; Medicaid Services · <a href="https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/read-explanation-benefits">Reading an EOB</a> · <a href="https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/check-your-bill-errors">Checking a medical bill</a></p>
      </section>
    </div>
  </article>;
}
