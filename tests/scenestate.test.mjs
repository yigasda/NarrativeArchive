import test from 'node:test';
import assert from 'node:assert/strict';
// host globals only, as in modules.test.mjs
globalThis.document = { documentElement: {}, addEventListener() {} };
globalThis.MutationObserver = class { observe() {} };
globalThis.$ = () => ({ on() { return this; } });
test('change-list headings as models write them are read as "# STATE CHANGES" / "# OPEN CHANGES"', async () => {
    // (through the wizard, as the extension loads it: scenes.js is in an import cycle)
    await import('../src/wizard.js');
    const { normalChangeHeads, STATE_NEW_SYS } = await import('../src/scenes.js');
    const n = t => normalChangeHeads(t).split('\n')[0];
    for (const t of ['# STATE CHANGES', '## STATE CHANGES', '**STATE CHANGES**', 'STATE CHANGES:', '### state changes', '  **State Changes:**']) assert.equal(n(t), '# STATE CHANGES', t);
    assert.equal(n('**OPEN CHANGES**'), '# OPEN CHANGES');
    // a line that only mentions them is left alone
    assert.equal(n('- the STATE CHANGES after the fight'), '- the STATE CHANGES after the fight');
    assert.match(STATE_NEW_SYS, /# STATE AT #\{\{to\}\}/);
});
