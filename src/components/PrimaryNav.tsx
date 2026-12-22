"use client";

import { ArticleSearch } from "./ArticleSearch";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { StageMark } from "@/components/graphics/Signals";

const sections = [
  { href: "/learn", label: "Learn", stage: "understand" },
  { href: "/tools", label: "Tools", stage: "measure" },
  { href: "/near-me", label: "Near me", stage: "care" },
  { href: "/directory", label: "Directory", stage: "care" },
  { href: "/log", label: "The Log", stage: "track" },
] as const;

export function PrimaryNav() {
  const pathname = usePathname();
  const root = "/" + pathname.split("/")[1];
  const section = root === "/map" ? "/near-me" : ["/reputation-vs-label", "/series", "/glossary"].includes(root) ? "/learn" : root;
  return (
    <nav className="primary-menu" aria-label="Primary">
      <details key={pathname} className="mobile-toggle">
        <summary aria-controls="primary-links">Menu</summary>
      </details>
      <div id="primary-links" className="sos-header__nav">
      {sections.map(({ href, label, stage }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={pathname === href ? "page" : section === href ? "location" : undefined}
          className="sos-header__link"
        >
          <StageMark stage={stage} />
          {label}
        </Link>
      ))}
      </div>
      <ArticleSearch />
    </nav>
  );
}
