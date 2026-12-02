"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileText,
  Headphones,
  MessageCircle,
  Mic,
  PenLine,
  Puzzle,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { getGrade, type AcademicUnit } from "@/lib/academicCatalog";
import { completionRatio } from "@/lib/learningProgress";
import { useSelectedGrade } from "./GradeProvider";

const UNIT_ICONS: LucideIcon[] = [
  BookOpen,
  Headphones,
  PenLine,
  MessageCircle,
  FileText,
  Mic,
  Puzzle,
  Trophy,
];

export function SemesterUnits() {
  const { gradeId } = useSelectedGrade();
  const [ready, setReady] = useState(false);
  const grade = getGrade(gradeId);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!grade) return null;
  const units = grade.units;
  const activeId = ready ? activeUnitId(units) : units[0]?.id ?? null;
  const lessonCounts = units.map((unit) => unit.lessons.length);
  const sameCount = lessonCounts.length > 0 && lessonCounts.every((count) => count === lessonCounts[0]);
  const unitWord = units.length === 1 ? "Unit" : "Units";
  const lessonWord = lessonCounts[0] === 1 ? "Lesson" : "Lessons";
  const summary = units.length === 0
    ? "لا توجد وحدات مضافة لهذا الصف"
    : sameCount
      ? `${units.length} ${unitWord} · ${lessonCounts[0]} ${lessonWord}${units.length === 1 ? "" : " Each"}`
      : `${units.length} ${unitWord}`;

  return (
    <div dir="ltr" className="min-h-full bg-cream-soft px-4 pt-4 pb-4 text-foreground">
      <header className="text-center">
        <p className="font-[family-name:var(--font-sara-serif),Georgia,serif] text-[2rem] leading-none font-black tracking-[0.08em]">
          SARA
        </p>
        <p className="mt-1 text-xs font-bold text-muted">English for Iraq</p>
      </header>

      <section className="relative mt-4 overflow-hidden rounded-[28px] border border-apricot/50 bg-card px-4 py-4 shadow-sm">
        <HeroBook />
        <div className="relative ps-32 text-right">
          <p className="text-sm font-extrabold text-apricot-deep dark:text-apricot">
            {grade.titleEn}
          </p>
          <h1 dir="rtl" className="mt-1 text-xl font-extrabold">{grade.titleAr}</h1>
          <p dir="rtl" className="text-sm font-bold text-muted">الفصل الأول</p>
          <p className="mt-1 text-xs font-bold text-muted">{summary}</p>
        </div>
      </section>

      {units.length === 0 ? (
        <p className="mt-4 rounded-[24px] border border-card-border bg-card px-4 py-6 text-center text-sm font-bold text-muted">
          لا توجد وحدات مضافة لهذا الصف بعد
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {units.map((unit, index) => {
            const Icon = UNIT_ICONS[index % UNIT_ICONS.length]!;
            const active = unit.id === activeId;
            return (
              <li key={unit.id}>
                <Link
                  href={`/unit/${unit.id}`}
                  className={`flex min-h-16 items-center gap-3 rounded-[22px] bg-card px-3 py-2 active:scale-[0.98] ${
                    active
                      ? "border-2 border-apricot shadow-md"
                      : "border border-card-border shadow-sm"
                  }`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center text-apricot-deep dark:text-apricot">
                    <Icon className="h-6 w-6" strokeWidth={1.7} />
                  </span>
                  <span className="h-8 w-px shrink-0 bg-card-border" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold">{unit.titleEn}</span>
                    <span className="block text-xs font-bold text-muted">
                      {unit.lessons.length} Lessons
                    </span>
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-apricot-deep dark:text-apricot ${
                      active ? "border-apricot" : "border-card-border"
                    }`}
                    aria-hidden
                  >
                    ›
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

function activeUnitId(units: AcademicUnit[]) {
  const open = units.find((unit) => {
    const ids = unit.lessons.flatMap((lesson) => lesson.topics.map((topic) => topic.exercise.id));
    if (ids.length === 0) return true;
    return completionRatio(ids).percent < 100;
  });
  return (open ?? units[0])?.id ?? null;
}

function HeroBook() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden className="pointer-events-none absolute top-3 left-3 h-24 w-28">
      <ellipse cx="58" cy="78" rx="40" ry="7" fill="var(--amber)" opacity="0.35" />
      <path d="M58 22c14-10 32-12 48-6v46c-16-8-34-4-48 8V22Z" fill="var(--amber-bright)" />
      <path d="M58 22C44 12 26 10 10 16v46c16-8 34-4 48 8V22Z" fill="var(--apricot)" />
      <path d="M58 22v48" stroke="var(--apricot-deep)" strokeWidth="2" />
    </svg>
  );
}
