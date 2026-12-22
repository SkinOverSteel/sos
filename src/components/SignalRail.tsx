import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { articleCount } from "@/lib/articles";
import { liveTools } from "@/lib/tools";

/** Home only. The totals come from the published registries. */
export function SignalRail() {
  return (
    <div className="sos-home__rail">
      <MorseSOS />
      <span>
        <b>{articleCount}</b>{" "}
        articles with evidence labels
      </span>
      <span>
        <b>{liveTools.length}</b>{" "}
        tools that calculate or prepare documents in your browser
      </span>
      <span className="sos-home__rail-note">
        <Link prefetch={false} href="/methodology" className="sos-home__more">
          The standard →
        </Link>
      </span>
    </div>
  );
}
