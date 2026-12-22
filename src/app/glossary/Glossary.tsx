"use client";

import { useState } from "react";

type Term = {name:string; description:string; slug:string; id:string; title:string};

export function Glossary({entries}: {entries:Term[]}) {
  const [query,setQuery] = useState("");
  const results = entries.filter(({name,description}) =>
    (name+" "+description).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <label className="grid gap-2 my-5">Filter terms
      <input type="search" className="sos-field" placeholder="Search terms and definitions"
        value={query} onChange={event => setQuery(event.target.value)} />
    </label>
    <nav className="term-index" aria-label="Jump to a letter">
      {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ",letter => {
        const first = results.find(term => term.name.startsWith(letter));
        return first ? <a key={letter} href={"#"+first.id}>{letter}</a> : <span key={letter}>{letter}</span>;
      })}
    </nav>
    {!results.length && <p role="status">No matching terms.</p>}
    <dl>{results.map(({name,description,slug,id,title}) => <div key={id} id={id} className="term">
      <dt><a href={"#"+id}>{name}</a></dt>
      <dd>{description}<small className="block mt-2">Related: <a href={"/learn/"+slug}>{title}</a></small></dd>
    </div>)}</dl>
  </>;
}
