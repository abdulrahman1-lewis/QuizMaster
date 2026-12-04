/**
 * Shared grading helpers for quiz results (DoneModal, PDF export, detailed results).
 *
 * userAnswers may be keyed by questionId (canonical) or by question index
 * (legacy drafts / older code paths), so lookups try both.
 */

export const getUserAnswer = (userAnswers, question, index) => {
  if (!userAnswers) return undefined;
  const qid = question?.questionId;
  if (qid !== undefined && qid !== null && userAnswers[qid] !== undefined) {
    return userAnswers[qid];
  }
  return userAnswers[index];
};

export const hasAnswer = (answer) => {
  if (answer === null || answer === undefined) return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === 'string') return answer.trim().length > 0;
  return true;
};

export const isAnswerCorrect = (question, answer) => {
  if (!question || !hasAnswer(answer)) return false;

  const correct = String(question.correctAnswer).trim().toLowerCase();
  const given = (Array.isArray(answer) ? answer : [answer]).map((a) =>
    String(a).trim().toLowerCase()
  );

  if (question.type?.toLowerCase() === 'multiple') {
    const correctList = correct.split('||').map((a) => a.trim().toLowerCase());
    return (
      given.length === correctList.length &&
      given.every((a) => correctList.includes(a))
    );
  }
  return given[0] === correct;
};

/** Indexes (into `questions`) the user got wrong or left blank. */
export const getIncorrectIndexes = (questions = [], userAnswers = {}) =>
  questions.reduce((acc, question, index) => {
    const answer = getUserAnswer(userAnswers, question, index);
    if (!isAnswerCorrect(question, answer)) acc.push(index);
    return acc;
  }, []);

export const formatAnswer = (answer) =>
  Array.isArray(answer) ? answer.join(', ') : hasAnswer(answer) ? String(answer) : 'No answer';

export const countCorrect = (questions = [], userAnswers = {}) =>
  questions.length - getIncorrectIndexes(questions, userAnswers).length;

/** Keep the previous object when an answer hasn't actually changed (avoids render loops). */
export const mergeAnswer = (prev, key, answer) => {
  if (JSON.stringify(prev?.[key]) === JSON.stringify(answer)) return prev;
  return { ...prev, [key]: answer };
};
