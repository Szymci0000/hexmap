import type { ItemId, ItemInput } from '@/features/items/types/item';
import { defaultNoteContentJson } from '@/features/notes/default-content';
import { terrainImages } from '@/features/map/lib/terrain-images';

type CreateItem = (input: ItemInput) => ItemId;

function terrainUrl(filename: string): string {
    const image = terrainImages.find((img) => img.id === filename);
    if (!image) throw new Error(`Missing terrain image: ${filename}`);
    return image.url;
}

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

function heading(text: string, tag: 'h1' | 'h2' | 'h3' = 'h2'): LexicalBlock {
    return {
        children: [textNode(text)],
        direction: null,
        format: '',
        indent: 0,
        type: 'heading',
        version: 1,
        tag,
    };
}

function paragraph(text: string): LexicalBlock {
    return {
        children: [textNode(text)],
        direction: null,
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
    };
}

function bulletList(items: string[]): LexicalBlock {
    return {
        children: items.map((item) => ({
            children: [textNode(item)],
            direction: null,
            format: '',
            indent: 0,
            type: 'listitem',
            version: 1,
            value: 1,
        })),
        direction: null,
        format: '',
        indent: 0,
        type: 'list',
        version: 1,
        listType: 'bullet',
        start: 1,
        tag: 'ul',
    };
}

function noteContent(...blocks: LexicalBlock[]) {
    return {
        root: {
            children: blocks,
            direction: null,
            format: '',
            indent: 0,
            type: 'root',
            version: 1,
        },
    };
}

const TERRAIN_ROTATION = [
    'forest02.png',
    'forest04.png',
    'forest06.png',
    'plains02.png',
    'plains04.png',
    'plains06.png',
    'hills04.png',
    'hills05.png',
    'swamp02.png',
    'sea04.png',
];

const FILL_ROTATION = [
    '#2d5a27',
    '#3a6b32',
    '#7fbf7f',
    '#a1d66e',
    '#8a9a6e',
    '#a18c76',
    '#6b6b7a',
    '#4a7fbf',
    '#4a6b3a',
    '#5c7a4a',
];

function seedCampaignMap(createItem: CreateItem) {
    const mapId = createItem({
        title: 'Elderwood Crossing',
        kind: 'map',
        content: {
            backgroundColor: '#1a2e1a',
            showGrid: true,
        },
    });

    createItem({
        title: 'Session overview',
        kind: 'note',
        parentId: mapId,
        content: noteContent(
            heading('Session overview', 'h1'),
            heading('Session 3 — The mill and the keep', 'h2'),
            paragraph(
                'The party returns to Elderwood with Henrik rescued. Corwin wants proof the cult is gone before lifting the travel ban.',
            ),
            bulletList([
                'Opening scene: reward payout and rumor of lights at Valdris Keep',
                'Travel montage to the ruined keep (use overworld map)',
                'Cliffhanger: vault door opens from inside',
            ]),
        ),
    });

    // --- Northern wilds ---
    createItem({
        title: 'Dragonspine peak',
        kind: 'hex',
        parentId: mapId,
        content: {
            q: 2,
            r: 1,
            fillColor: '#6b6b7a',
            strokeColor: '#3d3d4a',
            strokeWidth: 2,
            image: terrainUrl('mountains3.png'),
        },
    });

    createItem({
        title: 'Ashwing',
        kind: 'token',
        parentId: mapId,
        content: {
            q: 2,
            r: 1,
            icon: 'game-icons:dragon-head',
            iconColor: '#ff6b35',
            shapeColor: '#1a1a1a',
            shape: 'circle',
            size: 28,
            label: 'Dragon',
        },
    });

    const forestBand = [
        { q: 1, r: 2, image: 'forest02.png' },
        { q: 2, r: 2, image: 'forest04.png' },
        { q: 3, r: 2, image: 'forest06.png' },
        { q: 4, r: 2, image: 'forest02.png' },
    ];
    for (const { q, r, image } of forestBand) {
        createItem({
            title: 'Deep forest',
            kind: 'hex',
            parentId: mapId,
            content: { q, r, fillColor: '#2d5a27', image: terrainUrl(image) },
        });
    }

    // --- Village hub ---
    const villageHexId = createItem({
        title: 'Elderwood village',
        kind: 'hex',
        parentId: mapId,
        content: {
            q: 3,
            r: 3,
            fillColor: '#7fbf7f',
            strokeColor: '#d6a36e',
            strokeWidth: 2,
            image: terrainUrl('plains04.png'),
        },
    });

    createItem({
        title: 'Village rumors',
        kind: 'note',
        parentId: villageHexId,
        content: noteContent(
            heading('Village rumors', 'h1'),
            paragraph('The mill wheel stopped two nights ago. Henrik was found bound in the loft, half-mad.'),
            paragraph('Captain Mira offers 75 gold to scout Valdris Keep before the magistrate seals the roads.'),
        ),
    });

    for (const [title, icon, shapeColor, size] of [
        ['Kael', 'game-icons:swordman', '#2c4a7c', 22],
        ['Lyra', 'game-icons:wizard-staff', '#5a2d82', 20],
        ['Finn', 'game-icons:hooded-assassin', '#2c2c2c', 18],
    ] as const) {
        createItem({
            title,
            kind: 'token',
            parentId: mapId,
            content: {
                q: 3,
                r: 3,
                icon,
                iconColor: '#ffffff',
                shapeColor,
                shape: 'circle',
                size,
                label: title,
            },
        });
    }

    createItem({
        title: 'Rusty Tankard',
        kind: 'token',
        parentId: mapId,
        content: {
            q: 4,
            r: 3,
            icon: 'game-icons:beer-stein',
            iconColor: '#f5d76e',
            shapeColor: '#8b4513',
            shape: 'square',
            size: 24,
            label: 'Inn',
        },
    });

    createItem({
        title: "Corwin's office",
        kind: 'token',
        parentId: mapId,
        content: {
            q: 4,
            r: 4,
            icon: 'game-icons:scroll-unfurled',
            iconColor: '#f0e6d2',
            shapeColor: '#5c4033',
            shape: 'square',
            size: 22,
            label: 'Hall',
        },
    });

    // --- Quest sites ---
    const millHexId = createItem({
        title: 'Abandoned mill',
        kind: 'hex',
        parentId: mapId,
        content: {
            q: 5,
            r: 3,
            fillColor: '#a18c76',
            strokeColor: '#5c4a3a',
            strokeWidth: 1,
            image: terrainUrl('others03.png'),
        },
    });

    createItem({
        title: 'Mill encounter',
        kind: 'note',
        parentId: millHexId,
        content: noteContent(
            heading('Mill encounter', 'h1'),
            paragraph('Three cultists perform a ritual over the broken wheel. DC 14 Perception notices pulsing chalk sigils.'),
            bulletList([
                'Loot: ritual dagger, 30 gp, letter mentioning "the vault below Valdris"',
                'Henrik knows a hidden path through the swamp',
            ]),
        ),
    });

    createItem({
        title: 'Valdris approach',
        kind: 'hex',
        parentId: mapId,
        content: {
            q: 6,
            r: 3,
            fillColor: '#8a8a7a',
            image: terrainUrl('hills05.png'),
        },
    });

    createItem({
        title: 'Watch patrol',
        kind: 'token',
        parentId: mapId,
        content: {
            q: 6,
            r: 3,
            icon: 'game-icons:spear-feather',
            iconColor: '#ffffff',
            shapeColor: '#3d5a3d',
            shape: 'circle',
            size: 20,
        },
    });

    // --- South: river and swamp ---
    createItem({
        title: 'River bend',
        kind: 'hex',
        parentId: mapId,
        content: { q: 2, r: 4, fillColor: '#4a7fbf', image: terrainUrl('sea04.png') },
    });
    createItem({
        title: 'Mire trail',
        kind: 'hex',
        parentId: mapId,
        content: { q: 3, r: 4, fillColor: '#4a6b3a', image: terrainUrl('swamp02.png') },
    });
    createItem({
        title: 'South road',
        kind: 'hex',
        parentId: mapId,
        content: { q: 4, r: 4, fillColor: '#a1d66e', image: terrainUrl('plains06.png') },
    });
    createItem({
        title: 'Logging camp',
        kind: 'hex',
        parentId: mapId,
        content: { q: 5, r: 4, fillColor: '#6b8a4a', image: terrainUrl('forest04.png') },
    });
}

function seedPerformanceMap(createItem: CreateItem) {
    const mapId = createItem({
        title: 'Performance test',
        kind: 'map',
        content: {
            backgroundColor: '#1e1e24',
            showGrid: true,
        },
    });

    createItem({
        title: 'Perf test readme',
        kind: 'note',
        parentId: mapId,
        content: noteContent(
            heading('Performance test map', 'h1'),
            paragraph('100 hexes in a 10×10 grid, 20 tokens, and 12 notes. Use this map to stress-test pan, zoom, selection, and inspector.'),
            bulletList([
                'Pan and zoom across the full grid',
                'Select hexes and tokens near cluster edges',
                'Open inspector on items with notes attached',
            ]),
        ),
    });

    const hexIds: ItemId[] = [];
    let index = 0;

    for (let r = 0; r < 10; r++) {
        for (let q = 0; q < 10; q++) {
            const hexId = createItem({
                title: `Cell ${q},${r}`,
                kind: 'hex',
                parentId: mapId,
                content: {
                    q,
                    r,
                    fillColor: FILL_ROTATION[index % FILL_ROTATION.length],
                    image: terrainUrl(TERRAIN_ROTATION[index % TERRAIN_ROTATION.length]),
                },
            });
            hexIds.push(hexId);
            index++;
        }
    }

    const tokenIcons = [
        'game-icons:swordman',
        'game-icons:wizard-staff',
        'game-icons:hooded-assassin',
        'game-icons:archer',
        'game-icons:shield',
        'game-icons:death-skull',
        'game-icons:castle',
        'game-icons:treasure-map',
    ] as const;

    for (let i = 0; i < 20; i++) {
        const q = i % 10;
        const r = Math.floor(i / 2) % 10;
        createItem({
            title: `Token ${i + 1}`,
            kind: 'token',
            parentId: mapId,
            content: {
                q,
                r,
                icon: tokenIcons[i % tokenIcons.length],
                iconColor: '#ffffff',
                shapeColor: i % 2 === 0 ? '#2c4a7c' : '#5a2d82',
                shape: i % 3 === 0 ? 'square' : 'circle',
                size: 18 + (i % 5) * 2,
            },
        });
    }

    // Notes on scattered hexes
    const noteHexIndices = [0, 11, 22, 33, 44, 55, 66, 77, 88, 99];
    for (const hexIndex of noteHexIndices) {
        const hexId = hexIds[hexIndex];
        const q = hexIndex % 10;
        const r = Math.floor(hexIndex / 10);
        createItem({
            title: `Note at ${q},${r}`,
            kind: 'note',
            parentId: hexId,
            content: noteContent(
                heading(`Hex note ${q},${r}`, 'h1'),
                paragraph(`Attached to perf hex at axial (${q}, ${r}). Index ${hexIndex} of 100.`),
            ),
        });
    }

    // Two standalone notes on the map
    createItem({
        title: 'Stress checklist',
        kind: 'note',
        parentId: mapId,
        content: noteContent(
            heading('Stress checklist', 'h1'),
            bulletList([
                'Drag tokens across dense hex clusters',
                'Copy/paste hexes on empty cells',
                'Undo/redo a batch of inspector edits',
            ]),
        ),
    });
    createItem({
        title: 'Baseline timings',
        kind: 'note',
        parentId: mapId,
        content: noteContent(
            heading('Baseline timings', 'h1'),
            paragraph('Record frame times here after changes to rendering or store updates.'),
        ),
    });
}

function seedCampaignWiki(createItem: CreateItem) {
    createItem({
        title: 'Campaign: Shattered Vale',
        kind: 'note',
        content: noteContent(
            heading('Campaign: Shattered Vale', 'h1'),
            paragraph(
                'A frontier region scarred by the dragon war. Cultists seek vaults buried beneath ruined keeps. The Elderwood map is the current play area.',
            ),
        ),
    });

    const sessionNotesId = createItem({
        title: 'Session notes',
        kind: 'note',
        content: defaultNoteContentJson('Session notes'),
    });
    createItem({
        title: 'Session 1 — Arrival',
        kind: 'note',
        parentId: sessionNotesId,
        content: noteContent(
            heading('Session 1 — Arrival', 'h1'),
            paragraph('Party reached Elderwood, took the mill quest, fought cultists. Henrik rescued.'),
        ),
    });
    createItem({
        title: 'Session 2 — Valdris',
        kind: 'note',
        parentId: sessionNotesId,
        content: noteContent(
            heading('Session 2 — Valdris', 'h1'),
            paragraph('Courtyard fight at the ruined keep. Vault entrance found behind the chapel.'),
        ),
    });

    const charactersId = createItem({
        title: 'Characters',
        kind: 'note',
        content: defaultNoteContentJson('Characters'),
    });
    createItem({
        title: 'Player characters',
        kind: 'note',
        parentId: charactersId,
        content: noteContent(
            heading('Player characters', 'h1'),
            bulletList([
                'Kael — human fighter, ex-soldier',
                'Lyra — elf wizard, researches the dragon war',
                'Finn — halfling rogue, Elderwood native',
            ]),
        ),
    });
    createItem({
        title: 'NPCs',
        kind: 'note',
        parentId: charactersId,
        content: noteContent(
            heading('NPCs', 'h1'),
            bulletList([
                'Captain Mira — town watch, offers quests',
                'Magistrate Corwin — suspicious of outsiders',
                'Old Henrik — miller, knows local legends',
            ]),
        ),
    });

    const locationsId = createItem({
        title: 'Locations',
        kind: 'note',
        content: defaultNoteContentJson('Locations'),
    });
    createItem({
        title: 'Elderwood Crossing',
        kind: 'note',
        parentId: locationsId,
        content: noteContent(
            heading('Elderwood Crossing', 'h1'),
            paragraph('Logging village on the forest edge. Population ~200. See the campaign map.'),
        ),
    });
    createItem({
        title: 'Ruined Keep of Valdris',
        kind: 'note',
        parentId: locationsId,
        content: noteContent(
            heading('Ruined Keep of Valdris', 'h1'),
            paragraph('Fallen fortress east of Elderwood. Cult activity reported in the courtyard.'),
        ),
    });
}

export function seedInitialItems(createItem: CreateItem) {
    seedCampaignMap(createItem);
    seedPerformanceMap(createItem);
    seedCampaignWiki(createItem);
}
