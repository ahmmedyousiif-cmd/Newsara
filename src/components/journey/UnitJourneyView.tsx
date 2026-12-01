"use client";

import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import type { UnitItem } from "@/lib/curriculum";

type UnitJourneyViewProps = {
  unit: UnitItem;
};

export function UnitJourneyView({ unit }: UnitJourneyViewProps) {
  return (
    <div dir="rtl" className="mx-auto flex w-full max-w-md flex-col px-4 pt-3 pb-4">
      <Link
        href="/"
        aria-label="رجوع"
        className="flex h-12 w-12 items-center justify-center rounded-full text-apricot-deep active:scale-95 dark:text-apricot"
      >
        <ArrowRight className="h-6 w-6" strokeWidth={2.2} />
      </Link>

      <ol className="mt-2 flex flex-col gap-2">
        {unit.lessons.map((lesson) => {
          const exercise = lesson.exercises[0];
          if (lesson.unlocked && exercise) {
            return (
              <li key={lesson.id}>
                <Link
                  href={exercise.exerciseHref}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border border-card-border bg-card px-3 py-2 shadow-sm active:scale-[0.98]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-apricot/15 text-sm font-extrabold text-apricot-deep dark:text-apricot">
                    {lesson.number}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-extrabold text-foreground">
                      {exercise.titleAr}
                    </span>
                    <span dir="ltr" className="block text-start text-xs font-bold text-muted">
                      {exercise.titleEn}
                    </span>
                  </span>
                </Link>
              </li>
            );
          }

          return (
            <li key={lesson.id}>
              <div
                aria-disabled="true"
                className="flex min-h-12 items-center gap-3 rounded-2xl border border-card-border bg-cream-soft px-3 py-2 opacity-70"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-card-border text-muted">
                  <Lock className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <span className="text-sm font-bold text-muted">قريباً</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
