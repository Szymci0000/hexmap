import { NumberField } from "@base-ui/react/number-field"
import { MinusIcon, PlusIcon } from "lucide-react"
import type { FocusEventHandler } from "react"

import { cn } from "@/shared/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/shared/ui/input-group"

type InputGroupNumberFieldProps = NumberField.Root.Props & {
  label: string
  onBlur?: FocusEventHandler<HTMLInputElement>
}

function InputGroupNumberField({
  label,
  className,
  onBlur,
  ...rootProps
}: InputGroupNumberFieldProps) {
  return (
    <NumberField.Root className={cn("w-full", className)} {...rootProps}>
      <InputGroup>
        <InputGroupAddon className="border-r pr-2">
          <InputGroupText className="text-xs font-medium text-muted-foreground">
            {label}
          </InputGroupText>
        </InputGroupAddon>

        <NumberField.Group className="flex min-w-0 flex-1 items-stretch">
          <NumberField.Input
            render={
              <InputGroupInput
                className="pl-2 tabular-nums"
                onBlur={onBlur}
              />
            }
          />

          <div className="flex w-9 shrink-0 flex-col self-stretch border-l border-input">
            <NumberField.Increment
              render={
                <InputGroupButton className="h-4 min-h-0 w-full flex-1 rounded-none border-0 p-0 text-muted-foreground shadow-none hover:text-foreground [&_svg]:size-3" />
              }
            >
              <PlusIcon />
            </NumberField.Increment>
            <NumberField.Decrement
              render={
                <InputGroupButton className="h-4 min-h-0 w-full flex-1 rounded-none border-0 border-t border-input p-0 text-muted-foreground shadow-none hover:text-foreground [&_svg]:size-3" />
              }
            >
              <MinusIcon />
            </NumberField.Decrement>
          </div>
        </NumberField.Group>
      </InputGroup>
    </NumberField.Root>
  )
}

export { InputGroupNumberField, type InputGroupNumberFieldProps }
