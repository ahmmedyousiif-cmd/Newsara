"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEFAULT_GRADE_ID, getGrade } from "@/lib/academicCatalog";

const KEY = "sara-selected-grade";

type GradeContextValue = {
  gradeId: string;
  setGradeId: (id: string) => void;
};

const GradeContext = createContext<GradeContextValue | null>(null);

export function GradeProvider({ children }: { children: React.ReactNode }) {
  const [gradeId, setGradeIdState] = useState(DEFAULT_GRADE_ID);

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    if (stored && getGrade(stored)) setGradeIdState(stored);
  }, []);

  const setGradeId = (id: string) => {
    if (!getGrade(id)) return;
    setGradeIdState(id);
    window.localStorage.setItem(KEY, id);
  };

  const value = useMemo(() => ({ gradeId, setGradeId }), [gradeId]);

  return <GradeContext.Provider value={value}>{children}</GradeContext.Provider>;
}

export function useSelectedGrade() {
  const value = useContext(GradeContext);
  if (!value) {
    throw new Error("useSelectedGrade must be used within GradeProvider");
  }
  return value;
}
