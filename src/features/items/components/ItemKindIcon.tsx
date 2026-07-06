import { cn } from "@/shared/lib/utils";
import type { ItemKind } from "@/features/items/types/item";
import { Circle, FileText, Hexagon, Map } from "lucide-react";
type ItemKindIconProps = {
  kind: ItemKind | undefined;
  className?: string;
};
export function ItemKindIcon({ kind, className }: ItemKindIconProps) {
  const iconClass = cn(" shrink-0 opacity-70 pr-1", className);
  switch (kind) {
    case "map":
      return <Map className={iconClass} />;
    case "note":
      return <FileText className={iconClass} />;
    case "hex":
      return <Hexagon className={iconClass} />;
    case "token":
      return <Circle className={iconClass} />;
    default:
      return null;
  }
}