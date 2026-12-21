import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";

export interface AccordionItem {
  id: string;
  title: string;
  content: string[];
}

export function Accordion({
  items,
  defaultOpenId,
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const baseId = useId();

  return (
    <div className="divide-y divide-[#8C867E]/25 border-y border-[#8C867E]/25">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id}>
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between py-4 text-left transition-colors hover:text-[#4A3B32]"
            >
              <span className="text-[11px] font-normal uppercase tracking-[0.14em] text-[#1C1B1A]">
                {item.title}
              </span>
              {isOpen ? (
                <Minus
                  className="h-3.5 w-3.5 shrink-0 text-[#4A3B32]"
                  strokeWidth={1.25}
                />
              ) : (
                <Plus
                  className="h-3.5 w-3.5 shrink-0 text-[#8C867E]"
                  strokeWidth={1.25}
                />
              )}
            </button>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="revest-fade-in pb-5 pr-4"
              >
                <ul className="space-y-2 text-xs leading-relaxed text-[#8C867E]">
                  {item.content.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
