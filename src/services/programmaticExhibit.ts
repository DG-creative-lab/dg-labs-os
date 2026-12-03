/** Entirely fictional exhibit data. No provider payloads or production policy values. */
export const fictionalPacing = [
  { day: 1, plan: 10, actual: 9 },
  { day: 2, plan: 20, actual: 17 },
  { day: 3, plan: 30, actual: 23 },
  { day: 4, plan: 40, actual: 29 },
  { day: 5, plan: 50, actual: 34 },
  { day: 6, plan: 60, actual: 38 },
  { day: 7, plan: 70, actual: 42 },
] as const;

export type DemoChange = Readonly<{
  target: string;
  field: string;
  currency: string;
  before: number;
  after: number;
  ruleVersion: string;
}>;

export const fictionalChange: DemoChange = Object.freeze({
  target: 'DEMO-LI-014',
  field: 'Daily spend cap',
  currency: 'GBP',
  before: 100,
  after: 120,
  ruleVersion: 'fictional-playbook-v1',
});

export type ExhibitState =
  | { phase: 'locked'; preview: null; approved: null }
  | { phase: 'previewed'; preview: DemoChange; approved: null }
  | { phase: 'approved'; preview: DemoChange; approved: DemoChange };

export type ExhibitAction =
  | { type: 'PREVIEW'; change: DemoChange }
  | { type: 'APPROVE'; change: DemoChange }
  | { type: 'RESET' };

export const initialExhibitState: ExhibitState = {
  phase: 'locked',
  preview: null,
  approved: null,
};

const sameChange = (left: DemoChange, right: DemoChange): boolean =>
  left.target === right.target &&
  left.field === right.field &&
  left.currency === right.currency &&
  left.before === right.before &&
  left.after === right.after &&
  left.ruleVersion === right.ruleVersion;

/** Only the one fixed, fictional change can be previewed or approved. No effects. */
export function programmaticExhibitReducer(
  state: ExhibitState,
  action: ExhibitAction
): ExhibitState {
  if (action.type === 'RESET') return initialExhibitState;
  if (!sameChange(action.change, fictionalChange)) return state;
  if (action.type === 'PREVIEW' && state.phase === 'locked') {
    return { phase: 'previewed', preview: fictionalChange, approved: null };
  }
  if (
    action.type === 'APPROVE' &&
    state.phase === 'previewed' &&
    sameChange(state.preview, action.change)
  ) {
    return { phase: 'approved', preview: state.preview, approved: state.preview };
  }
  return state;
}
