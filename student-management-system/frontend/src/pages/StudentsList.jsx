import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { GradeBadge, ProgressBar, StatusPill } from '../components/Badges.jsx';
import { EmptyState, ErrorState, SectionLoader, Spinner } from '../components/Feedback.jsx';
import studentService from '../services/studentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';
import { formatPercent, gradeTone } from '../utils/format';

const SORTS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: 'name', label: 'Name A → Z' },
  { value: '-name', label: 'Name Z → A' },
  { value: 'rollNumber', label: 'Roll number' },
  { value: '-enrollmentDate', label: 'Recently enrolled' },
];

export default function StudentsList() {
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const search = params.get('search') || '';
  const status = params.get('status') || 'all';
  const sort = params.get('sort') || '-createdAt';
  const limit = parseInt(params.get('limit'), 10) || 10;

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  /** Update one or more URL query params (resets page unless set). */
  const updateParams = useCallback(
    (changes) => {
      const next = new URLSearchParams(params);
      Object.entries(changes).forEach(([k, v]) => {
        if (v === '' || v === null || v === undefined) next.delete(k);
        else next.set(k, String(v));
      });
      if (!('page' in changes)) next.delete('page');
      setParams(next, { replace: true });
    },
    [params, setParams]
  );

  // Keep the input in sync when search changes via the top bar
  useEffect(() => setSearchInput(search), [search]);

  // Debounced search-as-you-type
  useEffect(() => {
    if (searchInput.trim() === search) return undefined;
    const t = setTimeout(() => updateParams({ search: searchInput.trim() }), 400);
    return () => clearTimeout(t);
  }, [searchInput, search, updateParams]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentService.list({ page, limit, search: search || undefined, status, sort });
      // If the current page became empty (e.g. after deleting), go back one page
      if (res.data.length === 0 && page > 1) {
        updateParams({ page: page - 1 });
        return;
      }
      setResult(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search, status, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await studentService.remove(toDelete._id);
      toast.success(res.message || 'Student deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete student'));
    } finally {
      setDeleting(false);
    }
  };

  const toggleStatus = async (student) => {
    setTogglingId(student._id);
    try {
      const res = await studentService.patch(student._id, { isActive: !student.isActive });
      setResult((r) => ({ ...r, data: r.data.map((s) => (s._id === student._id ? res.data : s)) }));
      toast.success(`${student.name} marked as ${res.data.isActive ? 'active' : 'inactive'}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update status'));
    } finally {
      setTogglingId(null);
    }
  };

  const { data: students, pagination } = result;
  const hasFilters = Boolean(search) || status !== 'all';

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Records</p>
          <h1>Students</h1>
          <p className="page-sub">
            {pagination ? `${pagination.total} student${pagination.total === 1 ? '' : 's'} found` : 'Browse and manage all students'}
          </p>
        </div>
        <div className="header-actions">
          <Link to="/students/new" className="btn btn-primary">
            <Icon name="userPlus" size={18} />
            Register student
          </Link>
        </div>
      </div>

      <section className="card table-card">
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={18} />
            <input
              type="search"
              placeholder="Search by name, roll number or email…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search students"
            />
            {loading && search && <Spinner size="sm" />}
          </div>
          <div className="toolbar-filters">
            <div className="segmented" role="tablist" aria-label="Filter by status">
              {['all', 'active', 'inactive'].map((s) => (
                <button
                  key={s}
                  role="tab"
                  aria-selected={status === s}
                  className={status === s ? 'active' : ''}
                  onClick={() => updateParams({ status: s === 'all' ? '' : s })}
                >
                  {s[0].toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            <select
              className="select-sm"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              aria-label="Sort students"
            >
              {SORTS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <select
              className="select-sm"
              value={limit}
              onChange={(e) => updateParams({ limit: e.target.value })}
              aria-label="Rows per page"
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading && students.length === 0 ? (
          <SectionLoader text="Loading students…" />
        ) : students.length === 0 ? (
          hasFilters ? (
            <EmptyState icon="search" title="No matching students" message="Try a different name or clear the filters." />
          ) : (
            <EmptyState
              title="No students registered"
              message="Add your first student to get started."
              actionLabel="Register student"
              actionTo="/students/new"
            />
          )
        ) : (
          <>
            <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th className="hide-sm">Roll no.</th>
                    <th className="hide-md">Course</th>
                    <th className="hide-sm">Performance</th>
                    <th>Grade</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <Link to={`/students/${s._id}`} className="cell-student">
                          <Avatar name={s.name} size={36} />
                          <span>
                            <strong>{s.name}</strong>
                            <small>{s.email}</small>
                          </span>
                        </Link>
                      </td>
                      <td className="mono hide-sm">{s.rollNumber}</td>
                      <td className="hide-md">
                        <span className="cell-course">
                          {s.course}
                          <small>Semester {s.semester}</small>
                        </span>
                      </td>
                      <td className="hide-sm">
                        <div className="perf-cell">
                          <span>{formatPercent(s.percentage)}</span>
                          <ProgressBar value={s.percentage} tone={gradeTone(s.grade)} />
                        </div>
                      </td>
                      <td>
                        <GradeBadge grade={s.grade} />
                      </td>
                      <td>
                        <StatusPill
                          active={s.isActive}
                          onClick={() => toggleStatus(s)}
                          disabled={togglingId === s._id}
                        />
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn" onClick={() => navigate(`/students/${s._id}`)} aria-label={`View ${s.name}`} title="View">
                            <Icon name="eye" size={18} />
                          </button>
                          <button className="icon-btn" onClick={() => navigate(`/students/${s._id}/edit`)} aria-label={`Edit ${s.name}`} title="Edit">
                            <Icon name="edit" size={18} />
                          </button>
                          <button className="icon-btn danger" onClick={() => setToDelete(s)} aria-label={`Delete ${s.name}`} title="Delete">
                            <Icon name="trash" size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(p) => updateParams({ page: p })} />
          </>
        )}
      </section>

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete student?"
        message={toDelete ? `This will permanently remove ${toDelete.name} (${toDelete.rollNumber}) and all their marks. This cannot be undone.` : ''}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
