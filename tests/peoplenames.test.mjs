import test from 'node:test';
import assert from 'node:assert/strict';
// host globals only, as in modules.test.mjs
globalThis.document = { documentElement: {}, addEventListener() {} };
globalThis.MutationObserver = class { observe() {} };
globalThis.$ = () => ({ on() { return this; } });

test('people: a short name finds the one card with the longer name, never one of two', async () => {
    const { looseOne, nameLoose } = await import('../src/people.js');
    const cards = [{ name: 'Adrian von Eisenberg', avatar: 'a.png' }, { name: 'Somang', avatar: 's.png' }];
    assert.equal(looseOne(cards, 'Adrian', x => x.name)?.avatar, 'a.png');
    assert.equal(looseOne(cards, 'adrian von eisenberg', x => x.name)?.avatar, 'a.png');
    assert.equal(looseOne([{ name: 'Adrian', avatar: 'b.png' }], 'Adrian von Eisenberg', x => x.name)?.avatar, 'b.png');
    assert.equal(looseOne(cards, 'Adri', x => x.name), undefined);
    const two = [...cards, { name: 'Adrian Keller', avatar: 'k.png' }];
    assert.equal(looseOne(two, 'Adrian', x => x.name), undefined);
    assert.equal(looseOne([...two, { name: 'Adrian', avatar: 'x.png' }], 'Adrian', x => x.name)?.avatar, 'x.png');
    assert.ok(!nameLoose('', 'Adrian'));
});

test('people: a full name is found in sections by its first name, unless the first name is shared', async () => {
    const { peopleData } = await import('../src/people.js');
    const text = [
        '## #0–#5 — One (Monday, Berlin)',
        'PLOT:',
        '- Adrian met Somang at the hall.',
        '',
        '## #6–#9 — Two (Tuesday, Berlin)',
        'PLOT:',
        '- Somang walked alone.',
        '',
    ].join('\n');
    const d = peopleData({ text, people: ['Adrian von Eisenberg', 'Somang'] });
    assert.equal(d.people.get('Adrian von Eisenberg').secs.length, 1);
    assert.equal(d.people.get('Somang').secs.length, 2);
    const shared = peopleData({ text, people: ['Adrian von Eisenberg', 'Adrian Keller'] });
    assert.equal(shared.people.get('Adrian von Eisenberg').secs.length, 0);
    assert.equal(shared.people.get('Adrian Keller').secs.length, 0);
});
