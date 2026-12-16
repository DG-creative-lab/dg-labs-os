import { describe, expect, it } from 'vitest';
import { initialPrompt, reducePrompt, type PromptAction } from '../../src/services/terminalPrompt';

describe('terminal prompt', () => {
  const history = ['whoami', 'What has Dessi built?'].reduce(
    (state, command) => reducePrompt(state, { type: 'submit', command }),
    initialPrompt
  );

  it('recalls commands without losing the draft and stops at each end', () => {
    const draft = reducePrompt(history, { type: 'edit', value: 'unfinished' });
    const recent = reducePrompt(draft, { type: 'previous' });
    const first = reducePrompt(recent, { type: 'previous' });
    expect(recent.index).toBe(1);
    expect(first.index).toBe(0);
    expect(reducePrompt(first, { type: 'previous' })).toBe(first);
    expect(reducePrompt(first, { type: 'next' })).toEqual(recent);
    expect(reducePrompt(recent, { type: 'next' })).toEqual(draft);
    expect(reducePrompt(draft, { type: 'next' })).toBe(draft);
  });

  it('edits recalled text independently and resets without keeping a draft', () => {
    const recalled = reducePrompt(history, { type: 'previous' });
    const edited = reducePrompt(recalled, { type: 'edit', value: 'projects' });
    expect(edited).toEqual({ ...history, draft: 'projects' });
    const reset = reducePrompt(edited, { type: 'reset' });
    expect(reset).toEqual(initialPrompt);
    expect(reducePrompt(reset, { type: 'previous' })).toBe(reset);
  });

  it('keeps the latest 100 submissions and replays deterministically', () => {
    const actions: PromptAction[] = Array.from({ length: 110 }, (_, i) => ({
      type: 'submit',
      command: String(i),
    }));
    actions.push({ type: 'previous' }, { type: 'submit', command: 'clear' });
    const end = actions.reduce(reducePrompt, initialPrompt);
    expect(end.commands).toHaveLength(100);
    expect(end.commands[0]).toBe('11');
    expect(end.commands.at(-1)).toBe('clear');
    expect(end.index).toBeNull();
    expect(actions.reduce(reducePrompt, initialPrompt)).toEqual(end);
  });
});
