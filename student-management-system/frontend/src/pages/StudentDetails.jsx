import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { GradeBadge, ProgressBar, StatusPill } from '../components/Badges.jsx';
import { ErrorState, SectionLoader, Spinner } from '../components/Feedback.jsx';
import studentService from '../services/studentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';
import { PASS_MARK, formatDate, formatDateTime, formatPercent, gradeFor, gradeTone } from '../utils/format';

function InfoItem({ icon, label, value, mono }) {
  return (
    <div className="info-item">
      <span className="info-icon">
        <Icon name={icon} size={17} />
      </span>
      <div>
        <span className="info-label">{label}</span>
        <span className={`info-value ${mono ? 'mono' : ''}`}>{value || '—'}</span>
      </div>
    </div>
  );
}

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStudent(await studentService.get(id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Partial update with PATCH
  const toggleStatus = async () => {
    setToggling(true);
    try {
      const res = await studentService.patch(id, { isActive: !student.isActive });
      setStudent((s) => ({ ...res.data, createdBy: s.createdBy }));
      toast.success(`Marked as ${res.data.isActive ? 'active' : 'inactive'}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await studentService.remove(id);
      toast.success(res.message || 'Student deleted');
      navigate('/students', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete student'));
      setDeleting(false);
    }
  };

  if (loading) return <SectionLoader text="Loading student…" />;
  if (error) {
    return (
      <>
        <Link to="/students" className="back-link">
          <Icon name="arrowLeft" size={16} />
          Back to students
        </Link>
        <ErrorState message={error} onRetry={load} />
      </>
    );
  }
  if (!student) return null;

  const subjects = student.subjects || [];

  return (
    <>
      <Link to="/students" className="back-link">
        <Icon name="arrowLeft" size={16} />
        Back to students
      </Link>

      {/* ---------- Profile header ---------- */}
      <section className="card profile-hero">
        <div className="profile-main">
          <Avatar name={student.name} size={76} />
          <div>
            <div className="profile-title">
              <h1>{student.name}</h1>
              <StatusPill active={student.isActive} />
            </div>
            <p className="profile-meta">
              <span className="mono">{student.rollNumber}</span>
              <span className="sep">•</span>
              {student.course}
              <span className="sep">•</span>
              Semester {student.semester}
            </p>
          </div>
        </div>
        <div className="profile-actions">
          <button className="btn btn-secondary" onClick={toggleStatus} disabled={toggling}>
            {toggling ? <Spinner size="sm" /> : <Icon name="power" size={17} />}
            Mark {student.isActive ? 'inactive' : 'active'}
          </button>
          <Link to={`/students/${id}/edit`} className="btn btn-primary">
            <Icon name="edit" size={17} />
            Edit
          </Link>
          <button className="btn btn-danger-ghost" onClick={() => setConfirmOpen(true)}>
            <Icon name="trash" size={17} />
            Delete
          </button>
        </div>
      </section>

      {/* ---------- Summary ---------- */}
      <div className="summary-strip">
        <div className="summary-tile">
          <span>Total marks</span>
          <strong>
            {student.totalMarks}
            <small> / {student.maxMarks}</small>
          </strong>
        </div>
        <div className="summary-tile">
          <span>Percentage</span>
          <strong>{formatPercent(student.percentage)}</strong>
        </div>
        <div className="summary-tile">
          <span>Grade</span>
          <GradeBadge grade={student.grade} />
        </div>
        <div className="summary-tile">
          <span>Result</span>
          <strong className={`result-${String(student.result).toLowerCase().replace('/', '')}`}>{student.result}</strong>
        </div>
      </div>

      <div className="details-grid">
        {/* ---------- Marks ---------- */}
        <section className="card">
          <header className="card-head">
            <div>
              <h3>Marks &amp; academic performance</h3>
              <p>
                {subjects.length} subject{subjects.length === 1 ? '' : 's'} · pass mark {PASS_MARK}
              </p>
            </div>
          </header>
          {subjects.length === 0 ? (
            <div className="muted subject-empty">
              No marks recorded. <Link to={`/students/${id}/edit`}>Add subjects</Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table marks-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th className="hide-sm">Progress</th>
                    <th>Grade</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s) => {
                    const g = gradeFor(s.marks);
                    return (
                      <tr key={s.name}>
                        <td>
                          <strong>{s.name}</strong>
                        </td>
                        <td>
                          <span className="mono">{s.marks}</span>
                          <span className="muted"> / 100</span>
                        </td>
                        <td className="hide-sm" style={{ minWidth: 140 }}>
                          <ProgressBar value={s.marks} tone={gradeTone(g)} />
                        </td>
                        <td>
                          <GradeBadge grade={g} />
                        </td>
                        <td>
                          <span className={s.marks >= PASS_MARK ? 'result-pass' : 'result-fail'}>
                            {s.marks >= PASS_MARK ? 'Pass' : 'Fail'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ---------- Info ---------- */}
        <section className="card">
          <header className="card-head">
            <div>
              <h3>Student information</h3>
              <p>Contact & enrollment</p>
            </div>
          </header>
          <div className="info-list">
            <InfoItem icon="mail" label="Email" value={student.email} />
            <InfoItem icon="phone" label="Phone" value={student.phone} />
            <InfoItem icon="hash" label="Roll number" value={student.rollNumber} mono />
            <InfoItem icon="graduation" label="Course" value={student.course} />
            <InfoItem icon="layers" label="Semester" value={`Semester ${student.semester}`} />
            <InfoItem icon="calendar" label="Enrollment date" value={formatDate(student.enrollmentDate)} />
          </div>
          <div className="timestamps">
            <p>
              <Icon name="clock" size={14} /> Created {formatDateTime(student.createdAt)}
              {student.createdBy?.name ? ` by ${student.createdBy.name}` : ''}
            </p>
            <p>
              <Icon name="refresh" size={14} /> Updated {formatDateTime(student.updatedAt)}
            </p>
          </div>
        </section>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete student?"
        message={`This will permanently remove ${student.name} (${student.rollNumber}) and all their marks. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
