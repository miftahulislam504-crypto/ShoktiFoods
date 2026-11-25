// A deliberately small Markdown reader for policy and content pages: headings,
// paragraphs, bullet and numbered lists, **bold** and [links](url). The output
// is plain data that React renders as elements, so page text can never inject HTML.

export type Inline =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; href: string };

export type Block =
  | { type: "h2" | "h3"; text: string }
  | { type: "p"; inline: Inline[] }
  | { type: "ul" | "ol"; items: Inline[][] };

/** Only web, mail, phone and same-site links are rendered as links. */
export function isSafeHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(href.trim());
}

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) out.push({ type: "text", text: text.slice(last, match.index) });
    if (match[1] !== undefined) out.push({ type: "bold", text: match[1] });
    else if (isSafeHref(match[3])) out.push({ type: "link", text: match[2], href: match[3] });
    else out.push({ type: "text", text: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

interface ListBlock {
  type: "ul" | "ol";
  items: Inline[][];
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const open: { paragraph: string[]; list: ListBlock | null } = { paragraph: [], list: null };

  const flush = () => {
    if (open.paragraph.length > 0) blocks.push({ type: "p", inline: parseInline(open.paragraph.join(" ")) });
    if (open.list) blocks.push(open.list);
    open.paragraph = [];
    open.list = null;
  };

  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    const item = bullet ?? numbered;
    if (line === "") {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ type: heading[1].length === 3 ? "h3" : "h2", text: heading[2] });
    } else if (item) {
      const type = bullet ? "ul" : "ol";
      if (open.paragraph.length > 0 || (open.list && open.list.type !== type)) flush();
      open.list ??= { type, items: [] };
      open.list.items.push(parseInline(item[1]));
    } else {
      if (open.list) flush();
      open.paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
