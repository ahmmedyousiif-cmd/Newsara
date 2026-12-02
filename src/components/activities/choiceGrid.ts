/** Equal-width choice rows shared by every exercise. */
export function choiceGridClass(count: number, padded = true): string {
  const cols =
    count <= 1
      ? "grid-cols-1"
      : count === 2
        ? "grid-cols-2"
        : count === 3
          ? "grid-cols-3"
          : "grid-cols-2";

  return `mt-8 grid w-full shrink-0 items-stretch gap-3 ${padded ? "px-3" : ""} ${cols}`;
}
