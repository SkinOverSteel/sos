import { expect, it } from "vitest";
import { vitalGrade } from "@/lib/vitals";

it("only counts coarse Web Vitals grades on the same public landing page", () => {
  expect(vitalGrade("LCP",2500,"/","/")).toEqual({metric:"LCP",grade:"good"});
  expect(vitalGrade("INP",501,"/learn","/learn")?.grade).toBe("poor");
  expect(vitalGrade("CLS",0.25,"/tools","/tools")?.grade).toBe("needs-improvement");
  for(const path of ["/log","/prep-packet","/vault","/tools/erectile-function-score","/support","/near-me"]) {
    expect(vitalGrade("LCP",400,path,path)).toBeNull();
    expect(vitalGrade("CLS",.1,"/",path)).toBeNull();
    expect(vitalGrade("INP",200,path,"/")).toBeNull();
  }
  expect(vitalGrade("FCP",123,"/","/")).toBeNull();
});
