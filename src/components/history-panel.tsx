import { Component, For, Show, createSignal } from "solid-js"
import { Button } from "@/components/ui/button"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import type { HistoryEntry } from "@/hooks/useHistory"

const HistoryIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
    <path d="M12 7v5l4 2"/>
  </svg>
)

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
  </svg>
)

interface HistoryPanelProps {
  history: () => HistoryEntry[]
  onRestore: (id: string) => void
  onDelete: (id: string) => void
  onClear: () => void
}

const formatTime = (timestamp: number): string => {
  const now = Date.now()
  const diff = now - timestamp
  
  if (diff < 60000) return "Саяхан"
  if (diff < 3600000) return `${Math.floor(diff / 60000)} мин өмнө`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} цаг өмнө`
  
  const date = new Date(timestamp)
  return date.toLocaleDateString("mn-MN", { month: "short", day: "numeric" })
}

const truncateText = (text: string, maxLength: number = 50): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + "..."
}

export const HistoryPanel: Component<HistoryPanelProps> = (props) => {
  const [isOpen, setIsOpen] = createSignal(false)

  return (
    <Popover open={isOpen()} onOpenChange={setIsOpen}>
      <PopoverTrigger
        as={(triggerProps: any) => (
          <Button
            variant="ghost"
            size="sm"
            class="h-8 px-2 text-xs gap-1.5 hover:bg-primary/10 hover:text-primary transition-colors"
            title="Түүх (Ctrl+Z буцаах)"
            {...triggerProps}
          >
            <HistoryIcon />
            <span class="sr-only sm:not-sr-only">Түүх</span>
            <Show when={props.history().length > 0}>
              <span class="ml-1 px-1.5 py-0.5 text-[10px] bg-muted rounded-sm">
                {props.history().length}
              </span>
            </Show>
          </Button>
        )}
      />
      <PopoverContent class="w-80 p-0 max-h-[400px] flex flex-col">
        <div class="flex items-center justify-between p-3 border-b border-border/40">
          <h3 class="font-semibold text-sm">Түүх</h3>
          <Show when={props.history().length > 0}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                props.onClear()
              }}
              class="h-6 px-2 text-[10px] text-muted-foreground hover:text-destructive"
            >
              Бүгдийг устгах
            </Button>
          </Show>
        </div>
        
        <div class="overflow-y-auto flex-1">
          <Show
            when={props.history().length > 0}
            fallback={
              <div class="p-6 text-center text-sm text-muted-foreground">
                <p>Түүх хоосон байна</p>
                <p class="text-xs mt-1">Бичиж эхлэхэд автоматаар хадгалагдана</p>
              </div>
            }
          >
            <ul class="divide-y divide-border/40">
              <For each={props.history()}>
                {(entry) => (
                  <li class="group relative">
                    <button
                      onClick={() => {
                        props.onRestore(entry.id)
                        setIsOpen(false)
                      }}
                      class="w-full text-left p-3 hover:bg-muted/50 transition-colors"
                    >
                      <p class="text-sm line-clamp-2 pr-8">
                        {truncateText(entry.text, 80)}
                      </p>
                      <div class="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                        <span>{formatTime(entry.timestamp)}</span>
                        <span>•</span>
                        <span>{entry.wordCount} үг</span>
                      </div>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        props.onDelete(entry.id)
                      }}
                      class="absolute right-2 top-3 p-1.5 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive rounded transition-all"
                      title="Устгах"
                    >
                      <TrashIcon />
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>
        
        <div class="p-2 border-t border-border/40 bg-muted/30">
          <p class="text-[10px] text-muted-foreground text-center">
            Ctrl+Z буцаах • Ctrl+Shift+Z дахин хийх
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}
