import lessonsJson from "../../content/curriculum/lessons.json";
import drinksMatchingJson from "../../content/activities/drinks-matching.json";
import pastSimpleJson from "../../content/activities/past-simple-affirmative.json";
import type { MatchingActivity } from "@/types/matching";
import type { SentenceBuildActivity } from "@/types/sentenceBuild";

export type GradeId =
  | "first-intermediate"
  | "second-intermediate"
  | "third-intermediate";

export type GradeOption = {
  id: GradeId;
  label: string;
  available: boolean;
  subtitle: string;
};

export type LessonExerciseInfo = {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  metaText: string;
  exerciseHref: string;
};

export type UnitLessonItem = {
  id: string;
  number: number;
  title: string;
  titleAr: string;
  unlocked: boolean;
  completed: boolean;
  isCurrent: boolean;
  href: string | null;
  detailHref: string;
  exercises: LessonExerciseInfo[];
};

export type UnitItem = {
  id: string;
  number: number;
  titleEn: string;
  titleAr: string;
  subtitleAr: string;
  unlocked: boolean;
  completed: boolean;
  isCurrent: boolean;
  href: string;
  lessons: UnitLessonItem[];
};

type RawCurriculum = {
  stageTitle: string;
  unitTitle: string;
  lessons: Array<{
    id: string;
    number: number;
    title: string;
    titleAr: string;
    unlocked: boolean;
    href: string | null;
  }>;
};

const rawCurriculum = lessonsJson as RawCurriculum;
const drinksActivity = drinksMatchingJson as MatchingActivity;
const pastSimpleActivity = pastSimpleJson as SentenceBuildActivity;

const totalMatchingPairs = drinksActivity.sets.reduce(
  (sum, set) => sum + set.pairs.length,
  0,
);

const LESSON_EXERCISES: Record<number, LessonExerciseInfo[]> = {
  1: [
    {
      id: drinksActivity.id,
      titleAr: drinksActivity.title || "أهم المفردات",
      titleEn: drinksActivity.titleEn || "Key Vocabulary",
      descriptionAr:
        "مطابقة الكلمات الإنجليزية بمعانيها العربية يليها اختبار المعاني والإملاء.",
      metaText: `${drinksActivity.sets.length} مجموعات · ${totalMatchingPairs} كلمة`,
      exerciseHref: "/lesson/1",
    },
  ],
  2: [
    {
      id: pastSimpleActivity.id,
      titleAr: "بناء جمل الماضي البسيط",
      titleEn: pastSimpleActivity.lessonName,
      descriptionAr:
        "ترتيب الكلمات لتكوين جمل صحيحة في زمن الماضي البسيط مع النطق الصوتي.",
      metaText: `${pastSimpleActivity.items.length} جمل تفاعلية`,
      exerciseHref: "/lesson/2",
    },
  ],
};

export const GRADES: GradeOption[] = [
  {
    id: "first-intermediate",
    label: "الأول متوسط",
    available: true,
    subtitle: "المنهج التفاعلي النشط · 8 وحدات",
  },
  {
    id: "second-intermediate",
    label: "الثاني متوسط",
    available: false,
    subtitle: "قريبًا",
  },
  {
    id: "third-intermediate",
    label: "الثالث متوسط",
    available: false,
    subtitle: "قريبًا",
  },
];

const UNIT_METADATA: Array<{
  number: number;
  titleEn: string;
  titleAr: string;
  subtitleAr: string;
}> = [
  {
    number: 1,
    titleEn: rawCurriculum.unitTitle || "Unit 1",
    titleAr: "الوحدة الأولى",
    subtitleAr: "المفردات الأساسية وبناء جمل الماضي البسيط",
  },
  {
    number: 2,
    titleEn: "Unit 2",
    titleAr: "الوحدة الثانية",
    subtitleAr: "قريبًا",
  },
  {
    number: 3,
    titleEn: "Unit 3",
    titleAr: "الوحدة الثالثة",
    subtitleAr: "قريبًا",
  },
  {
    number: 4,
    titleEn: "Unit 4",
    titleAr: "الوحدة الرابعة",
    subtitleAr: "قريبًا",
  },
  {
    number: 5,
    titleEn: "Unit 5",
    titleAr: "الوحدة الخامسة",
    subtitleAr: "قريبًا",
  },
  {
    number: 6,
    titleEn: "Unit 6",
    titleAr: "الوحدة السادسة",
    subtitleAr: "قريبًا",
  },
  {
    number: 7,
    titleEn: "Unit 7",
    titleAr: "الوحدة السابعة",
    subtitleAr: "قريبًا",
  },
  {
    number: 8,
    titleEn: "Unit 8",
    titleAr: "الوحدة الثامنة",
    subtitleAr: "قريبًا",
  },
];

function buildUnit1Lessons(): UnitLessonItem[] {
  const byNumber = new Map(
    rawCurriculum.lessons.map((lesson) => [lesson.number, lesson]),
  );

  const firstUnlockedNumber =
    rawCurriculum.lessons.find((l) => l.unlocked)?.number ?? 1;

  return Array.from({ length: 8 }, (_, idx) => {
    const number = idx + 1;
    const raw = byNumber.get(number);
    const unlocked = Boolean(raw?.unlocked && raw.href);

    return {
      id: raw?.id ?? `unit-1-lesson-${number}`,
      number,
      title: raw?.title ?? `Lesson ${number}`,
      titleAr: raw?.titleAr ?? "قريبًا",
      unlocked,
      completed: false,
      isCurrent: unlocked && number === firstUnlockedNumber,
      href: raw?.href ?? null,
      detailHref: `/unit/1/lesson/${number}`,
      exercises: unlocked ? (LESSON_EXERCISES[number] ?? []) : [],
    };
  });
}

export const CURRICULUM_STAGE_TITLE =
  rawCurriculum.stageTitle || "الأول المتوسط";

export const UNITS: UnitItem[] = UNIT_METADATA.map((meta) => {
  const isUnit1 = meta.number === 1;
  const lessons = isUnit1
    ? buildUnit1Lessons()
    : Array.from({ length: 8 }, (_, idx) => {
        const number = idx + 1;
        return {
          id: `unit-${meta.number}-lesson-${number}`,
          number,
          title: `Lesson ${number}`,
          titleAr: "قريبًا",
          unlocked: false,
          completed: false,
          isCurrent: false,
          href: null,
          detailHref: `/unit/${meta.number}/lesson/${number}`,
          exercises: [],
        };
      });

  return {
    id: `unit-${meta.number}`,
    number: meta.number,
    titleEn: meta.titleEn,
    titleAr: meta.titleAr,
    subtitleAr: meta.subtitleAr,
    unlocked: isUnit1,
    completed: false,
    isCurrent: isUnit1,
    href: `/unit/${meta.number}`,
    lessons,
  };
});

export function getUnitByNumber(unitNumber: number): UnitItem | null {
  return UNITS.find((unit) => unit.number === unitNumber) ?? null;
}

export function getLessonInUnit(
  unitNumber: number,
  lessonNumber: number,
): { unit: UnitItem; lesson: UnitLessonItem } | null {
  const unit = getUnitByNumber(unitNumber);
  if (!unit) return null;
  const lesson = unit.lessons.find((l) => l.number === lessonNumber);
  if (!lesson) return null;
  return { unit, lesson };
}

export function getRealProgressSummary() {
  const unit1 = UNITS[0]!;
  const unlockedLessons = unit1.lessons.filter((l) => l.unlocked);
  const completedLessons = unit1.lessons.filter((l) => l.completed);
  const currentLesson =
    unit1.lessons.find((l) => l.isCurrent) ?? unlockedLessons[0] ?? unit1.lessons[0]!;

  return {
    stageTitle: CURRICULUM_STAGE_TITLE,
    unlockedUnitsCount: UNITS.filter((u) => u.unlocked).length,
    totalUnitsCount: UNITS.length,
    unlockedLessonsCount: unlockedLessons.length,
    totalLessonsInUnit: unit1.lessons.length,
    completedLessonsCount: completedLessons.length,
    currentUnit: unit1,
    currentLesson,
  };
}
