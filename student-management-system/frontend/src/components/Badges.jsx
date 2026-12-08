import { gradeTone } from '../utils/format';

export function GradeBadge({ grade }) {
  return <span className={`grade-badge tone-${gradeTone(grade)}`}>{grade || 'N/A'}</span>;
}

export function StatusPill({ active, onClick, disabled }) {
  const label = active ? 'Active' : 'Inactive';
  if (onClick) {
    return (
      <button
        type="button"
        className={`status-pill ${active ? 'active' : 'inactive'} clickable`}
        onClick={onClick}
        disabled={disabled}
        title={`Click to mark as ${active ? 'inactive' : 'active'}`}
      >
        <span className="dot" />
        {label}
      </button>
    );
  }
  return (
    <span className={`status-pill ${active ? 'active' : 'inactive'}`}>
      <span className="dot" />
      {label}
    </span>
  );
}

export function ProgressBar({ value, tone }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="progress" aria-hidden="true">
      <div className={`progress-fill tone-${tone || 'good'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
