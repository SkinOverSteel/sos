import { topics, topicPath } from "@/lib/topics";
import { momentGroups } from "@/lib/moment-groups";
import { articles } from "@/lib/articles";
import { ArticleMeta } from "./ArticleMeta";
import { RelatedArticles } from "./RelatedArticles";
import { EmergencyNotice } from "./EmergencyNotice";
import { JsonLd } from "./JsonLd";
import { Breadcrumbs } from "./Breadcrumbs";
import { MorseSOS } from "./MorseSOS";
import { citeText } from "./EvidenceCite";
import { SourceLink, SourcesCard } from "./SourcesCard";
import Link from "next/link";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import { TableOfContents, type TocItem } from "@/components/TableOfContents";

export function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return <section className="mt-11">
    <h2 className="sos-h2 mb-4" id={id}>{title}</h2>
    <div className="space-y-4">{children}</div>
  </section>;
}

function headingText(node: ReactNode): string {
  if (isValidElement<{children?: ReactNode}>(node)) return headingText(node.props.children);
  if (Array.isArray(node)) return node.map(headingText).join("");
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

// Derive links and targets together on the server, retaining authored deep links.
function prepareBody(nodes: ReactNode, items?: TocItem[], slug?: string): ReactNode {
  return Children.map(nodes, node => {
    if (typeof node === "string") return citeText(node, slug);
    if (!isValidElement<{children?: ReactNode; id?: string; title?: string; caption?: ReactNode; range?: ReactNode; prefetch?: boolean}>(node)) return node;
    const { children } = node.props;
    // Inline reading links can appear throughout a long article. Keep Next
    // navigation, but don't download each destination as it scrolls into view.
    if (node.type === Link) return cloneElement(node, { prefetch: false });
    if (isValidElement(node.props.range)) {
      return cloneElement(node, { range: prepareBody(node.props.range, undefined, slug) },
        prepareBody(children, items, slug));
    }
    if (node.props.caption) {
      return cloneElement(node, { caption: prepareBody(node.props.caption, undefined, slug) },
        prepareBody(children, items, slug));
    }
    if (!children || node.type === "a") return node;
    if (node.type === SourceLink && typeof children === "string") return citeText(children, slug);
    if (items && node.type === Section && node.props.title) {
      const id = node.props.id ?? "topic-" + (items.length + 1);
      items.push({id,label:node.props.title});
      return cloneElement(node,{id},prepareBody(children,items,slug));
    }
    if (items && node.type === "h2") {
      const label = headingText(children).trim();
      if (!label) return node;
      const id = node.props.id ?? "topic-" + (items.length + 1);
      items.push({ id, label });
      return cloneElement(node, { id });
    }
    if (typeof children === "string") return cloneElement(node, {}, citeText(children, slug));
    if (!Array.isArray(children) && !isValidElement(children)) return node;
    return cloneElement(node, {}, prepareBody(children, items, slug));
  });
}

export function ArticleShell({ toc, slug, children, className = "sos-article" }: {
  slug?: string;
  toc?: TocItem[];
  children: ReactNode;
  className?: string;
}) {
  const items = toc ?? [];
  // The individually authored Learn pages share a byline boundary. Keep
  // their schema and evidence notes, and present one consistent sequence.
  const nodes = Children.toArray(children);
  const header = nodes.findIndex(node => isValidElement(node) && node.type === ArticleMeta);
  if (slug && header >= 0) {
    const selection = articles.find(a => a.slug === slug)?.afterHours;
    const moment = selection && momentGroups.find(group => group.slugs.includes(slug));
    const schema = nodes.filter(node => isValidElement(node) && node.type === JsonLd);
    const body = nodes.slice(header + 1).filter(node =>
      !isValidElement(node) || (node.type !== MorseSOS && node.type !== RelatedArticles && node.type !== JsonLd));
    const sources = body.findIndex(node => isValidElement<{className?:string}>(node) &&
      (node.type === SourcesCard || node.props.className?.split(" ").includes("journal-sources")));
    const references = sources < 0 ? [] : body.splice(sources, 1);
    return <article className="night-story">
      {schema}
      {nodes.filter(node => isValidElement(node) && node.type === EmergencyNotice)}
      {nodes[header]}
      <div className="night-paper">
        <div className={className + " sos-reading__body"}>
          <Breadcrumbs slug={slug} />
          {topics.filter(t => t.articles.includes(slug)).map(t => <a key={t.slug} href={topicPath(t)} className="series-return">{t.title}</a>)}
          {slug === "miami-vegas-after-dark" && <Link prefetch={false} className="series-return" href="/reputation-vs-label#sin-dept">Sin Dept.</Link>}
          {moment && <a className="series-return" href={`/after-hours#${moment.id}`}>After Hours</a>}
          {prepareBody(body, toc ? undefined : items, slug)}
          {references}
          <RelatedArticles slug={slug} />
        </div>
      </div>
    </article>;
  }
  const body = prepareBody(children, toc ? undefined : items, slug);
  return (
    <div className={items.length ? "sos-reading" : "sos-reading sos-reading--solo"}>
      <article className={className + " sos-reading__body"}>{body}</article>
      {items.length > 0 && <TableOfContents items={items} />}
    </div>
  );
}
