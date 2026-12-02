"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ACADEMIC_STAGES,
  exercisesIn,
  findTopicPlace,
  getGrade,
  type AcademicGrade,
  type AcademicUnit,
} from "@/lib/academicCatalog";
import { completionRatio, lastTopicId } from "@/lib/learningProgress";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useSelectedGrade } from "./GradeProvider";

export function AcademicHome() {
  const { gradeId, setGradeId } = useSelectedGrade();
  const { theme, toggleTheme } = useTheme();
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
  const sameGrade = resume?.grade.id === grade.id ? resume : null;
  const unit = activeUnit(grade, sameGrade?.unit.id ?? null, ready);
  const lesson =
    sameGrade?.lesson ??
    unit?.lessons.find((item) => item.topics.length > 0) ??
    unit?.lessons[0] ??
    null;
  const startHref = unit
    ? lesson
      ? `/unit/${unit.id}/lesson/${lesson.number}`
      : `/unit/${unit.id}`
    : "/lessons";
  const exerciseHref =
    sameGrade?.topic.exercise.href ??
    exercisesIn(grade).find((item) => item.href)?.href ??
    "/lessons";
  const vocab =
    exercisesIn(grade).find(
      (item) => item.id.includes("vocab") || item.titleAr.includes("مفردات"),
    ) ?? null;

  return (
    <div
      dir="rtl"
      className="min-h-full bg-[#F6F1E7] px-4 pt-4 pb-4 text-[#2A241C] dark:bg-[#070D18] dark:text-white"
    >
      <header dir="ltr" className="grid grid-cols-[48px_1fr_48px] items-center">
        <Link
          href="/settings"
          aria-label="الإعدادات"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E4C56A]/50 text-[#C6A15A] active:scale-95 dark:border-[#E8C872]/40 dark:text-[#E8C872]"
        >
          <GearIcon />
        </Link>
        <div className="text-center">
          <p className="font-[family-name:var(--font-sara-serif),Georgia,serif] text-[2rem] leading-none font-black tracking-[0.08em] text-[#1C1915] dark:text-white">
            SARA
          </p>
          <p className="mt-1 text-xs font-bold tracking-wide text-[#8A8175] dark:text-[#C9C3B8]">
            English for Iraq
          </p>
        </div>
        <button
          type="button"
          aria-label={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
          onClick={toggleTheme}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E4C56A]/50 text-[#C6A15A] active:scale-95 dark:border-[#E8C872]/40 dark:text-[#E8C872]"
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <div className="relative mt-4">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="mx-auto flex min-h-12 w-full max-w-[280px] items-center justify-center gap-3 rounded-full border border-[#E4C56A]/70 bg-white/70 px-4 text-[#2A241C] shadow-sm active:scale-[0.98] dark:border-[#E8C872]/45 dark:bg-[#10192A] dark:text-white"
        >
          <CapIcon />
          <span className="text-base font-extrabold">{grade.titleAr}</span>
          <ChevronIcon open={open} />
        </button>
        {open ? (
          <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-[#E4C56A]/40 bg-[#FFFDF8] p-2 shadow-md dark:border-[#E8C872]/30 dark:bg-[#121A2B]">
            {ACADEMIC_STAGES.map((stage) => (
              <div key={stage.id} className="mb-2">
                <p className="px-2 py-1 text-xs font-extrabold text-[#8A8175] dark:text-[#C9C3B8]">
                  {stage.titleAr}
                </p>
                {stage.grades.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setGradeId(item.id);
                      setOpen(false);
                    }}
                    className={`flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-start ${
                      item.id === grade.id
                        ? "bg-[#E8C872]/20 text-[#2A241C] dark:text-white"
                        : "text-[#2A241C] dark:text-white"
                    }`}
                  >
                    <span className="text-sm font-bold">{item.titleAr}</span>
                    <span dir="ltr" className="text-xs text-[#8A8175] dark:text-[#C9C3B8]">
                      {item.titleEn}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <section className="relative mt-4 overflow-hidden rounded-[28px] border border-[#E4C56A]/35 bg-white px-5 py-5 shadow-[0_16px_40px_-24px_rgba(198,161,90,0.45)] dark:border-[#E8C872]/25 dark:bg-[#10192A]">
        <IraqMark />
        <GoldCurve />
        <h1 className="relative text-[1.65rem] leading-tight font-extrabold">
          <span className="text-[#C6A15A] dark:text-[#E8C872]">مرحباً</span> بك في سارا
        </h1>
        <p className="relative mt-2 text-sm font-bold text-[#6F675E] dark:text-[#C9C3B8]">
          لنبدأ رحلتك في تعلم اللغة الإنجليزية
        </p>
      </section>

      <section className="mt-3 flex items-center gap-4 rounded-[28px] border border-[#E4C56A]/35 bg-white px-4 py-4 dark:border-[#E8C872]/25 dark:bg-[#10192A]">
        <ProgressRing percent={progress.percent} />
        <div className="min-w-0 flex-1 text-start">
          <p className="text-base font-extrabold">تقدمك في المنهج</p>
          <p className="mt-1 text-sm font-bold text-[#6F675E] dark:text-[#C9C3B8]">
            {unit ? unit.titleAr : "لا توجد وحدة بعد"}
          </p>
        </div>
        <BookBadge />
      </section>

      {unit ? (
        <section className="relative mt-3 overflow-hidden rounded-[28px] border border-[#E4C56A]/35 bg-white px-4 pt-4 pb-4 dark:border-[#E8C872]/25 dark:bg-[#10192A]">
          <OpenBook />
          <span
            dir="ltr"
            className="inline-flex min-h-8 items-center rounded-full bg-[#E8C872] px-3 text-xs font-extrabold text-[#1C1915]"
          >
            {unit.titleEn}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold">{unit.titleAr}</h2>
          <p dir="ltr" className="text-start text-sm font-bold text-[#8A8175] dark:text-[#C9C3B8]">
            {unit.titleEn}
          </p>
          <Link
            href={startHref}
            dir="ltr"
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#E4B15A] px-5 text-base font-extrabold text-[#1C1915] active:scale-95"
          >
            <span aria-hidden>›</span>
            ابدأ التعلم
          </Link>
        </section>
      ) : (
        <p className="mt-3 rounded-[28px] border border-[#E4C56A]/35 bg-white px-4 py-6 text-center text-sm font-bold text-[#6F675E] dark:border-[#E8C872]/25 dark:bg-[#10192A] dark:text-[#C9C3B8]">
          لا يوجد منهج مضاف لهذا الصف بعد
        </p>
      )}

      <section className="mt-4">
        <h2 className="mb-2 text-sm font-extrabold text-[#6F675E] dark:text-[#C9C3B8]">وصول سريع</h2>
        <div className="grid grid-cols-2 gap-2">
          <QuickLink href={exerciseHref} label="التمارين" />
          <QuickLink href="/lessons" label="الدروس" />
          <QuickLink href="/progress" label="تقدمي" />
          <QuickLink href={vocab?.href ?? "/library"} label="المفردات" />
        </div>
      </section>
    </div>
  );
}

function activeUnit(grade: AcademicGrade, preferredId: string | null, ready: boolean) {
  if (grade.units.length === 0) return null;
  const preferred = grade.units.find((unit) => unit.id === preferredId);
  if (preferred) return preferred;
  if (!ready) return grade.units[0] ?? null;
  const unfinished = grade.units.find((unit) => unitPercent(unit) < 100);
  return unfinished ?? grade.units[0] ?? null;
}

function unitPercent(unit: AcademicUnit) {
  const ids = unit.lessons.flatMap((lesson) => lesson.topics.map((topic) => topic.exercise.id));
  return completionRatio(ids).percent;
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-12 items-center justify-center rounded-2xl border border-[#E4C56A]/40 bg-white text-sm font-extrabold active:scale-95 dark:border-[#E8C872]/30 dark:bg-[#10192A]"
    >
      {label}
    </Link>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - Math.min(100, Math.max(0, percent)) / 100);
  return (
    <div className="relative h-[72px] w-[72px] shrink-0" aria-label={`التقدم ${percent}%`}>
      <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className="text-[#E7D7B4] dark:text-[#243044]" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="#E8C872"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">
        {percent}%
      </span>
    </div>
  );
}

function IraqMark() {
  return (
    <svg
      viewBox="0 0 120 140"
      aria-hidden
      className="pointer-events-none absolute top-2 left-2 h-28 w-24 text-[#C6A15A]/25 dark:text-white/10"
    >
      <path
        fill="currentColor"
        d="M58 8c8 6 14 8 22 7 6 8 10 18 8 28-2 8 2 14 6 20 4 6 6 14 2 22-4 8-2 16 2 24 3 6 2 14-4 18-8 6-18 4-26 8-8 4-12 12-22 12-8 0-14-8-20-8-8 0-16 6-22 2-4-10 2-20 2-30 0-8-6-12-6-22 0-10 6-16 4-26C6 22 14 12 26 10c8-2 14 4 22 2 4-4 6-8 10-4Z"
      />
    </svg>
  );
}

function GoldCurve() {
  return (
    <svg viewBox="0 0 320 80" aria-hidden className="pointer-events-none absolute right-0 bottom-0 left-0 h-16 w-full">
      <path d="M0 58 C80 70 140 10 220 28 C270 40 300 18 320 8" fill="none" stroke="#E8C872" strokeWidth="2" opacity="0.85" />
    </svg>
  );
}

function OpenBook() {
  return (
    <svg viewBox="0 0 160 110" aria-hidden className="pointer-events-none absolute top-3 left-2 h-28 w-36 opacity-90">
      <ellipse cx="80" cy="96" rx="54" ry="8" fill="#E8C872" opacity="0.25" />
      <path d="M80 24c18-12 40-14 62-8v58c-22-8-44-4-62 8V24Z" fill="#F4E2B0" />
      <path d="M80 24C62 12 40 10 18 16v58c22-8 44-4 62 8V24Z" fill="#E7C98A" />
      <path d="M80 24v66" stroke="#C6A15A" strokeWidth="2" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.9 7.1l1.6 1.5M17.5 15.4l1.6 1.5M3.5 12h2.2M18.3 12h2.2M4.9 16.9l1.6-1.5M17.5 8.6l1.6-1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3v2.2M12 18.8V21M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3 12h2.2M18.8 12H21M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M16 3.5A8.5 8.5 0 1 0 20.5 14 7 7 0 0 1 16 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function CapIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden className="text-[#C6A15A] dark:text-[#E8C872]">
      <path d="M3 10 12 6l9 4-9 4-9-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7 12v4c2 2 8 2 10 0v-4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className={`text-[#C6A15A] transition-transform dark:text-[#E8C872] ${open ? "rotate-180" : ""}`}>
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function BookBadge() {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E4C56A]/40 text-[#C6A15A] dark:border-[#E8C872]/30 dark:text-[#E8C872]" aria-hidden>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M5 5.5h8.5A2.5 2.5 0 0 1 16 8v11H7.2A2.2 2.2 0 0 0 5 21.2V5.5Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M16 8h2.2A1.8 1.8 0 0 1 20 9.8V19H16" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    </span>
  );
}
