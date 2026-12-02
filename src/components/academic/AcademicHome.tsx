"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ACADEMIC_STAGES,
  findTopicPlace,
  getGrade,
  type AcademicLesson,
  type AcademicUnit,
} from "@/lib/academicCatalog";
import { lastTopicId } from "@/lib/learningProgress";
import { useSelectedGrade } from "./GradeProvider";

export function AcademicHome() {
  const { gradeId, setGradeId } = useSelectedGrade();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const grade = getGrade(gradeId);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    setPickedId(null);
  }, [gradeId]);

  if (!grade) return null;

  const units = grade.units;
  const selected =
    units.find((unit) => unit.id === pickedId && unitIsOpen(unit)) ??
    units.find(unitIsOpen) ??
    null;
  const resumeHref = continueHref(grade, ready);

  return (
    <div dir="rtl" className="min-h-full bg-cream-soft px-4 pt-5 pb-6 text-foreground">
      <header className="text-center">
        <p className="font-[family-name:var(--font-sara-serif),Georgia,serif] text-[2rem] leading-none font-black tracking-[0.08em]">
          SARA
        </p>
        <p className="mt-1 text-xs font-bold text-muted">English for Iraq</p>
      </header>

      <div className="relative mt-4">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="mx-auto flex min-h-12 w-full max-w-[280px] items-center justify-center gap-3 rounded-full border border-card-border bg-card px-4 shadow-sm active:scale-[0.98]"
        >
          <CapIcon />
          <span className="text-base font-extrabold">{grade.titleAr}</span>
          <ChevronIcon open={open} />
        </button>
        {open ? (
          <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-card-border bg-card p-2 shadow-sm">
            {ACADEMIC_STAGES.map((stage) => (
              <div key={stage.id} className="mb-2">
                <p className="px-2 py-1 text-xs font-extrabold text-muted">{stage.titleAr}</p>
                {stage.grades.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setGradeId(item.id);
                      setOpen(false);
                    }}
                    className={`flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-start ${
                      item.id === grade.id ? "bg-apricot/15 text-foreground" : "text-foreground"
                    }`}
                  >
                    <span className="text-sm font-bold">{item.titleAr}</span>
                    <span dir="ltr" className="text-xs text-muted">{item.titleEn}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <section className="mt-4 rounded-2xl border border-card-border bg-card px-5 py-5 shadow-sm">
        <h1 className="text-2xl leading-tight font-extrabold">
          <span className="text-apricot-deep dark:text-apricot">مرحباً</span> بك في سارا
        </h1>
        <p className="mt-2 text-sm font-bold text-muted">لنبدأ رحلتك في تعلم اللغة الإنجليزية</p>
      </section>

      <section className="mt-5">
        <h2 className="mb-2 text-sm font-extrabold">الوحدات</h2>
        {units.length === 0 ? (
          <p className="rounded-2xl border border-card-border bg-card px-4 py-5 text-center text-sm font-bold text-muted">
            لا توجد وحدات لهذا الصف بعد
          </p>
        ) : (
          <div
            dir="ltr"
            className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {units.map((unit) => {
              const openUnit = unitIsOpen(unit);
              const active = selected?.id === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  disabled={!openUnit}
                  aria-pressed={active}
                  onClick={() => {
                    if (openUnit) setPickedId(unit.id);
                  }}
                  className={`flex h-16 w-[4.5rem] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border px-1 ${
                    active
                      ? "border-apricot bg-apricot/15 text-foreground"
                      : openUnit
                        ? "border-card-border bg-card text-foreground active:scale-95"
                        : "border-card-border bg-card text-muted opacity-60"
                  }`}
                >
                  <span className="text-base font-extrabold leading-none">{unit.number}</span>
                  <span className="mt-1 text-[10px] font-bold leading-none">{unit.titleEn}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {selected ? (
        <section className="mt-4">
          <h2 className="mb-2 text-sm font-extrabold">{selected.titleAr}</h2>
          <ol className="flex flex-col gap-2">
            {selected.lessons.map((lesson) => (
              <li key={lesson.id}>
                <LessonRow unitId={selected.id} lesson={lesson} />
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <Link
        href={resumeHref}
        className="mt-5 flex min-h-14 flex-col items-center justify-center rounded-2xl border border-card-border bg-card px-4 py-3 text-center shadow-sm active:scale-[0.98]"
      >
        <span className="text-base font-extrabold text-apricot-deep dark:text-apricot">متابعة التعلم</span>
        <span className="mt-1 text-sm font-bold text-muted">تابع من حيث توقفت سابقاً</span>
      </Link>
    </div>
  );
}

function LessonRow({ unitId, lesson }: { unitId: string; lesson: AcademicLesson }) {
  const ready = lesson.topics.length > 0;
  const body = (
    <>
      <span className="min-w-0">
        <span dir="ltr" className="block text-start text-xs font-extrabold text-amber">
          {lesson.titleEn}
        </span>
        <span className="block text-base font-extrabold">{lesson.titleAr}</span>
      </span>
      <span className="text-xs font-bold text-muted">{ready ? "ادخل" : "غير جاهز"}</span>
    </>
  );
  if (!ready) {
    return (
      <div className="flex min-h-14 items-center justify-between rounded-2xl border border-card-border bg-card px-4 py-3 text-muted opacity-70">
        {body}
      </div>
    );
  }
  return (
    <Link
      href={`/unit/${unitId}/lesson/${lesson.number}`}
      className="flex min-h-14 items-center justify-between rounded-2xl border border-card-border bg-card px-4 py-3 text-foreground shadow-sm active:scale-[0.98]"
    >
      {body}
    </Link>
  );
}

function unitIsOpen(unit: AcademicUnit) {
  return unit.lessons.some((lesson) => lesson.topics.length > 0);
}

function continueHref(
  grade: NonNullable<ReturnType<typeof getGrade>>,
  ready: boolean,
) {
  if (ready) {
    const place = findTopicPlace(lastTopicId() ?? "");
    if (place?.grade.id === grade.id && place.topic.exercise.href) {
      return place.topic.exercise.href;
    }
  }
  const unit = grade.units.find(unitIsOpen);
  const lesson = unit?.lessons.find((item) => item.topics.length > 0);
  if (unit && lesson) return `/unit/${unit.id}/lesson/${lesson.number}`;
  return "/lessons";
}

function CapIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden className="text-apricot-deep dark:text-apricot">
      <path d="M3 10 12 6l9 4-9 4-9-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7 12v4c2 2 8 2 10 0v-4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className={`text-apricot-deep transition-transform dark:text-apricot ${open ? "rotate-180" : ""}`}>
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
