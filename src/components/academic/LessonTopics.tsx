"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AcademicLesson, AcademicUnit } from "@/lib/academicCatalog";
import { rememberTopic } from "@/lib/learningProgress";

export function LessonTopics({
  unit,
  lesson,
}: {
  unit: AcademicUnit;
  lesson: AcademicLesson;
}) {
  return (
    <div dir="rtl" className="flex flex-col gap-3 px-4 pt-3 pb-4">
      <Link
        href={`/unit/${unit.id}`}
        aria-label="رجوع"
        className="flex h-12 w-12 items-center justify-center rounded-full text-apricot-deep active:scale-95 dark:text-apricot"
      >
        <ArrowRight className="h-6 w-6" strokeWidth={2.2} />
      </Link>
      <header>
        <p dir="ltr" className="text-start text-xs font-extrabold text-amber">
          {lesson.titleEn}
        </p>
        <h1 className="text-xl font-extrabold text-foreground">{lesson.titleAr}</h1>
      </header>
      {lesson.topics.length === 0 ? (
        <p className="rounded-2xl border border-card-border bg-card px-4 py-6 text-center text-sm font-bold text-muted">
          لا توجد موضوعات مضافة لهذا الدرس
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lesson.topics.map((topic) => (
            <li key={topic.id}>
              <Link
                href={topic.exercise.href}
                onClick={() => rememberTopic(topic.id)}
                className="block min-h-14 rounded-2xl border border-card-border bg-card px-4 py-4 shadow-sm active:scale-[0.98]"
              >
                <span dir="ltr" className="block text-start text-base font-extrabold text-foreground">
                  {topic.titleEn}
                </span>
                <span className="mt-1 block text-sm font-bold text-muted">{topic.titleAr}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
