export type ChoiceBalancer = {
  order<T>(options: readonly T[], isCorrect: (item: T) => boolean): T[];
};

function shuffle<T>(list: T[], rand: () => number) {
  const next = [...list];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rand() * (index + 1));
    [next[index], next[swap]] = [next[swap]!, next[index]!];
  }
  return next;
}

/** Spreads the correct choice across slots, and avoids the previous slot when it can. */
export function createChoiceBalancer(rand: () => number = Math.random): ChoiceBalancer {
  let last: number | null = null;
  const counts: number[] = [];

  return {
    order(options, isCorrect) {
      const list = [...options];
      const correctAt = list.reduce<number[]>((found, item, index) => {
        if (isCorrect(item)) found.push(index);
        return found;
      }, []);
      if (list.length < 2 || correctAt.length !== 1) return shuffle(list, rand);

      const correct = list[correctAt[0]!]!;
      const distractors = shuffle(
        list.filter((_, index) => index !== correctAt[0]),
        rand,
      );
      const size = list.length;
      while (counts.length < size) counts.push(0);
      const lowest = Math.min(...counts.slice(0, size));
      let slots = counts
        .slice(0, size)
        .flatMap((count, index) => (count === lowest ? [index] : []));
      if (last !== null && last < size && slots.length > 1) {
        const other = slots.filter((slot) => slot !== last);
        if (other.length > 0) slots = other;
      }
      const slot = slots[Math.floor(rand() * slots.length)]!;
      counts[slot] += 1;
      last = slot;
      const placed = [...distractors];
      placed.splice(slot, 0, correct);
      return placed;
    },
  };
}

const sessions = new Map<string, ChoiceBalancer>();

export function choiceSession(key: string): ChoiceBalancer {
  const existing = sessions.get(key);
  if (existing) return existing;
  const created = createChoiceBalancer();
  sessions.set(key, created);
  return created;
}
