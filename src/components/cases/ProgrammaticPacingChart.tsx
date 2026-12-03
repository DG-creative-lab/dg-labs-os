import { fictionalPacing } from '../../services/programmaticExhibit';
export default function ProgrammaticPacingChart({ id }: { id: string }) {
  const x = (day: number) => 56 + ((day - 1) / 6) * 574;
  const y = (percent: number) => 202 - percent * 1.55;
  const points = (field: 'plan' | 'actual') =>
    fictionalPacing.map((point) => `${x(point.day)},${y(point[field])}`).join(' ');
  return (
    <figure className="pacing-figure">
      <svg viewBox="0 0 760 260" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
        <title id={`${id}-title`}>Fictional campaign pacing: plan versus actual</title>
        <desc id={`${id}-desc`}>
          At day seven of a ten-day fictional campaign, planned spend is 70 percent of total
          campaign budget and actual spend is 42 percent. A gap of 28 percentage points is a reason
          to investigate, not a diagnosis.
        </desc>
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line x1="56" x2="630" y1={y(tick)} y2={y(tick)} className="pacing-grid" />
            <text x="38" y={y(tick) + 4} textAnchor="end" className="pacing-axis">
              {tick}
            </text>
          </g>
        ))}
        <text x="56" y="24" className="pacing-axis">
          % OF TOTAL CAMPAIGN BUDGET
        </text>
        <g className="pacing-lines">
          <polyline points={points('plan')} className="pacing-plan" />
          <polyline points={points('actual')} className="pacing-actual" />
          <circle cx="630" cy={y(70)} r="5" className="pacing-plan-point" />
          <circle cx="630" cy={y(42)} r="6" className="pacing-actual-point" />
        </g>
        <text x="645" y={y(70) - 8} className="pacing-plan-label">
          70%
        </text>
        <text x="645" y={y(42) + 19} className="pacing-actual-label">
          42%
        </text>
        <path d={`M 662 ${y(70)} H 671 V ${y(42)} H 662`} className="pacing-gap" />
        <text x="685" y={(y(70) + y(42)) / 2 + 5} className="pacing-gap-label">
          28 pp
        </text>
        {[1, 4, 7].map((day) => (
          <text key={day} x={x(day)} y="229" textAnchor="middle" className="pacing-axis">
            Day {day}
          </text>
        ))}
      </svg>
      <figcaption>
        <span>
          <i className="pacing-key is-plan" />
          Plan
        </span>
        <span>
          <i className="pacing-key is-actual" />
          Actual
        </span>
        <span>Fictional data</span>
      </figcaption>
    </figure>
  );
}
