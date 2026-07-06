import type { ItemKind } from '@/features/items';

export type MapItemClipboardPayload = {
    kind: Extract<ItemKind, 'hex' | 'token'>;
    title: string;
    content: Record<string, unknown>;
    /** Where it was copied from — used to offset repeated pastes. */
    sourceCell: { q: number; r: number };
};