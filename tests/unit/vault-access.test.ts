import { expect, it, vi } from "vitest";
import type { Db } from "@/db/client";
import { sessions, verificationTokens } from "@/db/schema";
import { vaultAdapter } from "@/lib/vault/adapter";
import { accountScope, revokeAccess } from "@/lib/vault/session-control";
import { makeUser, testDb } from "./helpers/db";

vi.mock("server-only", () => ({}));

it("expires credentials, consumes links once and revokes only the selected account", async () => {
  const { db, close } = await testDb();
  try {
    const connection = db as unknown as Db;
    const adapter = vaultAdapter(() => connection);
    const a = await makeUser(db, "first");
    const b = await makeUser(db, "second");
    expect(accountScope(a)).not.toBe(accountScope(b));
    const expires = new Date(Date.now() + 600_000);
    const past = new Date(Date.now() - 600_000);
    for (const [userId, sessionToken] of [[a, "phone"], [a, "desktop"], [b, "other"]]) {
      await adapter.createSession!({ userId, sessionToken, expires });
    }
    await adapter.createSession!({ userId: a, sessionToken: "old", expires: past });
    expect(await adapter.getSessionAndUser!("old")).toBeNull();
    expect(await adapter.updateSession!({ sessionToken: "old", expires })).toBeNull();
    await adapter.updateSession!({ sessionToken: "phone", userId: b, expires });
    expect((await adapter.getSessionAndUser!("phone"))?.user.id).toBe(a);

    const link = { identifier: "FIRST@example.test", token: "pending", expires };
    const second = { identifier: "second@example.test", token: "other", expires };
    await db.insert(verificationTokens).values({ ...link, expires: past });
    expect(await adapter.useVerificationToken!(link)).toBeNull();
    await db.insert(verificationTokens).values({ ...link, token: "stale", expires: past });
    await adapter.createVerificationToken!(link);
    await adapter.createVerificationToken!(second);
    expect(await db.select().from(sessions)).toHaveLength(3);
    expect(await db.select().from(verificationTokens)).toHaveLength(2);

    await revokeAccess(connection, a);
    expect(await adapter.getSessionAndUser!("phone")).toBeNull();
    expect(await adapter.getSessionAndUser!("desktop")).toBeNull();
    expect(await adapter.useVerificationToken!(link)).toBeNull();
    expect((await adapter.getSessionAndUser!("other"))?.user.id).toBe(b);
    expect(await adapter.useVerificationToken!(second)).toEqual(second);
    expect(await adapter.useVerificationToken!(second)).toBeNull();
    expect(await adapter.getUser!(a)).toBeTruthy();
  } finally {
    await close();
  }
}, 60000);
