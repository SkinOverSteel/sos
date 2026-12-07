import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

/** Serve the approved square S at the Organization schema's stable URL. */
export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/icon-512.png"));
  return new Response(new Uint8Array(logo), { headers: { "Content-Type": "image/png" } });
}
