"use client";

export type IntroCard = {
  step: string;
  title: string;
  body: string;
  example?: string;
};

export function LessonIntro({
  titleAr,
  titleEn,
  cards,
  onStart,
}: {
  titleAr: string;
  titleEn: string;
  cards: IntroCard[];
  onStart: () => void;
}) {
  return (
    <div
      dir="rtl"
      className="mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft px-4 pt-5 pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] dark:bg-[#131F24]"
    >
      <header className="shrink-0 text-center">
        <h1 className="text-2xl font-extrabold text-foreground">{titleAr}</h1>
        <p dir="ltr" className="mt-1 text-sm font-extrabold text-amber">
          {titleEn}
        </p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-3">
        <div className="flex flex-col gap-3">
          {cards.map((card) => (
            <article
              key={card.step}
              className="rounded-2xl border border-card-border bg-card px-4 py-3 shadow-sm"
            >
              <p className="text-xs font-extrabold text-amber">{card.step}</p>
              <h2 className="mt-1 text-base font-extrabold text-foreground">{card.title}</h2>
              <p className="mt-1 whitespace-pre-line text-sm font-bold leading-6 text-foreground">{card.body}</p>
              {card.example ? (
                <p dir="ltr" className="mt-2 text-start text-lg font-extrabold leading-snug text-apricot-deep">
                  {card.example}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={onStart}
        className="mt-2 flex min-h-12 w-full shrink-0 items-center justify-center rounded-2xl bg-apricot text-base font-extrabold text-white shadow-sm active:scale-95"
      >
        ابدأ التمرين
      </button>
    </div>
  );
}
