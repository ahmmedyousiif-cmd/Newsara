"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AcademicUnit } from "@/lib/academicCatalog";

export function UnitLessons({
  unit,
}: {
  unit: AcademicUnit;
}) {
  return (
    <div dir="rtl" className="flex flex-col gap-3 px-4 pt-3 pb-4">
      <Link
        href="/"
        aria-label="رجوع"
        className="flex h-12 w-12 items-center justify-center rounded-full text-apricot-deep active:scale-95 dark:text-apricot"
      >
        <ArrowRight className="h-6 w-6" strokeWidth={2.2} />
      </Link>
      <header>
        <p dir="ltr" className="text-start text-xs font-extrabold text-amber">
          {unit.titleEn}
        </p>
        <h1 className="text-xl font-extrabold text-foreground">{unit.titleAr}</h1>
      </header>
      <ol className="flex flex-col gap-2">
        {unit.lessons.map((lesson) => {
          const ready = lesson.topics.length > 0;
          return (
            <li key={lesson.id}>
              <Link
                href={`/unit/${unit.id}/lesson/${lesson.number}`}
                className="flex min-h-14 items-center justify-between rounded-2xl border border-card-border bg-card px-4 py-3 shadow-sm active:scale-[0.98]"
              >
                <span>
                  <span dir="ltr" className="block text-start text-xs font-extrabold text-amber">
                    {lesson.titleEn}
                  </span>
                  <span className="block text-base font-extrabold text-foreground">
                    {lesson.titleAr}
                  </span>
                </span>
                <span className="text-xs font-bold text-muted">
                  {ready ? `${lesson.topics.length} موضوعات` : "بلا موضوعات"}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
