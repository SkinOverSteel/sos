import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { essays, essayPath, volume } from "@/lib/desire";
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
    description: essay.deck + " The Chemistry of Desire, Volume I.",
    type: "article",
  });
}

export default async function Essay(props: Props) {
  const essay = await entry(props);
  const index = essays.indexOf(essay);
  const next = essays[index + 1];
  return <article className="sos-container">
    <div className="sos-paper care-playbook desire-essay">
      <a className="sos-kicker" href="/series#chemistry-of-desire">{volume} · Volume I</a>
      <p className="desire-label">Essay 0{index+1} of 03 · Skin Over Steel editorial desk</p>
      <h1>{essay.title}</h1>
      <p className="desire-deck">{essay.deck}</p>
      <div className="desire-label"><span>Editorial opening</span> · Fictional scene</div>
      {essay.scene.map(line => <p key={line}>{line}</p>)}
      <h2>{essay.heading}</h2>
      {essay.body.map(line => <p key={line}>{line}</p>)}
      <p className="desire-turn">{essay.turn}</p>
      {essay.ending.map(line => <p key={line}>{line}</p>)}
      <aside aria-label="Research and limits">
        <EvidenceBadge grade={essay.grade} />
        <p>{essay.scope}</p>
        <ul>{essay.sources.map(([id,label]) => <li key={id}>
          <a href={"https://pubmed.ncbi.nlm.nih.gov/"+id+"/"}>{label}</a>
        </li>)}</ul>
      </aside>
      <footer>
        <span className="desire-label">{next ? "Next in Volume I" : "From the library"}</span>
        <a href={next ? essayPath(next.slug) : "/learn/low-desire-vs-ed"}>
          {next ? next.title : "How to tell low desire from difficulty getting an erection"} <span aria-hidden="true">→</span>
        </a>
      </footer>
    </div>
  </article>;
}
