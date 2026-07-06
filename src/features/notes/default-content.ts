import { $createHeadingNode } from '@lexical/rich-text';
import { $createParagraphNode, $createTextNode, $getRoot } from 'lexical';

/** Empty note: H1 title line + body paragraph. */
export function createDefaultNoteBlocks() {
  const title = $createHeadingNode('h1');
  title.append($createTextNode(''));

  const body = $createParagraphNode();
  body.append($createTextNode(''));

  const root = $getRoot();
  root.clear();
  root.append(title, body);
}

/** Serialized JSON for brand-new notes (used in item.create). */
export function defaultNoteContentJson(titleText = 'Untitled') {
  return {
    root: {
      children: [
        {
          children: [{ detail: 0, format: 0, mode: 'normal', style: '', text: titleText, type: 'text', version: 1 }],
          direction: null, format: '', indent: 0, type: 'heading', version: 1, tag: 'h1',
        },
        {
          children: [{ detail: 0, format: 0, mode: 'normal', style: '', text: '', type: 'text', version: 1 }],
          direction: null, format: '', indent: 0, type: 'paragraph', version: 1,
        },
      ],
      direction: null, format: '', indent: 0, type: 'root', version: 1,
    },
  };
}