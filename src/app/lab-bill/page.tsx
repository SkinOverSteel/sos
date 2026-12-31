import { CostOfCareLink } from "@/components/CostOfCareLink";
import { pageMetadata } from "@/lib/page-metadata";
import { LabComparison } from "./LabComparison";
import "../prescription-price-gap/price.css";
import "./lab-bill.css";

export const metadata = pageMetadata({
  title: "The Lab Bill Nobody Explained",
  description: "Compare hospital, independent lab and direct-pay estimates for the same order. Check separate fees and print questions for your next blood draw.",
  path: "/lab-bill",
});

export default function LabBill() {
  return <article className="sos-container">
    <div className="sos-paper rx-gap lab-bill">
      <span className="no-print"><CostOfCareLink stage="prices" /> · <a href="/healthcare-navigation" target="_blank" rel="noopener noreferrer">The Healthcare Navigation Playbook ↗</a></span>
      <h1>The Lab Bill Nobody Explained</h1>
      <p className="rx-lead no-print">The blood draw took four minutes. The second bill arrived six weeks later.</p>
      <p className="no-print">Start with one question for the person who ordered the tests. “I have my last report. Would it answer what you need to know, or do you need a new sample?”</p>
      <section className="lab-questions" aria-labelledby="before-draw">
        <h2 id="before-draw">Before the blood draw</h2>
        <ol>
          <li><strong>Ordering office</strong> · Can you use my recent results? If we repeat the tests, which ones do you need, when and at which lab? Who reviews them?</li>
          <li><strong>Collection site</strong> · Can I have the test names, panel contents and billing codes in writing? Who draws the sample, who runs it and who sends each bill?</li>
          <li><strong>Health plan</strong> · Are both the draw site and the processing lab in network? Do these codes need approval? What would I owe after my plan pays?</li>
          <li><strong>Billing office</strong> · Which fees are included? Could a follow-up test, facility or clinician generate another bill? If I pay directly, can each billing office send a written good faith estimate?</li>
        </ol>
        <p className="lab-notes">Date, contact, reference number and outstanding questions</p>
      </section>
      <LabComparison />
      <p className="no-print">A bill arrived after the draw? Open <a href="/second-bill" target="_blank" rel="noopener noreferrer">The Second Bill</a> in a new tab to check one claim without losing your estimates.</p>
      <aside className="rx-notes no-print" aria-label="US sources">
        <h2>Check the details</h2>
        <p>Ask your clinician before changing labs or skipping a test. MedlinePlus explains <a href="https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/">why results can vary between labs</a>. For US billing questions, see <a href="https://www.healthcare.gov/using-marketplace-coverage/getting-medical-care/">HealthCare.gov on network coverage</a> and <a href="https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/what-good-faith-estimate">CMS on good faith estimates</a>.</p>
      </aside>
    </div>
  </article>;
}
