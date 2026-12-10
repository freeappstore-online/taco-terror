import { useState, useCallback } from "react";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import type { HighScore } from "../types";

const PREF_KEY = "taco-terror-high-scores";

function loadScores(): HighScore[] {
  const result = getPreference<HighScore[]>(PREF_KEY);
  if (result.ok && Array.isArray(result.value)) {
    return result.value;
  }
  return [];
}

export function useHighScores() {
  const [scores, setScores] = useState<HighScore[]>(() => loadScores());

  const addScore = useCallback((score: number, level: number) => {
    const newEntry: HighScore = {
      score,
      level,
      date: new Date().toLocaleDateString(),
    };
    const updated = [...scores, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    const result = setPreference(PREF_KEY, updated);
    if (result.ok) {
      setScores(updated);
    }
    return updated;
  }, [scores]);

  return { scores, addScore };
}
