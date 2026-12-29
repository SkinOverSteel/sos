"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  ["/learn", "Learn"], ["/tools", "Tools"], ["/near-me", "Near me"],
  ["/directory", "Directory"], ["/support", "Support"],
];

export function PrimaryNav() {
  const pathname = usePathname();
  const root = "/" + pathname.split("/")[1];
  const section = ["/log", "/prep-packet", "/labs"].includes(root) ? "/tools"
    : root === "/map" ? "/near-me"
    : ["/after-hours", "/series", "/glossary", "/reputation-vs-label"].includes(root) ? "/learn" : root;
  return (
    <nav aria-label="Primary">
      {sections.map(([href, label]) => (
        <Link className="night-link" key={href} href={href} prefetch={false}
          aria-current={pathname === href ? "page" : section === href ? "location" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
