import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $createHeadingNode, $isHeadingNode } from '@lexical/rich-text';
import { $createParagraphNode, $createTextNode, $getRoot } from 'lexical';
import { useEffect } from 'react';

const ENFORCE_TITLE_TAG = 'enforce-title';

function ensureTitleH1(fallbackTitle = 'Untitled') {
    const root = $getRoot();
    let first = root.getFirstChild();

    if (!first) {
        const h1 = $createHeadingNode('h1');
        h1.append($createTextNode(fallbackTitle));
        const body = $createParagraphNode();
        body.append($createTextNode(''));
        root.append(h1, body);
        return;
    }

    if (!$isHeadingNode(first) || first.getTag() !== 'h1') {
        const text = first.getTextContent() || fallbackTitle;
        const h1 = $createHeadingNode('h1');
        h1.append($createTextNode(text));
        first.replace(h1);
        first = h1;
    }

    if (root.getChildrenSize() === 1) {
        const body = $createParagraphNode();
        body.append($createTextNode(''));
        root.append(body);
    }
}

function titleStructureNeedsFix(): boolean {
    const root = $getRoot();
    const first = root.getFirstChild();
    if (!first) return true;
    if (!$isHeadingNode(first) || first.getTag() !== 'h1') return true;
    if (root.getChildrenSize() === 1) return true;
    return false;
}

export function EnforceTitlePlugin({ fallbackTitle = 'Untitled' }: { fallbackTitle?: string }) {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        return editor.registerUpdateListener(({ tags, dirtyElements, dirtyLeaves }) => {
            if (tags.has(ENFORCE_TITLE_TAG)) return;
            if (dirtyElements.size === 0 && dirtyLeaves.size === 0) return;

            const needsFix = editor.getEditorState().read(() => titleStructureNeedsFix());
            if (!needsFix) return;

            editor.update(() => ensureTitleH1(fallbackTitle), { tag: ENFORCE_TITLE_TAG });
        });
    }, [editor, fallbackTitle]);

    return null;
}
