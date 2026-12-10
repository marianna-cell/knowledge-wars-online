import plan from '../public/data/topics.json' with { type: 'json' };
import { parseBank } from '../public/data/banks/format.js';
import math from '../public/data/banks/math.js';
import russian from '../public/data/banks/russian.js';
import physics from '../public/data/banks/physics.js';
import english from '../public/data/banks/english.js';
import ege_math from '../public/data/banks/ege_math.js';
import python from '../public/data/banks/python.js';

const banks = { math, russian, physics, english, ege_math, python };

function randomBelow(count) {
  const limit = 0x100000000 - (0x100000000 % count);
  const draw = new Uint32Array(1);
  do { crypto.getRandomValues(draw); } while (draw[0] >= limit);
  return draw[0] % count;
}

export function newQuiz(subject) {
  if (!Object.hasOwn(banks, subject)) return null;
  const bank = banks[subject];
  const topics = plan.topics.filter((topic) => topic.subject === subject && Object.hasOwn(bank, topic.id));
  const topic = topics[randomBelow(topics.length)];
  const questions = parseBank(bank[topic.id], topic.id).map(({ q, o, a }) => {
    const correct = o[a];
    const options = o.slice();
    for (let i = options.length - 1; i > 0; i--) {
      const j = randomBelow(i + 1);
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { question: q, options, correct: options.indexOf(correct) };
  });
  return { title: topic.title, questions };
}
