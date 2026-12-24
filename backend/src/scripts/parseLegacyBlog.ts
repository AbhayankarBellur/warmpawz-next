import type { IContentBlock } from "../models/Blog";

function decodeEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&rdquo;/g, "”")
    .replace(/&ldquo;/g, "“");
}

function cleanInline(raw: string): string {
  let text = raw
    .replace(/\{\s*["']([^"']*)["']\s*\}/g, "$1")
    .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, (_m, inner: string) => `**${cleanInline(inner).trim()}**`)
    .replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, (_m, inner: string) => `*${cleanInline(inner).trim()}*`)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "");

  text = decodeEntities(text).replace(/\s+/g, " ").trim();
  return text.replace(/\*\*\s*\*\*/g, "");
}

function extractClosingAndHeader(src: string) {
  const widthMatch = src.match(/max-w-(4xl|5xl)/);
  const containerWidth: "4xl" | "5xl" = widthMatch?.[1] === "5xl" ? "5xl" : "4xl";

  const headerMatch = src.match(/<header[^>]*>([\s\S]*?)<\/header>/i);
  const headerHtml = headerMatch?.[1] || "";

  const h1Match = headerHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Title = h1Match ? cleanInline(h1Match[1]) : undefined;

  const eyebrowMatch = headerHtml.match(/<p[^>]*uppercase[^>]*>([\s\S]*?)<\/p>/i);
  const eyebrow = eyebrowMatch ? cleanInline(eyebrowMatch[1]) : undefined;

  const subtitleMatch = headerHtml.match(/<p[^>]*text-muted-foreground[^>]*>([\s\S]*?)<\/p>/i);
  const subtitle = subtitleMatch ? cleanInline(subtitleMatch[1]) : undefined;

  const posMatch = src.match(/objectPosition:\s*["']([^"']+)["']/);
  const rawPos = posMatch?.[1] || "center 30%";

  return { containerWidth, h1Title, eyebrow, subtitle, rawPos };
}

function parseTable(tableHtml: string, id: string): IContentBlock {
  const headers = [...tableHtml.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => cleanInline(m[1]));
  const tbodyMatch = tableHtml.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
  const rowSource = tbodyMatch ? tbodyMatch[1] : tableHtml;
  const rows: string[][] = [];
  for (const tr of rowSource.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => cleanInline(c[1]));
    if (cells.length > 0) rows.push(cells);
  }
  return { id, type: "table", tableHeaders: headers, tableRows: rows };
}

function parseBlocksFromHtml(bodyHtml: string): IContentBlock[] {
  const blocks: IContentBlock[] = [];
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}-${seq++}`;

  const tokenRegex =
    /<(h2|h3|p|ul|ol|table)\b([^>]*)>([\s\S]*?)<\/\1>|<div\b[^>]*border-t-2[^>]*>([\s\S]*?)<\/div>/gi;

  // Strip footer so we don't ingest "Back to All Articles"
  const cleanBody = bodyHtml.replace(/<footer[\s\S]*?<\/footer>/gi, "");

  for (const match of cleanBody.matchAll(tokenRegex)) {
    if (match[4] !== undefined) {
      const innerPs = [...match[4].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => cleanInline(m[1])).filter(Boolean);
      if (innerPs.length > 0) {
        blocks.push({ id: nextId("end"), type: "divider_conclusion", text: innerPs.join("\n\n"), align: "center" });
      }
      continue;
    }

    const tag = match[1].toLowerCase();
    const attrs = match[2] || "";
    const inner = match[3] || "";

    if (tag === "h2") {
      const align = attrs.includes("text-center") ? "center" : "left";
      const text = cleanInline(inner);
      if (text) blocks.push({ id: nextId("h2"), type: "heading", text, align });
    } else if (tag === "h3") {
      const align = attrs.includes("text-center") ? "center" : "left";
      const text = cleanInline(inner);
      if (text) blocks.push({ id: nextId("h3"), type: "subheading", text, align });
    } else if (tag === "p") {
      const text = cleanInline(inner);
      if (text) {
        const align = attrs.includes("text-center") ? "center" : attrs.includes("text-justify") ? "justify" : "left";
        blocks.push({ id: nextId("p"), type: "paragraph", text, align });
      }
    } else if (tag === "ul" || tag === "ol") {
      const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((li) => cleanInline(li[1])).filter(Boolean);
      if (items.length > 0) blocks.push({ id: nextId("list"), type: "list", ordered: tag === "ol", items });
    } else if (tag === "table") {
      blocks.push(parseTable(inner, nextId("tbl")));
    }
  }

  return blocks;
}

export function parseLegacyBlogFile(src: string) {
  const header = extractClosingAndHeader(src);
  const proseIdx = src.indexOf("prose prose-lg");
  const afterProse = proseIdx >= 0 ? src.slice(proseIdx) : src;
  const openEnd = afterProse.indexOf(">");
  const contentSection = openEnd >= 0 ? afterProse.slice(openEnd + 1) : afterProse;

  // Trim trailing article/main closing tags
  const articleEnd = contentSection.search(/<\/article>/i);
  const bodyHtml = articleEnd >= 0 ? contentSection.slice(0, articleEnd) : contentSection;

  const blocks = parseBlocksFromHtml(bodyHtml);
  return { ...header, blocks };
}
