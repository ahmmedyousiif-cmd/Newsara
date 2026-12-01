import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonTopics } from "@/components/academic/LessonTopics";
import { ACADEMIC_GRADES, getLesson } from "@/lib/academicCatalog";

type UnitLessonPageProps = {
  params: Promise<{ unitId: string; lessonNumber: string }>;
};

export function generateStaticParams() {
  return ACADEMIC_GRADES.flatMap((grade) =>
    grade.units.flatMap((unit) =>
      lessonParams(unit.id, unit.lessons.map((lesson) => lesson.number)),
    ),
  ).concat(
    lessonParams(
      "1",
      ACADEMIC_GRADES.find((grade) => grade.id === "intermediate-1")?.units[0]?.lessons.map(
        (lesson) => lesson.number,
      ) ?? [],
    ),
  );
}

function lessonParams(unitId: string, numbers: number[]) {
  return numbers.map((lessonNumber) => ({
    unitId,
    lessonNumber: String(lessonNumber),
  }));
}

async function UnitLessonContent({ params }: UnitLessonPageProps) {
  const { unitId, lessonNumber } = await params;
  const parsedLesson = Number(lessonNumber);
  if (!Number.isInteger(parsedLesson)) notFound();
  const found = getLesson(unitId, parsedLesson);
  if (!found) notFound();
  return <LessonTopics unit={found.unit} lesson={found.lesson} />;
}

export default function UnitLessonPage({ params }: UnitLessonPageProps) {
  return (
    <Suspense
      fallback={
        <div dir="rtl" className="py-16 text-center text-sm font-bold text-muted">
          جاري التحميل
        </div>
      }
    >
      <UnitLessonContent params={params} />
    </Suspense>
  );
}
