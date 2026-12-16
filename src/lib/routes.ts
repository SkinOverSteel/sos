/**
 * Situation routes into the library, shared by the homepage and the /learn
 * hub. Where a reader starts is a function of where they're stuck, not of the
 * article taxonomy: each route names the situation it's best for and the
 * concrete thing the reader leaves with, then hands them the first article in
 * that path. The one non-/learn route is deliberate: the crisis path belongs
 * one tap away, not buried mid-list.
 */
import type { situationPaths } from "@/assets/brand/signals";

export type Route = {
  mark: keyof typeof situationPaths;
  title: string;
  bestFor: string;
  leavesWith: string;
  href: string;
  startWith: string;
};

export const ROUTES: Route[] = [
  {
    mark: "signal",
    title: "My erections have changed",
    bestFor:
      "You’ve noticed a change in firmness or how long an erection lasts.",
    leavesWith:
      "What to track and why your clinician may ask about heart health.",
    href: "/learn/erectile-function-signal",
    startWith: "Erectile function is a signal",
  },
  {
    mark: "labs",
    title: "I have my lab results",
    bestFor:
      "You’re looking at total testosterone, free testosterone or SHBG.",
    leavesWith:
      "Which numbers go together and why the time of your blood draw matters.",
    href: "/learn/read-your-labs",
    startWith: "Read your labs",
  },
  {
    mark: "treatment",
    title: "I’m comparing ED pills",
    bestFor:
      "You want to understand the differences between daily and as-needed options.",
    leavesWith:
      "How long each medicine lasts and which interactions to check.",
    href: "/learn/pde5-lineup",
    startWith: "The PDE5 line-up",
  },
  {
    mark: "cost",
    title: "I have a treatment quote",
    bestFor:
      "You have a monthly price but can’t tell what’s included.",
    leavesWith:
      "How to check for separate visit, lab and refill charges.",
    href: "/learn/what-it-costs",
    startWith: "What it costs",
  },
  {
    mark: "urgent",
    title: "I need help now",
    bestFor:
      "A ring is stuck, an erection has lasted 4 hours or you have severe pain sooner. Go to the nearest emergency department now.",
    leavesWith:
      "What to tell the emergency team and where to get crisis support.",
    href: "/support",
    startWith: "Support",
  },
];
