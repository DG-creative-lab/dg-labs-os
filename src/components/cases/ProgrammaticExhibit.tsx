import { useEffect, useReducer, useRef, useState } from 'react';
import {
  fictionalChange,
  initialExhibitState,
  programmaticExhibitReducer,
} from '../../services/programmaticExhibit';
import ProgrammaticPacingChart from './ProgrammaticPacingChart';

const beats = [
  {
    name: 'See the signal',
    title: 'A gap worth investigating.',
    caption:
      'Imagine a campaign spending more slowly than planned. The gap is a reason to investigate, not a diagnosis.',
  },
  {
    name: 'Check the playbook',
    title: 'The signal meets the rules.',
    caption:
      'The agent can proactively surface a candidate action by joining report evidence, client policy and playbooks. £150 falls outside this rule.',
  },
  {
    name: 'Review the change',
    title: 'The next move is exact.',
    caption:
      'The trader approves the exact preview. Runtime policies and tool hooks check approval; the backend independently enforces target access.',
  },
] as const;

export default function ProgrammaticExhibit({
  initialLayout = 'reading',
}: {
  initialLayout?: 'reading' | 'scene';
}) {
  const [state, dispatch] = useReducer(programmaticExhibitReducer, initialExhibitState);
  const [beat, setBeat] = useState(0);
  const [ready, setReady] = useState(false);
  const sceneLayout = ready || initialLayout === 'scene';
  const change = state.preview ?? fictionalChange;
  const exactSummary = `${change.target}, ${change.field}, ${change.currency} £${change.before} to £${change.after}, under ${change.ruleVersion}. Total campaign budget unchanged.`;
  const heading = useRef<HTMLHeadingElement>(null);
  const previewControl = useRef<HTMLButtonElement>(null);
  const approveControl = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const previous = useRef({ phase: state.phase, beat });
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const prior = previous.current;
    if (prior.phase !== state.phase) {
      if (state.phase === 'previewed') approveControl.current?.focus({ preventScroll: true });
      else if (state.phase === 'approved') result.current?.focus({ preventScroll: true });
      else heading.current?.focus({ preventScroll: true });
    } else if (prior.beat !== beat) heading.current?.focus({ preventScroll: true });
    previous.current = { phase: state.phase, beat };
  }, [beat, state.phase]);
  const prepare = () => {
    dispatch({ type: 'PREVIEW', change: fictionalChange });
    setBeat(2);
  };
  const reset = () => {
    dispatch({ type: 'RESET' });
    setBeat(0);
  };

  return (
    <section
      className={`programmatic-exhibit ${ready ? 'is-live' : sceneLayout ? 'is-pending' : 'is-static'} beat-${beat + 1} phase-${state.phase}`}
      data-phase={state.phase}
      data-beat={beat + 1}
      aria-label="One campaign decision"
    >
      <div className="scene-heading">
        <p className="case-kicker">Fictional scenario / {String(beat + 1).padStart(2, '0')}</p>
        <h2 ref={heading} tabIndex={-1}>
          {beats[beat].title}
        </h2>
      </div>
      <div className="case-canvas">
        <div className="scene-plot" aria-hidden={sceneLayout && beat !== 0 ? true : undefined}>
          <ProgrammaticPacingChart id="case-pacing" />
          <p className="scene-gap">
            <strong>28 percentage points behind plan</strong>
            <span>Day 7 · 70% planned / 42% spent</span>
          </p>
        </div>
        <section
          className="scene-playbook"
          aria-label="Fictional client playbook"
          aria-hidden={sceneLayout && beat === 0 ? true : undefined}
          inert={sceneLayout && beat === 0 ? true : undefined}
        >
          <p className="case-kicker">02 / Client playbook · fictional v1</p>
          <h3>Permission narrows the response.</h3>
          <p className="playbook-summary">
            Daily cap: +20% maximum.
            <br /> Campaign budget: unchanged.
          </p>
          <div className="playbook-details">
            <p>Trader approval of the exact change required.</p>
            <div className="response-ruled-out">
              <span aria-hidden="true">×</span>
              <p>
                <s>£100 → £150</s>
                <strong>Ruled out · exceeds +20%</strong>
              </p>
            </div>
            <div className="response-permitted">
              <span aria-hidden="true">↳</span>
              <p>
                £100 → £120<strong>Within this rule · trader judgement still required</strong>
              </p>
            </div>
          </div>
        </section>
        <section
          className="scene-change"
          aria-label="Exact illustrative change"
          aria-hidden={sceneLayout && beat !== 2 ? true : undefined}
          inert={sceneLayout && beat !== 2 ? true : undefined}
        >
          <p className="case-kicker">03 / Exact preview · {change.target}</p>
          <p className="change-field">
            Fictional line item / {change.field} · {change.currency}
          </p>
          <div className="change-diff">
            <div>
              <span>Before</span>
              <strong>£{change.before}</strong>
            </div>
            <span aria-hidden="true">→</span>
            <div>
              <span>After</span>
              <strong>£{change.after}</strong>
            </div>
          </div>
          <p className="change-unchanged">
            Per day · Campaign budget unchanged · {change.ruleVersion}
          </p>
          <div className="exhibit-controls">
            <span id="case-exact-summary" className="sr-only">
              {exactSummary}
            </span>
            {state.phase === 'locked' ? (
              <button
                type="button"
                ref={previewControl}
                aria-describedby="case-exact-summary"
                disabled={!ready}
                onClick={prepare}
              >
                Prepare demo preview
              </button>
            ) : null}
            <button
              type="button"
              ref={approveControl}
              aria-describedby="case-exact-summary"
              disabled={!ready || state.phase !== 'previewed'}
              onClick={() => dispatch({ type: 'APPROVE', change })}
            >
              Approve in demo
            </button>
          </div>
          <div
            ref={result}
            tabIndex={-1}
            className="exhibit-status"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {state.phase === 'approved' ? (
              <>
                <strong>Simulated outcome · Exact preview approved</strong>
                <p>No campaign was changed. No account is connected.</p>
              </>
            ) : state.phase === 'previewed' ? (
              <>
                <strong>Write locked · Awaiting your approval</strong>
                <p>Only the exact target, values, and rule shown can be approved.</p>
              </>
            ) : (
              <>
                <strong>Locked · No approval</strong>
                <p>Prepare the exact preview to enable demo approval.</p>
              </>
            )}
          </div>
        </section>
      </div>
      <p className="scene-caption" aria-live="polite">
        {beats[beat].caption}
      </p>
      <div className="scene-navigation">
        <div role="group" aria-label="Case story beats" className="beat-selector">
          {beats.map((item, index) => (
            <button
              key={item.name}
              type="button"
              disabled={!ready}
              aria-pressed={beat === index}
              onClick={() => setBeat(index)}
              aria-label={`${index + 1}. ${item.name}`}
            >
              <span className="beat-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="beat-name">{item.name}</span>
            </button>
          ))}
        </div>
        {beat === 0 ? (
          <button type="button" className="scene-next" disabled={!ready} onClick={() => setBeat(1)}>
            Check the playbook <span aria-hidden="true">→</span>
          </button>
        ) : beat === 1 ? (
          <button type="button" className="scene-next" disabled={!ready} onClick={prepare}>
            {state.phase === 'approved'
              ? 'Return to the approved preview'
              : 'Prepare exact preview'}{' '}
            <span aria-hidden="true">→</span>
          </button>
        ) : (
          <button type="button" className="scene-next" disabled={!ready} onClick={reset}>
            Reset scene <span aria-hidden="true">↺</span>
          </button>
        )}
      </div>
      <p className="scene-disclaimer">
        Original DG-OS illustration · Fictional data and rules · No account connected
      </p>
      {!sceneLayout ? (
        <div className="scene-static-reading">
          <h3>Read the three beats</h3>
          <p>
            <strong>1. See the signal.</strong> Actual spend is 42% of total campaign budget against
            a 70% plan at day seven. The 28-point gap does not establish its cause.
          </p>
          <p>
            <strong>2. Check the playbook.</strong> The agent joins report evidence with client
            policy and playbooks to surface a candidate response. This fictional rule permits a
            daily cap increase of up to 20% within an unchanged total campaign budget, with exact
            trader approval. £150 is ruled out. £120 is a candidate, subject to the trader judging
            whether a cap change addresses the problem.
          </p>
          <p>
            <strong>3. Review the change.</strong> The fixed example is DEMO-LI-014, daily spend cap
            GBP £100 → £120 under fictional-playbook-v1. Approval stays locked without JavaScript.
            The outcome can only be simulated.
          </p>
        </div>
      ) : null}
    </section>
  );
}
