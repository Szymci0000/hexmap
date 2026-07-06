import type { ItemId } from "@/features/items";
import { ColorPicker, ColorPickerAlphaSlider, ColorPickerArea, ColorPickerContent, ColorPickerEyeDropper, ColorPickerFormatSelect, ColorPickerHueSlider, ColorPickerInput, ColorPickerSwatch, ColorPickerTrigger } from "@/shared/ui/color-picker";

export function InspectorColorPicker(
    { itemId, initialColor, onValueChange }:
        {
            itemId: ItemId,
            initialColor: string,
            onValueChange: (color: string) => void
        }) {


    return <>
        <ColorPicker
            key={itemId}
            value={initialColor ?? '#cecece'}
            onValueChange={onValueChange}
        >
            <ColorPickerTrigger
                nativeButton={false}
                render={
                    <ColorPickerSwatch className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50" />
                }
            />
            <ColorPickerContent>
                <ColorPickerArea />
                <div className="flex items-center gap-2">
                    <ColorPickerEyeDropper />
                    <div className="flex flex-1 flex-col gap-2">
                        <ColorPickerHueSlider />
                        <ColorPickerAlphaSlider />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <ColorPickerFormatSelect />
                    <ColorPickerInput />
                </div>
            </ColorPickerContent>
        </ColorPicker>
    </>
}