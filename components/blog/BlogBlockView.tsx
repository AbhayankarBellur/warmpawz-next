import React from "react";
import Image from "next/image";
import type { ContentBlock } from "@/lib/blog-types";

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="text-[#F69052]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return <em key={idx}>{token.slice(1, -1)}</em>;
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a key={idx} href={linkMatch[2]} className="text-[#F69052] underline hover:text-[#E09642]" target="_blank" rel="noopener noreferrer">
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function BlogBlockView({ block }: { block: ContentBlock }) {
  const alignClass = block.align === "center" ? "text-center" : block.align === "left" ? "text-left" : "text-justify";

  switch (block.type) {
    case "heading":
      return (
        <h2 className={`text-2xl sm:text-3xl font-bold text-foreground mb-6 mt-12 ${alignClass === "text-center" ? "text-center" : ""}`}>
          {renderInline(block.text || "")}
        </h2>
      );
    case "subheading":
      return (
        <h3 className={`text-xl sm:text-2xl font-bold text-[#F69052] mb-3 mt-6 ${alignClass === "text-center" ? "text-center" : ""}`}>
          {renderInline(block.text || "")}
        </h3>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`${block.ordered ? "list-decimal" : "list-disc"} pl-6 mb-8 text-base sm:text-lg text-gray-700 space-y-2`}>
          {(block.items || []).map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </Tag>
      );
    }
    case "image":
      if (!block.imageUrl) return null;
      return (
        <figure className="my-10">
          <div className="aspect-video relative w-full bg-gray-100 rounded-2xl overflow-hidden border-2 border-[#F5A855]">
            <Image
              src={block.imageUrl}
              alt={block.alt || "Article visual"}
              fill
              className="object-cover"
              style={{ objectPosition: block.objectPosition || "center center" }}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 896px"
            />
          </div>
          {block.caption && (
            <figcaption className="mt-2 text-center text-sm text-gray-500 font-baloo">{block.caption}</figcaption>
          )}
        </figure>
      );
    case "callout":
      return (
        <div className="my-8 rounded-2xl border-2 border-[#F5A855] bg-[#FFF2E6]/60 p-6 text-base sm:text-lg text-gray-700">
          {renderInline(block.text || "")}
        </div>
      );
    case "table":
      return (
        <div className="my-8 overflow-x-auto rounded-2xl border border-[#F5A855]/60">
          <table className="w-full text-left text-sm sm:text-base border-collapse">
            {block.tableHeaders && block.tableHeaders.length > 0 && (
              <thead className="bg-[#FFF2E6] text-foreground">
                <tr>{block.tableHeaders.map((h, i) => <th key={i} className="px-4 py-3 font-bold border-b border-[#F5A855]/40">{h}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {(block.tableRows || []).map((row, ri) => (
                <tr key={ri} className="border-b border-gray-100 last:border-0">
                  {row.map((cell, ci) => <td key={ci} className="px-4 py-3 text-gray-700">{renderInline(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "divider_conclusion":
      return (
        <div className="mt-12 pt-6 border-t-2 border-[#F5A855] space-y-4">
          {(block.text || "").split(/\n\n+/).map((p, i) => (
            <p key={i} className="text-base sm:text-lg text-gray-700 leading-relaxed text-center">{renderInline(p)}</p>
          ))}
        </div>
      );
    default:
      return (
        <p className={`text-base sm:text-lg text-gray-700 leading-relaxed mb-6 ${alignClass}`}>
          {renderInline(block.text || "")}
        </p>
      );
  }
}
