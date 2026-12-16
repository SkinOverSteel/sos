import { describe, expect, it } from "vitest";
import {
  displayListingAddress,
  displayListingName,
  normalizeListingAddress,
  normalizeListingName,
} from "@/lib/nearme";

describe("normalizeListingName", () => {
  it("drops a bare integer sitting before a credential", () => {
    const result = normalizeListingName("RINAL PATEL 30 MD PA");
    expect(result.value).toBe("RINAL PATEL MD PA");
    expect(result.changes).toHaveLength(1);
    expect(result.changes[0]!.reason).toMatch(/stray token "30"/);
    expect(displayListingName("RINAL PATEL 30 MD PA")).toBe("Rinal Patel MD PA");
  });

  it("leaves numbered business names and GLP-1 placeholders alone", () => {
    expect(normalizeListingName("HIGHWAY 30 FAMILY MEDICAL CENTER, PA").value).toBe(
      "HIGHWAY 30 FAMILY MEDICAL CENTER, PA",
    );
    expect(normalizeListingName("HOSPITAL DISTRICT NO 1 CRAWFORD COUNTY").changes).toHaveLength(0);
    expect(normalizeListingName("GLP-1 prescribing practice").value).toBe("GLP-1 prescribing practice");
    expect(normalizeListingName("MIDWEST EXPRESS CARE 2 INC").changes).toHaveLength(0);
  });
});

describe("normalizeListingAddress", () => {
  it("rewrites Blve to Blvd and leaves real Blvd alone", () => {
    const result = normalizeListingAddress("1515 HOLCOMBE BLVE");
    expect(result.value).toBe("1515 HOLCOMBE BLVD");
    expect(result.changes[0]!.reason).toBe("Blve → Blvd");
    expect(displayListingAddress("1515 HOLCOMBE BLVE")).toBe("1515 Holcombe Blvd");
    expect(normalizeListingAddress("11548 BELLAIRE BLVD").changes).toHaveLength(0);
  });
});
