"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { FeedbackSheet } from "@/components/activities/TranslateWord/FeedbackSheet";
import { playFinaleSound, playSuccessSound, playWrongSound, vibrateAnswerShift } from "@/lib/sounds";
import { encouragementForStep, formatArabicDate } from "@/lib/rewardCopy";
import { normalizeAnswer } from "@/lib/typo";
import type { SentenceBuildActivity, SentenceBuildItem } from "@/types/sentenceBuild";
import { PremiumTTSManager } from "@/utils/PremiumTTSManager";
import { LessonTopBar } from "@/components/activities/WordMeaning/LessonTopBar";
import { ExerciseCompletionCard } from "./ExerciseCompletionCard";
import { recordExerciseResult } from "@/lib/learningProgress";

type Token = { id: string; text: string };

type PastSimpleExerciseProps = {
  activity: SentenceBuildActivity;
};

const RISE_MS = 640;

const chipMotion = {
  layout: { duration: RISE_MS / 1000, ease: [0.22, 1, 0.36, 1] as const },
  backgroundColor: { duration: RISE_MS / 1000, ease: "easeOut" as const },
  borderColor: { duration: RISE_MS / 1000, ease: "easeOut" as const },
};

const chipColors = {
  light: {
    bank: "#fffdf8",
    bankBorder: "#edd9bc",
    placed: "#ffe0bc",
    placedBorder: "#e8893a",
  },
  dark: {
    bank: "#1f2e35",
    bankBorder: "#37464f",
    placed: "#4a3424",
    placedBorder: "#f0a05a",
  },
} as const;

function tokensOf(item: SentenceBuildItem): Token[] {
  return item.bank.map((text, index) => ({
    id: `${item.id}-${index}`,
    text,
  }));
}

function spokenWord(text: string) {
  return text.replace(/[.,!?()]/g, "").trim();
}

function promptRows(prompt: string): [string[], string[]] {
  const words = prompt.split(/\s+/).filter(Boolean);
  const firstLineCount = Math.min(4, Math.max(1, words.length - 1));
  return [words.slice(0, firstLineCount), words.slice(firstLineCount)];
}

export function PastSimpleExercise({ activity }: PastSimpleExerciseProps) {
  const router = useRouter();
  const items = activity.items;
  const [index, setIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState<"SUCCESS" | "ERROR" | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [date, setDate] = useState("");
  const firstMarkedRef = useRef(false);
  const lastCheckedRef = useRef("");
  const speakTimer = useRef<number | null>(null);
  const successTimer = useRef<number | null>(null);
  const sentenceTimer = useRef<number | null>(null);
  const [dark, setDark] = useState(false);

  const item = items[index];
  const bank = useMemo(() => (item ? tokensOf(item) : []), [item]);
  const byId = useMemo(() => new Map(bank.map((token) => [token.id, token])), [bank]);
  const selected = selectedIds
    .map((id) => byId.get(id))
    .filter((token): token is Token => Boolean(token));

  useEffect(() => {
    setDate(formatArabicDate());
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    setSelectedIds([]);
    setShake(false);
    setFeedback(null);
    setSpeaking(null);
    firstMarkedRef.current = false;
    lastCheckedRef.current = "";
    PremiumTTSManager.cancel();
  }, [item?.id]);

  const markSpeaking = (key: string) => {
    setSpeaking(key);
    if (speakTimer.current) window.clearTimeout(speakTimer.current);
    speakTimer.current = window.setTimeout(() => {
      setSpeaking((current) => (current === key ? null : current));
    }, 900);
  };

  const speak = (key: string, text: string) => {
    markSpeaking(key);
    void PremiumTTSManager.playWord(text);
  };

  const speakSentenceAfter = (text: string, delay: number) => {
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    sentenceTimer.current = window.setTimeout(() => {
      speak("sentence", text);
    }, delay);
  };

  const grade = (nextIds: string[]) => {
    if (!item || feedback) return;
    const chosen = nextIds.map((id) => byId.get(id)?.text ?? "");
    const signature = chosen.join("|");
    if (chosen.length !== item.answer.length) return;
    if (signature === lastCheckedRef.current) return;
    lastCheckedRef.current = signature;

    const correct =
      chosen.length === item.answer.length &&
      chosen.every((word, i) => normalizeAnswer(word) === normalizeAnswer(item.answer[i] ?? ""));

    if (!firstMarkedRef.current) {
      firstMarkedRef.current = true;
      if (correct) setFirstTryCorrect((count) => count + 1);
    }

    const spoken = item.spoken;

    if (!correct) {
      if (successTimer.current) window.clearTimeout(successTimer.current);
      if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
      playWrongSound();
      vibrateAnswerShift();
      setShake(true);
      setFeedback("ERROR");
      window.setTimeout(() => setShake(false), 360);
      return;
    }

    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    const step = index;
    const last = step >= items.length - 1;
    successTimer.current = window.setTimeout(() => {
      setFeedback("SUCCESS");
      if (last) playFinaleSound();
      else {
        playSuccessSound();
        vibrateAnswerShift();
      }
      speakSentenceAfter(spoken, last ? 980 : 720);
    }, RISE_MS);
  };

  const continueAfterFeedback = () => {
    if (!feedback) return;
    if (index >= items.length - 1) setDone(true);
    else {
      vibrateAnswerShift();
      setIndex((current) => current + 1);
    }
  };

  const retryQuestion = () => {
    if (feedback !== "ERROR") return;
    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    PremiumTTSManager.cancel();
    lastCheckedRef.current = "";
    setSelectedIds([]);
    setShake(false);
    setSpeaking(null);
    setFeedback(null);
  };

  const addToken = (id: string) => {
    if (feedback || selectedIds.includes(id)) return;
    const next = [...selectedIds, id];
    setSelectedIds(next);
    grade(next);
  };

  const removeToken = (id: string) => {
    if (feedback) return;
    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    PremiumTTSManager.cancel();
    setSpeaking(null);
    const next = selectedIds.filter((current) => current !== id);
    lastCheckedRef.current = "";
    setSelectedIds(next);
  };

  const praise = encouragementForStep(index, items.length);
  const palette = dark ? chipColors.dark : chipColors.light;
  const stepById = useMemo(() => {
    const map = new Map<string, number>();
    if (!item) return map;
    const used = new Set<string>();
    item.answer.forEach((word, step) => {
      const token = bank.find(
        (entry) =>
          !used.has(entry.id) &&
          normalizeAnswer(entry.text) === normalizeAnswer(word),
      );
      if (!token) return;
      used.add(token.id);
      map.set(token.id, step);
    });
    return map;
  }, [bank, item]);

  useEffect(() => {
    if (!done) return;
    recordExerciseResult({
      exerciseId: activity.id,
      correct: firstTryCorrect,
      total: items.length,
    });
  }, [activity.id, done, firstTryCorrect, items.length]);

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
      <div
        dir="rtl"
        className="mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft px-4 py-5 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] dark:bg-[#131F24]"
      >
        <h1 className="text-center text-2xl font-extrabold text-foreground">الماضي البسيط</h1>
        <p className="mt-2 text-center text-sm font-bold text-muted">
          ثلاث طرق لبناء الجملة. اقرأها ثم ابدأ الترتيب.
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          <li className="rounded-2xl border border-card-border bg-card px-4 py-3">
            <p className="text-sm font-extrabold text-apricot-deep">الإثبات</p>
            <p className="mt-1 text-sm font-bold text-foreground">نستخدم شكل الفعل في الماضي.</p>
            <p dir="ltr" className="mt-1 text-start text-lg font-extrabold text-foreground">I visited.</p>
          </li>
          <li className="rounded-2xl border border-card-border bg-card px-4 py-3">
            <p className="text-sm font-extrabold text-apricot-deep">النفي</p>
            <p className="mt-1 text-sm font-bold text-foreground">did not ثم أصل الفعل، لا نضيف ed.</p>
            <p dir="ltr" className="mt-1 text-start text-lg font-extrabold text-foreground">I did not visit.</p>
          </li>
          <li className="rounded-2xl border border-card-border bg-card px-4 py-3">
            <p className="text-sm font-extrabold text-apricot-deep">السؤال</p>
            <p className="mt-1 text-sm font-bold text-foreground">Did ثم الفاعل ثم أصل الفعل.</p>
            <p dir="ltr" className="mt-1 text-start text-lg font-extrabold text-foreground">Did I visit?</p>
          </li>
        </ul>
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

  return (
    <div className="relative mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] select-none dark:bg-[#131F24]">
      <LessonTopBar
        progress={Math.round(((index + 1) / items.length) * 100)}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          data-review-scope={item.id}
          className="flex min-h-0 flex-1 flex-col"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
        >
          <div
            dir="ltr"
            className={`mx-3 mt-4 rounded-2xl border border-[#EDD9BC] bg-[#FFFDF8] px-2 py-3 shadow-sm dark:border-white/10 dark:bg-white/5 ${
              index > 0 ? "animate-question-shift" : ""
            }`}
          >
            <div className="flex items-start">
              <button
                type="button"
                data-review="listen"
                data-review-listen={item.id}
                aria-label="استمع إلى الجملة"
                onClick={() => speak("sentence", item.spoken)}
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-apricot-deep transition-transform active:scale-95 dark:text-apricot ${
                  speaking === "sentence" ? "bg-apricot/20" : ""
                }`}
              >
                <SpeakerIcon large />
              </button>
              <div className="min-w-0 flex-1">
                {promptRows(item.prompt).map((line, lineIndex) =>
                  line.length === 0 ? null : (
                    <div
                      key={`${item.id}-line-${lineIndex}`}
                      className={`flex flex-nowrap items-center gap-x-0.5 leading-none ${
                        lineIndex === 1 ? "mt-3.5" : ""
                      }`}
                    >
                      {line.map((part, wordIndex) => {
                        const partIndex =
                          lineIndex === 0
                            ? wordIndex
                            : promptRows(item.prompt)[0].length + wordIndex;
                        const isLastOfSecondLine =
                          lineIndex === 1 && wordIndex === line.length - 1;
                        return (
                          <span
                            key={`${item.id}-prompt-${partIndex}`}
                            className="inline-flex items-center"
                          >
                            <button
                              type="button"
                              dir="ltr"
                              onClick={() =>
                                speak(`prompt-${partIndex}`, spokenWord(part))
                              }
                              className={`inline-flex items-center whitespace-nowrap px-px py-0 text-lg font-extrabold leading-none text-slate-900 active:scale-95 dark:text-white ${
                                speaking === `prompt-${partIndex}`
                                  ? "rounded-lg bg-apricot/20"
                                  : ""
                              }`}
                            >
                              {part}
                            </button>
                            {isLastOfSecondLine ? (
                              <span className="ms-1 whitespace-nowrap text-[clamp(0.8rem,3.2vw,0.95rem)] font-bold leading-none text-slate-500">
                                ({item.sentenceType})
                              </span>
                            ) : null}
                          </span>
                        );
                      })}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

          <LayoutGroup id={item.id}>
            <div
              dir="ltr"
              className={`mx-3 mt-3 flex min-h-20 shrink-0 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed px-3 py-2 ${
                feedback === "SUCCESS"
                  ? "border-[#3D9A6A] bg-[#3D9A6A]/10"
                  : "border-[#F0C48A] bg-[#FFF3E4] dark:border-apricot/40 dark:bg-apricot/10"
              } ${shake ? "animate-shake" : ""}`}
            >
              {selected.map((token) => (
                <WordTile
                  key={token.id}
                  token={token}
                  placed
                  reviewStep={stepById.get(token.id) ?? -1}
                  palette={palette}
                  speaking={speaking === token.id}
                  onSelect={() => {
                    removeToken(token.id);
                  }}
                />
              ))}
            </div>

            <div dir="ltr" className="mt-3 flex shrink-0 flex-wrap gap-2 px-3">
              {bank.map((token) => {
                const taken = selectedIds.includes(token.id);
                if (taken) {
                  return (
                    <span
                      key={token.id}
                      aria-hidden
                      className="inline-flex min-h-12 min-w-12 rounded-2xl border-2 border-transparent px-3 opacity-0"
                    >
                      {token.text}
                    </span>
                  );
                }
                return (
                  <WordTile
                    key={token.id}
                    token={token}
                    placed={false}
                    reviewStep={stepById.get(token.id) ?? -1}
                    palette={palette}
                    speaking={speaking === token.id}
                    onSelect={() => {
                      speak(token.id, spokenWord(token.text));
                      addToken(token.id);
                    }}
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
          onRetry={feedback === "ERROR" ? retryQuestion : undefined}
          onContinue={continueAfterFeedback}
        />
      ) : null}
    </div>
  );
}

function WordTile({
  token,
  placed,
  reviewStep,
  palette,
  speaking,
  onSelect,
}: {
  token: Token;
  placed: boolean;
  reviewStep: number;
  palette: (typeof chipColors)[keyof typeof chipColors];
  speaking: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      data-review="token"
      data-review-step={reviewStep}
      data-review-bank={placed ? "0" : "1"}
      layout
      layoutId={token.id}
      transition={chipMotion}
      animate={{
        backgroundColor: placed ? palette.placed : palette.bank,
        borderColor: speaking ? "#f0a05a" : placed ? palette.placedBorder : palette.bankBorder,
      }}
      onClick={onSelect}
      dir="ltr"
      aria-label={token.text}
      className="inline-flex min-h-12 min-w-12 touch-manipulation items-center justify-center rounded-2xl border-2 border-b-4 px-3 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] text-lg font-extrabold leading-none text-black shadow-sm active:scale-95 dark:text-white"
    >
      {token.text}
    </motion.button>
  );
}

function SpeakerIcon({ large = false }: { large?: boolean }) {
  const size = large ? 30 : 16;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 10v4h3l5 4V6L7 10H4z" fill="currentColor" />
      <path d="M16.5 8.5a5 5 0 010 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
