import { type Item } from "@/features/items";
import { InspectorRow } from "./InspectorRow";
import { InspectorColorPicker } from "./InspectorColorPicker";
import { asMapContent } from "@/shared";
import { execute } from "@/features/commands";
import { ColorPresetSwatches } from "./ColorPresetSwatches";
import { InspectorInput } from "./InspectorInput";
import { Switch } from "@/shared/ui/switch";
import { Label } from "@/shared/ui/label";
import { Hexagon } from "lucide-react";
import { ItemNotesPanel } from "./ItemNotesPanel";

export function MapInspectorContent({ item }: { item: Item }) {
    const { backgroundColor, showGrid } = asMapContent(item.content);

    return (
        <>
            <InspectorRow title="Map Data">
                <InspectorInput
                    placeholder="Map title"
                    label="Map title: "
                    value={item.title}
                    onChange={(title) => {
                        execute({
                            type: 'item.update',
                            id: item.id,
                            patch: { title },
                        });
                    }}
                />
                <div className="flex items-center space-x-2">
                    <Switch
                        id="grid-mode"
                        checked={showGrid}
                        onCheckedChange={(checked) => {
                            execute({
                                id: item.id,
                                type: 'item.patchContent',
                                patch: { showGrid: checked }
                            })
                        }}
                    />
                    <Label htmlFor="grid-mode">Show grid <Hexagon /></Label>
                </div>
            </InspectorRow>
            <InspectorRow title="Background Color:">
                <div className="flex row gap-2 items-center">
                    <InspectorColorPicker
                        itemId={item.id}
                        initialColor={backgroundColor ?? '#000000'}

                        onValueChange={(color) => {
                            execute({
                                id: item.id,
                                type: 'item.patchContent',
                                patch: { backgroundColor: color }
                            })
                        }} />
                    <ColorPresetSwatches
                        colorPallette={
                            [
                                '#000000',
                                '#666666',
                                '#cecece',
                                '#ffffff',
                                '#7fbfbf'
                            ]
                        }
                        onClick={(color) => {
                            execute({
                                id: item.id,
                                type: 'item.patchContent',
                                patch: { backgroundColor: color }
                            })
                        }}
                    />
                </div>
            </InspectorRow>
            <ItemNotesPanel parentItemId={item.id} />
        </>
    )
}