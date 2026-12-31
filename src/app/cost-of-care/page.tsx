import { pageMetadata } from "@/lib/page-metadata";
import "../healthcare-navigation/playbook.css";
import "./care.css";

export const metadata = pageMetadata({
  title: "The Cost of Care",
  description: "Plan a first call, compare provider, lab and prescription quotes, then check a bill against your receipts and explanation of benefits.",
  path: "/cost-of-care",
});

const stages = [
  {
    id: "appointment",
    title: "Before the appointment",
    scene: "“Can I send you last Thursday’s results before I come in?”",
    intro: "Start with the office that knows you. Ask what they can handle, when you’d need a referral and whether you can pay per visit. Check the office and lab with your plan.",
    resources: [
      ["/healthcare-navigation", "The Healthcare Navigation Playbook", "Take three short scripts to your primary care office, health plan and a membership clinic."],
      ["/near-me", "Find care near you", "If you don’t have a regular office, look for a place to start and ask when it can see you."],
      ["/tools/appointment-sheet", "Appointment sheet", "Put the dates, results and questions you want to discuss on one page."],
    ],
    keep: "the order, the name of the lab and the reference number from your call.",
  },
  {
    id: "prices",
    title: "Before spending money",
    scene: "“When you say labs are included, does that cover the draw too?”",
    intro: "Get the same services priced over the same period. If the membership includes a test, count it once. Leave a blank beside any charge nobody has confirmed.",
    resources: [
      ["/directory", "Compare providers", "Choose providers to compare written quotes, a primary care estimate and the cost of leaving a membership."],
      ["/lab-bill", "The Lab Bill Nobody Explained", "Check one order for collection, processing, facility and follow-up fees before the draw."],
      ["/prescription-price-gap", "The Prescription Price Gap", "Compare insurance and cash prices for the same prescription, including delivery and subscriptions."],
      ["/tools/treatment-cost", "Treatment cost estimator", "Bring your figures together for a year of medication, visits, labs and supplies."],
    ],
    keep: "the written estimate, the list of included services and a receipt for anything you pay at the desk.",
  },
  {
    id: "bill",
    title: "After the appointment",
    scene: "“I paid $15 at the desk. Can you show me where it landed?”",
    intro: "Put the receipt beside the itemized bill and your plan’s explanation of benefits. Match the service date, provider and claim. If the draw site and lab sent separate statements, check each one separately.",
    resources: [
      ["/second-bill", "The Second Bill", "Walk through a sample claim, check a payment and print questions for the billing office or your plan."],
    ],
    keep: "the corrected statement or the name of the person checking the charge and the date you’ll follow up.",
  },
] as const;

export default function CostOfCare() {
  return <article className="sos-container">
    <div className="sos-paper care-playbook care-collection">
      <header>
        <p className="sos-kicker">US guide</p>
        <h1>The Cost of Care</h1>
        <p>Last Thursday’s lab report is in your inbox. A clinic is offering a year of care. Before you sign up, what could your primary care office already do?</p>
        <nav className="no-print" aria-label="Jump to a stage">
          {stages.map(stage => <a key={stage.id} href={"#" + stage.id}>{stage.title}</a>)}
        </nav>
      </header>
      {stages.map((stage,index) =>
        <section key={stage.id} id={stage.id} aria-labelledby={stage.id + "-title"}>
          <h2 id={stage.id + "-title"}><span aria-hidden="true">0{index+1}</span>{stage.title}</h2>
          <blockquote>{stage.scene}</blockquote>
          <p>{stage.intro}</p>
          <ul>
            {stage.resources.map(([path,label,description]) =>
              <li key={path}>
                <a href={path}>{label}<span aria-hidden="true"> →</span></a>
                <p>{description}</p>
              </li>)}
          </ul>
          <p className="care-keep"><strong>Keep</strong> {stage.keep}</p>
        </section>)}
    </div>
  </article>;
}
