import type { Component, ComponentProps } from "solid-js"
import { splitProps } from "solid-js"
import * as PopoverPrimitive from "@kobalte/core/popover"
import { cn } from "@/lib/utils"

const Popover = PopoverPrimitive.Root
const PopoverTrigger = PopoverPrimitive.Trigger
const PopoverAnchor = PopoverPrimitive.Anchor

const PopoverContent: Component<PopoverPrimitive.PopoverContentProps> = (props) => {
  const [local, others] = splitProps(props, ["class", "children"])
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        class={cn(
          "z-50 w-72 origin-[var(--kb-popover-content-transform-origin)] rounded-none border-2 border-input bg-popover p-4 text-popover-foreground shadow-[4px_4px_0_0_rgba(0,0,0,0.12)] outline-none data-[expanded]:animate-in data-[closed]:animate-out data-[closed]:fade-out-0 data-[expanded]:fade-in-0 data-[closed]:zoom-out-95 data-[expanded]:zoom-in-95",
          local.class
        )}
        {...others}
      >
        {local.children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor }
