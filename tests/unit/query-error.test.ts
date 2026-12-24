import { afterAll, beforeAll, expect, it } from "vitest";
import { isDuplicate } from "@/db/errors";
import { users } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";
import { confirmUrl } from "@/lib/vault/email";
import { testDb } from "./helpers/db";

let db: VaultDb;
let close: () => Promise<void>;
beforeAll(async () => ({ db, close } = await testDb()));
afterAll(() => close());

it("recognizes a taken handle, and an error never carries the member's values", async () => {
  await db.insert(users).values({ email: "first@example.test", handle: "same-handle" });
  const err = await db.insert(users).values({ email: "second@example.test", handle: "same-handle" }).then(() => null, (e: unknown) => e);
  expect(isDuplicate(err)).toBe(true);
  const { message, stack } = err as Error;
  expect(JSON.stringify([message, stack, err])).not.toMatch(/second@|same-handle/);
  expect((err as Error).cause).toBeUndefined();
});

it("the emailed link opens the confirm page with the token intact", () => {
  const url = new URL(confirmUrl("https://skinoversteel.com/api/auth/callback/resend?callbackUrl=%2Fvault&token=t&email=a%2Bb%40example.test"));
  expect(url.pathname).toBe("/vault/sign-in/confirm");
  expect([url.searchParams.get("token"), url.searchParams.get("email")]).toEqual(["t", "a+b@example.test"]);
});
