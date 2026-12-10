/**
 * theories/index.js — загрузчик уроков.
 *
 * Уроки вынесены из topics.json в отдельные файлы по предметам:
 *   /data/theories/<subject>.js  →  export default { topicId: "текст урока" }
 *
 * Урок пишется простым языком, 15–30 предложений, с абзацами через \n\n.
 * Если для темы урока нет — используется theory из topics.json.
 */
const LOADERS = {
  math: () => import('./math.js'),
  russian: () => import('./russian.js'),
  physics: () => import('./physics.js'),
  english: () => import('./english.js'),
  ege_math: () => import('./ege_math.js'),
  python: () => import('./python.js'),
};

const cache = {};

export async function loadTheories(subject) {
  if (cache[subject]) return cache[subject];
  const loader = LOADERS[subject];
  if (!loader) return {};
  try {
    const mod = await loader();
    cache[subject] = mod.default || {};
  } catch {
    cache[subject] = {};
  }
  return cache[subject];
}