import { useEffect, useReducer, useRef, useState } from 'react';
import {
  describeFoundryLayout,
  foundryExhibitReducer,
  initialFoundryState,
  type FoundryConfig,
  type FoundryPrediction,
} from '../../services/foundryExhibit';

const predictions = [
  ['more', 'More rows will help'],
  ['tradeoff', 'There may be a trade-off'],
  ['unsure', 'I’m not sure'],
] as const;
const queue = [
  ['LF-01', 'Update invoice', 'Normal'],
  ['LF-02', 'Payments unavailable', 'Urgent'],
  ['LF-03', 'Change notifications', 'Normal'],
  ['LF-04', 'Confirm address', 'Normal'],
  ['LF-05', 'Cannot sign in', 'High'],
  ['LF-06', 'Monthly statement', 'Normal'],
  ['LF-07', 'Export job failed', 'Urgent'],
] as const;

export default function FoundryExhibit({ prefix }: { prefix: string }) {
  const [state, dispatch] = useReducer(foundryExhibitReducer, initialFoundryState);
  const [live, setLive] = useState(false);
  const [prediction, setPrediction] = useState<FoundryPrediction | null>(null);
  const [draft, setDraft] = useState('');
  const firstChoice = useRef<HTMLSelectElement>(null);
  const densityControl = useRef<HTMLButtonElement>(null);
  const reflectionControl = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const previousPhase = useRef(state.phase);
  useEffect(() => setLive(true), []);
  useEffect(() => {
    if (previousPhase.current === state.phase) return;
    if (state.phase === 'explore' && previousPhase.current === 'predict')
      densityControl.current?.focus();
    if (state.phase === 'observed') reflectionControl.current?.focus();
    if (state.phase === 'reflected') result.current?.focus();
    if (state.phase === 'predict') firstChoice.current?.focus();
    previousPhase.current = state.phase;
  }, [state.phase]);
  const layout = describeFoundryLayout(state.config);
  const configure = (config: FoundryConfig) => {
    if (config.density !== state.config.density || config.hierarchy !== state.config.hierarchy) {
      dispatch({ type: 'CONFIGURE', config });
      setDraft('');
    }
  };
  const reset = () => {
    dispatch({ type: 'RESET' });
    setPrediction(null);
    setDraft('');
  };
  return (
    <section
      className="foundry-exhibit"
      data-phase={state.phase}
      data-ready={live}
      aria-label="Interactive learning example"
    >
      <div className="foundry-exhibit-heading">
        <h2>More on screen. Easier to use?</h2>
        <span>Illustrative model</span>
      </div>
      <p className="foundry-exhibit-intro">A model of layout properties, not human performance.</p>
      <div
        className="foundry-model"
        data-density={state.config.density}
        data-hierarchy={state.config.hierarchy}
      >
        <table>
          <caption>Fictional support queue</caption>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Task</th>
              <th scope="col">Priority</th>
            </tr>
          </thead>
          <tbody>
            {queue.slice(0, layout.rows).map(([id, task, priority]) => (
              <tr key={id} data-priority={priority}>
                <th scope="row">{id}</th>
                <td>{task}</td>
                <td>{priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="foundry-layout-readout">
        <strong>{layout.rows} visible rows</strong>
        <span>{layout.emphasis}</span>
      </p>
      {state.phase === 'predict' ? (
        <div className="foundry-prediction">
          <label htmlFor={`${prefix}-prediction`}>
            01 / Predict: what will a denser layout change?
          </label>
          <div className="foundry-prediction-row">
            <select
              ref={firstChoice}
              id={`${prefix}-prediction`}
              name="prediction"
              disabled={!live}
              value={prediction ?? ''}
              onChange={(event) =>
                setPrediction((event.target.value || null) as FoundryPrediction | null)
              }
            >
              <option value="">Choose your prediction</option>
              {predictions.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="foundry-action"
              disabled={!live || !prediction}
              onClick={() => prediction && dispatch({ type: 'PREDICT', prediction })}
            >
              Record prediction
            </button>
          </div>
        </div>
      ) : (
        <div className="foundry-exploration">
          <p className="foundry-recorded-prediction">
            Your prediction: {predictions.find(([key]) => key === state.prediction)?.[1]}
          </p>
          <div className="foundry-model-controls">
            <fieldset>
              <legend>02 / Change row spacing</legend>
              <button
                ref={densityControl}
                type="button"
                aria-pressed={state.config.density === 'comfortable'}
                onClick={() => configure({ ...state.config, density: 'comfortable' })}
              >
                Comfortable
              </button>
              <button
                type="button"
                aria-pressed={state.config.density === 'compact'}
                onClick={() => configure({ ...state.config, density: 'compact' })}
              >
                Compact
              </button>
            </fieldset>
            <fieldset>
              <legend>Change visual hierarchy</legend>
              <button
                type="button"
                aria-pressed={state.config.hierarchy === 'flat'}
                onClick={() => configure({ ...state.config, hierarchy: 'flat' })}
              >
                Flat
              </button>
              <button
                type="button"
                aria-pressed={state.config.hierarchy === 'clear'}
                onClick={() => configure({ ...state.config, hierarchy: 'clear' })}
              >
                Clear priority
              </button>
            </fieldset>
          </div>
          <button
            type="button"
            className="foundry-action"
            disabled={state.phase !== 'explore'}
            onClick={() => dispatch({ type: 'OBSERVE' })}
          >
            Record observation
          </button>
          {state.observation && (
            <div className="foundry-observation">
              <p>
                <strong>Recorded observation:</strong> {state.observation.rows} visible rows.{' '}
                {state.observation.emphasis}.
              </p>
              <p>These properties describe the layout, not how quickly a person would work.</p>
            </div>
          )}
          {state.phase === 'observed' && (
            <div className="foundry-reflection">
              <label htmlFor={`${prefix}-reflection`}>
                03 / Reflect: what changed, and what would you test in another interface?
              </label>
              <textarea
                ref={reflectionControl}
                id={`${prefix}-reflection`}
                name="reflection"
                rows={3}
                maxLength={600}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                aria-describedby={`${prefix}-privacy`}
              />
              <p id={`${prefix}-privacy`}>
                Kept only in this example until reset, close or reload. Nothing is sent or saved.
              </p>
              <button
                type="button"
                className="foundry-action"
                disabled={!draft.trim()}
                onClick={() => dispatch({ type: 'REFLECT', text: draft })}
              >
                Record reflection
              </button>
            </div>
          )}
          {state.reflection && (
            <blockquote className="foundry-reflection-record">
              <p>{state.reflection}</p>
            </blockquote>
          )}
        </div>
      )}
      <div className="foundry-exhibit-footer">
        <p ref={result} tabIndex={-1} role="status">
          {state.phase === 'predict'
            ? 'Prediction, observation and reflection are separate.'
            : state.phase === 'explore'
              ? 'Explore the layout, then record a fresh observation.'
              : state.phase === 'observed'
                ? 'Observation recorded. Add your reflection.'
                : 'Reflection recorded for this example. This is not a mastery score.'}
        </p>
        {state.phase !== 'predict' && (
          <button type="button" className="foundry-reset" onClick={reset}>
            Reset example
          </button>
        )}
      </div>
    </section>
  );
}
