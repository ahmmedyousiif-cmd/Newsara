/**
 * Words sit beside each other and wrap, each as wide as its word.
 * The row drops into the lower thumb area, while pt-8 keeps a clear gap
 * above it when the screen has little free space.
 */
export function choiceGridClass(_count: number, padded = true): string {
  return `mt-auto mb-20 flex w-full shrink-0 flex-wrap content-start items-center justify-center gap-3 pt-8 ${padded ? "px-3" : ""}`;
}
