import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $isHeadingNode } from '@lexical/rich-text';
import { $getRoot } from 'lexical';
import { useEffect } from 'react';

import { execute } from '@/features/commands';
import { useItemsStore } from '@/features/items';
import type { ItemId } from '@/features/items/types/item';

function readFirstH1Text(): string {
    const first = $getRoot().getFirstChild();
    if (!$isHeadingNode(first) || first.getTag() !== 'h1') return '';
    return first.getTextContent().trim();
}

type TitleSyncPluginProps = { itemId: ItemId };

export function TitleSyncPlugin({ itemId }: TitleSyncPluginProps) {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        return editor.registerUpdateListener(({ tags, editorState }) => {
            if (tags.has('enforce-title')) return;

            editorState.read(() => {
                const title = readFirstH1Text();
                if (!title) return;

                const item = useItemsStore.getState().getItem(itemId);
                if (!item || item.title === title) return;

                execute({ type: 'item.update', id: itemId, patch: { title } });
            });
        });
    }, [editor, itemId]);

    return null;
}