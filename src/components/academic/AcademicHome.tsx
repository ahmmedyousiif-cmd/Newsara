"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ACADEMIC_STAGES,
  exercisesIn,
  findTopicPlace,
  getGrade,
} from "@/lib/academicCatalog";
import { completionRatio, exerciseRecords, lastTopicId } from "@/lib/learningProgress";
import { useSelectedGrade } from "./GradeProvider";

export function AcademicHome() {
  const { gradeId, setGradeId } = useSelectedGrade();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const grade = getGrade(gradeId);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!grade) return null;
  const exerciseIds = exercisesIn(grade).map((exercise) => exercise.id);
  const progress = ready
    ? completionRatio(exerciseIds)
    : { done: 0, total: exerciseIds.length, percent: 0 };
  const resume = ready ? findTopicPlace(lastTopicId() ?? "") : null;

  return (
    <div dir="rtl" className="flex flex-col gap-5 px-4 pt-6 pb-4">
      <header className="text-center">
        <p className="font-[family-name:var(--font-sara-serif),Georgia,serif] text-4xl font-black tracking-[0.04em] text-foreground">
          SARA
        </p>
        <p className="mt-1 text-sm font-bold text-muted">English for Iraq</p>
      </header>

      <div className="relative">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-12 w-full items-center justify-between rounded-2xl border border-amber bg-card px-4 py-3 text-start shadow-sm active:scale-[0.98]"
        >
          <span>
            <span className="block text-xs font-bold text-muted">{grade.stageTitleAr}</span>
            <span className="block text-base font-extrabold text-foreground">{grade.titleAr}</span>
          </span>
          <span dir="ltr" className="text-xs font-bold text-amber">{grade.titleEn}</span>
        </button>
        {open ? (
          <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-card-border bg-card p-2 shadow-md">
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
                      item.id === grade.id ? "bg-amber/15 text-foreground" : "text-foreground"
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

      {resume ? (
        <Link
          href={`/unit/${resume.unit.id}/lesson/${resume.lesson.number}`}
          className="block min-h-12 rounded-2xl border border-amber bg-card px-4 py-4 shadow-sm active:scale-[0.98]"
        >
          <span className="block text-xs font-bold text-amber">متابعة التعلم</span>
          <span className="mt-1 block text-base font-extrabold text-foreground">
            {resume.lesson.titleAr}
          </span>
          <span dir="ltr" className="mt-1 block text-start text-sm font-bold text-muted">
            {resume.lesson.titleEn}
          </span>
          <span className="mt-1 block text-xs font-bold text-muted">
            ثم الدروس التي بعدها في {resume.unit.titleAr}
          </span>
        </Link>
      ) : null}

      <p className="text-sm font-bold text-muted">
        {progress.total === 0
          ? "لا توجد تمارين مضافة لهذا الصف"
          : `${progress.done} من ${progress.total} تمارين`}
      </p>

      {grade.units.length === 0 ? (
        <p className="rounded-2xl border border-card-border bg-card px-4 py-6 text-center text-sm font-bold text-muted">
          لا يوجد منهج مضاف لهذا الصف بعد
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {grade.units.map((unit) => {
            const ids = unit.lessons.flatMap((lesson) =>
              lesson.topics.map((topic) => topic.exercise.id),
            );
            const unitProgress = ready
              ? completionRatio(ids)
              : { done: 0, total: ids.length, percent: 0 };
            const records = ready ? exerciseRecords() : {};
            const started = ids.some((id) => records[id]);
            return (
              <li key={unit.id}>
                <Link
                  href={`/unit/${unit.id}`}
                  className="block min-h-12 rounded-2xl border border-card-border bg-card px-4 py-4 shadow-sm active:scale-[0.98]"
                >
                  <span dir="ltr" className="block text-start text-xs font-extrabold text-amber">
                    {unit.titleEn}
                  </span>
                  <span className="mt-1 block text-lg font-extrabold text-foreground">
                    {unit.titleAr}
                  </span>
                  <span className="mt-1 block text-sm font-bold text-muted">
                    {unit.lessons.length} دروس
                    {ids.length > 0
                      ? ` · ${started ? unitProgress.percent + "%" : "لم يبدأ"}`
                      : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
