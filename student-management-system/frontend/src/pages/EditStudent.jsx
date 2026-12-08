import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorState, SectionLoader } from '../components/Feedback.jsx';
import studentService from '../services/studentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  // Full update with PUT
  const handleSubmit = async (payload) => {
    try {
      const res = await studentService.update(id, payload);
      toast.success(`${res.data.name}'s record was updated`);
      navigate(`/students/${id}`);
      return null;
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update student'));
      return getFieldErrors(err);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Link to={`/students/${id}`} className="back-link">
            <Icon name="arrowLeft" size={16} />
            Back to profile
          </Link>
          <h1>Edit student</h1>
          <p className="page-sub">{student ? `Updating ${student.name} · ${student.rollNumber}` : 'Update student information'}</p>
        </div>
      </div>

      {loading && <SectionLoader text="Loading student…" />}
      {error && <ErrorState message={error} onRetry={load} />}
      {student && !loading && (
        <StudentForm initialValues={student} onSubmit={handleSubmit} submitLabel="Save changes" cancelTo={`/students/${id}`} />
      )}
    </>
  );
}
