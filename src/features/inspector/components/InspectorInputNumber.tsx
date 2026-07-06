import { InputGroupNumberField } from "@/shared/ui/number-field"

export function InspectorInputNumber({
    label,
    value,
    defaultValue,
    onValueChange,
    onBlur,
    min,
    max,
    step,
}: {
    label: string
    value?: number | null
    defaultValue?: number
    onValueChange?: (value: number | null) => void
    onBlur?: () => void
    min?: number
    max?: number
    step?: number
}) {
    return (
        <InputGroupNumberField
            className="w-50"
            label={label}
            {...(value != null ? { value } : {})}
            {...(defaultValue != null ? { defaultValue } : {})}
            {...(onValueChange != null ? { onValueChange } : {})}
            {...(min != null ? { min } : {})}
            {...(max != null ? { max } : {})}
            {...(step != null ? { step } : {})}
            onBlur={onBlur != null ? () => { onBlur() } : undefined}
        />
    )
}