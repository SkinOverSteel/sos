import type { Metadata } from "next";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";

export const metadata: Metadata = {
  title: "Signal lost (404)",
};

export default function NotFound() {
  return (
    <section className="lost-signal">
      <div className="lost-signal__number" aria-hidden="true">
        4<span className="morse-o" />4
      </div>
      <div className="lost-signal__message">
        <p className="sos-kicker">404 · Page not found</p>
        <h1 className="sos-h1">No <em>signal</em> here</h1>
        <p className="lost-signal__copy">
          This link may be out of date. Try the library or start again from home.
        </p>
        <div className="lost-signal__links">
          <Link href="/learn" className="sos-btn sos-btn--primary">The library</Link>
          <Link href="/" className="sos-btn sos-btn--ghost">Home</Link>
          <Link href="/support" className="sos-btn sos-btn--ghost">Get support now</Link>
        </div>
        <MorseSOS dim />
      </div>
    </section>
  );
}
