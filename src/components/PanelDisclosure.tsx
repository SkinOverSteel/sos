import Link from "next/link";

/**
 * The one disclosure for links to hormonepanel.com, our sister site and only
 * source of revenue. Place it beside the link, not at the foot of the page:
 * `npm run seo:check` fails a page that links there without it.
 */
export function PanelDisclosure() {
  return (
    <span className="sos-note">
      hormonepanel.com is our sister site. We may earn a fee if you order through it.{" "}
      <Link prefetch={false} href="/disclosure">How we&apos;re funded</Link>
    </span>
  );
}
