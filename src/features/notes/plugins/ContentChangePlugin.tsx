import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { type MutableRefObject } from 'react';

import { execute } from '@/features/commands';
import type { ItemId } from '@/features/items/types/item';
import { isValidLexicalContent } from '@/features/notes/lexical-state';

type ContentChangePluginProps = {
    itemId: ItemId;
    skipSyncRef: MutableRefObject<boolean>;
};

export function ContentChangePlugin({ itemId, skipSyncRef }: ContentChangePluginProps) {
    return (
        <OnChangePlugin
            onChange={(editorState) => {
                if (skipSyncRef.current) return;
                const content = editorState.toJSON();
                if (!isValidLexicalContent(content)) return;
                skipSyncRef.current = true;
                execute({
                    type: 'note.updateContent',
                    id: itemId,
                    content,
                });
            }}
        />
    );
}
