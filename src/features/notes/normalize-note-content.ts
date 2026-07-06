import { defaultNoteContentJson } from '@/features/notes/default-content';
import { isValidLexicalContent } from '@/features/notes/lexical-state';

type LexicalBlock = Record<string, unknown>;

function textNode(text: string) {
    return {
        detail: 0,
        format: 0,
        mode: 'normal',
        style: '',
        text,
        type: 'text',
        version: 1,
    };
}

function headingBlock(text: string): LexicalBlock {
    return {
        children: [textNode(text)],
        direction: null,
        format: '',
        indent: 0,
        type: 'heading',
        version: 1,
        tag: 'h1',
    };
}

/** Ensures persisted notes open with an H1 title line matching item.title. */
export function normalizeNoteContent(content: unknown, title: string): unknown {
    if (!isValidLexicalContent(content)) {
        return defaultNoteContentJson(title);
    }

    const parsed =
        typeof content === 'string'
            ? (JSON.parse(content) as { root?: { children?: LexicalBlock[] } })
            : (content as { root?: { children?: LexicalBlock[] } });

    const children = parsed.root?.children;
    if (!children?.length) {
        return defaultNoteContentJson(title);
    }

    const first = children[0];
    if (first.type === 'heading' && first.tag === 'h1') {
        return parsed;
    }

    return {
        ...parsed,
        root: {
            ...parsed.root,
            children: [headingBlock(title), ...children],
        },
    };
}
