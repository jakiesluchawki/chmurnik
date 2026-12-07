import { quizQuestions, moduleChecks } from "../data/learning.js";
import { shuffle } from "./recognition.js";

// One case from each field, even when a learner repeats a quick quiz.
const fields = [
  ["obserwacja", "rodziny", "ekspert"],
  ["procesy", "fronty", "warstwy"],
  ["wiatr", "lotnictwo", "zagrozenia"],
];

export function studyQuiz(random = Math.random) {
  return shuffle(fields, random).map(ids => {
    const pool = ids.map(lesson => ({ ...moduleChecks[lesson], lesson }))
      .concat(quizQuestions.filter(question => ids.includes(question.lesson)));
    const item = shuffle(pool, random)[0];
    const indexes = shuffle(item.options.map((_, i) => i), random);
    return {
      ...item, options: indexes.map(i => item.options[i]), correct: indexes.indexOf(item.correct),
    };
  });
}
