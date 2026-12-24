"use client";

import type { ContentBlock } from "@/lib/blog-types";
import { BlockItemEditor } from "./BlockItemEditor";

const BLOCK_TYPES: { type: ContentBlock["type"]; label: string }[] = [
  { type: "paragraph", label: "+ Paragraph" },
  { type: "heading", label: "+ Heading (H2)" },
  { type: "subheading", label: "+ Subheading (H3)" },
  { type: "list", label: "+ List" },
  { type: "image", label: "+ WebP Image" },
  { type: "callout", label: "+ Callout" },
  { type: "table", label: "+ Table" },
  { type: "divider_conclusion", label: "+ Closing Block" },
];

export function BlockBuilder({
  blocks,
  onChange,
}: {
  blocks: ContentBlock[];
  onChange: (next: ContentBlock[]) => void;
}) {
  const addBlock = (type: ContentBlock["type"]) => {
    const newBlock: ContentBlock = {
      id: `${type}-${Date.now()}`,
      type,
      align: type === "heading" || type === "divider_conclusion" ? "center" : "justify",
      ...(type === "list" ? { items: [""] } : {}),
      ...(type === "table" ? { tableHeaders: ["Column 1", "Column 2"], tableRows: [["Cell 1", "Cell 2"]] } : {}),
    };
    onChange([...blocks, newBlock]);
  };

  const move = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-3 border-2 border-[#F5A855]/40">
        {BLOCK_TYPES.map((bt) => (
          <button
            key={bt.type}
            type="button"
            onClick={() => addBlock(bt.type)}
            className="rounded-full bg-[#FFF2E6] px-3 py-1.5 text-xs font-bold text-[#F69052] hover:bg-[#F69052] hover:text-white transition-colors cursor-pointer"
          >
            {bt.label}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {blocks.map((block, idx) => (
          <BlockItemEditor
            key={block.id}
            block={block}
            index={idx}
            total={blocks.length}
            onChange={(updated) => onChange(blocks.map((b, i) => (i === idx ? updated : b)))}
            onMove={(delta) => move(idx, delta)}
            onDelete={() => onChange(blocks.filter((_, i) => i !== idx))}
          />
        ))}
      </div>
    </div>
  );
}
