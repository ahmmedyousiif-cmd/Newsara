"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, Lock, Play } from "lucide-react";
import {
  CURRICULUM_STAGE_TITLE,
  type UnitItem,
  type UnitLessonItem,
} from "@/lib/curriculum";

type LessonDetailViewProps = {
  unit: UnitItem;
  lesson: UnitLessonItem;
};

export function LessonDetailView({ unit, lesson }: LessonDetailViewProps) {
  return (
    <div dir="rtl" className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-5 pb-8">
      {/* Header with Back Navigation to Unit */}
      <header className="flex flex-col gap-4 border-b border-card-border pb-5 dark:border-[#37464F]">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={unit.href}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-apricot-deep transition-colors hover:bg-apricot/10 dark:text-apricot dark:hover:bg-[#1F2E35]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            <span>العودة إلى {unit.titleAr}</span>
          </Link>

          <span className="text-xs font-semibold text-muted">
            {CURRICULUM_STAGE_TITLE} · <span dir="ltr">{unit.titleEn}</span>
          </span>
        </div>

        <div>
          <p
            dir="ltr"
            className="text-xs font-extrabold tracking-wide text-apricot-deep dark:text-apricot"
          >
            {lesson.title}
          </p>
          <h1
            dir="auto"
            className="mt-1 text-2xl font-extrabold text-foreground"
          >
            {lesson.titleAr}
          </h1>
        </div>
      </header>

      {!lesson.unlocked || lesson.exercises.length === 0 ? (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-3xl border border-card-border bg-card p-7 text-center shadow-sm dark:border-[#37464F] dark:bg-[#1F2E35]"
        >
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-cream-soft text-muted dark:bg-[#263740]">
            <Lock className="h-6 w-6" strokeWidth={1.9} />
          </div>
          <h2 className="text-lg font-extrabold text-foreground">
            هذا الدرس سيتوفر قريبًا
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            يمكنك متابعة الدروس المفتوحة داخل {unit.titleAr}.
          </p>
          <Link
            href={unit.href}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-b from-apricot to-apricot-deep px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition-transform duration-150 active:scale-[0.98]"
          >
            الرجوع إلى مسار الوحدة
          </Link>
        </motion.section>
      ) : (
        <section aria-labelledby="exercises-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h2
              id="exercises-heading"
              className="text-base font-extrabold text-foreground"
            >
              التمارين المرتبطة بالدرس
            </h2>
            <span className="text-xs font-medium text-muted">
              {lesson.exercises.length}{" "}
              {lesson.exercises.length === 1 ? "تمرين" : "تمارين"}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {lesson.exercises.map((exercise, idx) => (
              <motion.article
                key={exercise.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: idx * 0.05,
                  ease: "easeOut",
                }}
                className="rounded-3xl border border-card-border bg-card p-5 shadow-sm dark:border-[#37464F] dark:bg-[#1F2E35] sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div
                    aria-hidden
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-card-border bg-cream-soft text-apricot-deep dark:border-[#37464F] dark:bg-[#263740] dark:text-apricot"
                  >
                    <BookOpen className="h-5 w-5" strokeWidth={2} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-muted">
                      <span dir="ltr">{exercise.titleEn}</span>
                      <span aria-hidden>·</span>
                      <span>{exercise.metaText}</span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-extrabold text-foreground">
                      {exercise.titleAr}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {exercise.descriptionAr}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-card-border pt-4 dark:border-[#37464F]">
                  <Link
                    href={exercise.exerciseHref}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-apricot to-apricot-deep px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-transform duration-150 active:scale-[0.98]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>ابدأ التمرين</span>
                    <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
