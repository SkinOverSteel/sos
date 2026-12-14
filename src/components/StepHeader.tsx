import Image from "next/image";
import { StageMark } from "@/components/graphics/Signals";
import { stages as STEPS } from "@/assets/brand/signals";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The workflow header: a mono step kicker ("01 · Understand") over a large
 * editorial title, with an optional lede and a right-hand link. The
 * homepage uses it for each section; the hub pages use it as their H1 so a
 * reader arriving from search gets the same orientation the front door gives.
 *
 * Steps are fixed site-wide: 01 Understand (Learn), 02 Measure (Tools),
 * 03 Find care (Near me, Directory), 04 Track (The Log).
 */
export { STEPS };
export type StepKey = keyof typeof STEPS;

export function StepHeader({
  id,
  step,
  title,
  as: Tag = "h2",
  children,
  more,
  className,
}: {
  id?: string;
  step: StepKey;
  title: ReactNode;
  /** Heading level: the hub pages pass "h1". */
  as?: "h1" | "h2";
  /** Lede paragraph under the title. */
  children?: ReactNode;
  more?: { href: string; label: string };
  className?: string;
}) {
  const { step: n, verb } = STEPS[step];
  return (
    <div className={["sos-home__section-head", className].filter(Boolean).join(" ")}>
      <div>
        <p className="sos-home__step">
          <StageMark stage={step} /><b>{n}</b> · {verb}
        </p>
        <Tag id={id} className="sos-home__title">
          {title}
        </Tag>
        {children ? <p>{children}</p> : null}
      </div>
      {more ? (
        <Link href={more.href} className="sos-home__more">
          {more.label}
        </Link>
      ) : null}
    </div>
  );
}

const leadImages = {
  measure: ["clinical-signal", 304],
  care: ["chairs", 246],
  track: ["rain", 246],
} as const;

export function HubLead({ step, title, children }: {
  step: keyof typeof leadImages;
  title: ReactNode;
  children: ReactNode;
}) {
  const [frame, height] = leadImages[step];
  return (
    <div className="hub-lead">
      <StepHeader as="h1" step={step} title={title} className="sos-page-head">
        {children}
      </StepHeader>
      <Image src={`/editorial/${frame}.webp`} alt="" width={760} height={height} unoptimized loading="eager" />
    </div>
  );
}
