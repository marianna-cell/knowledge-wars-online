import { once } from 'node:events';
import assert from 'node:assert/strict';
import test from 'node:test';
import { appServer } from './local.js';
import plan from '../public/data/topics.json' with { type: 'json' };
import math from '../public/data/banks/math.js';
import { parseBank } from '../public/data/banks/format.js';

test('two clients play the same quiz and receive the same result', async (t) => {
  let origin = process.env.KW_TEST_ORIGIN;
  if (!origin) {
    const server = appServer().listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
  }
  origin = new URL(origin).origin;

  async function send(path, options = {}) {
    const headers = {};
    if (options.token) headers.Authorization = 'Bearer ' + options.token;
    if (options.body) headers['Content-Type'] = 'application/json';
    const res = await fetch(origin + '/api/rooms' + path, {
      method: options.body ? 'POST' : 'GET', headers, body: JSON.stringify(options.body),
    });
    return { status: res.status, data: await res.json() };
  }

  const landing = await fetch(origin + '/');
  assert.match(await landing.text(), /Твой первый|Захвати карту/);
  const preflight = await fetch(origin + '/api/rooms', {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://knowledge-wars.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), '*');
  const first = await send('', { body: { name: 'Игрок 1', subject: 'math' } });
  assert.equal(first.status, 201);
  const host = first.data.token;
  const path = '/' + first.data.room.code;
  assert.equal(first.data.room.state, 'waiting');
  assert.equal(first.data.room.questions, null);
  assert.equal((await send(path)).status, 401);
  assert.equal((await send(path + '/submit', { body: { answers: [] }, token: host })).status, 409);

  const joins = await Promise.all(['Игрок 2', 'Третий игрок'].map((name) =>
    send(path + '/join', { body: { name } })));
  assert.deepEqual(joins.map(({ status }) => status).sort(), [200, 409]);
  const joined = joins.find(({ status }) => status === 200).data;
  const guest = joined.token;
  const ready = (await send(path, { token: host })).data.room;
  assert.equal(ready.state, 'playing');
  assert.deepEqual(ready.questions, joined.room.questions);
  assert.equal(ready.questions.length, 10);
  assert.ok(ready.questions.every(({ options, correct }) =>
    new Set(options).size === options.length && correct === undefined));
  assert.equal((await send(path + '/submit', { token: host, body: { answers: [99] } })).status, 400);

  const topic = plan.topics.find(({ title, subject }) => subject === 'math' && title === ready.topic);
  const original = parseBank(math[topic.id], topic.id);
  const correct = ready.questions.map(({ options }, i) => options.indexOf(original[i].o[original[i].a]));
  const wrong = ready.questions.map(({ options }, i) => (correct[i] + 1) % options.length);
  assert.ok(correct.every((answer) => answer >= 0));
  const firstScore = (await send(path + '/submit', { token: host, body: { answers: correct } })).data.room;
  assert.equal(firstScore.submitted, true);
  assert.equal(firstScore.result, null);
  const result = (await send(path + '/submit', { token: guest, body: { answers: wrong } })).data.room;
  assert.deepEqual(result.result, { you: 0, friend: 10 });
  const repeat = (await send(path + '/submit', { token: host, body: { answers: wrong } })).data.room;
  assert.deepEqual(repeat.result, { you: 10, friend: 0 });
});
