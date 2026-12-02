export type PastFormItem = {
  id: string;
  before: string;
  after: string;
  options: string[];
  correct: string;
  spoken: string;
  translationAr: string;
};

export type PastFormActivity = {
  id: string;
  lessonName: string;
  titleAr: string;
  items: PastFormItem[];
};
