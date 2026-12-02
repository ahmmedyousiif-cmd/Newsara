"use client";

import { useEffect, useState } from "react";
import {
  exercisesIn,
  getGrade,
  type AcademicGrade,
} from "@/lib/academicCatalog";
import { exerciseRecords } from "@/lib/learningProgress";
import { useSelectedGrade } from "./GradeProvider";

export function ProgressOverview() {
  const { gradeId } = useSelectedGrade();
  const [ready, setReady] = useState(false);
  const grade = getGrade(gradeId);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!grade) return null;
  const records = ready ? exerciseRecords() : {};

  return (
    <div dir="rtl" className="flex flex-col gap-4 px-4 pt-6 pb-4">
      <header>
        <p className="text-xs font-bold text-muted">{grade.stageTitleAr}</p>
        <h1 className="text-2xl font-extrabold text-foreground">{grade.titleAr}</h1>
      </header>
      <GradeBlock grade={grade} records={records} />
    </div>
  );
}

function GradeBlock({
  grade,
  records,
}: {
  grade: AcademicGrade;
  records: ReturnType<typeof exerciseRecords>;
}) {
  const exercises = exercisesIn(grade);
  const done = exercises.filter((exercise) => records[exercise.id]).length;

  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm font-bold text-muted">
        {exercises.length === 0
          ? "لا توجد تمارين مضافة لهذا الصف"
          : `${done} من ${exercises.length} تمارين مكتملة`}
      </p>
      {grade.units.map((unit) => (
        <article key={unit.id} className="rounded-2xl border border-card-border bg-card p-4 shadow-sm">
          <h2 className="text-base font-extrabold text-foreground">{unit.titleAr}</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {unit.lessons.map((lesson) => (
              <li key={lesson.id}>
                <p className="text-sm font-extrabold text-foreground">{lesson.titleAr}</p>
                {lesson.topics.length === 0 ? (
                  <p className="text-xs font-bold text-muted">لا توجد موضوعات</p>
                ) : (
                  lesson.topics.map((topic) => {
                    const record = records[topic.exercise.id];
                    const pronounScore =
                      topic.exercise.id === "pronoun-mirror" && record
                        ? record.correct === record.total
                          ? 10
                          : Math.round((record.correct / record.total) * 10)
                        : null;
                    if (pronounScore !== null) {
                      return (
                        <p key={topic.id} className="mt-1 text-sm font-extrabold text-foreground">
                          {topic.titleAr}
                          <span dir="ltr" className="ms-2 text-xs font-bold text-amber">
                            {topic.titleEn}
                          </span>
                          <span className="ms-2 text-amber">{pronounScore}/10</span>
                        </p>
                      );
                    }
                    return (
                      <p key={topic.id} className="text-xs font-bold text-muted">
                        {topic.titleAr}
                        {" · "}
                        {record
                          ? `${record.correct}/${record.total}`
                          : "لم يُنجز"}
                      </p>
                    );
                  })
                )}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
