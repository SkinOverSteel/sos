"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";

const sheet = "/tools/appointment-sheet";
const Suggest = createContext<(question: string) => void>(() => {});
const Question = createContext<string | null>(null);

// Only the next same-tab transition can carry a suggestion. Keep it out of
// history, web storage, analytics and the URL, including the URL fragment.
export function VisitQuestionProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [previous, setPrevious] = useState(path);
  const [question, suggest] = useState<string | null>(null);
  if (path !== previous) {
    setPrevious(path);
    if (path !== sheet) suggest(null);
  }
  return (
    <Suggest.Provider value={suggest}>
      <Question.Provider value={path === sheet ? question : null}>{children}</Question.Provider>
    </Suggest.Provider>
  );
}

export function useVisitQuestion() {
  return useContext(Question);
}

export function VisitLink({ question, children }: { question: string; children: ReactNode }) {
  const suggest = useContext(Suggest);
  return (
    <Link className="next-reading" href={sheet} prefetch={false} onNavigate={() => suggest(question)}>
      {children}
    </Link>
  );
}
