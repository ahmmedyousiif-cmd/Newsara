import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LessonDetailView } from "@/components/journey/LessonDetailView";
import { UNITS, getLessonInUnit } from "@/lib/curriculum";

type UnitLessonPageProps = {
  params: Promise<{ unitId: string; lessonNumber: string }>;
};

export function generateStaticParams() {
  return UNITS.flatMap((unit) =>
    unit.lessons.map((lesson) => ({
      unitId: String(unit.number),
      lessonNumber: String(lesson.number),
    })),
  );
}

async function UnitLessonContent({ params }: UnitLessonPageProps) {
  const { unitId, lessonNumber } = await params;
  const parsedUnit = Number(unitId);
  const parsedLesson = Number(lessonNumber);

  if (!Number.isInteger(parsedUnit) || !Number.isInteger(parsedLesson)) {
    notFound();
  }

  const data = getLessonInUnit(parsedUnit, parsedLesson);
  if (!data) notFound();

  return <LessonDetailView unit={data.unit} lesson={data.lesson} />;
}

export default function UnitLessonPage({ params }: UnitLessonPageProps) {
  return (
    <Suspense
      fallback={
        <div
          dir="rtl"
          className="py-16 text-center text-sm font-semibold text-[#6F6887] dark:text-[#9CA3BD]"
        >
          جاري تحميل الدرس…
        </div>
      }
    >
      <UnitLessonContent params={params} />
    </Suspense>
  );
}
