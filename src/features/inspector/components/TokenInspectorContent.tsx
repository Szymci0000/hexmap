import { InspectorRow } from "./InspectorRow";
import { InspectorInput } from "./InspectorInput";
import { execute } from "@/features/commands";
import { Separator } from "@/shared/ui/separator";
import { InspectorColorPicker } from "./InspectorColorPicker";
import { ColorPresetSwatches } from "./ColorPresetSwatches";
import { asTokenContent } from "@/shared";
import type { Item } from "@/features/items";
import { Label } from "@/shared/ui/label";
import { InspectorInputNumber } from "./InspectorInputNumber";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Circle, Square } from "lucide-react";
import { IconPicker } from "./IconPicker";
import { ItemNotesPanel } from "./ItemNotesPanel";

export function TokenInspectorContent({ item }: { item: Item }) {
    const {
        q,
        r,
        icon,
        iconColor,
        shape,
        shapeColor,
    } = asTokenContent(item.content);
    const shapeValue = shape ?? 'circle';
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
                <InspectorInput
                    placeholder="Token Name"
                    label="Token Name: "
                    value={item.title}
                    onChange={(title) => {
                        execute({
                            type: 'item.update',
                            id: item.id,
                            patch: { title },
                        });
                    }}
                />
                <div className="flex row gap-2 items-center">
                    <Label>Position: </Label>
                    <InspectorInputNumber
                        label="Q: "
                        value={q}
                        onValueChange={(val) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { q: val },
                            });
                        }}
                    />
                    <InspectorInputNumber
                        label="R: "
                        value={r}
                        onValueChange={(val) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { r: val },
                            });
                        }}
                    />
                </div>

            </InspectorRow>
            <Separator />
            {/* <InspectorRow title={"Size: "}>
                <InspectorInputNumber
                    label="Token Size: "
                    value={size}
                    onValueChange={(val) => {
                        execute({
                            type: 'item.patchContent',
                            id: item.id,
                            patch: { size: val },
                        });
                    }}
                />
                <Slider
                    defaultValue={[size ?? 0]} min={10} max={60} step={1}
                    value={[size ?? 0]}
                    onValueChange={(size) => {
                        execute({
                            type: 'item.patchContent',
                            id: item.id,
                            patch: { size: size }
                        })
                    }} />
            </InspectorRow> */}
            <InspectorRow title="Icon: ">
                <IconPicker
                    value={icon}
                    onChange={(newIcon) => {
                        execute({
                            type: "item.patchContent",
                            id: item.id,
                            patch: { icon: newIcon },
                        });
                    }}
                />
            </InspectorRow>
            <InspectorRow title="Icon Color: ">
                <div className='flex row gap-2'>

                    <InspectorColorPicker
                        itemId={item.id}
                        initialColor={iconColor ?? '#000000'}
                        onValueChange={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { iconColor: color }
                            })
                        }} />
                    <ColorPresetSwatches
                        colorPallette={colorPallette}
                        onClick={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { iconColor: color }
                            })
                        }}
                    />
                </div>
            </InspectorRow>
            <InspectorRow title="Token Shape: ">
                <Select
                    key={item.id}
                    value={shapeValue}
                    onValueChange={(val) => {
                        execute({
                            type: 'item.patchContent',
                            id: item.id,
                            patch: { shape: val },
                        });
                    }}
                >
                    <SelectTrigger className="w-full max-w-48">
                        <SelectValue placeholder="Select shape" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>shape</SelectLabel>
                            <SelectItem value="circle">Round <Circle /></SelectItem>
                            <SelectItem value="square">Square<Square /></SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </InspectorRow>
            <InspectorRow title="Shape Color: ">
                <div className='flex row gap-2'>

                    <InspectorColorPicker
                        itemId={item.id}
                        initialColor={shapeColor ?? '#000000'}
                        onValueChange={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { shapeColor: color }
                            })
                        }} />
                    <ColorPresetSwatches
                        colorPallette={colorPallette}
                        onClick={(color) => {
                            execute({
                                type: 'item.patchContent',
                                id: item.id,
                                patch: { shapeColor: color }
                            })
                        }}
                    />
                </div>
            </InspectorRow>

            <ItemNotesPanel parentItemId={item.id} />
        </>
    );
}
