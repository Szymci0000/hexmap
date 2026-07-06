import { ButtonGroup } from "@/shared/ui/button-group";
import { InspectorRow } from "./InspectorRow";
import { Button } from "@/shared/ui/button";
import { InspectorInput } from "./InspectorInput";
import { execute } from "@/features/commands";
import { Separator } from "@/shared/ui/separator";
import { InspectorColorPicker } from "./InspectorColorPicker";
import { ColorPresetSwatches } from "./ColorPresetSwatches";
import { Slider } from "@/shared/ui/slider";
import { asHexContent } from "@/shared";
import type { Item } from "@/features/items";
import { HexImagePicker } from "./HexImagePopover";
import { ItemNotesPanel } from "./ItemNotesPanel";

export function HexInspectorContent({ item }: { item: Item }) {
    const { q, r, fillColor, strokeColor, strokeWidth, image } = asHexContent(item.content);
    const colorPallette = [
        '#7fbf7f',
        '#7fbfbf',
        '#a1d66e',
        '#d6a36e',
        '#a18c76'
    ]
    return (
        <>
            <InspectorRow title='Hex data:'>
                <ButtonGroup>
                    <Button className='text-xs' variant="outline" disabled>
                        Position
                    </Button>
                    <Button className='text-xs' variant="outline" disabled>
                        R: {r}
                    </Button>
                    <Button className='text-xs' variant="outline" disabled>
                        Q: {q}
                    </Button>
                </ButtonGroup>
                <InspectorInput
                    placeholder="hex title"
                    label="hex title: "
                    value={item.title}
                    onChange={(title) => {
                        execute({
                            type: 'item.update',
                            id: item.id,
                            patch: { title },
                        });
                    }}
                />
            </InspectorRow>
            <Separator />

            <InspectorRow title='Fill color:'>
                <div className='flex row gap-2'>

                    <InspectorColorPicker
                        itemId={item.id}
                        initialColor={fillColor ?? '#cecece'}
                        onValueChange={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { fillColor: color }
                            })
                        }} />
                    <ColorPresetSwatches
                        colorPallette={colorPallette}
                        onClick={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { fillColor: color }
                            })
                        }}
                    />
                </div>


            </InspectorRow>

            <Separator/>

            <InspectorRow title="Stroke color: ">
                <div className='flex row gap-2'>

                    <InspectorColorPicker
                        itemId={item.id}
                        initialColor={strokeColor ?? '#cecece'}
                        onValueChange={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { strokeColor: color }
                            })
                        }} />
                    <ColorPresetSwatches
                        colorPallette={colorPallette}
                        onClick={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { strokeColor: color }
                            })
                        }}
                    />
                </div>
            </InspectorRow>

            <InspectorRow title="Stroke width: ">
                <Slider
                    defaultValue={[strokeWidth ?? 0]} min={0} max={10} step={1}
                    value={[strokeWidth??0]}
                    onValueChange={(width) => {
                        execute({
                            type: 'item.patchContent',
                            id: item.id,
                            patch: { strokeWidth: width }
                        })
                    }} />
            </InspectorRow>

            <InspectorRow title="Image: ">
                <HexImagePicker
                    value={image}
                    onChange={(newImage) => {
                        execute({
                            type: 'item.patchContent',
                            id: item.id,
                            patch: { image: newImage },
                        });
                    }}
                />
            </InspectorRow>

            <ItemNotesPanel parentItemId={item.id} />
        </>
    );
}
