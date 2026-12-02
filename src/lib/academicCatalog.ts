import catalogJson from "../../content/curriculum/catalog.json";
import drinksJson from "../../content/activities/drinks-matching.json";
import pastSimpleJson from "../../content/activities/past-simple-affirmative.json";
import pastFormJson from "../../content/activities/choose-past-form.json";
import comparativeJson from "../../content/activities/comparative-adjectives.json";
import pronounJson from "../../content/activities/pronoun-mirror.json";
import type { MatchingActivity } from "@/types/matching";
import type { SentenceBuildActivity } from "@/types/sentenceBuild";
import type { PastFormActivity } from "@/types/pastForm";
import type { ComparativeActivity } from "@/types/comparative";
import type { PronounActivity } from "@/types/pronoun";

export type AcademicExercise = {
  id: string;
  href: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
};

export type AcademicTopic = {
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  exercise: AcademicExercise;
};

export type AcademicLesson = {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  topics: AcademicTopic[];
};

export type AcademicUnit = {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  lessons: AcademicLesson[];
};

export type AcademicGrade = {
  id: string;
  titleAr: string;
  titleEn: string;
  stageId: string;
  stageTitleAr: string;
  units: AcademicUnit[];
};

export type AcademicStage = {
  id: string;
  titleAr: string;
  titleEn: string;
  grades: AcademicGrade[];
};

type CatalogTopic = { id: string; exerciseId: string };
type CatalogLesson = {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  topics: CatalogTopic[];
};
type CatalogUnit = {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  lessons: CatalogLesson[];
};
type CatalogFile = {
  defaultGradeId: string;
  stages: Array<{
    id: string;
    titleAr: string;
    titleEn: string;
    grades: Array<{ id: string; titleAr: string; titleEn: string }>;
  }>;
  grades: Record<string, { units: CatalogUnit[] }>;
};

const catalog = catalogJson as CatalogFile;
const drinks = drinksJson as MatchingActivity;
const pastSimple = pastSimpleJson as SentenceBuildActivity;
const pastForm = pastFormJson as PastFormActivity;
const comparative = comparativeJson as ComparativeActivity;
const pronoun = pronounJson as PronounActivity;

const EXERCISES: Record<string, AcademicExercise> = {
  [drinks.id]: {
    id: drinks.id,
    href: "/lesson/1",
    titleAr: drinks.title,
    titleEn: drinks.titleEn,
    summaryAr: drinks.instruction,
  },
  [pastSimple.id]: {
    id: pastSimple.id,
    href: "/lesson/2",
    titleAr: "بناء جمل الماضي البسيط",
    titleEn: pastSimple.lessonName,
    summaryAr: pastSimple.lessonName,
  },
  [pastForm.id]: {
    id: pastForm.id,
    href: "/lesson/3",
    titleAr: pastForm.titleAr,
    titleEn: pastForm.lessonName,
    summaryAr: "اختيار شكل الفعل الماضي",
  },
  [comparative.id]: {
    id: comparative.id,
    href: "/lesson/4",
    titleAr: comparative.titleAr,
    titleEn: comparative.lessonName,
    summaryAr: "المقارنة بين اثنين",
  },
  [pronoun.id]: {
    id: pronoun.id,
    href: "/lesson/5",
    titleAr: pronoun.titleAr,
    titleEn: pronoun.lessonName,
    summaryAr: "الضمائر",
  },
};

function topicFrom(raw: CatalogTopic): AcademicTopic | null {
  const exercise = EXERCISES[raw.exerciseId];
  if (!exercise) return null;
  return {
    id: raw.id,
    titleAr: exercise.titleAr,
    titleEn: exercise.titleEn,
    summaryAr: exercise.summaryAr,
    exercise,
  };
}

function unitsFor(gradeId: string): AcademicUnit[] {
  const source = catalog.grades[gradeId]?.units ?? [];
  return source.map((unit) => ({
    id: unit.id,
    number: unit.number,
    titleAr: unit.titleAr,
    titleEn: unit.titleEn,
    lessons: unit.lessons.map((lesson) => ({
      id: lesson.id,
      number: lesson.number,
      titleAr: lesson.titleAr,
      titleEn: lesson.titleEn,
      topics: lesson.topics
        .map(topicFrom)
        .filter((topic): topic is AcademicTopic => Boolean(topic)),
    })),
  }));
}

export const ACADEMIC_STAGES: AcademicStage[] = catalog.stages.map((stage) => ({
  id: stage.id,
  titleAr: stage.titleAr,
  titleEn: stage.titleEn,
  grades: stage.grades.map((grade) => ({
    id: grade.id,
    titleAr: grade.titleAr,
    titleEn: grade.titleEn,
    stageId: stage.id,
    stageTitleAr: stage.titleAr,
    units: unitsFor(grade.id),
  })),
}));

export const ACADEMIC_GRADES: AcademicGrade[] = ACADEMIC_STAGES.flatMap(
  (stage) => stage.grades,
);

export const DEFAULT_GRADE_ID = ACADEMIC_GRADES.some(
  (grade) => grade.id === catalog.defaultGradeId,
)
  ? catalog.defaultGradeId
  : ACADEMIC_GRADES[0]!.id;

export function getGrade(gradeId: string): AcademicGrade | null {
  return ACADEMIC_GRADES.find((grade) => grade.id === gradeId) ?? null;
}

export function getUnit(unitId: string): { grade: AcademicGrade; unit: AcademicUnit } | null {
  for (const grade of ACADEMIC_GRADES) {
    const unit = grade.units.find((item) => item.id === unitId);
    if (unit) return { grade, unit };
  }
  if (/^\d+$/.test(unitId)) {
    const number = Number(unitId);
    const grade = getGrade(DEFAULT_GRADE_ID);
    const unit = grade?.units.find((item) => item.number === number);
    if (grade && unit) return { grade, unit };
  }
  return null;
}

export function getLesson(
  unitId: string,
  lessonNumber: number,
): { grade: AcademicGrade; unit: AcademicUnit; lesson: AcademicLesson } | null {
  const found = getUnit(unitId);
  if (!found) return null;
  const lesson = found.unit.lessons.find((item) => item.number === lessonNumber);
  if (!lesson) return null;
  return { ...found, lesson };
}

export function exercisesIn(grade: AcademicGrade): AcademicExercise[] {
  return grade.units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) => lesson.topics.map((topic) => topic.exercise)),
  );
}

export type TopicPlace = {
  grade: AcademicGrade;
  unit: AcademicUnit;
  lesson: AcademicLesson;
  topic: AcademicTopic;
  laterLessons: AcademicLesson[];
};

export function findTopicPlace(topicId: string): TopicPlace | null {
  for (const grade of ACADEMIC_GRADES) {
    for (const unit of grade.units) {
      for (let index = 0; index < unit.lessons.length; index += 1) {
        const lesson = unit.lessons[index]!;
        const topic = lesson.topics.find((item) => item.id === topicId);
        if (topic) {
          return {
            grade,
            unit,
            lesson,
            topic,
            laterLessons: unit.lessons.slice(index + 1),
          };
        }
      }
    }
  }
  return null;
}

export function findTopic(topicId: string): AcademicTopic | null {
  return findTopicPlace(topicId)?.topic ?? null;
}
