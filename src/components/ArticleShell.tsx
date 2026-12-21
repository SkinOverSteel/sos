import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import { TableOfContents, type TocItem } from "@/components/TableOfContents";

function headingText(node: ReactNode): string {
  if (isValidElement<{children?: ReactNode}>(node)) return headingText(node.props.children);
  if (Array.isArray(node)) return node.map(headingText).join("");
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

// Derive links and targets together on the server, retaining authored deep links.
function collectHeadings(nodes: ReactNode, items: TocItem[]): ReactNode {
  return Children.map(nodes, node => {
    if (!isValidElement<{children?: ReactNode; id?: string}>(node)) return node;
    const { children } = node.props;
    if (!children) return node;
    if (node.type === "h2") {
      const label = headingText(children).trim();
      if (!label) return node;
      const id = node.props.id ?? "topic-" + (items.length + 1);
      items.push({ id, label });
      return cloneElement(node, { id });
    }
    if (!Array.isArray(children) && !isValidElement(children)) return node;
    return cloneElement(node, {}, collectHeadings(children, items));
  });
}

export function ArticleShell({ toc, children, className = "sos-article" }: {
  toc?: TocItem[];
  children: ReactNode;
  className?: string;
}) {
  const items = toc ?? [];
  const body = toc ? children : collectHeadings(children, items);
  return (
    <div className={items.length ? "sos-reading" : "sos-reading sos-reading--solo"}>
      <article className={className + " sos-reading__body"}>{body}</article>
      {items.length > 0 && <TableOfContents items={items} />}
    </div>
  );
}
