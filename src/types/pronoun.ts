export type PronounItem = {
  id: string;
  source: string;
  rest: string;
  correct: string;
  spoken: string;
  translationAr: string;
};

export type PronounActivity = {
  id: string;
  lessonName: string;
  titleAr: string;
  mirrors: string[];
  items: PronounItem[];
};
