import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HandleForm } from "@/components/vault/HandleForm";
import { suggestHandle } from "@/lib/vault/handle";
import { getViewer } from "@/lib/vault/viewer";

export const metadata: Metadata = { title: "Pick a handle" };

export default async function WelcomePage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/vault/sign-in");
  if (viewer.handle) redirect("/vault");
  return (
    <div className="sos-vault__stack">
      <div>
        <p className="sos-kicker">One step</p>
        <h1>Pick a handle</h1>
        <p className="sos-note" style={{ maxWidth: "60ch" }}>
          Your handle is the only name anyone here sees, on your clinician
          export and, when it opens, in the community. We suggested one; keep it
          or make your own.
        </p>
      </div>
      <HandleForm suggestion={suggestHandle()} />
    </div>
  );
}
