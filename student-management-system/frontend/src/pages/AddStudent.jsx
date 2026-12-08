import { Link, useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm.jsx';
import Icon from '../components/Icon.jsx';
import studentService from '../services/studentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';

export default function AddStudent() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (payload) => {
    try {
      const res = await studentService.create(payload);
      toast.success(`${res.data.name} registered successfully`);
      navigate(`/students/${res.data._id}`);
      return null;
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not register student'));
      return getFieldErrors(err);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Link to="/students" className="back-link">
            <Icon name="arrowLeft" size={16} />
            Back to students
          </Link>
          <h1>Register a student</h1>
          <p className="page-sub">Fill in the details below. Fields marked * are required.</p>
        </div>
      </div>
      <StudentForm onSubmit={handleSubmit} submitLabel="Register student" />
    </>
  );
}
