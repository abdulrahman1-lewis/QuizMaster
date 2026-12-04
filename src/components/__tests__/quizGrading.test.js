import {
  getUserAnswer,
  isAnswerCorrect,
  getIncorrectIndexes,
  countCorrect,
  mergeAnswer,
  formatAnswer,
} from '../utils/quizGrading';

const questions = [
  { questionId: 'a', type: 'single', correctAnswer: 'Paris', choices: ['Paris', 'Rome'] },
  { questionId: 'b', type: 'multiple', correctAnswer: 'Red||Blue', choices: ['Red', 'Blue', 'Green'] },
  { questionId: 'c', type: 'fill', correctAnswer: 'Mitochondria' },
  { questionId: 'd', type: 'single', correctAnswer: 'Yes' },
];

describe('quizGrading', () => {
  test('reads answers keyed by questionId and by legacy index', () => {
    expect(getUserAnswer({ a: 'Paris' }, questions[0], 0)).toBe('Paris');
    expect(getUserAnswer({ 0: 'Paris' }, questions[0], 0)).toBe('Paris');
    expect(getUserAnswer({}, questions[0], 0)).toBeUndefined();
  });

  test('grades single, multiple (order-insensitive) and fill (case/space-insensitive)', () => {
    expect(isAnswerCorrect(questions[0], 'paris')).toBe(true);
    expect(isAnswerCorrect(questions[0], 'Rome')).toBe(false);
    expect(isAnswerCorrect(questions[1], ['Blue', 'Red'])).toBe(true);
    expect(isAnswerCorrect(questions[1], ['Red'])).toBe(false);
    expect(isAnswerCorrect(questions[2], '  mitochondria ')).toBe(true);
    expect(isAnswerCorrect(questions[3], undefined)).toBe(false);
  });

  test('getIncorrectIndexes treats unanswered as incorrect (custom quizzes key by questionId)', () => {
    const answers = { a: 'Paris', b: ['Red', 'Blue'], c: 'wrong' };
    expect(getIncorrectIndexes(questions, answers)).toEqual([2, 3]);
    expect(countCorrect(questions, answers)).toBe(2);
  });

  test('mergeAnswer keeps the same object when the answer is unchanged', () => {
    const prev = { b: ['Red', 'Blue'] };
    expect(mergeAnswer(prev, 'b', ['Red', 'Blue'])).toBe(prev);
    expect(mergeAnswer(prev, 'b', ['Red'])).not.toBe(prev);
  });

  test('formatAnswer', () => {
    expect(formatAnswer(['a', 'b'])).toBe('a, b');
    expect(formatAnswer(undefined)).toBe('No answer');
    expect(formatAnswer('x')).toBe('x');
  });
});
