"use client";

import Link from "next/link";
import { getGrade } from "@/lib/academicCatalog";
import { useSelectedGrade } from "@/components/academic/GradeProvider";

export default function LessonsPage() {
  const { gradeId } = useSelectedGrade();
  const grade = getGrade(gradeId);
  if (!grade) return null;

  return (
    <div dir="rtl" className="flex flex-col gap-3 px-4 pt-6 pb-4">
      <header>
        <p className="text-xs font-bold text-muted">{grade.titleAr}</p>
        <h1 className="text-2xl font-extrabold text-foreground">الدروس</h1>
      </header>
      {grade.units.length === 0 ? (
        <p className="rounded-2xl border border-card-border bg-card px-4 py-6 text-center text-sm font-bold text-muted">
          لا توجد دروس مضافة لهذا الصف
        </p>
      ) : (
        grade.units.map((unit) => (
          <section key={unit.id} className="flex flex-col gap-2">
            <h2 className="text-sm font-extrabold text-amber">{unit.titleAr}</h2>
            {unit.lessons.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/unit/${unit.id}/lesson/${lesson.number}`}
                className="flex min-h-14 items-center justify-between rounded-2xl border border-card-border bg-card px-4 py-3 shadow-sm active:scale-[0.98]"
              >
                <span className="text-base font-extrabold text-foreground">{lesson.titleAr}</span>
                <span className="text-xs font-bold text-muted">
                  {lesson.topics.length > 0 ? `${lesson.topics.length} موضوعات` : "بلا موضوعات"}
                </span>
              </Link>
            ))}
          </section>
        ))
      )}
    </div>
  );
}
