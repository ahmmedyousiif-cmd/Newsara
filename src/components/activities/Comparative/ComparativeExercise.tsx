"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { FeedbackSheet } from "@/components/activities/TranslateWord/FeedbackSheet";
import { LessonTopBar } from "@/components/activities/WordMeaning/LessonTopBar";
import { LessonIntro } from "@/components/activities/LessonIntro";
import { ExerciseCompletionCard } from "@/components/activities/SentenceBuild/ExerciseCompletionCard";
import { encouragementForStep, formatArabicDate } from "@/lib/rewardCopy";
import { createChoiceBalancer } from "@/lib/choiceOrder";
import { recordExerciseResult } from "@/lib/learningProgress";
import { playFinaleSound, playSuccessSound, playWrongSound, vibrateAnswerShift } from "@/lib/sounds";
import { choiceGridClass, sentenceCardClass } from "@/components/activities/choiceGrid";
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
  const choiceOrder = useRef(createChoiceBalancer()).current;
  const patterns = useMemo(() => {
    const pair = ["er", "more"] as const;
    if (!item) return [...pair];
    return choiceOrder.order(pair, (pattern) => pattern === item.pattern);
  }, [choiceOrder, item]);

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
    void PremiumTTSManager.playSentence(text);
  };

  const apply = (choice: ComparativePattern) => {
    if (!item || feedback || built) return;
    const text = choice === "er" ? item.erText : item.moreText;
    setBuilt(text);
    void PremiumTTSManager.playSentence(text);
    const correct = choice === item.pattern;
    if (!firstMarkedRef.current) {
      firstMarkedRef.current = true;
      if (correct) setFirstTryCorrect((count) => count + 1);
    }
    if (!correct) {
      if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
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
      sentenceTimer.current = window.setTimeout(() => speak(spoken), 160);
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
      <LessonIntro
        titleAr="الصفات المقارنة"
        titleEn="Comparative Adjectives"
        onStart={() => setStarted(true)}
        cards={[
          {
            step: "١. الفكرة",
            title: "متى نستخدمها؟",
            body: "عندما نقارن بين شخصين أو شيئين، ونقول أيهما أكثر في الصفة.",
          },
          {
            step: "٢. القاعدة",
            title: "طريقتان",
            body: "الصفة القصيرة: نضيف er ثم than.\nالصفة الطويلة: نضع more قبلها ثم than.\nتنبيه: لا نقول more tall، ولا interestinger.",
          },
          {
            step: "٣. مثال",
            title: "انظر ثم طبّق",
            body: "tall صفة قصيرة، لذلك نضيف er.",
            example: "Ali is taller than Omar.",
          },
        ]}
      />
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
              className={`mx-3 mt-4 rounded-2xl border border-[#EDD9BC] bg-[#FFFDF8] px-3 py-5 dark:border-white/10 dark:bg-white/5 ${sentenceCardClass}`}
            >
              <div className="flex items-start gap-1">
                <button
                  type="button"
                  aria-label="استمع"
                  onClick={() => speak(item.spoken)}
                  className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-apricot-deep active:scale-95 dark:text-apricot ${
                    speaking ? "bg-apricot/20" : ""
                  }`}
                >
                  <SpeakerIcon />
                </button>
                <div className="min-w-0 flex-1 pt-2">
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-lg font-extrabold leading-none text-slate-900 dark:text-white">
                    <SentenceWord text={item.left} onHear={() => speak(item.left)} />
                    <SentenceWord text="is" onHear={() => speak("is")} />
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
                    <SentenceWord text="than" onHear={() => speak("than")} />
                    <span className="inline-flex items-center"><SentenceWord text={item.right} onHear={() => speak(item.right)} /><span>.</span></span>
                  </p>
                </div>
              </div>
            </div>

            <div dir="ltr" className={choiceGridClass(2)}>
              {patterns.map((pattern) => {
                const taken = chosenPattern === pattern;
                return (
                  <div key={pattern} className="min-w-0">
                    {taken ? (
                      <span aria-hidden className="inline-flex min-h-12 items-center px-4 text-lg font-extrabold opacity-0">
                        {pattern === "er" ? "+ er" : "more"}
                      </span>
                    ) : (
                      <PatternChip
                        id={`${item.id}-${pattern}`}
                        label={pattern === "er" ? "+ er" : "more"}
                        placed={false}
                        disabled={Boolean(feedback || built)}
                        onSelect={() => apply(pattern)}
                      />
                    )}
                  </div>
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
          : "inline-flex min-h-12 min-w-12 w-auto items-center justify-center whitespace-nowrap rounded-2xl border-2 border-b-4 border-[#EDD9BC] bg-card px-4 text-center text-lg font-extrabold text-black active:scale-95 disabled:opacity-70 dark:border-white/10 dark:text-white"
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
