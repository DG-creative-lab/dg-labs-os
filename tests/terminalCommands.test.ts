import { describe, expect, it } from 'vitest';
import { activeProfile } from '../src/profiles';
import { completeTerminalCommand, executeTerminalCommand } from '../src/utils/terminalCommands';

const ctx = {
  profile: activeProfile,
};

describe('executeTerminalCommand', () => {
  it('returns help lines', () => {
    const result = executeTerminalCommand('help', ctx);
    expect(result.lines.length).toBeGreaterThan(5);
    expect(result.lines.join(' ')).toContain('Available commands');
  });

  it('supports open command with navigation action', () => {
    const result = executeTerminalCommand('open network', ctx);
    expect(result.action.type).toBe('navigate');
    if (result.action.type === 'navigate') {
      expect(result.action.href).toBe('/@dessi/network');
    }
  });

  it('opens Resume inside the selected profile boundary', () => {
    const result = executeTerminalCommand('open resume', {
      profile: { ...activeProfile, handle: 'fixture-person' },
    });
    expect(result.action).toEqual({ type: 'navigate', href: '/@fixture-person/resume' });
  });

  it('returns unknown command guidance', () => {
    const result = executeTerminalCommand('foo-bar-baz', ctx);
    expect(result.action.type).toBe('none');
    expect(result.lines.join(' ')).toContain('Unknown command');
  });

  it('routes search through the profile-scoped server boundary', () => {
    const result = executeTerminalCommand('search evaluation', ctx);
    expect(result.action).toEqual({
      type: 'tool_call',
      tool: 'profile_context',
      input: { command: 'search', args: 'evaluation' },
    });
  });

  it('routes project listings through the profile-scoped server boundary', () => {
    const result = executeTerminalCommand('projects', ctx);
    expect(result.action).toEqual({
      type: 'tool_call',
      tool: 'profile_context',
      input: { command: 'projects' },
    });
  });

  it('routes source counts through the profile-scoped server boundary', () => {
    const result = executeTerminalCommand('sources', ctx);
    expect(result.action).toEqual({
      type: 'tool_call',
      tool: 'profile_context',
      input: { command: 'sources' },
    });
  });

  it('routes grounded context through the profile-scoped server boundary', () => {
    const result = executeTerminalCommand('context intent', ctx);
    expect(result.action).toEqual({
      type: 'tool_call',
      tool: 'profile_context',
      input: { command: 'context', args: 'intent' },
    });
  });

  it('sets brain mode with deterministic mode command', () => {
    const result = executeTerminalCommand('mode research', ctx);
    expect(result.action.type).toBe('set_mode');
    if (result.action.type === 'set_mode') {
      expect(result.action.mode).toBe('research');
    }
  });

  it('routes verify command to verify action', () => {
    const result = executeTerminalCommand('verify latest mcp spec', ctx);
    expect(result.action.type).toBe('verify');
    if (result.action.type === 'verify') {
      expect(result.action.query).toContain('latest mcp spec');
    }
  });

  it('returns links from centralized links registry', () => {
    const result = executeTerminalCommand('links', ctx);
    expect(result.action.type).toBe('none');
    expect(result.lines.join(' ')).toContain('LinkedIn:');
    expect(result.lines).toContain('AI Knowledge Hub: https://ai-knowledge-hub.org/');
    expect(result.lines).toContain('AI Knowledge Hub Skills: https://skills.ai-knowledge-hub.org/');
    expect(result.lines).toContain(
      'AI Knowledge Hub Harness: https://harness.ai-knowledge-hub.org/'
    );
  });

  it('returns list_tools action for tools command', () => {
    const result = executeTerminalCommand('tools', ctx);
    expect(result.action.type).toBe('list_tools');
  });

  it('routes tool command to tool_call action', () => {
    const result = executeTerminalCommand('tool local_context intent modeling', ctx);
    expect(result.action.type).toBe('tool_call');
    if (result.action.type === 'tool_call') {
      expect(result.action.tool).toBe('local_context');
      expect(result.action.input?.query).toBe('intent modeling');
    }
  });

  it('routes retrieve tool command to tool_call action', () => {
    const result = executeTerminalCommand('tool retrieve intent recognition', ctx);
    expect(result.action.type).toBe('tool_call');
    if (result.action.type === 'tool_call') {
      expect(result.action.tool).toBe('retrieve');
      expect(result.action.input?.query).toBe('intent recognition');
    }
  });

  it('routes cite tool command to tool_call action', () => {
    const result = executeTerminalCommand('tool cite Dessi built agentic systems', ctx);
    expect(result.action.type).toBe('tool_call');
    if (result.action.type === 'tool_call') {
      expect(result.action.tool).toBe('cite');
      expect(result.action.input?.claim).toBe('dessi built agentic systems');
    }
  });

  it('returns clear action', () => {
    const result = executeTerminalCommand('clear', ctx);
    expect(result.action.type).toBe('clear');
  });
});

describe('terminal completion', () => {
  it('offers unique command names without completing arguments or ambiguous prefixes', () => {
    expect(completeTerminalCommand('wh')).toBe('whoami');
    expect(completeTerminalCommand('bri')).toBe('brief');
    for (const input of ['project', 's', 'whoami', 'what', 'open re', '']) {
      expect(completeTerminalCommand(input)).toBeUndefined();
    }
  });
});
