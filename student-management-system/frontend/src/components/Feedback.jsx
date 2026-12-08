import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export function Spinner({ size = 'md', label }) {
  return (
    <span className={`spinner spinner-${size}`} role="status" aria-label={label || 'Loading'} />
  );
}

export function FullPageLoader() {
  return (
    <div className="full-loader">
      <Spinner size="lg" />
      <p>Loading EduTrack…</p>
    </div>
  );
}

export function SectionLoader({ text = 'Loading…' }) {
  return (
    <div className="section-loader">
      <Spinner />
      <span>{text}</span>
    </div>
  );
}

export function EmptyState({ icon = 'users', title, message, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} size={28} />
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary">
          <Icon name="plus" size={18} />
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty-state error">
      <div className="empty-icon">
        <Icon name="alert" size={28} />
      </div>
      <h3>Couldn’t load data</h3>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          <Icon name="refresh" size={18} />
          Try again
        </button>
      )}
    </div>
  );
}
