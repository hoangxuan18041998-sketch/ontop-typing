/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TestSummaryModal } from './components/TestSummaryModal';
import { useTypingEngine } from './hooks/useTypingEngine';
import type { DurationOption } from './types/typing';

const DURATIONS: readonly DurationOption[] = [15, 30, 60, 120];

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('ontop-theme');
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  const {
    language,
    duration,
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
  } = useTypingEngine();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [scrollOffsetY, setScrollOffsetY] = useState<number>(0);
  const [layoutTick, setLayoutTick] = useState<number>(0);

  // Sync dark mode class on <html>
  useEffect(() => {
    const htmlEl = document.documentElement;
    if (isDark) {
      htmlEl.classList.add('dark');
    } else {
      htmlEl.classList.remove('dark');
    }
    try {
      localStorage.setItem('ontop-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Global Tab shortcut for quick reset
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        resetTest({ nextPassage: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetTest]);

  // Recalculate line offsets if viewport width changes
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setLayoutTick((t) => t + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keep active line pinned to the top row of the 4-line viewport;
  // completed first rows automatically scroll out of view above.
  useLayoutEffect(() => {
    wordRefs.current.length = wordTokens.length;
    const activeEl = wordRefs.current[activeWordIndex];
    if (!activeEl) {
      setScrollOffsetY(0);
      return;
    }
    setScrollOffsetY(activeEl.offsetTop);
  }, [activeWordIndex, wordTokens, layoutTick]);

  const statusMessage = isFinished
    ? 'Hoàn thành! Nhấn Tab hoặc Làm mới để thử lại.'
    : isRunning
      ? isInputFocused
        ? 'Đang kiểm tra tốc độ gõ phím...'
        : 'Nhấp vào khung để tiếp tục kiểm tra'
      : isInputFocused
        ? 'Gõ ký tự đầu tiên để bắt đầu đếm ngược'
        : 'Nhấp vào khung hoặc gõ phím để bắt đầu kiểm tra';

  const renderCaret = () => (
    <span
      className="relative inline-block w-0 h-[40px] align-top pointer-events-none"
      aria-hidden="true"
    >
      <span className="typing-caret absolute left-0 top-[7px] w-[2px] h-[26px] bg-light-secondary dark:bg-teal-accent" />
    </span>
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-light-surface dark:bg-navy-deep text-light-on-surface dark:text-dark-on-surface font-body">
      {/* 1. Thanh điều hướng trên cùng */}
      <header className="w-full border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-5xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-navy-card border border-dark-outline-variant shrink-0">
              <span
                className="material-symbols-outlined text-headline-md text-teal-accent"
                aria-hidden="true"
              >
                keyboard
              </span>
            </div>
            <div className="flex items-baseline gap-gutter-sm">
              <span className="font-headline text-headline-lg text-light-primary dark:text-text-bright tracking-tight whitespace-nowrap shrink-0">
                ONTOP
              </span>
              <span className="font-label text-label-lg text-light-tertiary dark:text-amber-accent whitespace-nowrap shrink-0">
                Typing Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={() => {
                setIsDark((prev) => !prev);
                focusInput();
              }}
              aria-label="Chuyển đổi chế độ Sáng hoặc Tối"
              className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant text-light-tertiary dark:text-amber-accent transition-colors duration-state-change ease-state-change hover:border-light-secondary dark:hover:border-teal-accent hover:text-light-secondary dark:hover:text-teal-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent"
            >
              <span
                className="material-symbols-outlined text-headline-md"
                aria-hidden="true"
              >
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Nội dung chính căn giữa */}
      <main className="flex-1 flex flex-col justify-center w-full max-w-5xl mx-auto px-page-margin py-gutter-xl gap-gutter-lg">
        {/* 2. Thanh công cụ cài đặt ngang phía trên vùng gõ */}
        <section
          aria-label="Cài đặt bài kiểm tra"
          className="flex flex-wrap items-center justify-between gap-gutter-md"
        >
          {/* Bộ chọn ngôn ngữ */}
          <div className="inline-flex items-center">
            <div
              role="tablist"
              aria-label="Ngôn ngữ văn bản"
              className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <button
                role="tab"
                id="lang-vi"
                type="button"
                aria-selected={language === 'vi'}
                aria-controls="typing-passage-panel"
                tabIndex={language === 'vi' ? 0 : -1}
                onClick={() => setLanguage('vi')}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent whitespace-nowrap shrink-0 ${
                  language === 'vi'
                    ? 'bg-light-primary dark:bg-dark-surface-container-high text-light-on-primary dark:text-teal-accent'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-text-bright'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  translate
                </span>
                <span>Tiếng Việt</span>
              </button>

              <button
                role="tab"
                id="lang-en"
                type="button"
                aria-selected={language === 'en'}
                aria-controls="typing-passage-panel"
                tabIndex={language === 'en' ? 0 : -1}
                onClick={() => setLanguage('en')}
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent whitespace-nowrap shrink-0 ${
                  language === 'en'
                    ? 'bg-light-primary dark:bg-dark-surface-container-high text-light-on-primary dark:text-teal-accent'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-text-bright'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  language
                </span>
                <span>Tiếng Anh</span>
              </button>
            </div>
          </div>

          {/* Bộ chọn mốc thời gian */}
          <div className="inline-flex items-center">
            <div
              role="tablist"
              aria-label="Mốc thời gian kiểm tra"
              className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant"
            >
              {DURATIONS.map((sec) => {
                const isSelected = duration === sec;
                return (
                  <button
                    key={sec}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    aria-controls="typing-passage-panel"
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setDuration(sec)}
                    className={`px-gutter-md py-gutter-xs rounded-sm font-mono text-mono-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-light-secondary dark:bg-teal-accent text-light-on-secondary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-text-bright'
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Vùng hiển thị đoạn văn mẫu chính giữa màn hình (cố định 4 hàng, cuộn từng hàng vô tận) */}
        <section aria-label="Vùng gõ văn bản">
          <article
            id="typing-passage-panel"
            role="tabpanel"
            onClick={() => {
              if (!isFinished) {
                focusInput();
              }
            }}
            className="w-full p-gutter-xl rounded-lg bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-lg focus-within:ring-2 focus-within:ring-teal-accent cursor-text"
          >
            <header className="flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-body-lg text-light-secondary dark:text-teal-accent"
                  aria-hidden="true"
                >
                  edit_note
                </span>
                <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Đoạn văn kiểm tra
                </span>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-body-lg text-light-tertiary dark:text-amber-accent"
                  aria-hidden="true"
                >
                  timer
                </span>
                <span
                  id="timer-display"
                  className="font-headline text-headline-md text-light-tertiary dark:text-amber-accent tabular-nums"
                >
                  {formatTime(timeLeft)}
                </span>
              </div>
            </header>

            {/* Khung văn bản monospace cố định 4 hàng (4 × 40px = 160px) */}
            <div
              ref={viewportRef}
              className="relative h-[160px] overflow-hidden"
            >
              <div
                className="relative px-[2px] transition-transform duration-150 ease-out motion-reduce:transition-none"
                style={{ transform: `translateY(-${scrollOffsetY}px)` }}
              >
                <p
                  id="passage-container"
                  className="font-mono text-mono-lg leading-[40px] select-none"
                  aria-live="off"
                >
                  {wordTokens.map((token) => {
                    const spaceIndex = token.end;
                    const spaceTyped = spaceIndex < typedChars.length;
                    const spaceWrong = spaceTyped && typedChars[spaceIndex] !== ' ';

                    return (
                      <React.Fragment key={token.wordIndex}>
                        <span
                          ref={(el) => {
                            wordRefs.current[token.wordIndex] = el;
                          }}
                          className="inline-block whitespace-nowrap"
                        >
                          {token.chars.map((ch, offset) => {
                            const charIndex = token.start + offset;
                            const isTyped = charIndex < typedChars.length;
                            const isCorrect = isTyped && typedChars[charIndex] === ch;
                            const isBeingComposed =
                              isTyped &&
                              !isCorrect &&
                              composingStartIndex !== null &&
                              charIndex >= composingStartIndex;

                            let charClass =
                              'text-light-on-surface-variant dark:text-muted-slate';
                            if (isTyped) {
                              if (isCorrect) {
                                charClass =
                                  'text-light-on-surface dark:text-text-bright';
                              } else if (isBeingComposed) {
                                charClass =
                                  'text-light-tertiary dark:text-amber-accent underline decoration-dashed decoration-1 underline-offset-4';
                              } else {
                                charClass =
                                  'text-light-error dark:text-error-bright underline decoration-2 underline-offset-4';
                              }
                            }

                            const showCaretBefore =
                              charIndex === typedChars.length && !isFinished;

                            return (
                              <React.Fragment key={charIndex}>
                                {showCaretBefore && renderCaret()}
                                <span className={charClass}>{ch}</span>
                              </React.Fragment>
                            );
                          })}
                          {typedChars.length === token.end &&
                            !isFinished &&
                            renderCaret()}
                        </span>
                        {token.hasTrailingSpace && (
                          <span
                            className={
                              spaceWrong
                                ? 'bg-light-error/25 dark:bg-error-bright/25 rounded-xs'
                                : undefined
                            }
                          >
                            {' '}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </p>
              </div>

              {/* Uncontrolled input preserves native Vietnamese IME (Telex / VNI) composition without character duplication */}
              <input
                ref={inputRef}
                id="hidden-typing-input"
                type="text"
                readOnly={isFinished}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Nhập văn bản theo đoạn văn mẫu"
                onInput={handleInput}
                onCompositionStart={handleCompositionStart}
                onCompositionEnd={handleCompositionEnd}
                onPaste={handlePaste}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                className="opacity-0 absolute inset-0 w-full h-full pointer-events-none"
              />
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <span
                  id="typing-status-text"
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {statusMessage}
                </span>

                {isFinished && summary && !isSummaryOpen && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsSummaryOpen(true);
                    }}
                    className="font-label text-label-sm font-semibold text-light-secondary dark:text-teal-accent underline underline-offset-4 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent rounded-sm whitespace-nowrap shrink-0"
                  >
                    Xem bảng kết quả
                  </button>
                )}
              </div>

              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full bg-light-on-surface dark:bg-text-bright"
                    aria-hidden="true"
                  />
                  <span>Đúng</span>
                </span>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-error dark:text-error-bright">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full bg-light-error dark:bg-error-bright"
                    aria-hidden="true"
                  />
                  <span>Sai</span>
                </span>
              </div>
            </footer>
          </article>
        </section>

        {/* 4. Nút Làm mới (Reset) + gợi ý phím tắt Tab */}
        <section
          aria-label="Điều khiển làm mới"
          className="flex items-center justify-center gap-gutter-md"
        >
          <button
            id="reset-btn"
            type="button"
            onClick={() => resetTest({ nextPassage: true })}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-secondary dark:hover:border-teal-accent hover:text-light-secondary dark:hover:text-teal-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              refresh
            </span>
            <span>Làm mới</span>
          </button>

          <div className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <kbd className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-teal-accent">
              Tab
            </kbd>
            <span className="font-label text-label-sm">để làm mới nhanh</span>
          </div>
        </section>

        {/* Hàng 3 thẻ thống kê: Tốc độ (WPM), Độ chính xác (Accuracy %), Số lỗi gõ sai */}
        <section
          aria-label="Thống kê kết quả"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
        >
          {/* Thẻ 1: Tốc độ (WPM) */}
          <article className="h-full p-gutter-lg rounded-lg bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tốc độ (WPM)
              </h3>
              <span
                className="material-symbols-outlined text-headline-md text-light-secondary dark:text-teal-accent"
                aria-hidden="true"
              >
                speed
              </span>
            </header>
            <div>
              <p
                id="stat-wpm"
                className="font-display text-display-lg-mobile md:text-display-lg text-light-secondary dark:text-teal-accent tabular-nums"
              >
                {stats.wpm}
              </p>
            </div>
          </article>

          {/* Thẻ 2: Độ chính xác (Accuracy %) */}
          <article className="h-full p-gutter-lg rounded-lg bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Độ chính xác (Accuracy %)
              </h3>
              <span
                className="material-symbols-outlined text-headline-md text-light-tertiary dark:text-amber-accent"
                aria-hidden="true"
              >
                verified
              </span>
            </header>
            <div>
              <p
                id="stat-accuracy"
                className="font-display text-display-lg-mobile md:text-display-lg text-light-tertiary dark:text-amber-accent tabular-nums"
              >
                {stats.accuracy}%
              </p>
            </div>
          </article>

          {/* Thẻ 3: Số lỗi gõ sai */}
          <article className="h-full p-gutter-lg rounded-lg bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Số lỗi gõ sai
              </h3>
              <span
                className="material-symbols-outlined text-headline-md text-light-error dark:text-error-bright"
                aria-hidden="true"
              >
                error_outline
              </span>
            </header>
            <div>
              <p
                id="stat-errors"
                className="font-display text-display-lg-mobile md:text-display-lg text-light-error dark:text-error-bright tabular-nums"
              >
                {stats.errors}
              </p>
            </div>
          </article>
        </section>
      </main>

      {/* Chân trang */}
      <footer className="w-full border-t border-light-outline-variant dark:border-dark-outline-variant py-gutter-md px-page-margin">
        <div className="max-w-5xl mx-auto flex items-center justify-center">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            © Tập đoàn ONTOP
          </span>
        </div>
      </footer>

      {/* Bảng tổng kết khi hết giờ */}
      <TestSummaryModal
        summary={summary}
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        onRestart={() => resetTest({ nextPassage: true })}
      />
    </div>
  );
}
