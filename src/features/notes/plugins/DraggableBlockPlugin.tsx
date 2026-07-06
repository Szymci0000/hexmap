import { DraggableBlockPlugin_EXPERIMENTAL } from '@lexical/react/LexicalDraggableBlockPlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $createParagraphNode,
  $createTextNode,
  $getNearestNodeFromDOMNode,
  $getSelection,
  $isRangeSelection,
} from 'lexical';
import { GripVertical, Plus } from 'lucide-react';
import { useCallback, useRef, type RefObject } from 'react';

const MENU_CLASS = 'draggable-block-menu';

function isOnMenu(element: HTMLElement): boolean {
  return !!element.closest(`.${MENU_CLASS}`);
}

type DraggableBlockPluginProps = {
  anchorElem: HTMLElement;
};

export function DraggableBlockPlugin({ anchorElem }: DraggableBlockPluginProps) {
  const [editor] = useLexicalComposerContext();
  const menuRef = useRef<HTMLDivElement>(null);
  const targetLineRef = useRef<HTMLDivElement>(null);

  const insertParagraphBelow = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        const anchor = selection.anchor.getNode();
        const topLevel = anchor.getTopLevelElementOrThrow();
        const paragraph = $createParagraphNode();
        paragraph.append($createTextNode(''));
        topLevel.insertAfter(paragraph);
        paragraph.selectEnd();
        return;
      }

      const blockElem = menuRef.current?.parentElement;
      if (!blockElem) {
        return;
      }

      const node = $getNearestNodeFromDOMNode(blockElem);
      if (!node) {
        return;
      }

      const paragraph = $createParagraphNode();
      paragraph.append($createTextNode(''));
      node.insertAfter(paragraph);
      paragraph.selectEnd();
    });
  }, [editor]);

  return (
    <DraggableBlockPlugin_EXPERIMENTAL
      anchorElem={anchorElem}
      menuRef={menuRef as RefObject<HTMLElement>}
      targetLineRef={targetLineRef as RefObject<HTMLElement>}
      isOnMenu={isOnMenu}
      menuComponent={
        <div ref={menuRef} className={MENU_CLASS}>
          <button
            type="button"
            title="Add block below"
            aria-label="Add block below"
            onClick={insertParagraphBelow}
          >
            <Plus className="size-4" />
          </button>
          <div className="flex items-center justify-center" aria-hidden>
            <GripVertical className="size-4" />
          </div>
        </div>
      }
      targetLineComponent={<div ref={targetLineRef} className="draggable-block-target-line" />}
    />
  );
}
