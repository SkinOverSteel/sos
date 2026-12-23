import { describe, it, expect } from "vitest";
import { newLog, parseImport, type Log } from "@/lib/log";
import { summarize } from "@/components/LogDashboard";

describe("progress review", () => {
  it("counts calendar days inclusively and excludes future or invalid entries", () => {
    const log: Log = {...newLog(), checkins:["2024-01-01","2024-02-01","2024-02-29","2024-03-01","2024-03-30","2024-03-31","2024-02-31"].map((date,i)=>({
      id:String(i),date,firmness:i===4?4:2,confidence:3,notes:"",sideEffects:"",
    }))};
    expect(summarize(log,30,"2024-03-30",[])).toMatchObject({count:2,firmness:"3.0",start:"2024-03-01"});
    expect(summarize(log,60,"2024-03-30",[]).count).toBe(4);
    expect(summarize(log,90,"2024-03-30",[]).count).toBe(5);
    log.outcome={date:"2024-03-01",result:"improved",shim:null,summary:""};
    expect(summarize(log,30,"2024-03-30",[]).end).toBe("2024-03-01");
  });
  it("rejects corrupt backup readings and loads old backups", () => {
    const log = newLog();
    expect(parseImport(JSON.stringify(log))).toEqual(log);
    const row = {id:"one", measure:"total", value:"500",day:"2024-02-29"};
    for (const bad of [{day:"2024-02-31"},{value:"Infinity"},{measure:"__proto__"}]) {
      expect(parseImport(JSON.stringify({...log,labHistory:[{...row,...bad}]}))).toBeNull();
    }
  });
});

it("compares adjacent periods without counting any day twice", () => {
  const log = newLog();
  log.checkins = ["2024-01-30","2024-01-31","2024-02-29","2024-03-01","2024-03-30","2024-03-31"].map((date,i) => ({
    id:String(i), date, firmness:i<3 ? 2 : 4, confidence:3, notes:"", sideEffects:"",
  }));
  const result = summarize(log,30,"2024-03-30",[]);
  expect(result).toMatchObject({start:"2024-03-01",end:"2024-03-30",count:2,firmness:"4.0"});
  expect(result.previous).toMatchObject({start:"2024-01-31",end:"2024-02-29",count:2,firmness:"2.0"});
  expect(summarize(newLog(),30,"2024-03-30",[]).previous.firmness).toBe("—");
});
