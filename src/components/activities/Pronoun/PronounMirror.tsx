"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { FeedbackSheet } from "@/components/activities/TranslateWord/FeedbackSheet";
import { LessonIntro } from "@/components/activities/LessonIntro";
import { LessonTopBar } from "@/components/activities/WordMeaning/LessonTopBar";
import { ExerciseCompletionCard } from "@/components/activities/SentenceBuild/ExerciseCompletionCard";
import { encouragementForStep, formatArabicDate } from "@/lib/rewardCopy";
import { createChoiceBalancer } from "@/lib/choiceOrder";
import { recordExerciseResult } from "@/lib/learningProgress";
import { playFinaleSound, playSuccessSound, playWrongSound, vibrateAnswerShift } from "@/lib/sounds";
import { choiceGridClass, sentenceCardClass } from "@/components/activities/choiceGrid";
import { PremiumTTSManager } from "@/utils/PremiumTTSManager";
import type { PronounActivity } from "@/types/pronoun";

const chipMotion = {
  layout: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

export function PronounMirror({ activity }: { activity: PronounActivity }) {
  const router = useRouter();
  const items = activity.items;
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"SUCCESS" | "ERROR" | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [done, setDone] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [date, setDate] = useState("");
  const firstMarkedRef = useRef(false);
  const sentenceTimer = useRef<number | null>(null);

  const item = items[index];
  const choiceOrder = useRef(createChoiceBalancer()).current;
  const mirrors = useMemo(() => {
    if (!item) return activity.mirrors;
    return choiceOrder.order(activity.mirrors, (label) => label === item.correct);
  }, [activity.mirrors, choiceOrder, item]);

  useEffect(() => {
    setDate(formatArabicDate());
  }, []);

  useEffect(() => {
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    setPicked(null);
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

  const choose = (mirror: string) => {
    if (!item || feedback || picked) return;
    setPicked(mirror);
    const correct = mirror === item.correct;
    if (!firstMarkedRef.current) {
      firstMarkedRef.current = true;
      if (correct) setFirstTryCorrect((count) => count + 1);
    }
    if (!correct) {
      playWrongSound();
      vibrateAnswerShift();
      setFeedback("ERROR");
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
    setPicked(null);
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

  if (!item) return null;

  if (!started) {
    return (
      <LessonIntro
        titleAr="الضمائر"
        titleEn="Pronouns"
        onStart={() => setStarted(true)}
        cards={[
          {
            step: "١. الفكرة",
            title: "لماذا نستخدم الضمير؟",
            body: "الضمير يحل محل الاسم، حتى لا نكرر الاسم في الجملة التي بعدها.",
          },
          {
            step: "٢. القاعدة",
            title: "ثلاثة ضمائر",
            body: "إذا كان الاسم ولداً أو رجلاً نقول He.\nإذا كان بنتاً أو امرأة نقول She.\nإذا كان شيئاً، مثل الكتاب، نقول It.",
          },
          {
            step: "٣. مثال",
            title: "انظر ثم بدّل",
            body: "Ali اسم ولد، لذلك نضع He مكانه.",
            example: "Ali is a boy.  →  He is a boy.",
          },
        ]}
      />
    );
  }

  const praise = encouragementForStep(index, items.length);

  return (
    <div className="relative mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] select-none dark:bg-[#131F24]">
      <LessonTopBar progress={Math.round(((index + 1) / items.length) * 100)} />
      <div dir="rtl" className="px-4 pt-3 text-center">
        <h1 className="text-xl font-extrabold text-foreground">{activity.titleAr}</h1>
        <p dir="ltr" className="text-sm font-extrabold text-amber">
          {activity.lessonName}
        </p>
      </div>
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
              className={`mx-3 mt-4 rounded-2xl border border-[#EDD9BC] bg-[#FFFDF8] px-3 py-5 dark:border-white/10 dark:bg-white/5 ${sentenceCardClass}`}
            >
              <div className="flex items-start gap-1">
                <button
                  type="button"
                  aria-label="استمع"
                  onClick={() => speak(item.source)}
                  className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-apricot-deep active:scale-95 dark:text-apricot ${
                    speaking ? "bg-apricot/20" : ""
                  }`}
                >
                  <SpeakerIcon />
                </button>
                <div className="min-w-0 flex-1 pt-2">
                  <p className="flex flex-wrap items-center gap-x-1.5 text-lg font-extrabold leading-none text-slate-900 dark:text-white">
                    <EnglishBits text={item.source} onWord={(word) => speak(word)} />
                  </p>
                  <p className="mt-4 flex flex-wrap items-center gap-x-1.5 text-lg font-extrabold leading-none text-slate-900 dark:text-white">
                    <span className="relative inline-flex items-center justify-center">
                      <span aria-hidden className="invisible px-1">
                        She
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        {picked ? (
                          <MirrorChip id={`${item.id}-${picked}`} label={picked} placed onSelect={() => speak(picked)} />
                        ) : (
                          <span className="inline-block w-8 border-b-2 border-dashed border-[#E8893A]" />
                        )}
                      </span>
                    </span>
                    <EnglishBits text={item.rest} onWord={(word) => speak(word)} />
                  </p>
                </div>
              </div>
            </div>

            <div dir="ltr" className={choiceGridClass(mirrors.length)}>
              {mirrors.map((mirror) =>
                picked === mirror ? (
                  <span key={mirror} aria-hidden className="inline-flex min-h-12 items-center px-4 text-lg font-extrabold opacity-0">
                    {mirror}
                  </span>
                ) : (
                  <MirrorChip
                    key={mirror}
                    id={`${item.id}-${mirror}`}
                    label={mirror}
                    placed={false}
                    disabled={Boolean(feedback || picked)}
                    onSelect={() => {
                      speak(mirror);
                      choose(mirror);
                    }}
                  />
                ),
              )}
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

function MirrorChip({
  id,
  label,
  placed,
  disabled = false,
  className = "",
  onSelect,
}: {
  id: string;
  label: string;
  placed: boolean;
  disabled?: boolean;
  className?: string;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      layout
      layoutId={id}
      disabled={disabled}
      onClick={onSelect}
      transition={chipMotion}
      dir="ltr"
      aria-label={label}
      className={
        placed
          ? "inline-flex items-center bg-transparent px-1 text-lg font-extrabold leading-none text-apricot-deep shadow-none active:scale-95 dark:text-apricot"
          : `inline-flex min-h-12 min-w-12 w-auto items-center justify-center rounded-2xl border-2 border-b-4 border-[#EDD9BC] bg-card px-4 text-center text-lg font-extrabold whitespace-nowrap text-black active:scale-95 disabled:opacity-70 dark:border-white/10 dark:text-white ${className}`
      }
    >
      {label}
    </motion.button>
  );
}

function EnglishBits({ text, onWord }: { text: string; onWord: (word: string) => void }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((part, index) => {
        const spoken = part.replace(/[.,!?()]/g, "").trim();
        return (
          <button
            key={`${part}-${index}`}
            type="button"
            dir="ltr"
            onClick={() => {
              if (spoken) onWord(spoken);
            }}
            className="inline-flex items-center whitespace-nowrap px-px py-0 text-lg font-extrabold leading-none text-slate-900 active:scale-95 dark:text-white"
          >
            {part}
          </button>
        );
      })}
    </>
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
