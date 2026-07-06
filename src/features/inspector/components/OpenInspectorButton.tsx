import { useInspectorStore } from "../store/inspector-store";
import { Button } from "@/shared/ui/button";
import type { ItemId } from "@/features/items";
import type { ReactNode } from "react";

export function OpenInspectorButton({ itemId, children }: { itemId: ItemId, children: ReactNode }) {
    const openInspector = useInspectorStore((s) => s.openInspector);
    return <Button onClick={() => { openInspector(itemId) }}>{children}</Button>;
}