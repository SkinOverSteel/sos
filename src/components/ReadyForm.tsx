"use client";

import { useSyncExternalStore, type ComponentPropsWithRef } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

/** False until React runs the page. A control used before then loses its value. */
export const useReady = () => useSyncExternalStore(subscribe, client, server);

// These calculators only work locally. A native GET before hydration would
// discard the inputs and could put named controls in the address bar.
export function ReadyForm({children, ...props}: ComponentPropsWithRef<"form">) {
  const ready = useReady();
  return <form {...props} inert={!ready} aria-busy={!ready}>
    <noscript>Enable JavaScript to use this tool in your browser.</noscript>
    {children}
  </form>;
}
