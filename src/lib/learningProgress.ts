const STORE_KEY = "sara-learning-progress-v1";
const STUDENT_KEY = "sara-active-student";
const LAST_TOPIC_KEY = "sara-last-topic";

export type ExerciseRecord = {
  correct: number;
  total: number;
  completedAt: string;
};

type ProgressStore = {
  students: Record<string, { exercises: Record<string, ExerciseRecord> }>;
};

function emptyStore(): ProgressStore {
  return { students: {} };
}

function readStore(): ProgressStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as ProgressStore;
    if (!parsed.students) return emptyStore();
    return parsed;
  } catch {
    return emptyStore();
  }
}

function writeStore(store: ProgressStore) {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

export function activeStudentId() {
  if (typeof window === "undefined") return "local";
  return window.localStorage.getItem(STUDENT_KEY) || "local";
}

export function exerciseRecords(): Record<string, ExerciseRecord> {
  const store = readStore();
  return store.students[activeStudentId()]?.exercises ?? {};
}

export function rememberTopic(topicId: string) {
  if (typeof window === "undefined" || !topicId) return;
  window.localStorage.setItem(LAST_TOPIC_KEY, topicId);
}

export function lastTopicId(): string | null {
  if (typeof window === "undefined") return null;
  const id = window.localStorage.getItem(LAST_TOPIC_KEY);
  return id && id.trim() ? id : null;
}

export function recordExerciseResult(input: {
  exerciseId: string;
  correct: number;
  total: number;
}) {
  if (typeof window === "undefined") return;
  const store = readStore();
  const studentId = activeStudentId();
  const student = store.students[studentId] ?? { exercises: {} };
  student.exercises[input.exerciseId] = {
    correct: input.correct,
    total: input.total,
    completedAt: new Date().toISOString(),
  };
  store.students[studentId] = student;
  writeStore(store);
}

export function completionRatio(exerciseIds: string[]) {
  if (exerciseIds.length === 0) return { done: 0, total: 0, percent: 0 };
  const records = exerciseRecords();
  const done = exerciseIds.filter((id) => records[id]).length;
  return {
    done,
    total: exerciseIds.length,
    percent: Math.round((done / exerciseIds.length) * 100),
  };
}
