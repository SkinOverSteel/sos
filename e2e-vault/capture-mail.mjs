// Test only. Loaded with `node --import`, it writes sign-in emails to MAIL_LOG
// instead of calling Resend, and refuses addresses that start with "bounce".
import { appendFileSync } from "node:fs";

const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = String(input?.url ?? input);
  if (!url.startsWith("https://api.resend.com/")) return real(input, init);
  if (JSON.parse(init.body).to.startsWith("bounce")) return new Response("{}", { status: 500 });
  appendFileSync(process.env.MAIL_LOG, init.body + "\n");
  return new Response("{}", { status: 200 });
};
