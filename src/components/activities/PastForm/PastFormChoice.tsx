"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FeedbackSheet } from "@/components/activities/TranslateWord/FeedbackSheet";
import { LessonTopBar } from "@/components/activities/WordMeaning/LessonTopBar";
import { ExerciseCompletionCard } from "@/components/activities/SentenceBuild/ExerciseCompletionCard";
import { formatArabicDate } from "@/lib/rewardCopy";
import { recordExerciseResult } from "@/lib/learningProgress";
import { playWrongSound } from "@/lib/sounds";
import { PremiumTTSManager } from "@/utils/PremiumTTSManager";
import type { PastFormActivity } from "@/types/pastForm";

export function PastFormChoice({ activity }: { activity: PastFormActivity }) {
  const router = useRouter();
  const items = activity.items;
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<"SUCCESS" | "ERROR" | null>(null);
  const [done, setDone] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [date, setDate] = useState("");
  const firstMarkedRef = useRef(false);

  const item = items[index];

  useEffect(() => {
    setDate(formatArabicDate());
  }, []);

  useEffect(() => {
    setFeedback(null);
    firstMarkedRef.current = false;
    PremiumTTSManager.cancel();
  }, [item?.id]);

  useEffect(() => {
    if (!done) return;
    recordExerciseResult({
      exerciseId: activity.id,
      correct: firstTryCorrect,
      total: items.length,
    });
  }, [activity.id, done, firstTryCorrect, items.length]);

  const choose = (option: string) => {
    if (!item || feedback) return;
    const correct = option === item.correct;
    if (!firstMarkedRef.current) {
      firstMarkedRef.current = true;
      if (correct) setFirstTryCorrect((count) => count + 1);
    }
    if (!correct) {
      playWrongSound();
      setFeedback("ERROR");
      return;
    }
    setFeedback("SUCCESS");
    window.setTimeout(() => {
      void PremiumTTSManager.playWord(item.spoken);
    }, 400);
  };

  const continueAfter = () => {
    if (!feedback) return;
    if (index >= items.length - 1) setDone(true);
    else setIndex((current) => current + 1);
  };

  const retry = () => {
    PremiumTTSManager.cancel();
    setFeedback(null);
  };

  if (done) {
    const total = items.length;
    const percent = Math.round((firstTryCorrect / Math.max(1, total)) * 100);
    const scoreOutOfTen = firstTryCorrect === total ? 10 : Math.round((firstTryCorrect / total) * 10);
    return (
      <ExerciseCompletionCard
        lessonName={activity.lessonName}
        completed={total}
        total={total}
        correctAnswers={firstTryCorrect}
        scoreOutOfTen={scoreOutOfTen}
        percent={percent}
        date={date}
        perfect={firstTryCorrect === total}
        sentences={items.map((entry) => ({
          en: entry.spoken,
          ar: entry.translationAr,
        }))}
        onRetry={() => {
          setDone(false);
          setStarted(true);
          setIndex(0);
          setFirstTryCorrect(0);
          setDate(formatArabicDate());
        }}
        onHome={() => router.push("/")}
      />
    );
  }

  if (!started) {
    return (
      <div
        dir="rtl"
        className="mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft px-4 py-5 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] dark:bg-[#131F24]"
      >
        <h1 className="text-center text-2xl font-extrabold text-foreground">اختيار شكل الفعل</h1>
        <p className="mt-2 text-center text-sm font-bold text-muted">
          إذا كان الكلام عن الماضي، نختار شكل الفعل الماضي.
        </p>
        <div className="mt-4 rounded-2xl border border-card-border bg-card px-4 py-4">
          <p dir="ltr" className="text-start text-lg font-extrabold text-foreground">
            Yesterday, I ______ my grandmother.
          </p>
          <p className="mt-3 text-sm font-bold text-foreground">visit الأصل. visiting مستمر. visited ماضٍ.</p>
          <p dir="ltr" className="mt-2 text-start text-lg font-extrabold text-apricot-deep">
            visited
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-2xl bg-apricot text-base font-extrabold text-white active:scale-95"
        >
          ابدأ التمرين
        </button>
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="relative mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] select-none dark:bg-[#131F24]">
      <LessonTopBar progress={Math.round(((index + 1) / items.length) * 100)} />
      <div className="px-4 pt-4">
        <p dir="ltr" className="text-start text-lg font-extrabold leading-snug text-slate-900 dark:text-white">
          {item.before} ______ {item.after}
        </p>
      </div>
      <div dir="ltr" className="mt-6 flex flex-col gap-3 px-4">
        {item.options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={Boolean(feedback)}
            onClick={() => choose(option)}
            className="flex min-h-12 w-full items-center justify-center rounded-2xl border-2 border-card-border bg-card text-lg font-extrabold text-black active:scale-95 disabled:opacity-70 dark:text-white"
          >
            {option}
          </button>
        ))}
      </div>
      {feedback ? (
        <FeedbackSheet
          state={feedback}
          correctAnswer={item.spoken}
          translation={feedback === "SUCCESS" ? item.translationAr : undefined}
          onRetry={feedback === "ERROR" ? retry : undefined}
          onContinue={continueAfter}
        />
      ) : null}
    </div>
  );
}
