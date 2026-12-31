import { pageMetadata } from "@/lib/page-metadata";
import { PrintSheet } from "./PrintSheet";
import "./playbook.css";

export const metadata = pageMetadata({
  title: "The Healthcare Navigation Playbook",
  description: "Ask primary care, your health plan and a membership clinic the same questions about visits, labs and prescriptions before you sign up.",
  path: "/healthcare-navigation",
});

export default function HealthcareNavigation() {
  return <article className="sos-container">
    <div className="sos-paper care-playbook">
      <header>
        <a className="no-print" href="/cost-of-care#appointment">← The Cost of Care</a>
        <p className="sos-kicker">The Healthcare Navigation Playbook · US</p>
        <h1>Before you buy another year of care</h1>
        <p>The checkout page says “labs included.” You have results in your inbox from last Thursday. Does anyone need to draw blood again?</p>
        <p>Before buying more healthcare, understand the healthcare you already have.</p>
        <PrintSheet />
      </header>

      <section id="office">
        <h2>Call the office that knows you</h2>
        <blockquote>“I’m looking at a membership for a concern I’d like to discuss with you first. Can I send my recent results before we meet? What can we handle here and when would you bring in a specialist?”</blockquote>
        <p>Bring the dates, the reports and the question you want answered. Let the clinician decide which results are useful. Ask who will explain the next result, how you’ll hear back and whom to call if you don’t.</p>
        <p>Ask the billing desk for a price per visit and the likely number of follow-ups. If you don’t have a regular office, ask your plan which practices are taking new patients, then confirm the first available appointment with the practice.</p>
        <p className="call-line">Next visit, likely cost and who follows up</p>
      </section>

      <section id="coverage">
        <h2>Check each bill with your plan</h2>
        <blockquote>“Can you check my exact plan for this office, the lab that will run the tests and my pharmacy? What would I owe for each, given where my deductible stands today?”</blockquote>
        <p>Get the lab’s name from the office first. Ask whether you need a referral or advance approval and who submits it. For a prescription, check the drug list, any coverage restrictions and the cost for the same quantity at your pharmacy.</p>
        <p>Write down the date and call reference. Ask when the deductible resets if you’re pricing a full year.</p>
        <p><strong>Paying directly?</strong> Ask each office and lab for a written good faith estimate before scheduling. Ask whether the draw, testing and follow-up are priced separately.</p>
        <p className="no-print">Taking an order to the lab? <a href="/lab-bill">The Lab Bill Nobody Explained</a> has a printable checklist and a place to compare fees.</p>
        <p className="no-print">Have a cash price and an insurance quote? <a href="/prescription-price-gap">The Prescription Price Gap</a> compares a year of fills and fees.</p>
        <p className="call-line">Office, lab, pharmacy and call reference</p>
      </section>

      <section id="membership">
        <h2>Put a price on what the membership adds</h2>
        <blockquote>“Which visits and tests does the fee cover? Who answers between visits? If I give notice after month three, what’s my final bill and when does billing stop?”</blockquote>
        <p>Get the minimum term, renewal date, cancellation method and notice deadline in writing. Ask how to get a copy of your records if you leave.</p>
        <p><strong>A fictional quote.</strong> Your office quotes $150 per visit for four visits and $200 for labs. That’s $800. A clinic quotes $90 a month for those same visits and labs, with no other fees. That’s $1,080. Prescriptions cost the same either way in this example.</p>
        <p>The difference is $280 for the year. If the extra buys an earlier appointment or a reliable reply between visits, ask how soon and from whom. Decide what that access is worth to you. Leave unanswered costs open until you have a figure.</p>
        <p className="call-line">What the fee adds, final bill and last day to cancel</p>
      </section>

      <p className="no-print">Already have a bill? <a href="/second-bill">The Second Bill</a> walks through an explanation of benefits and helps you check a payment.</p>
      <aside aria-label="US coverage and billing sources">
        <h2>Check the details</h2>
        <p>HealthCare.gov covers <a href="https://www.healthcare.gov/using-marketplace-coverage/getting-medical-care/">finding care in your network</a>, <a href="https://www.healthcare.gov/choose-a-plan/plan-types/">referral rules by plan</a> and <a href="https://www.healthcare.gov/using-marketplace-coverage/prescription-medications/">prescription coverage</a>. See also the <a href="https://www.cms.gov/medical-bill-rights/help/guides/good-faith-estimate">CMS guide to good faith estimates</a> and the <a href="https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions">FTC guide to automatic renewals</a>.</p>
      </aside>
      <footer className="no-print">
        <p>Have both quotes? Match the services and frequency, then enter your out-of-pocket estimates.</p>
        <a href="/directory">Compare providers →</a>
      </footer>
    </div>
  </article>;
}
