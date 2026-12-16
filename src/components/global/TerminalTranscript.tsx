import {
  useEffect,
  useLayoutEffect,
  useRef,
  type Dispatch,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import type { PromptAction } from '../../services/terminalPrompt';
import { completeTerminalCommand } from '../../utils/terminalCommands';
import '../../styles/terminal.css';
import { confidenceBadgeText, normalizeTerminalNarrativeAnswer } from '../../utils/terminalLlm';
import type { EvidenceState, LastAnswerMeta, TerminalEntry } from '../../services/terminalTypes';

type TerminalTranscriptProps = {
  controlsReady: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  history: TerminalEntry[];
  busy: boolean;
  recalling: boolean;
  showWelcome: boolean;
  onShowWelcome: () => void;
  handle: string;
  onClear: () => void;
  streamingAnswer: string;
  streamingStatus: string;
  lastAnswerMeta: LastAnswerMeta | null;
  evidenceCount: number;
  profileName: string;
  input: string;
  dispatchPrompt: Dispatch<PromptAction>;
  advancedMode: boolean;
  onSubmit: (question: string) => Promise<void>;
  onOpenEvidence: () => void;
  onOpenReplyContext: (context: EvidenceState) => void;
  onStartOver: () => void;
  onCancel: () => void;
};

type TranscriptGroup =
  | { id: number; kind: 'command' | 'output' | 'system'; lines: string[] }
  | Extract<TerminalEntry, { kind: 'reviewed-claim' | 'narrative-reply' | 'profile-results' }>;

function Prompt({ handle }: { handle: string }) {
  return (
    <span aria-hidden="true" className="whitespace-nowrap font-bold text-emerald-300">
      <span className="hidden @lg/console:inline">guest@dg-os </span>
      <span className="text-sky-200">~/{handle}</span> %
    </span>
  );
}

const groupEntries = (history: readonly TerminalEntry[]): TranscriptGroup[] => {
  const groups: TranscriptGroup[] = [];

  for (const entry of history) {
    if (
      entry.kind === 'profile-results' ||
      entry.kind === 'reviewed-claim' ||
      entry.kind === 'narrative-reply'
    ) {
      groups.push(entry);
      continue;
    }
    const previous = groups[groups.length - 1];
    if (previous && previous.kind === entry.kind && entry.kind !== 'command') {
      previous.lines.push(entry.text);
      continue;
    }
    groups.push({ id: entry.id, kind: entry.kind, lines: [entry.text] });
  }

  return groups;
};

export function TerminalTranscript({
  controlsReady,
  inputRef,
  history,
  busy,
  recalling,
  showWelcome,
  onShowWelcome,
  handle,
  onClear,
  streamingAnswer,
  streamingStatus,
  lastAnswerMeta,
  evidenceCount,
  profileName,
  input,
  dispatchPrompt,
  advancedMode,
  onSubmit,
  onOpenEvidence,
  onOpenReplyContext,
  onStartOver,
  onCancel,
}: TerminalTranscriptProps) {
  const outputRef = useRef<HTMLDivElement>(null);
  const starters = useRef<HTMLDivElement>(null);
  const visibleHistory = advancedMode
    ? history
    : history.filter((entry) => entry.kind !== 'system');
  const groups = groupEntries(visibleHistory);
  const questions = [
    `What has ${profileName} built?`,
    'Which work demonstrates agent reliability?',
    `What kind of problems is ${profileName} best suited to solve?`,
  ];
  const citationCount = lastAnswerMeta?.chips.length ?? 0;

  const renderAnswerText = (line: string, context?: EvidenceState) =>
    line.split(/(\[evidence:[^\]]+\])/g).map((part, index) => {
      if (!/^\[evidence:[^\]]+\]$/.test(part)) return part;
      if (!context) return null;
      return (
        <button
          key={`${part}-${index}`}
          type="button"
          onClick={() => onOpenReplyContext(context)}
          title="Open question context"
          className="ml-1 cursor-pointer text-sky-200 hover:underline"
        >
          [context]
        </button>
      );
    });

  useLayoutEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    const fit = () => {
      field.style.height = 'auto';
      field.style.height = field.scrollHeight + 'px';
    };
    fit();
    // Reflow the draft when resizing the window or opening a side panel.
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (field.clientWidth === width) return;
      width = field.clientWidth;
      fit();
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, [input, inputRef]);

  useEffect(() => {
    const output = outputRef.current;
    if (!output) return;
    if (!history.length) {
      output.scrollTop = 0;
      return;
    }
    // Keep the beginning of a long answer readable, with a prompt always in reach.
    const commands = output.querySelectorAll<HTMLElement>('[data-command]');
    output.scrollTop = output.scrollHeight;
    if (busy) return;
    const start = commands[commands.length - 1];
    if (start)
      output.scrollTop = Math.min(
        output.scrollTop,
        start.offsetTop + Math.max(0, start.offsetHeight - output.clientHeight / 3)
      );
  }, [history, busy, streamingAnswer, streamingStatus]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    const field = event.currentTarget;
    const { key, ctrlKey, metaKey, shiftKey, altKey } = event;
    if (shiftKey || altKey) return;
    if ((metaKey && key === 'k') || (ctrlKey && key === 'l')) {
      event.preventDefault();
      onClear();
      return;
    }
    if (
      field.selectionStart === field.selectionEnd &&
      ctrlKey &&
      key === 'c' &&
      !window.getSelection()?.toString()
    ) {
      event.preventDefault();
      onCancel();
      return;
    }
    if (ctrlKey || metaKey) return;
    if (key === 'Enter') {
      event.preventDefault();
      field.form?.requestSubmit();
      return;
    }
    if (field.selectionStart !== field.selectionEnd) return;
    if (key === 'Tab' && field.selectionEnd === input.length) {
      const completion = completeTerminalCommand(input);
      if (completion) {
        event.preventDefault();
        dispatchPrompt({ type: 'edit', value: completion });
      }
    }
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      // Leave vertical navigation inside multi-line edits to the native textarea.
      if (
        !recalling &&
        (field.scrollHeight > field.clientHeight ||
          field.clientHeight > parseFloat(getComputedStyle(field).lineHeight)) &&
        field.selectionStart !== (key === 'ArrowUp' ? 0 : input.length)
      )
        return;
      event.preventDefault();
      dispatchPrompt({ type: key === 'ArrowUp' ? 'previous' : 'next' });
    }
  };

  const suggestions = (
    <div ref={starters} className="my-4 flex flex-col items-start">
      {questions.map((question) => (
        <button
          key={question}
          disabled={!controlsReady || busy}
          type="button"
          onClick={() => void onSubmit(question)}
          className="group flex min-h-11 cursor-pointer items-baseline gap-[1ch] py-1 text-left hover:text-white @lg/console:min-h-8"
        >
          <span aria-hidden="true" className="shrink-0 text-emerald-300">
            ask
          </span>
          <span className="group-hover:underline underline-offset-4">
            {question} <span className="text-white/50 group-hover:text-emerald-300">→</span>
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <div
      className="@container/console flex min-h-0 min-w-0 cursor-text flex-col px-4 py-4 text-sm leading-6 [overflow-wrap:anywhere] @xl:px-6 @xl:py-5"
      onClick={(event) => {
        if (
          (event.target as Element).closest('a,button,textarea') ||
          window.getSelection()?.toString()
        )
          return;
        inputRef.current?.focus();
      }}
    >
      <div
        ref={outputRef}
        className="relative min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
      >
        {showWelcome && (
          <div className="pb-4">
            <div className="mb-5 flex items-center gap-4">
              <svg
                aria-hidden="true"
                viewBox="0 0 15 7"
                className="w-[75px] shrink-0 fill-emerald-300"
                shapeRendering="crispEdges"
              >
                <path fillRule="evenodd" d="M0 0H5V1H6V2H7V5H6V6H5V7H0ZM2 1V6H4V5H5V2H4V1Z" />
                <path d="M9 0H15V1H10V6H13V4H12V3H15V7H9V6H8V1H9Z" />
              </svg>
              <div>
                <div className="flex flex-wrap gap-x-[1ch] font-bold">
                  <h1>Profile Agent</h1>
                  <span className="text-emerald-300">@{handle}</span>
                </div>
                <p className="text-white/65">Reviewed public profile</p>
              </div>
            </div>
            <h2>Ask what {profileName} has built, learned, or can support with evidence.</h2>
            <p className="text-white/65">Type a question or choose one below.</p>
            {suggestions}
            <p className="text-white/65">
              Type{' '}
              <button
                disabled={!controlsReady || busy}
                type="button"
                onClick={() => void onSubmit('help')}
                className="cursor-pointer font-bold text-emerald-300 hover:underline"
              >
                help
              </button>{' '}
              for commands.
              <span className="hidden @lg/console:inline"> ↑ ↓ history · Tab complete</span>
            </p>
          </div>
        )}
        <div role="log" aria-label="Terminal output" className="max-w-[92ch]">
          {groups.map((group) => {
            if (group.kind === 'command') {
              return (
                <p
                  data-command=""
                  key={group.id}
                  className="whitespace-pre-wrap text-white [&:not(:first-child)]:mt-4"
                >
                  <Prompt handle={handle} /> {group.lines[0]}
                </p>
              );
            }
            if (group.kind === 'system') {
              return (
                <div key={group.id} className="text-xs leading-5 text-white/65">
                  {group.lines.map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>
              );
            }
            if (group.kind === 'profile-results') {
              return (
                <section
                  key={group.id}
                  aria-label="Profile search results"
                  className="mt-2 mb-1 space-y-2.5"
                >
                  <p className="text-xs text-white/65">
                    From {profileName}’s public profile · No AI generation
                  </p>
                  {group.context.hits.slice(0, 3).map((hit) => (
                    <article key={hit.id} className="text-white/90">
                      {hit.url && /^https?:\/\//i.test(hit.url) ? (
                        <a
                          href={hit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-sky-200 underline underline-offset-4 hover:text-white"
                        >
                          {hit.title} <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <h3 className="font-semibold text-white">{hit.title}</h3>
                      )}
                      {hit.snippet !== hit.title && (
                        <p className="mt-1 text-white/85">
                          {hit.snippet.startsWith(hit.title)
                            ? hit.snippet.slice(hit.title.length).trim()
                            : hit.snippet}
                        </p>
                      )}
                    </article>
                  ))}
                </section>
              );
            }

            if (group.kind === 'reviewed-claim') {
              return (
                <figure key={group.id} className="my-2">
                  <figcaption className="text-sm text-sky-200">
                    {group.owner} · Reviewed statement
                  </figcaption>
                  <blockquote className="border-l border-sky-300/25 pl-3">
                    <p>{group.text}</p>
                  </blockquote>
                  {group.boundary ? <p className="mt-2 text-white/55">{group.boundary}</p> : null}
                </figure>
              );
            }

            return (
              <div key={group.id} className="whitespace-pre-wrap text-white/90">
                {group.kind === 'narrative-reply' ? (
                  <p>{renderAnswerText(group.text, group.context)}</p>
                ) : (
                  group.lines.map((line, index) => <p key={index}>{line}</p>)
                )}
              </div>
            );
          })}
          {busy && (
            <div>
              <p className="text-emerald-200">{streamingStatus || 'Running command…'}</p>
              {streamingAnswer && (
                <p className="whitespace-pre-wrap">
                  {renderAnswerText(normalizeTerminalNarrativeAnswer(streamingAnswer))}
                </p>
              )}
            </div>
          )}
        </div>
        {lastAnswerMeta && (
          <div className="flex flex-wrap gap-x-3 py-1 text-xs leading-6 text-white/65">
            <span>
              {lastAnswerMeta.confidence === 'local-only'
                ? 'Profile sources'
                : lastAnswerMeta.confidence
                  ? `${confidenceBadgeText(lastAnswerMeta.confidence)} evidence`
                  : 'Question context'}
            </span>
            <button
              type="button"
              onClick={onOpenEvidence}
              className="cursor-pointer text-sky-200 hover:underline"
            >
              {evidenceCount} reviewed record{evidenceCount === 1 ? '' : 's'}
              {citationCount > 0
                ? ` · ${citationCount} public link${citationCount === 1 ? '' : 's'}`
                : ''}
            </button>
          </div>
        )}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void onSubmit(input);
        }}
        className="flex shrink-0 items-start gap-[1ch] pt-1"
      >
        <Prompt handle={handle} />
        <div className="relative min-w-0 flex-1">
          <textarea
            ref={inputRef}
            disabled={!controlsReady}
            value={input}
            onChange={(event) => dispatchPrompt({ type: 'edit', value: event.target.value })}
            onKeyDown={handleKeyDown}
            rows={1}
            className="peer block max-h-24 w-full resize-none bg-transparent p-0 text-base leading-6 text-white outline-none @lg/console:text-sm @lg/console:leading-6"
            style={{ caretColor: input ? 'auto' : 'transparent' }}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-label={`Ask ${profileName}'s public profile`}
            aria-description="Enter runs a question or command. Shift+Enter adds a line. Use the arrow keys for history or type help."
          />
          {!input && (
            <span
              aria-hidden="true"
              className="terminal-cursor pointer-events-none absolute left-0 top-0.5 h-5 w-[1ch] border border-emerald-200 peer-focus:bg-emerald-200"
            />
          )}
        </div>
        {busy ? (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Stop response"
            className="cursor-pointer text-sky-200 hover:underline"
          >
            ^C Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!controlsReady || !input.trim()}
            aria-label="Send question"
            title="Run (Enter)"
            className="-mt-2 min-h-10 min-w-10 cursor-pointer text-xl leading-6 text-emerald-200 disabled:text-white/50 @lg/console:disabled:hidden"
          >
            ↵
          </button>
        )}
      </form>
      {!busy && (!showWelcome || history.length > 0) && (
        <div className="mt-2 flex shrink-0 flex-wrap gap-x-5 text-xs text-white/65">
          <button
            type="button"
            onClick={() => {
              onShowWelcome();
              window.requestAnimationFrame(() =>
                starters.current?.querySelector('button')?.focus()
              );
            }}
            className="min-h-8 cursor-pointer hover:text-emerald-200"
          >
            Ask another question
          </button>
          <button
            type="button"
            onClick={onStartOver}
            className="min-h-8 cursor-pointer hover:text-emerald-200"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
