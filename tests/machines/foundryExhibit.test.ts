import { describe, expect, it } from 'vitest';
import {
  foundryExhibitReducer as reduce,
  initialFoundryState as initial,
  type FoundryAction,
  type FoundryState,
} from '../../src/services/foundryExhibit';

const predict = { type: 'PREDICT', prediction: 'tradeoff' } as const;
const observe = { type: 'OBSERVE' } as const;
const reflect = { type: 'REFLECT', text: ' Test priority cues in another interface. ' } as const;
const configurations = [
  { density: 'comfortable', hierarchy: 'flat' },
  { density: 'compact', hierarchy: 'flat' },
  { density: 'comfortable', hierarchy: 'clear' },
  { density: 'compact', hierarchy: 'clear' },
] as const;

describe('local Foundry learning example', () => {
  it('requires prediction, then observation, before recording reflection', () => {
    for (const event of [
      observe,
      reflect,
      { type: 'CONFIGURE', config: configurations[1] },
    ] as FoundryAction[])
      expect(reduce(initial, event)).toBe(initial);
    const exploring = reduce(initial, predict);
    expect(reduce(exploring, predict)).toBe(exploring);
    expect(reduce(exploring, reflect)).toBe(exploring);
    const observed = reduce(exploring, observe);
    expect(reduce(observed, observe)).toBe(observed);
    for (const text of ['', '   ', 'x'.repeat(601), null])
      expect(reduce(observed, { type: 'REFLECT', text } as FoundryAction)).toBe(observed);
    const reflected = reduce(observed, reflect);
    expect(reflected.reflection).toBe(reflect.text.trim());
    expect(reduce(reflected, reflect)).toBe(reflected);
    expect(reduce(reflected, { type: 'RESET' })).toBe(initial);
  });

  it.each(configurations)('binds observation to %o and invalidates it on change', (config) => {
    const exploring = reduce(reduce(initial, predict), { type: 'CONFIGURE', config });
    const observed = reduce(exploring, observe);
    expect(observed.observation).toEqual({
      config,
      rows: config.density === 'compact' ? 7 : 4,
      emphasis: config.hierarchy === 'clear' ? 'Urgent items emphasised' : 'Equal visual emphasis',
    });
    expect(Object.isFrozen(observed.observation?.config)).toBe(true);
    const reflected = reduce(observed, reflect);
    expect(reduce(reflected, { type: 'CONFIGURE', config })).toBe(reflected);
    const changed = reduce(reflected, {
      type: 'CONFIGURE',
      config: { ...config, hierarchy: config.hierarchy === 'clear' ? 'flat' : 'clear' },
    });
    expect(changed).toMatchObject({
      phase: 'explore',
      prediction: 'tradeoff',
      observation: null,
      reflection: null,
    });
    expect(reduce(changed, reflect)).toBe(changed);
    expect(observed.observation?.config).toEqual(config);
  });

  it('rejects malformed local input without erasing records', () => {
    const state = reduce(reduce(initial, predict), observe);
    for (const event of [
      { type: 'PREDICT', prediction: 'correct' },
      { type: 'CONFIGURE', config: null },
      { type: 'CONFIGURE', config: { density: 'extra', hierarchy: 'flat' } },
      { type: 'CONFIGURE', config: { density: 'compact', hierarchy: 'hidden' } },
    ])
      expect(reduce(state, event as FoundryAction)).toBe(state);
    expect(
      reduce(initial, { type: 'PREDICT', prediction: 'correct' } as unknown as FoundryAction)
    ).toBe(initial);
  });

  it('replays interleavings without stale observations, reflection or invented scores', () => {
    const events: FoundryAction[] = [
      predict,
      observe,
      reflect,
      { type: 'RESET' },
      ...configurations.map((config) => ({ type: 'CONFIGURE' as const, config })),
    ];
    for (let seed = 1; seed <= 64; seed++) {
      let state: FoundryState = initial;
      let replay: FoundryState = initial;
      let value = seed;
      for (let turn = 0; turn < 30; turn++) {
        value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
        const action = events[(value >>> 16) % events.length];
        state = reduce(state, action);
        replay = reduce(replay, action);
        expect(state).toEqual(replay);
        if (state.phase === 'predict') expect(state).toEqual(initial);
        else expect(state.prediction).not.toBeNull();
        if (state.observation) expect(state.observation.config).toEqual(state.config);
        if (state.reflection) expect(state.phase).toBe('reflected');
        if (state.phase === 'explore')
          expect([state.observation, state.reflection]).toEqual([null, null]);
        expect(state).not.toHaveProperty('score');
      }
    }
  });
});
