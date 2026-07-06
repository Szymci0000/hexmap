import { CodeNode } from '@lexical/code';
import { ListItemNode, ListNode } from '@lexical/list';
import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { useMemo, useRef, useState } from 'react';

import { useItemsStore } from '@/features/items';
import type { ItemId } from '@/features/items/types/item';
import { defaultNoteContentJson } from '@/features/notes/default-content';
import { serializeInitialEditorState } from '@/features/notes/lexical-state';
import { normalizeNoteContent } from '@/features/notes/normalize-note-content';

import { editorTheme } from '../editor-theme';
import { ContentChangePlugin } from '../plugins/ContentChangePlugin';
import { DraggableBlockPlugin } from '../plugins/DraggableBlockPlugin';
import { EnforceTitlePlugin } from '../plugins/EnforceTitlePlugin';
import { SlashCommandPlugin } from '../plugins/SlashCommandPlugin';
import { StoreContentSyncPlugin } from '../plugins/StoreContentSyncPlugin';
import { TitleSyncPlugin } from '../plugins/TitleSyncPlugin';
import '../editor.css';

type BlockEditorProps = {
    itemId: ItemId;
    content: unknown | undefined;
};

export function BlockEditor({ itemId, content }: BlockEditorProps) {
    const [anchorElem, setAnchorElem] = useState<HTMLDivElement | null>(null);
    const skipSyncRef = useRef(false);
    const title = useItemsStore((s) => s.itemsById[itemId]?.title ?? 'Untitled');

    const normalizedContent = useMemo(
        () => normalizeNoteContent(content, title),
        [content, title],
    );

    const editorConfig = {
        namespace: 'HexmapBlockEditor',
        theme: editorTheme,
        nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, CodeNode],
        editorState:
            serializeInitialEditorState(normalizedContent) ??
            JSON.stringify(defaultNoteContentJson(title)),
        onError(error: Error) {
            console.error(error);
        },
    };

    return (
        <LexicalComposer initialConfig={editorConfig}>
            <div className="editor-scroller rounded-md border border-input bg-background">
                <div
                    ref={setAnchorElem}
                    className="editor-container relative min-h-[280px] px-10 py-4"
                >
                    <RichTextPlugin
                        contentEditable={
                            <ContentEditable
                                className="ContentEditable__root min-h-[240px] text-sm outline-none"
                                aria-placeholder="Type '/' for blocks..."
                                placeholder={
                                    <div className="pointer-events-none absolute top-4 left-10 text-muted-foreground select-none">
                                        Type &apos;/&apos; for blocks, or start writing...
                                    </div>
                                }
                            />
                        }
                        ErrorBoundary={LexicalErrorBoundary}
                    />
                    <ListPlugin />
                    <AutoFocusPlugin />
                    <SlashCommandPlugin />
                    <StoreContentSyncPlugin
                        content={normalizedContent}
                        skipSyncRef={skipSyncRef}
                    />
                    <ContentChangePlugin itemId={itemId} skipSyncRef={skipSyncRef} />
                    <TitleSyncPlugin itemId={itemId} />
                    <EnforceTitlePlugin fallbackTitle={title} />
                </div>
            </div>

            {anchorElem ? <DraggableBlockPlugin anchorElem={anchorElem} /> : null}
        </LexicalComposer>
    );
}
