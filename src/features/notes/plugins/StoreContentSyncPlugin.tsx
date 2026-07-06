import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { type LexicalEditor } from 'lexical';
import { type MutableRefObject, useEffect } from 'react';

import { createDefaultNoteBlocks } from '@/features/notes/default-content';
import { serializeLexicalContent } from '@/features/notes/lexical-state';

function resetEditorToDefaultBlocks(editor: LexicalEditor) {
    editor.update(() => {
        createDefaultNoteBlocks();
    });
}

type StoreContentSyncPluginProps = {
    content: unknown | undefined;
    skipSyncRef: MutableRefObject<boolean>;
};

export function StoreContentSyncPlugin({
    content,
    skipSyncRef,
}: StoreContentSyncPluginProps) {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        if (skipSyncRef.current) {
            skipSyncRef.current = false;
            return;
        }

        const serialized = serializeLexicalContent(content);
        if (!serialized) {
            // Store has no content — always apply H1 + paragraph default.
            // (Lexical's own empty-paragraph init counts as "valid", which
            // previously caused an early return and skipped the reset.)
            resetEditorToDefaultBlocks(editor);
            return;
        }

        const current = JSON.stringify(editor.getEditorState().toJSON());
        if (serialized === current) return;

        editor.setEditorState(editor.parseEditorState(serialized));
    }, [content, editor, skipSyncRef]);

    return null;
}
