/** Local portfolio illustration, not the Learning Foundry ledger or a learner assessment. */
export type FoundryConfig = Readonly<{
  density: 'comfortable' | 'compact';
  hierarchy: 'flat' | 'clear';
}>;
export type FoundryPrediction = 'more' | 'tradeoff' | 'unsure';
export type FoundryObservation = Readonly<{
  config: FoundryConfig;
  rows: number;
  emphasis: string;
}>;
export type FoundryState = Readonly<{
  phase: 'predict' | 'explore' | 'observed' | 'reflected';
  prediction: FoundryPrediction | null;
  config: FoundryConfig;
  observation: FoundryObservation | null;
  reflection: string | null;
}>;
export type FoundryAction =
  | { type: 'PREDICT'; prediction: FoundryPrediction }
  | { type: 'CONFIGURE'; config: FoundryConfig }
  | { type: 'OBSERVE' }
  | { type: 'REFLECT'; text: string }
  | { type: 'RESET' };

export const initialFoundryState: FoundryState = Object.freeze({
  phase: 'predict',
  prediction: null,
  config: Object.freeze({ density: 'comfortable', hierarchy: 'flat' }),
  observation: null,
  reflection: null,
});

export function describeFoundryLayout(config: FoundryConfig): FoundryObservation {
  return Object.freeze({
    config: Object.freeze({ ...config }),
    rows: config.density === 'compact' ? 7 : 4,
    emphasis: config.hierarchy === 'clear' ? 'Urgent items emphasised' : 'Equal visual emphasis',
  });
}

export function foundryExhibitReducer(state: FoundryState, action: FoundryAction): FoundryState {
  if (action.type === 'RESET') return initialFoundryState;
  if (action.type === 'PREDICT') {
    if (state.phase !== 'predict' || !['more', 'tradeoff', 'unsure'].includes(action.prediction))
      return state;
    return { ...state, phase: 'explore', prediction: action.prediction };
  }
  if (action.type === 'CONFIGURE') {
    const { config } = action;
    if (
      state.phase === 'predict' ||
      !config ||
      !['comfortable', 'compact'].includes(config.density) ||
      !['flat', 'clear'].includes(config.hierarchy) ||
      (config.density === state.config.density && config.hierarchy === state.config.hierarchy)
    )
      return state;
    return {
      ...state,
      phase: 'explore',
      config: Object.freeze({ ...config }),
      observation: null,
      reflection: null,
    };
  }
  if (action.type === 'OBSERVE' && state.phase === 'explore') {
    return { ...state, phase: 'observed', observation: describeFoundryLayout(state.config) };
  }
  if (action.type === 'REFLECT' && state.phase === 'observed') {
    if (typeof action.text !== 'string') return state;
    const text = action.text.trim();
    if (!text || text.length > 600) return state;
    return { ...state, phase: 'reflected', reflection: text };
  }
  return state;
}
