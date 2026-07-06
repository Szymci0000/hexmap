import { useRef } from "react";
import { Icon } from "@iconify/react";
import { useVirtualizer } from "@tanstack/react-virtual";

const COLUMNS = 6;
const ROW_HEIGHT = 40; // px per row; must match the cell height below

export function IconGrid({
  icons,
  onSelect,
}: {
  icons: string[];
  onSelect: (icon: string) => void;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const rowCount = Math.ceil(icons.length / COLUMNS);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 6, // render a few extra rows above/below for smooth scrolling
  });

  return (
    <div ref={parentRef} className="max-h-64 overflow-y-auto">
      {/* Spacer sized to the full list so the scrollbar is correct */}
      <div
        style={{ height: rowVirtualizer.getTotalSize(), position: "relative", width: "100%" }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const start = virtualRow.index * COLUMNS;
          const rowIcons = icons.slice(start, start + COLUMNS);
          return (
            <div
              key={virtualRow.key}
              className="grid grid-cols-6 gap-1"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: virtualRow.size,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              {rowIcons.map((name) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => onSelect(name)}
                  className="flex aspect-square items-center justify-center rounded-md hover:bg-accent"
                >
                  <Icon icon={name} width={22} height={22} />
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}