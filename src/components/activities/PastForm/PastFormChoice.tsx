"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { FeedbackSheet } from "@/components/activities/TranslateWord/FeedbackSheet";
import { LessonTopBar } from "@/components/activities/WordMeaning/LessonTopBar";
import { LessonIntro } from "@/components/activities/LessonIntro";
import { ExerciseCompletionCard } from "@/components/activities/SentenceBuild/ExerciseCompletionCard";
import { formatArabicDate, encouragementForStep } from "@/lib/rewardCopy";
import { recordExerciseResult } from "@/lib/learningProgress";
import { playFinaleSound, playSuccessSound, playWrongSound, vibrateAnswerShift } from "@/lib/sounds";
import { normalizeAnswer } from "@/lib/typo";
import { PremiumTTSManager } from "@/utils/PremiumTTSManager";
import type { PastFormActivity, PastFormItem } from "@/types/pastForm";

type Token = { id: string; text: string };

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

function tokensOf(item: PastFormItem): Token[] {
  return item.options.map((text, index) => ({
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

export function PastFormChoice({ activity }: { activity: PastFormActivity }) {
  const router = useRouter();
  const items = activity.items;
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState<"SUCCESS" | "ERROR" | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [date, setDate] = useState("");
  const [dark, setDark] = useState(false);
  const firstMarkedRef = useRef(false);
  const lastCheckedRef = useRef("");
  const speakTimer = useRef<number | null>(null);
  const successTimer = useRef<number | null>(null);
  const sentenceTimer = useRef<number | null>(null);

  const item = items[index];
  const bank = useMemo(() => (item ? tokensOf(item) : []), [item]);
  const byId = useMemo(() => new Map(bank.map((token) => [token.id, token])), [bank]);
  const selected = selectedId ? byId.get(selectedId) ?? null : null;
  const prompt = item ? `${item.before} ______ ${item.after}` : "";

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
    setSelectedId(null);
    setShake(false);
    setFeedback(null);
    setSpeaking(null);
    firstMarkedRef.current = false;
    lastCheckedRef.current = "";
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

  const grade = (token: Token) => {
    if (!item || feedback) return;
    if (token.text === lastCheckedRef.current) return;
    lastCheckedRef.current = token.text;
    const correct = normalizeAnswer(token.text) === normalizeAnswer(item.correct);

    if (!firstMarkedRef.current) {
      firstMarkedRef.current = true;
      if (correct) setFirstTryCorrect((count) => count + 1);
    }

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
    const spoken = item.spoken;
    successTimer.current = window.setTimeout(() => {
      setFeedback("SUCCESS");
      if (last) playFinaleSound();
      else {
        playSuccessSound();
        vibrateAnswerShift();
      }
      speakSentenceAfter(spoken, 160);
    }, RISE_MS);
  };

  const addToken = (id: string) => {
    if (feedback || selectedId) return;
    const token = byId.get(id);
    if (!token) return;
    setSelectedId(id);
    grade(token);
  };

  const removeToken = () => {
    if (feedback) return;
    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    PremiumTTSManager.cancel();
    setSpeaking(null);
    lastCheckedRef.current = "";
    setSelectedId(null);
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
    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (sentenceTimer.current) window.clearTimeout(sentenceTimer.current);
    PremiumTTSManager.cancel();
    lastCheckedRef.current = "";
    setSelectedId(null);
    setShake(false);
    setSpeaking(null);
    setFeedback(null);
  };

  const praise = encouragementForStep(index, items.length);
  const palette = dark ? chipColors.dark : chipColors.light;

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
      <LessonIntro
        titleAr="اختيار شكل الفعل"
        titleEn="Choose the Past Form"
        onStart={() => setStarted(true)}
        cards={[
          {
            step: "١. الفكرة",
            title: "متى نستخدمه؟",
            body: "إذا كان الكلام عن شيء حدث في الماضي، نختار شكل الفعل الذي يناسب ذلك الزمن.",
          },
          {
            step: "٢. القاعدة",
            title: "ثلاثة أشكال",
            body: "visit هو الأصل.\nvisiting للفعل المستمر.\nvisited للماضي.\nتنبيه: مع Yesterday لا نختار visiting.",
          },
          {
            step: "٣. مثال",
            title: "انظر ثم طبّق",
            body: "الكلام عن الأمس، لذلك نضع شكل الماضي.",
            example: "Yesterday, I visited my grandmother.",
          },
        ]}
      />
    );
  }

  if (!item) return null;
  const rows = promptRows(prompt);
  const longestOption = item.options.reduce((best, word) => (word.length > best.length ? word : best), "");

  return (
    <div className="relative mx-auto flex h-dvh min-h-dvh w-full max-w-md flex-col overflow-hidden bg-cream-soft pb-4 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] select-none dark:bg-[#131F24]">
      <LessonTopBar progress={Math.round(((index + 1) / items.length) * 100)} />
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
          <LayoutGroup id={item.id}>
          <div
            dir="ltr"
            data-review-shake={shake ? "1" : "0"}
            className="mx-3 mt-4 rounded-2xl border border-[#EDD9BC] bg-[#FFFDF8] px-3 py-5 shadow-sm dark:border-white/10 dark:bg-white/5"
          >
            <div className="flex items-start">
              <button
                type="button"
                data-review="listen"
                aria-label="استمع إلى الجملة"
                onClick={() => speak("sentence", item.spoken)}
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-apricot-deep transition-transform active:scale-95 dark:text-apricot ${
                  speaking === "sentence" ? "bg-apricot/20" : ""
                }`}
              >
                <SpeakerIcon />
              </button>
              <div className="min-w-0 flex-1">
                {rows.map((line, lineIndex) =>
                  line.length === 0 ? null : (
                    <div
                      key={`${item.id}-line-${lineIndex}`}
                      className={`flex flex-wrap items-center gap-x-0.5 gap-y-2 leading-none ${
                        lineIndex === 1 ? "mt-3.5" : ""
                      }`}
                    >
                      {line.map((part, wordIndex) => {
                        const partIndex = lineIndex === 0 ? wordIndex : rows[0].length + wordIndex;
                        if (part === "______") {
                          return (
                            <span
                              key={`${item.id}-blank`}
                              data-review="blank"
                              className="relative mx-1 inline-flex items-center justify-center"
                            >
                              <span aria-hidden className="invisible whitespace-nowrap px-0.5 text-lg font-extrabold">
                                {longestOption}
                              </span>
                              <span className="absolute inset-0 flex items-center justify-center">
                                {selected ? (
                                  <ChoiceTile
                                    token={selected}
                                    placed
                                    palette={palette}
                                    speaking={speaking === selected.id}
                                    onSelect={removeToken}
                                  />
                                ) : (
                                  <span className="inline-block w-8 border-b-2 border-dashed border-[#E8893A]" />
                                )}
                              </span>
                            </span>
                          );
                        }
                        return (
                          <button
                            key={`${item.id}-prompt-${partIndex}`}
                            type="button"
                            dir="ltr"
                            onClick={() => speak(`prompt-${partIndex}`, spokenWord(part))}
                            className={`inline-flex items-center whitespace-nowrap px-px py-0 text-lg font-extrabold leading-none text-slate-900 active:scale-95 dark:text-white ${
                              speaking === `prompt-${partIndex}` ? "rounded-lg bg-apricot/20" : ""
                            }`}
                          >
                            {part}
                          </button>
                        );
                      })}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

            <div
              dir="ltr"
              className={`grid shrink-0 grid-cols-2 gap-x-6 gap-y-5 px-5 ${
                index % 3 === 1 ? "mt-12" : index % 3 === 2 ? "mt-8" : "mt-4"
              }`}
            >
              {bank.map((token, spot) => {
                const places = [
                  ["justify-self-start", "justify-self-end self-end", "col-span-2 justify-self-start ps-14"],
                  ["justify-self-end", "justify-self-start self-end", "col-span-2 justify-self-end pe-10"],
                  ["self-end justify-self-start", "col-span-2 justify-self-end", "justify-self-start"],
                ];
                const place = places[index % 3][spot] ?? "justify-self-start";
                const taken = selectedId === token.id;
                return (
                  <div key={token.id} className={place}>
                    {taken ? (
                      <span
                        aria-hidden
                        className="inline-flex min-h-12 items-center px-2 text-lg font-extrabold opacity-0"
                      >
                        {token.text}
                      </span>
                    ) : (
                      <ChoiceTile
                        token={token}
                        placed={false}
                        palette={palette}
                        speaking={speaking === token.id}
                        onSelect={() => {
                          speak(token.id, spokenWord(token.text));
                          addToken(token.id);
                        }}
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

function ChoiceTile({
  token,
  placed,
  wide = false,
  palette,
  speaking,
  onSelect,
}: {
  token: Token;
  placed: boolean;
  wide?: boolean;
  palette: (typeof chipColors)[keyof typeof chipColors];
  speaking: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      data-review="token"
      data-review-bank={placed ? "0" : "1"}
      layout
      layoutId={token.id}
      transition={chipMotion}
      animate={{
        backgroundColor: placed ? "rgba(0,0,0,0)" : palette.bank,
        borderColor: placed ? "rgba(0,0,0,0)" : speaking ? "#f0a05a" : palette.bankBorder,
      }}
      onClick={onSelect}
      dir="ltr"
      aria-label={token.text}
      className={
        placed
          ? `inline-flex items-center whitespace-nowrap border-0 bg-transparent px-px py-0 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] text-lg font-extrabold leading-none text-slate-900 shadow-none active:scale-95 dark:text-white ${
              speaking ? "rounded-lg bg-apricot/20" : ""
            }`
          : `inline-flex min-h-12 touch-manipulation items-center justify-center rounded-2xl border-2 border-b-4 px-2 font-[family-name:var(--font-cairo-family),Cairo,sans-serif] text-lg font-extrabold leading-none text-black shadow-sm active:scale-95 dark:text-white ${
              wide ? "min-w-0 flex-1" : "min-w-12"
            }`
      }
    >
      {token.text}
    </motion.button>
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
