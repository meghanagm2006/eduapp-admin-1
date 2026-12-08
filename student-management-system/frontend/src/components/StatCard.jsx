import Icon from './Icon.jsx';

export default function StatCard({ icon, label, value, hint, accent = 'teal' }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <div className="stat-icon">
        <Icon name={icon} size={22} />
      </div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </div>
  );
}
