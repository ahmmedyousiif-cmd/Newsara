/**
 * Words sit beside each other and wrap, each as wide as its word.
 * Free space stays above the choices. The bottom gap shrinks a little
 * on a short phone and stays comfortable on a tall one.
 */
export function choiceGridClass(_count: number, padded = true): string {
  return `mt-auto mb-[clamp(3rem,8vh,5rem)] flex w-full shrink-0 flex-wrap content-start items-center justify-center gap-3 pt-8 ${padded ? "px-3" : ""}`;
}

/** Light apricot shadow under the sentence card only. */
export const sentenceCardClass =
  "shadow-[0_14px_18px_-14px_rgba(232,137,58,0.75)]";
