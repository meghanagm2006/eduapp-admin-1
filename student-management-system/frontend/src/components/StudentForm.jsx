/**
 * Shared form for creating and editing students.
 * Validates on the client (mirrors the API rules) and also displays
 * field errors returned by the server.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Spinner } from './Feedback.jsx';
import { GradeBadge } from './Badges.jsx';
import { formatPercent, summarise } from '../utils/format';

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  rollNumber: '',
  course: '',
  semester: '1',
  enrollmentDate: today(),
  isActive: true,
  subjects: [{ name: '', marks: '' }],
};

const COURSE_SUGGESTIONS = [
  'B.Tech Computer Science',
  'B.Tech Electronics',
  'B.Tech Mechanical',
  'BCA',
  'MCA',
  'B.Sc Physics',
  'B.Com',
  'BBA',
];

function toFormValues(student) {
  if (!student) return { ...EMPTY, subjects: [{ name: '', marks: '' }] };
  return {
    name: student.name || '',
    email: student.email || '',
    phone: student.phone || '',
    rollNumber: student.rollNumber || '',
    course: student.course || '',
    semester: String(student.semester ?? 1),
    enrollmentDate: student.enrollmentDate ? student.enrollmentDate.slice(0, 10) : today(),
    isActive: student.isActive ?? true,
    subjects: (student.subjects || []).map((s) => ({ name: s.name, marks: String(s.marks) })),
  };
}

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Name is required';
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters';

  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = 'Enter a valid email address';

  if (values.phone.trim() && !/^\+?[0-9\s-]{7,15}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number';
  }

  if (!values.rollNumber.trim()) errors.rollNumber = 'Roll number is required';
  else if (!/^[A-Za-z0-9/-]+$/.test(values.rollNumber.trim())) {
    errors.rollNumber = 'Use only letters, numbers, "-" or "/"';
  }

  if (!values.course.trim()) errors.course = 'Course is required';

  const sem = Number(values.semester);
  if (!Number.isInteger(sem) || sem < 1 || sem > 12) errors.semester = 'Semester must be 1–12';

  if (!values.enrollmentDate) errors.enrollmentDate = 'Enrollment date is required';

  const seen = new Set();
  values.subjects.forEach((s, i) => {
    const blank = !s.name.trim() && s.marks === '';
    if (blank) return;
    if (!s.name.trim()) errors[`subjects[${i}].name`] = 'Subject name required';
    const key = s.name.trim().toLowerCase();
    if (key && seen.has(key)) errors[`subjects[${i}].name`] = 'Duplicate subject';
    seen.add(key);
    const m = Number(s.marks);
    if (s.marks === '' || Number.isNaN(m) || m < 0 || m > 100) {
      errors[`subjects[${i}].marks`] = 'Marks 0–100';
    }
  });

  return errors;
}

function toPayload(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(),
    rollNumber: values.rollNumber.trim().toUpperCase(),
    course: values.course.trim(),
    semester: Number(values.semester),
    enrollmentDate: values.enrollmentDate,
    isActive: Boolean(values.isActive),
    subjects: values.subjects
      .filter((s) => s.name.trim() || s.marks !== '')
      .map((s) => ({ name: s.name.trim(), marks: Number(s.marks) })),
  };
}

function Field({ label, error, required, children, hint }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field-label">
        {label}
        {required && <span className="req">*</span>}
      </span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export default function StudentForm({ initialValues, onSubmit, submitLabel = 'Save student', cancelTo = '/students' }) {
  const [values, setValues] = useState(() => toFormValues(initialValues));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialValues) setValues(toFormValues(initialValues));
  }, [initialValues]);

  const summary = useMemo(() => summarise(values.subjects), [values.subjects]);

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const setSubject = (index, key, value) => {
    setValues((v) => ({
      ...v,
      subjects: v.subjects.map((s, i) => (i === index ? { ...s, [key]: value } : s)),
    }));
    const errKey = `subjects[${index}].${key}`;
    if (errors[errKey]) setErrors((e) => ({ ...e, [errKey]: undefined }));
  };

  const addSubject = () => {
    if (values.subjects.length >= 15) return;
    setValues((v) => ({ ...v, subjects: [...v.subjects, { name: '', marks: '' }] }));
  };

  const removeSubject = (index) => {
    setValues((v) => ({ ...v, subjects: v.subjects.filter((_, i) => i !== index) }));
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validate(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      const first = document.querySelector('.field.has-error input, .field.has-error select');
      first?.focus();
      return;
    }

    setSubmitting(true);
    const serverErrors = await onSubmit(toPayload(values));
    setSubmitting(false);
    if (serverErrors && Object.keys(serverErrors).length) setErrors(serverErrors);
  };

  return (
    <form className="student-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {/* ---------- Personal ---------- */}
        <section className="card form-section">
          <header className="section-head">
            <span className="section-icon">
              <Icon name="user" size={18} />
            </span>
            <div>
              <h3>Personal information</h3>
              <p>Basic contact details of the student</p>
            </div>
          </header>
          <div className="fields">
            <Field label="Full name" required error={errors.name}>
              <input value={values.name} onChange={setField('name')} placeholder="e.g. Ananya Sharma" maxLength={100} />
            </Field>
            <Field label="Email" required error={errors.email}>
              <input type="email" value={values.email} onChange={setField('email')} placeholder="student@college.edu" />
            </Field>
            <Field label="Phone" error={errors.phone} hint="Optional">
              <input type="tel" value={values.phone} onChange={setField('phone')} placeholder="+91 98765 43210" />
            </Field>
          </div>
        </section>

        {/* ---------- Academic ---------- */}
        <section className="card form-section">
          <header className="section-head">
            <span className="section-icon">
              <Icon name="graduation" size={18} />
            </span>
            <div>
              <h3>Academic information</h3>
              <p>Enrollment and course details</p>
            </div>
          </header>
          <div className="fields two-col">
            <Field label="Roll number" required error={errors.rollNumber}>
              <input
                className="mono"
                value={values.rollNumber}
                onChange={setField('rollNumber')}
                placeholder="24CS001"
                maxLength={30}
              />
            </Field>
            <Field label="Semester" required error={errors.semester}>
              <select value={values.semester} onChange={setField('semester')}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={String(i + 1)}>
                    Semester {i + 1}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Course" required error={errors.course}>
              <input
                list="course-options"
                value={values.course}
                onChange={setField('course')}
                placeholder="B.Tech Computer Science"
              />
              <datalist id="course-options">
                {COURSE_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Enrollment date" required error={errors.enrollmentDate}>
              <input type="date" value={values.enrollmentDate} onChange={setField('enrollmentDate')} />
            </Field>
          </div>
          <label className="switch-row">
            <span>
              <strong>Active student</strong>
              <small>Inactive students are kept on record but marked as not currently enrolled.</small>
            </span>
            <span className="switch">
              <input type="checkbox" checked={values.isActive} onChange={setField('isActive')} />
              <span className="slider" />
            </span>
          </label>
        </section>

        {/* ---------- Subjects & marks ---------- */}
        <section className="card form-section span-2">
          <header className="section-head">
            <span className="section-icon">
              <Icon name="book" size={18} />
            </span>
            <div>
              <h3>Subjects &amp; marks</h3>
              <p>Each subject is marked out of 100. Pass mark is 40.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm push-right" onClick={addSubject} disabled={values.subjects.length >= 15}>
              <Icon name="plus" size={16} />
              Add subject
            </button>
          </header>

          {values.subjects.length === 0 ? (
            <p className="muted subject-empty">No subjects yet. Click “Add subject” to record marks.</p>
          ) : (
            <div className="subject-rows">
              {values.subjects.map((subject, index) => (
                <div className="subject-row" key={index}>
                  <span className="subject-index">{index + 1}</span>
                  <Field error={errors[`subjects[${index}].name`]} label="Subject">
                    <input
                      value={subject.name}
                      onChange={(e) => setSubject(index, 'name', e.target.value)}
                      placeholder="e.g. Mathematics"
                      maxLength={60}
                    />
                  </Field>
                  <Field error={errors[`subjects[${index}].marks`]} label="Marks">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={subject.marks}
                      onChange={(e) => setSubject(index, 'marks', e.target.value)}
                      placeholder="0–100"
                    />
                  </Field>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => removeSubject(index)}
                    aria-label={`Remove subject ${index + 1}`}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {errors.subjects && <p className="field-error">{errors.subjects}</p>}

          <div className="marks-summary">
            <div>
              <span>Total</span>
              <strong>
                {summary.total} / {summary.max}
              </strong>
            </div>
            <div>
              <span>Percentage</span>
              <strong>{formatPercent(summary.percentage)}</strong>
            </div>
            <div>
              <span>Grade</span>
              <GradeBadge grade={summary.grade} />
            </div>
            <div>
              <span>Result</span>
              <strong className={`result-${summary.result.toLowerCase().replace('/', '')}`}>{summary.result}</strong>
            </div>
          </div>
        </section>
      </div>

      <div className="form-actions">
        <Link to={cancelTo} className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? <Spinner size="sm" /> : <Icon name="check" size={18} />}
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
