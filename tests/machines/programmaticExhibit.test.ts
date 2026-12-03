import { describe, expect, it } from 'vitest';
import {
  fictionalChange,
  initialExhibitState,
  programmaticExhibitReducer as reduce,
  type DemoChange,
  type ExhibitAction,
  type ExhibitState,
} from '../../src/services/programmaticExhibit';

describe('fictional Programmatic approval exhibit', () => {
  it('rejects approval before a preview and clears the entire grant on reset', () => {
    const approve: ExhibitAction = { type: 'APPROVE', change: fictionalChange };
    expect(reduce(initialExhibitState, approve)).toEqual(initialExhibitState);
    const previewed = reduce(initialExhibitState, { type: 'PREVIEW', change: fictionalChange });
    expect(previewed).toEqual({ phase: 'previewed', preview: fictionalChange, approved: null });
    const approved = reduce(previewed, approve);
    expect(approved).toEqual({
      phase: 'approved',
      preview: fictionalChange,
      approved: fictionalChange,
    });
    expect(reduce(approved, approve)).toBe(approved);
    expect(reduce(approved, { type: 'RESET' })).toEqual(initialExhibitState);
    expect(reduce(reduce(approved, { type: 'RESET' }), approve)).toEqual(initialExhibitState);
  });

  it.each([
    ['target', 'DEMO-LI-OTHER'],
    ['field', 'Total campaign budget'],
    ['currency', 'USD'],
    ['before', 99],
    ['after', 150],
    ['ruleVersion', 'fictional-playbook-v2'],
  ] as const)(
    'rejects a changed %s at preview and approval, preserving the original snapshot',
    (field, value) => {
      const amended: DemoChange = { ...fictionalChange, [field]: value };
      expect(reduce(initialExhibitState, { type: 'PREVIEW', change: amended })).toEqual(
        initialExhibitState
      );
      const previewed = reduce(initialExhibitState, { type: 'PREVIEW', change: fictionalChange });
      expect(reduce(previewed, { type: 'APPROVE', change: amended })).toBe(previewed);
      expect(Object.isFrozen(previewed.preview)).toBe(true);
    }
  );

  it('replays generated action sequences deterministically and never invents approval', () => {
    const events: ExhibitAction[] = [
      { type: 'PREVIEW', change: fictionalChange },
      { type: 'APPROVE', change: fictionalChange },
      { type: 'APPROVE', change: { ...fictionalChange, target: 'other-target' } },
      { type: 'RESET' },
    ];
    for (let seed = 0; seed < 64; seed++) {
      let state: ExhibitState = initialExhibitState;
      let replay: ExhibitState = initialExhibitState;
      let value = seed + 1;
      for (let turn = 0; turn < 30; turn++) {
        value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
        const event = events[(value >>> 16) % events.length];
        const previous = state;
        state = reduce(state, event);
        replay = reduce(replay, event);
        expect(state, `seed ${seed}, turn ${turn}`).toEqual(replay);
        if (state.phase === 'approved') {
          expect(state.approved).toEqual(state.preview);
          expect(state.preview).toEqual(fictionalChange);
          expect(['previewed', 'approved']).toContain(previous.phase);
        }
        if (state.phase === 'locked') expect(state).toEqual(initialExhibitState);
      }
    }
  });
});
