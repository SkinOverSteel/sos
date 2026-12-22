"use client";

import { Readout } from "../Surfaces";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { STATES } from "@/lib/nearme";
import { metroRows } from "@/lib/metro-rows";

const groups = STATES.map(({ state, name }) => ({
  state, name, rows: metroRows.filter(row => row.states[0] === state),
})).filter(group => group.rows.length);
const pageSize = 50;

function MetroGroup({ group, first, byName }: {
  group: typeof groups[number]; first: boolean; byName: boolean;
}) {
  const [open, setOpen] = useState(first);
  const [page, setPage] = useState(0);
  const rows = [...group.rows].sort((a, b) =>
    (byName ? 0 : b.mii - a.mii) || a.name.localeCompare(b.name, "en-US")
  );
  const id = `metros-${group.state}`;
  return (
    <section className="sos-metros__group">
      <h2 className="sos-h2">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {group.name} <span aria-hidden="true">{open ? "−" : "+"}</span>
        </button>
      </h2>
      <div id={id} className={open ? undefined : "sos-metros__rows--collapsed"}>
        {rows.slice(page * pageSize, (page + 1) * pageSize).map(row => (
          <Link className="sos-metros__row" key={row.slug} href={`/map/${row.slug}`} prefetch={false}>
            <strong>{row.name}{row.states.length > 1 && <small className="block">spans {row.states.slice(1).join(", ")}</small>}</strong>
            <span className="sos-metros__bar" aria-hidden="true"><i style={{ width: row.mii + "%" }} /></span>
            <Readout className="metro-score" title="Metabolic Infrastructure Index — density of mapped services, not a quality rating">
              MII {row.mii * 10} <small>({row.mii}/100 on map)</small>
            </Readout>
            <span><span aria-hidden="true">· </span>{row.total.toLocaleString("en-US")} listings</span>
          </Link>
        ))}
        {rows.length > pageSize && <div className="sos-metros__controls">
          <button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
          <span role="status">Page {page + 1} of {Math.ceil(rows.length / pageSize)}</span>
          <button disabled={(page + 1) * pageSize >= rows.length} onClick={() => setPage(page + 1)}>Next</button>
        </div>}
      </div>
    </section>
  );
}

function List({ state = "", sort = "mii" }) {
  function change(key: string, value: string) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.pushState(null, "", url);
  }
  return (
    <section aria-label="Metros at street scale" className="sos-metros">
      <p className="sos-kicker">Metros at street scale · MII · 0–1000</p>
      <p className="sos-note">Metabolic Infrastructure Index measures service density. This list shows ten times the map score. Each metro appears under its primary state.</p>
      <div className="sos-metros__controls">
        <label>State
          <select className="sos-field" value={state} onChange={e => change("state", e.target.value)}>
            <option value="">All states</option>
            {groups.map(g => <option key={g.state} value={g.state}>{g.name}</option>)}
          </select>
        </label>
        <label>Sort by
          <select className="sos-field" value={sort} onChange={e => change("sort", e.target.value)}>
            <option value="mii">MII</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      {groups.filter(g => !state || g.state === state).map((group, index) => (
        <MetroGroup key={state + group.state} group={group} first={index === 0} byName={sort === "name"} />
      ))}
    </section>
  );
}

function FilteredList() {
  const params = useSearchParams();
  const state = groups.find(g => g.state === params.get("state"))?.state;
  return <List state={state} sort={params.get("sort") === "name" ? "name" : "mii"} />;
}

export function MetroList() {
  return <Suspense fallback={<List />}><FilteredList /></Suspense>;
}
