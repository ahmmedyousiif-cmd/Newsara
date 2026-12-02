"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { FeedbackSheet } from "@/components/activities/TranslateWord/FeedbackSheet";
import { LessonTopBar } from "@/components/activities/WordMeaning/LessonTopBar";
import { ExerciseCompletionCard } from "@/components/activities/SentenceBuild/ExerciseCompletionCard";
import { encouragementForStep, formatArabicDate } from "@/lib/rewardCopy";
import { recordExerciseResult } from "@/lib/learningProgress";
import { playFinaleSound, playSuccessSound, playWrongSound, vibrateAnswerShift } from "@/lib/sounds";
import { PremiumTTSManager } from "@/utils/PremiumTTSManager";
import type { ComparativeActivity, ComparativePattern } from "@/types/comparative";

export function ComparativeExercise({ activity }: { activity: ComparativeActivity }) {
  const router = useRouter();
  const items = activity.items;
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [built, setBuilt] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState<"SUCCESS" | "ERROR" | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [done, setDone] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [date, setDate] = useState("");
  const firstMarkedRef = useRef(false);
  const sentenceTimer = useRef<number | null>(null);

  const item = items[index];

  useEffect(() => {
    setDate(formatArabicDate());
  }, []);

  useEffect(() => {
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    setBuilt(null);
    setShake(false);
    setFeedback(null);
    setSpeaking(false);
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

  const speak = (text: string) => {
    setSpeaking(true);
    window.setTimeout(() => setSpeaking(false), 900);
    void PremiumTTSManager.playWord(text);
  };

  const apply = (choice: ComparativePattern) => {
    if (!item || feedback || built) return;
    const text = choice === "er" ? item.erText : item.moreText;
    setBuilt(text);
    const correct = choice === item.pattern;
    if (!firstMarkedRef.current) {
      firstMarkedRef.current = true;
      if (correct) setFirstTryCorrect((count) => count + 1);
    }
    if (!correct) {
      playWrongSound();
      vibrateAnswerShift();
      setShake(true);
      setFeedback("ERROR");
      window.setTimeout(() => setShake(false), 360);
      return;
    }
    const spoken = item.spoken;
    const last = index >= items.length - 1;
    window.setTimeout(() => {
      setFeedback("SUCCESS");
      if (last) playFinaleSound();
      else {
        playSuccessSound();
        vibrateAnswerShift();
      }
      if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
      sentenceTimer.current = window.setTimeout(() => speak(spoken), last ? 980 : 720);
    }, 320);
  };

  const continueAfter = () => {
    if (!feedback) return;
    if (index >= items.length - 1) setDone(true);
    else {
      vibrateAnswerShift();
      setIndex((current) => current + 1);
    }
  };

  const retry = () => {
    if (feedback !== "ERROR") return;
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    PremiumTTSManager.cancel();
    setBuilt(null);
    setShake(false);
    setSpeaking(false);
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
        sentences={items.map((entry) => ({ en: entry.spoken, ar: entry.translationAr }))}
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
        <h1 className="text-center text-2xl font-extrabold text-foreground">موضوع جديد بلسن1</h1>
        <p dir="ltr" className="mt-1 text-center text-sm font-extrabold text-amber">
          Comparative Adjectives
        </p>
        <p className="mt-3 text-center text-sm font-bold text-muted">
          للصفة القصيرة نضيف er، وللصفة الطويلة نضع more، ثم than.
        </p>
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
  const praise = encouragementForStep(index, items.length);
  const shown = built ?? item.adjective;
  const longestForm = [item.adjective, item.erText, item.moreText].reduce((best, word) =>
    word.length > best.length ? word : best,
  );
  const chosenPattern = built === item.erText ? "er" : built === item.moreText ? "more" : null;

  return (
    <div className="relative mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] select-none dark:bg-[#131F24]">
      <LessonTopBar progress={Math.round(((index + 1) / items.length) * 100)} />
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          className="flex min-h-0 flex-1 flex-col"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
        >
          <LayoutGroup id={item.id}>
            <div
              dir="ltr"
              data-review-shake={shake ? "1" : "0"}
              className="mx-3 mt-4 rounded-2xl border border-[#EDD9BC] bg-[#FFFDF8] px-3 py-5 shadow-sm dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex items-start gap-1">
                <button
                  type="button"
                  aria-label="استمع"
                  onClick={() =>
                    speak(
                      feedback === "SUCCESS"
                        ? item.spoken
                        : `${item.left} is ${shown} than ${item.right}.`,
                    )
                  }
                  className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-apricot-deep active:scale-95 dark:text-apricot ${
                    speaking ? "bg-apricot/20" : ""
                  }`}
                >
                  <SpeakerIcon />
                </button>
                <div className="min-w-0 flex-1 pt-2">
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-lg font-extrabold leading-none text-slate-900 dark:text-white">
                    <SentenceWord text={item.left} onHear={() => speak(item.left)} />
                    <span>is</span>
                    <span className="relative inline-flex items-center justify-center">
                      <span aria-hidden className="invisible whitespace-nowrap px-0.5">
                        {longestForm}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        {chosenPattern ? (
                          <PatternChip
                            id={`${item.id}-${chosenPattern}`}
                            label={shown}
                            placed
                            onSelect={() => speak(shown)}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => speak(item.adjective)}
                            className="text-lg font-extrabold text-apricot-deep active:scale-95 dark:text-apricot"
                          >
                            {item.adjective}
                          </button>
                        )}
                      </span>
                    </span>
                    <span>than</span>
                    <span className="inline-flex items-center"><SentenceWord text={item.right} onHear={() => speak(item.right)} /><span>.</span></span>
                  </p>
                </div>
              </div>
            </div>

            <div dir="ltr" className="mt-12 flex shrink-0 flex-row flex-nowrap items-stretch gap-4 px-4">
              {(["er", "more"] as const).map((pattern) => {
                const taken = chosenPattern === pattern;
                if (taken) return <span key={pattern} aria-hidden className="min-h-12 min-w-0 flex-1" />;
                return (
                  <PatternChip
                    key={pattern}
                    id={`${item.id}-${pattern}`}
                    label={pattern === "er" ? "+ er" : "more"}
                    placed={false}
                    disabled={Boolean(feedback || built)}
                    onSelect={() => apply(pattern)}
                  />
                );
              })}
            </div>
          </LayoutGroup>
        </motion.div>
      </AnimatePresence>
      {feedback ? (
        <FeedbackSheet
          state={feedback}
          correctAnswer={item.spoken}
          title={feedback === "SUCCESS" ? praise.title : undefined}
          subtitle={feedback === "SUCCESS" ? praise.subtitle : undefined}
          translation={feedback === "SUCCESS" ? item.translationAr : undefined}
          onRetry={feedback === "ERROR" ? retry : undefined}
          onContinue={continueAfter}
        />
      ) : null}
    </div>
  );
}

function PatternChip({
  id,
  label,
  placed,
  disabled = false,
  onSelect,
}: {
  id: string;
  label: string;
  placed: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      layout
      layoutId={id}
      disabled={disabled}
      onClick={onSelect}
      transition={{ layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
      className={
        placed
          ? "inline-flex items-center whitespace-nowrap bg-transparent px-0.5 text-lg font-extrabold leading-none text-apricot-deep shadow-none active:scale-95 dark:text-apricot"
          : "inline-flex min-h-12 min-w-0 flex-1 items-center justify-center rounded-2xl border-2 border-b-4 border-[#EDD9BC] bg-card text-lg font-extrabold text-black active:scale-95 disabled:opacity-70 dark:border-white/10 dark:text-white"
      }
    >
      {label}
    </motion.button>
  );
}

function SentenceWord({ text, onHear }: { text: string; onHear: () => void }) {
  return (
    <button
      type="button"
      onClick={onHear}
      className="inline-flex min-h-12 items-center whitespace-nowrap text-lg font-extrabold leading-none text-slate-900 active:scale-95 dark:text-white"
    >
      {text}
    </button>
  );
}

function SpeakerIcon() {
  return (
    <svg width={30} height={30} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 10v4h3l5 4V6L7 10H4z" fill="currentColor" />
      <path d="M16.5 8.5a5 5 0 010 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
