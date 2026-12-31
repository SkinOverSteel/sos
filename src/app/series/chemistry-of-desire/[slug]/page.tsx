import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { essays, essayPath, volume, volumeOne, secondTitle } from "@/lib/desire";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import "../../../healthcare-navigation/playbook.css";
import "./essay.css";

type Props = { params: Promise<{slug: string}> };
export const dynamicParams = false;
export function generateStaticParams() {
  return essays.map(({slug}) => ({slug}));
}

async function entry({params}: Props) {
  const {slug} = await params;
  const essay = essays.find(item => item.slug === slug);
  if (!essay) notFound();
  return essay;
}

export async function generateMetadata(props: Props) {
  const essay = await entry(props);
  return pageMetadata({
    title: essay.search, shareTitle: essay.title, path: essayPath(essay.slug),
    description: essay.deck + ` The Chemistry of Desire, Volume ${"other" in essay ? "II" : "I"}.`,
    type: "article",
  });
}

export default async function Essay(props: Props) {
  const essay = await entry(props);
  const index = essays.indexOf(essay);
  const second = "other" in essay;
  const number = second ? index - volumeOne.length : index;
  const next = essays[index + 1];
  let onward = "From the library";
  if (next) {
    onward = second ? "Next in Volume II" : "Next in Volume I";
    if (!second && "other" in next) onward = `Volume II · ${secondTitle}`;
  }
  return <article className="sos-container">
    <div className="sos-paper care-playbook desire-essay">
      <a className="sos-kicker" href={second ? "/series#chemistry-of-desire-ii" : "/series#chemistry-of-desire"}>{volume} · {second ? `Volume II · ${secondTitle}` : "Volume I"}</a>
      <p className="desire-label">Essay 0{number+1} of 03 · Skin Over Steel editorial desk</p>
      <h1>{essay.title}</h1>
      <p className="desire-deck">{essay.deck}</p>
      <div className="desire-label"><span>Editorial opening</span> · Fictional scene</div>
      {essay.scene.map(line => <p key={line}>{line}</p>)}
      {"other" in essay && <details className="desire-other">
        <summary>The Other Side <span>· Mara</span></summary>
        {essay.other.map(line => <p key={line}>{line}</p>)}
      </details>}
      <h2>{essay.heading}</h2>
      {essay.body.map(line => <p key={line}>{line}</p>)}
      <p className="desire-turn">{essay.turn}</p>
      {essay.ending.map(line => <p key={line}>{line}</p>)}
      <aside aria-label="Research and limits">
        <EvidenceBadge grade={essay.grade} />
        <p>{essay.scope}</p>
        <ol>{essay.sources.map(([id,label]) => <li key={id}>
          <a href={"https://pubmed.ncbi.nlm.nih.gov/"+id+"/"}>{label}</a>
        </li>)}</ol>
      </aside>
      <footer>
        <span className="desire-label">{onward}</span>
        <a href={next ? essayPath(next.slug) : "/learn/low-desire-vs-ed"}>
          {next ? next.title : "How to tell low desire from difficulty getting an erection"} <span aria-hidden="true">→</span>
        </a>
      </footer>
    </div>
  </article>;
}
