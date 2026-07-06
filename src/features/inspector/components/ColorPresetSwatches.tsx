import { ColorSwatch } from "@/shared/ui/color-swatch"

export function ColorPresetSwatches(
    {colorPallette, 
        onClick
    }:
    {
        colorPallette:string[], 
        onClick: (color:string)=>void
    }){
    return(
        <>
        {colorPallette.map((presetColor, index) => {
            return (
                <ColorSwatch key={index+presetColor} size='sm' color={presetColor} onClick={()=>{
                    onClick(presetColor);
                }} />
            )
        })}
        </>
    )
}