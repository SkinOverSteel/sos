"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const Selection = createContext<{selected:string[]; toggle:(slug:string)=>void} | null>(null);

export function CompareSelection({ children }: { children:ReactNode }) {
  const [selected,setSelected] = useState<string[]>([]);
  function toggle(slug:string) {
    setSelected(current => current.includes(slug)
      ? current.filter(id => id !== slug)
      : current.length < 3 ? [...current,slug] : current);
  }
  const query = new URLSearchParams(selected.map((slug,i) => ["abc"[i],slug]));
  return <Selection.Provider value={{selected,toggle}}>
    {children}
    {selected.length > 0 && <aside className="compare-bar">
      <span role="status">{selected.length} of 3 selected</span>
      <button onClick={() => setSelected([])}>Clear</button>
      <a className="sos-btn sos-btn--primary" href={"/directory/compare?"+query}>Compare {selected.length}</a>
    </aside>}
  </Selection.Provider>;
}

export function CompareBox({slug,name}: {slug:string; name:string}) {
  const {selected,toggle} = useContext(Selection)!;
  const checked = selected.includes(slug);
  return <label className="compare-box">
    <input type="checkbox" checked={checked} disabled={!checked && selected.length===3}
      onChange={() => toggle(slug)} /> Compare<span className="sr-only"> {name}</span>
  </label>;
}
