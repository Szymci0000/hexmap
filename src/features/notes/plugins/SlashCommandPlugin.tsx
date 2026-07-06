import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list';
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch,
} from '@lexical/react/LexicalTypeaheadMenuPlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $createHeadingNode, $createQuoteNode } from '@lexical/rich-text';
import { $setBlocksType } from '@lexical/selection';
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  type LexicalEditor,
  TextNode,
} from 'lexical';
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
} from 'lucide-react';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { isInTitleLine } from '@/features/notes/lib/is-in-title-line';

class SlashCommandOption extends MenuOption {
  title: string;
  icon: ReactNode;
  keywords: string[];
  onSelect: (editor: LexicalEditor) => void;

  constructor(
    title: string,
    options: {
      icon: ReactNode;
      keywords?: string[];
      onSelect: (editor: LexicalEditor) => void;
    },
  ) {
    super(title);
    this.title = title;
    this.icon = options.icon;
    this.keywords = options.keywords ?? [];
    this.onSelect = options.onSelect;
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSlashCommandOptions(): SlashCommandOption[] {
  const iconClass = 'size-4 shrink-0 text-muted-foreground';

  function whenBodyBlock(run: () => void) {
    if (isInTitleLine()) return;
    run();
  }

  return [
    new SlashCommandOption('Paragraph', {
      icon: <Pilcrow className={iconClass} />,
      keywords: ['normal', 'paragraph', 'p', 'text'],
      onSelect: () => {
        whenBodyBlock(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () => $createParagraphNode());
          }
        });
      },
    }),
    new SlashCommandOption('Heading 1', {
      icon: <Heading1 className={iconClass} />,
      keywords: ['heading', 'header', 'h1', 'title'],
      onSelect: () => {
        whenBodyBlock(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () => $createHeadingNode('h1'));
          }
        });
      },
    }),
    new SlashCommandOption('Heading 2', {
      icon: <Heading2 className={iconClass} />,
      keywords: ['heading', 'header', 'h2', 'subtitle'],
      onSelect: () => {
        whenBodyBlock(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () => $createHeadingNode('h2'));
          }
        });
      },
    }),
    new SlashCommandOption('Heading 3', {
      icon: <Heading3 className={iconClass} />,
      keywords: ['heading', 'header', 'h3'],
      onSelect: () => {
        whenBodyBlock(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () => $createHeadingNode('h3'));
          }
        });
      },
    }),
    new SlashCommandOption('Bullet list', {
      icon: <List className={iconClass} />,
      keywords: ['bulleted list', 'unordered list', 'ul'],
      onSelect: (editor) => {
        if (isInTitleLine()) return;
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
      },
    }),
    new SlashCommandOption('Numbered list', {
      icon: <ListOrdered className={iconClass} />,
      keywords: ['numbered list', 'ordered list', 'ol'],
      onSelect: (editor) => {
        if (isInTitleLine()) return;
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
      },
    }),
    new SlashCommandOption('Quote', {
      icon: <Quote className={iconClass} />,
      keywords: ['block quote', 'blockquote'],
      onSelect: () => {
        whenBodyBlock(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () => $createQuoteNode());
          }
        });
      },
    }),
  ];
}

export function SlashCommandPlugin() {
  const [editor] = useLexicalComposerContext();
  const [query, setQuery] = useState<string | null>(null);

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch('/', {
    minLength: 0,
  });

  const options = useMemo(() => {
    const baseOptions = getSlashCommandOptions();
    if (!query) {
      return baseOptions;
    }

    const regex = new RegExp(escapeRegExp(query), 'i');
    return baseOptions.filter(
      (option) =>
        regex.test(option.title) ||
        option.keywords.some((keyword) => regex.test(keyword)),
    );
  }, [query]);

  const onSelectOption = useCallback(
    (
      selectedOption: SlashCommandOption,
      nodeToRemove: TextNode | null,
      closeMenu: () => void,
    ) => {
      // LexicalMenu already runs this inside editor.update — do not nest another update.
      nodeToRemove?.remove();
      selectedOption.onSelect(editor);
      closeMenu();
    },
    [editor],
  );

  return (
    <LexicalTypeaheadMenuPlugin
      onQueryChange={setQuery}
      onSelectOption={onSelectOption}
      triggerFn={checkForTriggerMatch}
      options={options}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex, options: menuOptions },
      ) => {
        if (anchorElementRef.current == null || menuOptions.length === 0) {
          return null;
        }

        return createPortal(
          <div
            id="typeahead-menu"
            className="z-[9999] w-64 overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md"
          >
            <p className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">
              Blocks
            </p>
            <ul className="max-h-72 overflow-y-auto p-1">
              {menuOptions.map((option, index) => (
                <li key={option.key}>
                  <button
                    type="button"
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${
                      selectedIndex === index ? 'bg-accent text-accent-foreground' : ''
                    }`}
                    onClick={() => {
                      setHighlightedIndex(index);
                      selectOptionAndCleanUp(option);
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                  >
                    {option.icon}
                    <span>{option.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>,
          anchorElementRef.current,
        );
      }}
    />
  );
}
