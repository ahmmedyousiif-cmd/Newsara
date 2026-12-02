export type ComparativePattern = "er" | "more";

export type ComparativeItem = {
  id: string;
  left: string;
  right: string;
  adjective: string;
  pattern: ComparativePattern;
  erText: string;
  moreText: string;
  spoken: string;
  translationAr: string;
};

export type ComparativeActivity = {
  id: string;
  lessonName: string;
  titleAr: string;
  items: ComparativeItem[];
};
