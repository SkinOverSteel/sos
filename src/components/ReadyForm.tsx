"use client";

import { useSyncExternalStore, type ComponentPropsWithRef } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// These calculators only work locally. A native GET before hydration would
// discard the inputs and could put named controls in the address bar.
export function ReadyForm({children, ...props}: ComponentPropsWithRef<"form">) {
  const ready = useSyncExternalStore(subscribe, client, server);
  return <form {...props} inert={!ready} aria-busy={!ready}>
    <noscript>Enable JavaScript to use this tool in your browser.</noscript>
    {children}
  </form>;
}
