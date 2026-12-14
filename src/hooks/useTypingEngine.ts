import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import {
  PASSAGES,
  getStoredPassageIndex,
  pickNextPassageIndex,
  saveStoredPassageIndex,
} from '../data/passages';
import type {
  DurationOption,
  Language,
  TestSummary,
  TypingStats,
  WordToken,
} from '../types/typing';

const APPEND_THRESHOLD_CHARS = 480;

interface StreamSession {
  text: string;
  openingIndex: number;
  lastAppendedIndex: number;
  appendedCount: number;
}

function createInitialStream(
  language: Language,
  excludeOpeningIndex?: number | null
): StreamSession {
  const excluded =
    excludeOpeningIndex !== undefined && excludeOpeningIndex !== null
      ? excludeOpeningIndex
      : getStoredPassageIndex(language);

  const list = PASSAGES[language];
  const firstIdx = pickNextPassageIndex(language, excluded);
  let text = list[firstIdx];
  let lastIdx = firstIdx;
  let count = 1;

  while (Array.from(text).length < APPEND_THRESHOLD_CHARS) {
    const nextIdx = pickNextPassageIndex(language, lastIdx);
    text = `${text} ${list[nextIdx]}`;
    lastIdx = nextIdx;
    count++;
  }

  return {
    text,
    openingIndex: firstIdx,
    lastAppendedIndex: lastIdx,
    appendedCount: count,
  };
}

function tokenizeWords(chars: string[]): WordToken[] {
  const tokens: WordToken[] = [];
  let idx = 0;
  let wordIndex = 0;

  while (idx < chars.length) {
    if (chars[idx] === ' ') {
      idx++;
      continue;
    }
    const start = idx;
    const wordChars: string[] = [];
    while (idx < chars.length && chars[idx] !== ' ') {
      wordChars.push(chars[idx]);
      idx++;
    }
    const end = idx;
    const hasTrailingSpace = idx < chars.length && chars[idx] === ' ';

    tokens.push({
      wordIndex,
      start,
      end,
      chars: wordChars,
      hasTrailingSpace,
    });
    wordIndex++;
  }

  return tokens;
}

export function useTypingEngine() {
  const [language, setLanguageState] = useState<Language>('vi');
  const [duration, setDurationState] = useState<DurationOption>(30);
  const [stream, setStream] = useState<StreamSession>(() =>
    createInitialStream('vi')
  );

  const [typedChars, setTypedChars] = useState<string[]>([]);
  const [composingStartIndex, setComposingStartIndex] = useState<number | null>(
    null
  );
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
  const lastOpeningByLangRef = useRef<Record<Language, number | null>>({
    vi: null,
    en: null,
  });

  const targetChars = useMemo(() => Array.from(stream.text), [stream.text]);
  const wordTokens = useMemo(() => tokenizeWords(targetChars), [targetChars]);

  const activeWordIndex = useMemo(() => {
    if (wordTokens.length === 0) return 0;
    const cursor = typedChars.length;
    for (let i = 0; i < wordTokens.length; i++) {
      if (cursor <= wordTokens[i].end) {
        return i;
      }
    }
    return wordTokens.length - 1;
  }, [typedChars.length, wordTokens]);

  // Keep latest values accessible inside interval callback without stale closures
  const latestStateRef = useRef({
    language,
    duration,
    targetChars,
    wordTokens,
    typedChars,
    appendedCount: stream.appendedCount,
  });
  latestStateRef.current = {
    language,
    duration,
    targetChars,
    wordTokens,
    typedChars,
    appendedCount: stream.appendedCount,
  };

  const stopTimer = useCallback(() => {
    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
  }, []);

  const computeMetrics = useCallback(
    (typed: string[], target: string[], tokens: WordToken[]) => {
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
      for (let w = 0; w < tokens.length; w++) {
        const token = tokens[w];
        if (typed.length >= token.end) {
          const boundaryOk =
            !token.hasTrailingSpace ||
            typed.length === token.end ||
            typed[token.end] === ' ';

          if (boundaryOk) {
            attemptedWords++;
            let wordMatch = true;
            for (let j = token.start; j < token.end; j++) {
              if (typed[j] !== target[j]) {
                wordMatch = false;
                break;
              }
            }
            if (wordMatch) {
              correctWords++;
            }
          }
        } else {
          break;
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
        targetChars: tgt,
        wordTokens: tokens,
        typedChars: typed,
        appendedCount,
      } = latestStateRef.current;

      const metrics = computeMetrics(typed, tgt, tokens);
      const elapsedForMath = Math.max(1, finalElapsedSec);
      const elapsedMinutes = elapsedForMath / 60;

      const wpm =
        metrics.correctWords === 0
          ? 0
          : Math.round(metrics.correctWords / elapsedMinutes);
      const rawWpm =
        metrics.attemptedWords === 0
          ? 0
          : Math.round(metrics.attemptedWords / elapsedMinutes);
      const accuracy =
        metrics.total === 0
          ? 100
          : Math.round((metrics.correct / metrics.total) * 100);

      const testSummary: TestSummary = {
        wpm,
        rawWpm,
        accuracy,
        errors: metrics.errors,
        correctWords: metrics.correctWords,
        attemptedWords: metrics.attemptedWords,
        correctChars: metrics.correct,
        totalTypedChars: metrics.total,
        completedPassages: appendedCount,
        language: lang,
        duration: dur,
        elapsedSeconds: finalElapsedSec,
        finishedAt: Date.now(),
      };

      setSummary(testSummary);
      setIsSummaryOpen(true);
    },
    [computeMetrics, stopTimer]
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

      const targetLang = options?.newLanguage ?? latestStateRef.current.language;
      const targetDur = options?.newDuration ?? latestStateRef.current.duration;

      if (options?.newLanguage !== undefined) {
        setLanguageState(options.newLanguage);
      }
      if (options?.newDuration !== undefined) {
        setDurationState(options.newDuration);
      }

      if (options?.nextPassage || options?.newLanguage !== undefined) {
        const excludeOpening =
          lastOpeningByLangRef.current[targetLang] ??
          getStoredPassageIndex(targetLang);
        const nextStream = createInitialStream(targetLang, excludeOpening);
        lastOpeningByLangRef.current[targetLang] = nextStream.openingIndex;
        saveStoredPassageIndex(targetLang, nextStream.openingIndex);
        setStream(nextStream);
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

  const ensureBufferAhead = useCallback((typedCount: number) => {
    setStream((prev) => {
      const remaining = Array.from(prev.text).length - typedCount;
      if (remaining >= APPEND_THRESHOLD_CHARS) {
        return prev;
      }

      const lang = latestStateRef.current.language;
      const list = PASSAGES[lang];
      let nextText = prev.text;
      let lastIdx = prev.lastAppendedIndex;
      let added = 0;
      let totalLen = Array.from(nextText).length;

      while (totalLen - typedCount < APPEND_THRESHOLD_CHARS) {
        const nextIdx = pickNextPassageIndex(lang, lastIdx);
        const chunk = list[nextIdx];
        nextText = `${nextText} ${chunk}`;
        lastIdx = nextIdx;
        added++;
        totalLen += 1 + Array.from(chunk).length;
      }

      return {
        text: nextText,
        openingIndex: prev.openingIndex,
        lastAppendedIndex: lastIdx,
        appendedCount: prev.appendedCount + added,
      };
    });
  }, []);

  const syncFromInput = useCallback(
    (_isComposingNow: boolean) => {
      if (isFinished || !inputRef.current) return;

      const raw = inputRef.current.value;
      const normalized = raw.normalize('NFC');
      const chars = Array.from(normalized);

      if (!isRunning && chars.length > 0 && startTimestampRef.current === null) {
        startTimer();
      }

      ensureBufferAhead(chars.length);
      setTypedChars(chars);
    },
    [ensureBufferAhead, isFinished, isRunning, startTimer]
  );

  const handleCompositionStart = useCallback(() => {
    if (isFinished || !inputRef.current) return;
    isComposingRef.current = true;
    const currentLen = Array.from(
      inputRef.current.value.normalize('NFC')
    ).length;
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

  // Persist opening passage index per language so F5 reloads never repeat it
  useEffect(() => {
    lastOpeningByLangRef.current[language] = stream.openingIndex;
    saveStoredPassageIndex(language, stream.openingIndex);
  }, [language, stream.openingIndex]);

  // Auto-focus hidden input on initial mount
  useEffect(() => {
    focusInput();
  }, [focusInput]);

  const stats: TypingStats = useMemo(() => {
    const metrics = computeMetrics(typedChars, targetChars, wordTokens);
    const elapsedForMath = Math.max(1, elapsedSecondsLive);
    const elapsedMinutes = elapsedForMath / 60;

    const wpm =
      metrics.correctWords === 0
        ? 0
        : Math.round(metrics.correctWords / elapsedMinutes);
    const rawWpm =
      metrics.attemptedWords === 0
        ? 0
        : Math.round(metrics.attemptedWords / elapsedMinutes);
    const accuracy =
      metrics.total === 0
        ? 100
        : Math.round((metrics.correct / metrics.total) * 100);

    return {
      wpm,
      rawWpm,
      accuracy,
      errors: metrics.errors,
      correctWords: metrics.correctWords,
      attemptedWords: metrics.attemptedWords,
      correctChars: metrics.correct,
      totalTypedChars: metrics.total,
      completedPassages: stream.appendedCount,
    };
  }, [
    computeMetrics,
    elapsedSecondsLive,
    stream.appendedCount,
    targetChars,
    typedChars,
    wordTokens,
  ]);

  return {
    language,
    duration,
    targetChars,
    wordTokens,
    activeWordIndex,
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
