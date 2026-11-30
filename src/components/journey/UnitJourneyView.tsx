"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Crown,
  Lock,
} from "lucide-react";
import { CURRICULUM_STAGE_TITLE, type UnitItem } from "@/lib/curriculum";

type UnitJourneyViewProps = {
  unit: UnitItem;
};

export function UnitJourneyView({ unit }: UnitJourneyViewProps) {
  const unlockedCount = unit.lessons.filter((lesson) => lesson.unlocked).length;
  const completedCount = unit.lessons.filter((lesson) => lesson.completed).length;

  return (
    <div dir="rtl" className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-5 pb-8">
      {/* Header with Back Action */}
      <header className="flex flex-col gap-4 border-b border-card-border pb-5 dark:border-[#37464F]">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-apricot-deep transition-colors hover:bg-apricot/10 dark:text-apricot dark:hover:bg-[#1F2E35]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            <span>العودة للرئيسية</span>
          </Link>

          <span className="text-xs font-semibold text-muted">
            {CURRICULUM_STAGE_TITLE}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p
              dir="ltr"
              className="text-xs font-extrabold tracking-wide text-apricot-deep dark:text-apricot"
            >
              {unit.titleEn}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-foreground">
              {unit.titleAr}
            </h1>
            <p className="mt-1 text-sm text-muted">{unit.subtitleAr}</p>
          </div>

          {unit.unlocked ? (
            <div className="text-xs font-semibold tabular-nums text-muted">
              <span>
                {unlockedCount} من {unit.lessons.length} دروس متاحة
              </span>
              <span aria-hidden className="mx-1.5">
                ·
              </span>
              <span>{completedCount} مكتمل</span>
            </div>
          ) : null}
        </div>
      </header>

      {!unit.unlocked ? (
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
            هذه الوحدة غير متاحة بعد
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            يمكنك البدء أو المتابعة في دروس الوحدة الأولى المتوفرة حالياً.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/unit/1"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-b from-apricot to-apricot-deep px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition-transform duration-150 active:scale-[0.98]"
            >
              فتح الوحدة الأولى
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-card-border bg-card px-5 py-2.5 text-sm font-bold text-foreground dark:border-[#37464F] dark:bg-[#1F2E35]"
            >
              الرئيسية
            </Link>
          </div>
        </motion.section>
      ) : (
        <section
          aria-label="مسار دروس الوحدة الثمانية"
          className="rounded-3xl border border-card-border bg-card p-5 shadow-sm dark:border-[#37464F] dark:bg-[#1F2E35] sm:p-6"
        >
          <ol className="relative flex flex-col gap-5">
            {unit.lessons.map((lesson, index) => {
              const isLast = index === unit.lessons.length - 1;
              const statusLabel = lesson.completed
                ? "مكتمل"
                : lesson.isCurrent
                  ? "الدرس الحالي"
                  : lesson.unlocked
                    ? "متاح للتعلم"
                    : "قريبًا";

              return (
                <motion.li
                  key={lesson.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(index * 0.03, 0.24),
                    ease: "easeOut",
                  }}
                  className="relative flex items-center gap-4"
                >
                  {/* Connected Vertical Path Track + Circular Node */}
                  <div className="relative flex w-16 shrink-0 flex-col items-center self-stretch">
                    {!isLast ? (
                      <span
                        aria-hidden
                        className={`absolute top-14 -bottom-5 w-0.5 ${
                          lesson.completed || lesson.isCurrent
                            ? "bg-gradient-to-b from-apricot to-[var(--journey-path-color)]"
                            : "bg-[var(--journey-path-color)]"
                        }`}
                      />
                    ) : null}

                    <div
                      className={`relative z-10 flex items-center justify-center rounded-full font-extrabold tabular-nums transition-transform duration-150 ${
                        lesson.completed
                          ? "h-14 w-14 border-2 border-success bg-success/15 text-success"
                          : lesson.isCurrent
                            ? "h-16 w-16 bg-gradient-to-b from-apricot to-apricot-deep text-lg text-white ring-4 ring-amber/30 shadow-md"
                            : lesson.unlocked
                              ? "h-14 w-14 border-2 border-apricot bg-apricot/15 text-base text-apricot-deep dark:text-apricot"
                              : "h-12 w-12 border border-card-border bg-cream-soft text-sm text-muted dark:border-[#37464F] dark:bg-[#131F24]"
                      }`}
                    >
                      {lesson.completed ? (
                        <Check className="h-6 w-6" strokeWidth={2.5} />
                      ) : lesson.unlocked ? (
                        <span>{lesson.number}</span>
                      ) : (
                        <Lock className="h-4 w-4" strokeWidth={1.9} />
                      )}
                    </div>
                  </div>

                  {/* Lesson Row Content */}
                  {lesson.unlocked ? (
                    <Link
                      href={lesson.detailHref}
                      className={`group flex min-h-18 flex-1 items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition-all duration-150 active:scale-[0.99] ${
                        lesson.isCurrent
                          ? "border-amber bg-gradient-to-l from-cream-soft to-card shadow-sm hover:border-apricot-deep dark:from-[#26353D] dark:to-[#1F2E35]"
                          : "border-card-border bg-card hover:border-apricot dark:border-[#37464F] dark:bg-[#1F2E35]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span
                            dir="ltr"
                            className="font-extrabold text-apricot-deep dark:text-apricot"
                          >
                            {lesson.title}
                          </span>
                          <span aria-hidden className="text-muted/60">
                            ·
                          </span>
                          <span
                            className={
                              lesson.isCurrent
                                ? "font-bold text-amber"
                                : lesson.completed
                                  ? "font-bold text-success"
                                  : "font-medium text-muted"
                            }
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <p
                          dir="auto"
                          className="mt-1 text-base font-extrabold text-foreground"
                        >
                          {lesson.titleAr}
                        </p>

                        <p className="mt-0.5 text-xs text-muted">
                          {lesson.exercises.length}{" "}
                          {lesson.exercises.length === 1
                            ? "نشاط تفاعلي"
                            : "أنشطة تفاعلية"}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {lesson.isCurrent ? (
                          <Crown
                            aria-hidden
                            className="h-4 w-4 text-amber"
                            strokeWidth={2}
                          />
                        ) : null}
                        <ChevronLeft
                          aria-hidden
                          className="h-5 w-5 text-apricot-deep transition-transform duration-150 group-hover:-translate-x-0.5 dark:text-apricot"
                        />
                      </div>
                    </Link>
                  ) : (
                    <div
                      aria-disabled="true"
                      className="flex min-h-14 flex-1 items-center justify-between gap-3 rounded-2xl border border-card-border/70 bg-cream-soft/60 px-4 py-3 opacity-75 dark:border-[#2E3E46] dark:bg-[#162228]/70"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span dir="ltr" className="font-bold text-muted">
                            {lesson.title}
                          </span>
                          <span aria-hidden className="text-muted/50">
                            ·
                          </span>
                          <span className="text-muted">{statusLabel}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
