import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MatchingActivityFlow } from "@/components/activities/MatchingPairs/MatchingActivityFlow";
import { PastSimpleExercise } from "@/components/activities/SentenceBuild/PastSimpleExercise";
import type { MatchingActivity } from "@/types/matching";
import type { SentenceBuildActivity } from "@/types/sentenceBuild";
import activityJson from "../../../../content/activities/drinks-matching.json";
import { PastFormChoice } from "@/components/activities/PastForm/PastFormChoice";
import type { PastFormActivity } from "@/types/pastForm";
import pastFormJson from "../../../../content/activities/choose-past-form.json";
import { ComparativeExercise } from "@/components/activities/Comparative/ComparativeExercise";
import type { ComparativeActivity } from "@/types/comparative";
import comparativeJson from "../../../../content/activities/comparative-adjectives.json";
import { PronounMirror } from "@/components/activities/Pronoun/PronounMirror";
import type { PronounActivity } from "@/types/pronoun";
import pronounJson from "../../../../content/activities/pronoun-mirror.json";

import pastSimpleJson from "../../../../content/activities/past-simple-affirmative.json";

const activity = activityJson as MatchingActivity;
const pastSimple = pastSimpleJson as SentenceBuildActivity;
const pastForm = pastFormJson as PastFormActivity;
const comparative = comparativeJson as ComparativeActivity;
const pronoun = pronounJson as PronounActivity;

type LessonPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }, { id: "3" }, { id: "4" }, { id: "5" }];
}

async function LessonContent({ params }: LessonPageProps) {
  const { id } = await params;

  if (id === "5") {
    return (
      <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-cream-soft dark:bg-[#131F24]">
        <PronounMirror activity={pronoun} />
      </div>
    );
  }

  if (id === "4") {
    return (
      <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-cream-soft dark:bg-[#131F24]">
        <ComparativeExercise activity={comparative} />
      </div>
    );
  }

  if (id === "3") {
    return (
      <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-cream-soft dark:bg-[#131F24]">
        <PastFormChoice activity={pastForm} />
      </div>
    );
  }

  if (id === "2") {
    return (
      <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-cream-soft dark:bg-[#131F24]">
        <PastSimpleExercise activity={pastSimple} />
      </div>
    );
  }

  if (id !== "1") notFound();

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-cream-soft dark:bg-[#131F24]">
      <MatchingActivityFlow activity={activity} />
    </div>
  );
}

export default function LessonPage({ params }: LessonPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-cream-soft text-slate-500 dark:bg-[#131F24]">
          جاري التحميل…
        </div>
      }
    >
      <LessonContent params={params} />
    </Suspense>
  );
}
