import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import {
  PASSAGES,
  getStoredPassageIndex,
  pickNextPassageIndex,
  saveStoredPassageIndex,
} from '../data/passages';
import type { DurationOption, Language, TestSummary, TypingStats } from '../types/typing';

interface AccumulatedTotals {
  correct: number;
  errors: number;
  totalTyped: number;
  correctWords: number;
  attemptedWords: number;
  completedPassages: number;
}

const EMPTY_TOTALS: AccumulatedTotals = {
  correct: 0,
  errors: 0,
  totalTyped: 0,
  correctWords: 0,
  attemptedWords: 0,
  completedPassages: 0,
};

export function useTypingEngine() {
  const [language, setLanguageState] = useState<Language>('vi');
  const [duration, setDurationState] = useState<DurationOption>(30);
  const [passageIndex, setPassageIndex] = useState<number>(() =>
    pickNextPassageIndex('vi', getStoredPassageIndex('vi'))
  );

  const [typedChars, setTypedChars] = useState<string[]>([]);
  const [composingStartIndex, setComposingStartIndex] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [elapsedSecondsLive, setElapsedSecondsLive] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isInputFocused, setIsInputFocused] = useState<boolean>(true);
  const [summary, setSummary] = useState<TestSummary | null>(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const isComposingRef = useRef<boolean>(false);
  const startTimestampRef = useRef<number | null>(null);
  const timerIdRef = useRef<number | null>(null);
  const accumulatedRef = useRef<AccumulatedTotals>({ ...EMPTY_TOTALS });
  const lastPassageByLangRef = useRef<Record<Language, number | null>>({
    vi: null,
    en: null,
  });

  // Keep latest values accessible inside interval callback without stale closures
  const latestStateRef = useRef({
    language,
    duration,
    passageIndex,
    typedChars,
  });
  latestStateRef.current = { language, duration, passageIndex, typedChars };

  const currentPassage = useMemo(() => {
    const list = PASSAGES[language];
    return list[passageIndex % list.length];
  }, [language, passageIndex]);

  const targetChars = useMemo(() => Array.from(currentPassage), [currentPassage]);

  const stopTimer = useCallback(() => {
    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
  }, []);

  const computeCurrentPassageMetrics = useCallback(
    (typed: string[], target: string[]) => {
      let correct = 0;
      let errors = 0;
      for (let i = 0; i < typed.length; i++) {
        if (i < target.length && typed[i] === target[i]) {
          correct++;
        } else {
          errors++;
        }
      }

      let correctWords = 0;
      let attemptedWords = 0;
      let idx = 0;
      while (idx < target.length) {
        if (target[idx] === ' ') {
          idx++;
          continue;
        }
        const start = idx;
        while (idx < target.length && target[idx] !== ' ') {
          idx++;
        }
        const end = idx;

        if (typed.length >= end) {
          const boundaryOk =
            end === target.length ||
            typed.length === end ||
            typed[end] === target[end];

          if (boundaryOk) {
            attemptedWords++;
            let wordMatch = true;
            for (let j = start; j < end; j++) {
              if (typed[j] !== target[j]) {
                wordMatch = false;
                break;
              }
            }
            if (wordMatch) {
              correctWords++;
            }
          }
        }
      }

      return {
        correct,
        errors,
        total: typed.length,
        correctWords,
        attemptedWords,
      };
    },
    []
  );

  const finishTest = useCallback(
    (finalElapsedSec: number) => {
      stopTimer();
      isComposingRef.current = false;
      setComposingStartIndex(null);
      setIsRunning(false);
      setIsFinished(true);
      setTimeLeft(0);
      setElapsedSecondsLive(finalElapsedSec);

      const {
        language: lang,
        duration: dur,
        passageIndex: pIdx,
        typedChars: typed,
      } = latestStateRef.current;

      const list = PASSAGES[lang];
      const passage = list[pIdx % list.length];
      const tgt = Array.from(passage);
      const current = computeCurrentPassageMetrics(typed, tgt);
      const acc = accumulatedRef.current;

      const totalCorrect = acc.correct + current.correct;
      const totalErrors = acc.errors + current.errors;
      const totalTypedChars = acc.totalTyped + current.total;
      const totalCorrectWords = acc.correctWords + current.correctWords;
      const totalAttemptedWords = acc.attemptedWords + current.attemptedWords;
      const elapsedForMath = Math.max(1, finalElapsedSec);
      const elapsedMinutes = elapsedForMath / 60;

      const wpm =
        totalCorrectWords === 0
          ? 0
          : Math.round(totalCorrectWords / elapsedMinutes);
      const rawWpm =
        totalAttemptedWords === 0
          ? 0
          : Math.round(totalAttemptedWords / elapsedMinutes);
      const accuracy =
        totalTypedChars === 0
          ? 100
          : Math.round((totalCorrect / totalTypedChars) * 100);

      const testSummary: TestSummary = {
        wpm,
        rawWpm,
        accuracy,
        errors: totalErrors,
        correctWords: totalCorrectWords,
        attemptedWords: totalAttemptedWords,
        correctChars: totalCorrect,
        totalTypedChars,
        completedPassages: acc.completedPassages,
        language: lang,
        duration: dur,
        elapsedSeconds: finalElapsedSec,
        finishedAt: Date.now(),
      };

      setSummary(testSummary);
      setIsSummaryOpen(true);
    },
    [computeCurrentPassageMetrics, stopTimer]
  );

  const startTimer = useCallback(() => {
    if (timerIdRef.current !== null) return;
    const now = Date.now();
    startTimestampRef.current = now;
    setIsRunning(true);

    timerIdRef.current = window.setInterval(() => {
      if (startTimestampRef.current === null) return;
      const dur = latestStateRef.current.duration;
      const elapsedMs = Date.now() - startTimestampRef.current;
      const elapsedSec = Math.floor(elapsedMs / 1000);
      const remaining = Math.max(0, dur - elapsedSec);

      setTimeLeft(remaining);
      setElapsedSecondsLive(Math.min(dur, elapsedSec));

      if (remaining <= 0) {
        finishTest(dur);
      }
    }, 200);
  }, [finishTest]);

  const focusInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const resetTest = useCallback(
    (options?: {
      nextPassage?: boolean;
      newLanguage?: Language;
      newDuration?: DurationOption;
    }) => {
      stopTimer();
      isComposingRef.current = false;
      startTimestampRef.current = null;
      accumulatedRef.current = { ...EMPTY_TOTALS };

      const targetLang = options?.newLanguage ?? latestStateRef.current.language;
      const targetDur = options?.newDuration ?? latestStateRef.current.duration;

      if (options?.newLanguage !== undefined) {
        setLanguageState(options.newLanguage);
      }
      if (options?.newDuration !== undefined) {
        setDurationState(options.newDuration);
      }

      if (options?.nextPassage || options?.newLanguage !== undefined) {
        const excludeIdx =
          lastPassageByLangRef.current[targetLang] ?? getStoredPassageIndex(targetLang);
        const nextIdx = pickNextPassageIndex(targetLang, excludeIdx);
        lastPassageByLangRef.current[targetLang] = nextIdx;
        saveStoredPassageIndex(targetLang, nextIdx);
        setPassageIndex(nextIdx);
      }

      setTypedChars([]);
      setComposingStartIndex(null);
      setTimeLeft(targetDur);
      setElapsedSecondsLive(0);
      setIsRunning(false);
      setIsFinished(false);
      setSummary(null);
      setIsSummaryOpen(false);

      if (inputRef.current) {
        inputRef.current.value = '';
      }
      focusInput();
    },
    [focusInput, stopTimer]
  );

  const setLanguage = useCallback(
    (lang: Language) => {
      if (lang === language && !isRunning && !isFinished && typedChars.length === 0) {
        focusInput();
        return;
      }
      resetTest({ newLanguage: lang, nextPassage: true });
    },
    [focusInput, isFinished, isRunning, language, resetTest, typedChars.length]
  );

  const setDuration = useCallback(
    (dur: DurationOption) => {
      if (dur === duration && !isRunning && !isFinished && typedChars.length === 0) {
        focusInput();
        return;
      }
      resetTest({ newDuration: dur, nextPassage: false });
    },
    [duration, focusInput, isFinished, isRunning, resetTest, typedChars.length]
  );

  const syncFromInput = useCallback(
    (isComposingNow: boolean) => {
      if (isFinished || !inputRef.current) return;

      const raw = inputRef.current.value;
      const normalized = raw.normalize('NFC');
      const chars = Array.from(normalized);

      if (!isRunning && chars.length > 0 && startTimestampRef.current === null) {
        startTimer();
      }

      // If user completed the current passage and is not mid-IME composition,
      // bank stats and seamlessly load the next passage while the timer keeps running.
      if (!isComposingNow && chars.length >= targetChars.length) {
        const currentMetrics = computeCurrentPassageMetrics(
          chars.slice(0, targetChars.length),
          targetChars
        );
        accumulatedRef.current = {
          correct: accumulatedRef.current.correct + currentMetrics.correct,
          errors: accumulatedRef.current.errors + currentMetrics.errors,
          totalTyped: accumulatedRef.current.totalTyped + currentMetrics.total,
          correctWords:
            accumulatedRef.current.correctWords + currentMetrics.correctWords,
          attemptedWords:
            accumulatedRef.current.attemptedWords + currentMetrics.attemptedWords,
          completedPassages: accumulatedRef.current.completedPassages + 1,
        };

        inputRef.current.value = '';
        setTypedChars([]);
        setComposingStartIndex(null);
        const currentLang = latestStateRef.current.language;
        const excludeIdx =
          lastPassageByLangRef.current[currentLang] ??
          latestStateRef.current.passageIndex;
        const nextIdx = pickNextPassageIndex(currentLang, excludeIdx);
        lastPassageByLangRef.current[currentLang] = nextIdx;
        saveStoredPassageIndex(currentLang, nextIdx);
        setPassageIndex(nextIdx);
        return;
      }

      setTypedChars(chars);
    },
    [
      computeCurrentPassageMetrics,
      isFinished,
      isRunning,
      startTimer,
      targetChars,
    ]
  );

  const handleCompositionStart = useCallback(() => {
    if (isFinished || !inputRef.current) return;
    isComposingRef.current = true;
    const currentLen = Array.from(inputRef.current.value.normalize('NFC')).length;
    setComposingStartIndex(currentLen);
  }, [isFinished]);

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false;
    setComposingStartIndex(null);
    syncFromInput(false);
  }, [syncFromInput]);

  const handleInput = useCallback(
    (e: React.FormEvent<HTMLInputElement>) => {
      const native = e.nativeEvent as InputEvent | undefined;
      const composing = isComposingRef.current || Boolean(native?.isComposing);
      syncFromInput(composing);
    },
    [syncFromInput]
  );

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      stopTimer();
    };
  }, [stopTimer]);

  // Persist the active passage index per language so F5 reloads never repeat it
  useEffect(() => {
    lastPassageByLangRef.current[language] = passageIndex;
    saveStoredPassageIndex(language, passageIndex);
  }, [language, passageIndex]);

  // Auto-focus hidden input on initial mount
  useEffect(() => {
    focusInput();
  }, [focusInput]);

  const stats: TypingStats = useMemo(() => {
    const current = computeCurrentPassageMetrics(typedChars, targetChars);
    const acc = accumulatedRef.current;

    const correctChars = acc.correct + current.correct;
    const errors = acc.errors + current.errors;
    const totalTypedChars = acc.totalTyped + current.total;
    const correctWords = acc.correctWords + current.correctWords;
    const attemptedWords = acc.attemptedWords + current.attemptedWords;

    const elapsedForMath = Math.max(1, elapsedSecondsLive);
    const elapsedMinutes = elapsedForMath / 60;
    const wpm =
      correctWords === 0 ? 0 : Math.round(correctWords / elapsedMinutes);
    const rawWpm =
      attemptedWords === 0 ? 0 : Math.round(attemptedWords / elapsedMinutes);
    const accuracy =
      totalTypedChars === 0
        ? 100
        : Math.round((correctChars / totalTypedChars) * 100);

    return {
      wpm,
      rawWpm,
      accuracy,
      errors,
      correctWords,
      attemptedWords,
      correctChars,
      totalTypedChars,
      completedPassages: acc.completedPassages,
    };
  }, [computeCurrentPassageMetrics, elapsedSecondsLive, targetChars, typedChars]);

  return {
    language,
    duration,
    currentPassage,
    targetChars,
    typedChars,
    composingStartIndex,
    timeLeft,
    isRunning,
    isFinished,
    isInputFocused,
    setIsInputFocused,
    stats,
    summary,
    isSummaryOpen,
    setIsSummaryOpen,
    inputRef,
    setLanguage,
    setDuration,
    resetTest,
    focusInput,
    handleInput,
    handleCompositionStart,
    handleCompositionEnd,
    handlePaste,
  };
}
