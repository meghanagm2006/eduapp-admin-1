import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Icon from '../components/Icon.jsx';
import { Spinner } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage, getFieldErrors } from '../services/api';

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
  return { score, label: labels[score] };
}

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const strength = useMemo(() => passwordStrength(form.password), [form.password]);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Use at least one letter and one number';
    }
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast.success(`Account created. Welcome, ${user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err, 'Registration failed'));
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Register as an administrator to start managing students.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className={`field ${errors.name ? 'has-error' : ''}`}>
          <span className="field-label">Full name</span>
          <div className="input-with-icon">
            <Icon name="user" size={18} />
            <input value={form.name} onChange={update('name')} placeholder="Your name" autoComplete="name" autoFocus />
          </div>
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label className={`field ${errors.email ? 'has-error' : ''}`}>
          <span className="field-label">Email address</span>
          <div className="input-with-icon">
            <Icon name="mail" size={18} />
            <input type="email" value={form.email} onChange={update('email')} placeholder="you@college.edu" autoComplete="email" />
          </div>
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>

        <label className={`field ${errors.password ? 'has-error' : ''}`}>
          <span className="field-label">Password</span>
          <PasswordInput value={form.password} onChange={update('password')} autoComplete="new-password" placeholder="At least 8 characters" />
          {form.password && (
            <div className="strength">
              <div className="strength-bar">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={n <= strength.score ? `on s${strength.score}` : ''} />
                ))}
              </div>
              <small>{strength.label}</small>
            </div>
          )}
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>

        <label className={`field ${errors.confirm ? 'has-error' : ''}`}>
          <span className="field-label">Confirm password</span>
          <PasswordInput value={form.confirm} onChange={update('confirm')} autoComplete="new-password" placeholder="Repeat password" />
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}
        </label>

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
          {loading ? <Spinner size="sm" /> : <Icon name="userPlus" size={18} />}
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
