// Prompt recall belongs to one mounted terminal, independent of model context and scrollback.
export type TerminalPrompt = {
  commands: readonly string[];
  draft: string;
  index: number | null;
};

export const initialPrompt: TerminalPrompt = { commands: [], draft: '', index: null };

export type PromptAction =
  | { type: 'edit'; value: string }
  | { type: 'submit'; command: string }
  | { type: 'previous' | 'next' | 'reset' };

export function reducePrompt(state: TerminalPrompt, action: PromptAction): TerminalPrompt {
  const { commands, index } = state;
  switch (action.type) {
    case 'edit':
      return { commands, draft: action.value, index: null };
    case 'submit':
      return {
        commands: [...commands, action.command].slice(-100),
        draft: '',
        index: null,
      };
    case 'previous':
      return commands.length && index !== 0
        ? { ...state, index: (index ?? commands.length) - 1 }
        : state;
    case 'next':
      return index === null
        ? state
        : { ...state, index: index + 1 < commands.length ? index + 1 : null };
    case 'reset':
      return initialPrompt;
  }
}
