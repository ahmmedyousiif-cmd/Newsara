import Link from "next/link";
import { UNITS } from "@/lib/curriculum";

const exercises = UNITS.flatMap((unit) =>
  unit.lessons
    .filter((lesson) => lesson.unlocked && lesson.exercises.length > 0)
    .flatMap((lesson) =>
      lesson.exercises.map((exercise) => ({
        lessonTitle: lesson.title,
        exercise,
      })),
    ),
);

export default function DashboardPage() {
  return (
    <div
      dir="rtl"
      className="flex flex-col gap-4 bg-cream-soft px-4 pt-6 pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif]"
    >
      <header className="text-center">
        <p className="font-[family-name:var(--font-sara-serif),Georgia,serif] text-4xl font-black tracking-[0.04em] text-foreground">
          SARA
        </p>
        <p className="mt-1 text-sm font-bold text-muted">English for Iraq</p>
      </header>

      <ul className="flex flex-col gap-3">
        {exercises.map(({ lessonTitle, exercise }) => (
          <li key={exercise.id}>
            <Link
              href={exercise.exerciseHref}
              className="block min-h-12 rounded-[1.35rem] border border-card-border bg-card px-4 py-4 shadow-md transition-transform duration-200 active:scale-[0.98]"
            >
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-apricot-deep">
                {lessonTitle}
              </p>
              <p
                dir="ltr"
                className="mt-1 text-start text-base font-extrabold text-foreground"
              >
                {exercise.titleEn}
              </p>
              <p className="mt-1 text-sm font-bold text-muted">
                {exercise.titleAr}
              </p>
              <p className="mt-2 text-xs font-bold text-apricot-deep dark:text-apricot">
                ابدأ ←
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
