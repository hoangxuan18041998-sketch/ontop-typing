import React, { useEffect } from 'react';
import type { TestSummary } from '../types/typing';

interface TestSummaryModalProps {
  summary: TestSummary | null;
  isOpen: boolean;
  onClose: () => void;
  onRestart: () => void;
}

function getPerformanceRating(wpm: number, accuracy: number): {
  label: string;
  note: string;
} {
  if (wpm >= 80 && accuracy >= 96) {
    return {
      label: 'Xuất sắc',
      note: 'Tốc độ xử lý văn bản vượt trội và độ chuẩn xác rất cao.',
    };
  }
  if (wpm >= 60 && accuracy >= 92) {
    return {
      label: 'Rất tốt',
      note: 'Nhịp gõ ổn định, đáp ứng hiệu quả công việc tốc độ cao.',
    };
  }
  if (wpm >= 40 && accuracy >= 88) {
    return {
      label: 'Đạt chuẩn',
      note: 'Tốc độ tốt, tiếp tục duy trì nhịp gõ đều tay để nâng cao thành tích.',
    };
  }
  return {
    label: 'Cần luyện tập thêm',
    note: 'Ưu tiên giữ độ chính xác trước khi tăng tốc độ gõ phím.',
  };
}

export const TestSummaryModal: React.FC<TestSummaryModalProps> = ({
  summary,
  isOpen,
  onClose,
  onRestart,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !summary) return null;

  const rating = getPerformanceRating(summary.wpm, summary.accuracy);
  const languageLabel = summary.language === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-navy-deep/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-lg bg-light-surface-container dark:bg-navy-card border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl">
        {/* Modal Header */}
        <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-gutter-md">
            <div className="flex items-center justify-center w-11 h-11 rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
              <span
                className="material-symbols-outlined text-headline-md text-light-secondary dark:text-teal-accent"
                aria-hidden="true"
              >
                verified
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h2
                id="summary-modal-title"
                className="font-headline text-headline-md text-light-primary dark:text-text-bright tracking-tight"
              >
                KẾT QUẢ KIỂM TRA - TẬP ĐOÀN ONTOP
              </h2>
              <div className="flex flex-wrap items-center gap-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>Ngôn ngữ: {languageLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Thời lượng: {summary.duration}s</span>
                <span aria-hidden="true">·</span>
                <span>Xếp hạng: {rating.label}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng tổng kết"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-text-bright hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent shrink-0"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Primary 3-Metric Row */}
        <section
          aria-label="Chỉ số tổng kết"
          className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
        >
          <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tốc độ (WPM)
            </span>
            <span className="font-display text-display-lg-mobile md:text-display-lg text-light-secondary dark:text-teal-accent tabular-nums">
              {summary.wpm}
            </span>
          </div>

          <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Độ chính xác
            </span>
            <span className="font-display text-display-lg-mobile md:text-display-lg text-light-tertiary dark:text-amber-accent tabular-nums">
              {summary.accuracy}%
            </span>
          </div>

          <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Số lỗi gõ sai
            </span>
            <span className="font-display text-display-lg-mobile md:text-display-lg text-light-error dark:text-error-bright tabular-nums">
              {summary.errors}
            </span>
          </div>
        </section>

        {/* Detailed Breakdown */}
        <section
          aria-label="Chi tiết bài kiểm tra"
          className="flex flex-col gap-gutter-sm pt-gutter-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-label text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tổng số từ gõ đúng
            </span>
            <span className="font-mono text-body-md font-semibold text-light-secondary dark:text-teal-accent tabular-nums">
              {summary.correctWords} từ
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-label text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ký tự chính xác / Tổng ký tự
            </span>
            <span className="font-mono text-body-md font-semibold text-light-on-surface dark:text-text-bright tabular-nums">
              {summary.correctChars} / {summary.totalTypedChars}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-label text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tốc độ thô (Raw WPM)
            </span>
            <span className="font-mono text-body-md font-semibold text-light-on-surface dark:text-text-bright tabular-nums">
              {summary.rawWpm} WPM
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md py-gutter-sm">
            <span className="font-label text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nhận xét năng lực
            </span>
            <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-right">
              {rating.note}
            </span>
          </div>
        </section>

        {/* Actions */}
        <footer className="flex flex-wrap items-center justify-end gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-light-secondary dark:hover:border-teal-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent whitespace-nowrap shrink-0"
          >
            Xem lại đoạn văn
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-secondary dark:bg-teal-accent text-light-on-secondary dark:text-dark-on-primary font-label text-label-lg transition-opacity duration-state-change ease-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              refresh
            </span>
            <span>Kiểm tra lại</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
