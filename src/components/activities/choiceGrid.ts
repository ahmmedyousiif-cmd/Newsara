/** Words sit beside each other and wrap. Each button stays as wide as its word. */
export function choiceGridClass(_count: number, padded = true): string {
  return `mt-8 flex w-full shrink-0 flex-wrap content-start items-center justify-center gap-3 ${padded ? "px-3" : ""}`;
}
