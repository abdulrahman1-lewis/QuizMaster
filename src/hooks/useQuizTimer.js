import { useState, useEffect, useRef, useCallback } from 'react';

export const TIMER_MODES = { QUIZ: 'quiz', QUESTION: 'question' };

/**
 * Optional countdown timer for quizzes (RC-015, #442).
 *
 * Two modes:
 *  - "quiz":     one countdown for the whole quiz (minutes). Auto-submits at 0.
 *  - "question": a countdown per question (seconds). When it reaches 0 the
 *                question locks and the timer moves to the next one; after the
 *                last question the quiz auto-submits. While running, only the
 *                active question can be answered (exam-style).
 *
 * `onExpire` is called exactly once when the whole timer finishes.
 * `onQuestionChange(index)` is called whenever the active question changes.
 */
export const useQuizTimer = ({
  onExpire,
  paused = false,
  totalQuestions = 0,
  onQuestionChange,
} = {}) => {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState(TIMER_MODES.QUIZ);
  const [minutes, setMinutes] = useState(10);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(null); // null = not started
  const [activeIndex, setActiveIndex] = useState(0);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  const onQuestionChangeRef = useRef(onQuestionChange);

  useEffect(() => {
    onExpireRef.current = onExpire;
    onQuestionChangeRef.current = onQuestionChange;
  }, [onExpire, onQuestionChange]);

  const perQuestionSeconds = Math.max(5, Math.floor(secondsPerQuestion) || 60);

  const start = useCallback(() => {
    expiredRef.current = false;
    setActiveIndex(0);
    if (mode === TIMER_MODES.QUESTION) {
      setSecondsLeft(perQuestionSeconds);
      if (onQuestionChangeRef.current) onQuestionChangeRef.current(0);
    } else {
      setSecondsLeft(Math.max(1, Math.floor(minutes)) * 60);
    }
  }, [mode, minutes, perQuestionSeconds]);

  const stop = useCallback(() => {
    setSecondsLeft(null);
    setActiveIndex(0);
  }, []);

  // Move to the next question (timer ran out, or the user pressed "Next").
  const nextQuestion = useCallback(() => {
    const next = activeIndex + 1;
    if (next < totalQuestions) {
      setActiveIndex(next);
      setSecondsLeft(perQuestionSeconds);
      if (onQuestionChangeRef.current) onQuestionChangeRef.current(next);
    } else if (!expiredRef.current) {
      expiredRef.current = true;
      setSecondsLeft(0);
      if (onExpireRef.current) onExpireRef.current();
    }
  }, [activeIndex, totalQuestions, perQuestionSeconds]);

  useEffect(() => {
    if (!enabled || secondsLeft === null || paused || expiredRef.current) return undefined;

    if (secondsLeft <= 0) {
      if (mode === TIMER_MODES.QUESTION) {
        nextQuestion();
      } else {
        expiredRef.current = true;
        if (onExpireRef.current) onExpireRef.current();
      }
      return undefined;
    }

    const id = setTimeout(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => clearTimeout(id);
  }, [enabled, secondsLeft, paused, mode, nextQuestion]);

  const toggle = (value) => {
    setEnabled(value);
    if (!value) stop();
  };

  const running = enabled && secondsLeft !== null;

  // In question mode only the active question is answerable while the timer runs.
  const isQuestionLocked = useCallback(
    (index) => running && mode === TIMER_MODES.QUESTION && index !== activeIndex,
    [running, mode, activeIndex]
  );

  return {
    enabled,
    mode,
    minutes,
    secondsPerQuestion,
    secondsLeft,
    activeIndex,
    running,
    totalQuestions,
    setMode,
    setMinutes,
    setSecondsPerQuestion,
    setEnabled: toggle,
    start,
    stop,
    nextQuestion,
    isQuestionLocked,
  };
};

export const formatTime = (totalSeconds) => {
  const s = Math.max(0, totalSeconds || 0);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
