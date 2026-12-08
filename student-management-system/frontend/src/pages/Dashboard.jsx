import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard.jsx';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import { GradeBadge, ProgressBar, StatusPill } from '../components/Badges.jsx';
import { EmptyState, ErrorState, SectionLoader } from '../components/Feedback.jsx';
import studentService from '../services/studentService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, formatPercent, gradeFor, gradeTone } from '../utils/format';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStats(await studentService.stats());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const maxGradeCount = stats ? Math.max(1, ...stats.gradeDistribution.map((g) => g.count)) : 1;

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="page-sub">Here’s what’s happening with your students today.</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={load} disabled={loading}>
            <Icon name="refresh" size={17} />
            Refresh
          </button>
          <Link to="/students/new" className="btn btn-primary">
            <Icon name="userPlus" size={18} />
            Register student
          </Link>
        </div>
      </div>

      {loading && !stats && <SectionLoader text="Loading dashboard…" />}
      {error && <ErrorState message={error} onRetry={load} />}

      {stats && (
        <>
          <div className="stats-grid">
            <StatCard icon="users" label="Total students" value={stats.totalStudents} hint="All registered records" />
            <StatCard
              icon="userCheck"
              label="Active students"
              value={stats.activeStudents}
              hint={`${stats.inactiveStudents} inactive`}
              accent="green"
            />
            <StatCard
              icon="percent"
              label="Average score"
              value={formatPercent(stats.averagePercentage)}
              hint={`Highest ${formatPercent(stats.highestPercentage)}`}
              accent="blue"
            />
            <StatCard
              icon="award"
              label="Pass rate"
              value={stats.passRate === null ? '—' : `${stats.passRate}%`}
              hint="All subjects ≥ 40"
              accent="amber"
            />
          </div>

          {stats.totalStudents === 0 ? (
            <div className="card">
              <EmptyState
                icon="graduation"
                title="No students yet"
                message="Register your first student to see analytics, grades and top performers here."
                actionLabel="Register student"
                actionTo="/students/new"
              />
            </div>
          ) : (
            <div className="dash-grid">
              {/* Grade distribution */}
              <section className="card">
                <header className="card-head">
                  <div>
                    <h3>Grade distribution</h3>
                    <p>Students by overall percentage</p>
                  </div>
                </header>
                <div className="bar-chart">
                  {stats.gradeDistribution.map((g) => (
                    <div className="bar-col" key={g.grade}>
                      <span className="bar-value">{g.count}</span>
                      <div className="bar-track">
                        <div
                          className={`bar-fill tone-${gradeTone(g.grade)}`}
                          style={{ height: `${(g.count / maxGradeCount) * 100}%` }}
                        />
                      </div>
                      <span className="bar-label">{g.grade}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Top performers */}
              <section className="card">
                <header className="card-head">
                  <div>
                    <h3>Top performers</h3>
                    <p>Highest overall percentage</p>
                  </div>
                  <Icon name="trending" size={20} className="muted" />
                </header>
                {stats.topPerformers.length === 0 ? (
                  <p className="muted">No marks recorded yet.</p>
                ) : (
                  <ol className="rank-list">
                    {stats.topPerformers.map((s, i) => (
                      <li key={s._id}>
                        <Link to={`/students/${s._id}`}>
                          <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                          <Avatar name={s.name} size={34} />
                          <span className="rank-text">
                            <strong>{s.name}</strong>
                            <small className="mono">{s.rollNumber}</small>
                          </span>
                          <span className="rank-score">
                            {formatPercent(s.percentage)}
                            <GradeBadge grade={gradeFor(s.percentage)} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              {/* Subject averages */}
              <section className="card">
                <header className="card-head">
                  <div>
                    <h3>Subject averages</h3>
                    <p>Mean marks across all students</p>
                  </div>
                </header>
                {stats.subjectAverages.length === 0 ? (
                  <p className="muted">No subjects recorded yet.</p>
                ) : (
                  <ul className="hbar-list">
                    {stats.subjectAverages.map((s) => (
                      <li key={s.subject}>
                        <div className="hbar-top">
                          <span>{s.subject}</span>
                          <strong>{s.average}</strong>
                        </div>
                        <ProgressBar value={s.average} tone={gradeTone(gradeFor(s.average))} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Recent students */}
              <section className="card span-3">
                <header className="card-head">
                  <div>
                    <h3>Recently added</h3>
                    <p>Latest student registrations</p>
                  </div>
                  <Link to="/students" className="btn btn-ghost btn-sm">
                    View all
                    <Icon name="chevronRight" size={16} />
                  </Link>
                </header>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Roll no.</th>
                        <th className="hide-sm">Course</th>
                        <th>Score</th>
                        <th className="hide-sm">Enrolled</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentStudents.map((s) => (
                        <tr key={s._id} className="row-link" onClick={() => navigate(`/students/${s._id}`)}>
                          <td>
                            <div className="cell-student">
                              <Avatar name={s.name} size={34} />
                              <span>
                                <strong>{s.name}</strong>
                                <small>{s.email}</small>
                              </span>
                            </div>
                          </td>
                          <td className="mono">{s.rollNumber}</td>
                          <td className="hide-sm">{s.course}</td>
                          <td>
                            <div className="score-cell">
                              <span>{formatPercent(s.percentage)}</span>
                              <GradeBadge grade={s.grade} />
                            </div>
                          </td>
                          <td className="hide-sm">{formatDate(s.enrollmentDate)}</td>
                          <td>
                            <StatusPill active={s.isActive} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </>
  );
}
