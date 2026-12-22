import { articles } from "@/lib/articles";
import { Glossary } from "./Glossary";
import { pageMetadata } from "@/lib/page-metadata";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";

const terms = [
  ["Alginate","An alginate forms a floating barrier that helps keep stomach contents from washing back up.","acid-lineup"],
  ["Chemsex","Chemsex means using certain drugs to facilitate or prolong sex.","what-is-chemsex"],
  ["Doppler ultrasound","A penile Doppler scan uses sound waves to measure blood flow.","penile-doppler-ultrasound"],
  ["Erectile dysfunction (ED)","ED means ongoing difficulty getting or keeping an erection firm enough for sex.","ed-workup"],
  ["Free testosterone","Free testosterone is the portion of testosterone in your blood that is unbound to proteins.","read-your-labs"],
  ["Hematocrit","Hematocrit measures the fraction of your blood volume made up of red blood cells.","trt-high-hematocrit"],
  ["Libido","Libido means your desire for sex.","low-desire-vs-ed"],
  ["Nocturnal tumescence","Nocturnal tumescence means erections during sleep.","nocturnal-tumescence-testing"],
  ["PDE5 inhibitor","A PDE5 inhibitor slows the breakdown of a signal that helps penile smooth muscle relax.","pde5-lineup"],
  ["Pelvic floor","The pelvic floor is a group of muscles that supports your pelvic organs.","pelvic-floor-and-erections"],
  ["Priapism","Priapism is a prolonged erection that persists without sexual stimulation and needs emergency care at four hours.","priapism-clock"],
  ["Testosterone replacement therapy (TRT)","TRT is prescribed testosterone treatment for diagnosed deficiency.","testosterone-therapy"],
];
export const metadata = pageMetadata({
  title: "Glossary",
  path: "/glossary",
  description: "Look up sexual health terms from erectile dysfunction to testosterone therapy and follow each definition to its evidence-graded article.",
});

export default function Page() {
  const entries = terms.map(([name,description,slug]) => ({
    name,description,slug,id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/, ""),
    title:articles.find(a => a.slug === slug)!.title,
  }));
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Glossary</h1>
      <JsonLd data={{"@context":"https://schema.org","@type":"DefinedTermSet",name:"Glossary",
        url:SITE.url+"/glossary",
        hasDefinedTerm: entries.map(({name,description,id}) => ({"@type":"DefinedTerm",name,description,url:SITE.url+"/glossary#"+id}))}} />
      <Glossary entries={entries} />
      <p><a href="/corrections">Missing a term?</a></p>
    </article>
  );
}
