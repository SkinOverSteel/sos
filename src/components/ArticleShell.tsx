import { citeText } from "./EvidenceCite";
import { SourceLink } from "./SourcesCard";
import Link from "next/link";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import { TableOfContents, type TocItem } from "@/components/TableOfContents";

function headingText(node: ReactNode): string {
  if (isValidElement<{children?: ReactNode}>(node)) return headingText(node.props.children);
  if (Array.isArray(node)) return node.map(headingText).join("");
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

// Derive links and targets together on the server, retaining authored deep links.
function prepareBody(nodes: ReactNode, items?: TocItem[], slug?: string): ReactNode {
  return Children.map(nodes, node => {
    if (typeof node === "string") return citeText(node, slug);
    if (!isValidElement<{children?: ReactNode; id?: string}>(node)) return node;
    const { children } = node.props;
    if (!children || node.type === "a" || node.type === Link || node.type === SourceLink) return node;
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
  const body = prepareBody(children, toc ? undefined : items, slug);
  return (
    <div className={items.length ? "sos-reading" : "sos-reading sos-reading--solo"}>
      <article className={className + " sos-reading__body"}>{body}</article>
      {items.length > 0 && <TableOfContents items={items} />}
    </div>
  );
}
