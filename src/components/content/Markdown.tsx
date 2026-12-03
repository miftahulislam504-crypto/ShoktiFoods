import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { parseMarkdown, type Inline } from "@/lib/markdown";

function renderInline(parts: Inline[]): ReactNode[] {
  return parts.map((part, index) => {
    if (part.type === "bold") return <strong key={index} className="text-heading">{part.text}</strong>;
    if (part.type === "link") {
      const cls = "font-medium text-primary underline underline-offset-4 hover:text-primary-dark";
      return part.href.startsWith("/") ? (
        <Link key={index} href={part.href} className={cls}>{part.text}</Link>
      ) : (
        <a key={index} href={part.href} className={cls}>{part.text}</a>
      );
    }
    return part.text;
  });
}

/** Renders page text (a small Markdown subset) as React elements. Raw HTML in the text is shown as text, never run. */
export function Markdown({ source }: { source: string }) {
  return (
    <div className="space-y-4 text-base leading-7 text-body lg:text-[17px] lg:leading-8">
      {parseMarkdown(source).map((block, index) => {
        switch (block.type) {
          case "h2":
            return <h2 key={index} className="pt-5 text-2xl font-semibold leading-9 tracking-tight text-heading">{block.text}</h2>;
          case "h3":
            return <h3 key={index} className="pt-2 text-xl font-semibold text-heading">{block.text}</h3>;
          case "p":
            return <p key={index}>{renderInline(block.inline)}</p>;
          case "ul":
          case "ol": {
            const List = block.type;
            return (
              <List key={index} className={`space-y-1.5 pl-6 marker:text-leaf ${block.type === "ul" ? "list-disc" : "list-decimal"}`}>
                {block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}
              </List>
            );
          }
        }
      })}
    </div>
  );
}
