import test from 'node:test';
import assert from 'node:assert/strict';
// host globals only, as in modules.test.mjs
globalThis.document = { documentElement: {}, addEventListener() {} };
globalThis.MutationObserver = class { observe() {} };
globalThis.$ = () => ({ on() { return this; } });
test('달마다 접기 reads the month and place from a title, and only real month words', async () => {
    const { monthIn, placeIn } = await import('../src/browser.js');
    assert.equal(monthIn('#0–#9 — The garage (November 12–17, Seoul)'), 11);
    assert.equal(monthIn('#0–#9 — Sat (January, morning, Kronberg)'), 1);
    assert.equal(monthIn('#0–#9 — x (Sept 3, Varo)'), 9);
    assert.equal(monthIn('#0–#9 — x (11월 3일, 서울)'), 11);
    // places and words that only start like a month
    assert.equal(monthIn('#0–#9 — x (evening, Marseille)'), 0);
    assert.equal(monthIn('#0–#9 — x (night, Augsburg)'), 0);
    assert.equal(monthIn('#0–#9 — x (Novosibirsk, dawn)'), 0);
    assert.equal(monthIn('#0–#9 — x (she may stay, Varo)'), 0);
    assert.equal(monthIn('#0–#9 — no parentheses'), 0);
    assert.equal(placeIn('#0–#9 — x (November 12–17, Seoul)'), 'Seoul');
    assert.equal(placeIn('#0–#9 — x (January, afternoon)'), '');
    assert.equal(placeIn('#0–#9 — x (Hathyr 8, Varo → Eastgate)'), 'Varo');
});
test('numbers as dates: month first, a first number over 12 is a day, times and decimals are not dates', async () => {
    const { numericDate, headingDate } = await import('../src/calendar.js');
    const { monthIn } = await import('../src/browser.js');
    const d = t => { const x = numericDate(t); return x && [x.m, x.d, x.m2, x.d2].join(' '); };
    assert.equal(d('3.15, night, Seoul'), '3 15 3 15');
    assert.equal(d('3/15'), '3 15 3 15');
    assert.equal(d('3.15–3.17, Busan'), '3 15 3 17');
    assert.equal(d('3.15–17'), '3 15 3 17');
    assert.equal(d('23.11., Oslo'), '11 23 11 23');
    assert.equal(d('2026-03-15, Seoul'), '3 15 3 15');
    assert.equal(d('21:30, Seoul'), null);
    assert.equal(d('13.13'), null);
    assert.equal(d('v1.2.3'), null);
    assert.equal(d('10%, 3.5%'), null);
    assert.equal(monthIn('#0–#9 — The ferry (3.15, night, Seoul)'), 3);
    assert.equal(monthIn('#0–#9 — The ferry (23.11., Oslo)'), 11);
    const h = headingDate('#0–#9 — The ferry (3.15, night, Seoul)', [[['January', 'Jan'], ['February'], ['March'], ['April'], ['May'], ['June'], ['July'], ['August'], ['September'], ['October'], ['November'], ['December']]]);
    assert.deepEqual([h.date?.m, h.date?.d], [2, 15]);
});
