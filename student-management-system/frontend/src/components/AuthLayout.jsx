import Icon from './Icon.jsx';

const FEATURES = [
  { icon: 'users', text: 'Manage complete student records in one place' },
  { icon: 'award', text: 'Track marks, grades and academic performance' },
  { icon: 'shield', text: 'Secured with JWT authentication & hashed passwords' },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <div className="auth-brand-inner">
          <div className="sidebar-brand plain">
            <div className="brand-mark">
              <Icon name="graduation" size={22} />
            </div>
            <div>
              <strong>EduTrack</strong>
              <span>Student Management</span>
            </div>
          </div>

          <div className="auth-pitch">
            <h1>
              Every student’s journey,
              <br />
              <span>organised beautifully.</span>
            </h1>
            <p>A modern dashboard for registering students, recording marks and keeping academic records accurate.</p>
            <ul>
              {FEATURES.map((f) => (
                <li key={f.text}>
                  <span>
                    <Icon name={f.icon} size={18} />
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>

          <p className="auth-foot">© {new Date().getFullYear()} EduTrack · MERN stack project</p>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <div className="brand-mark">
              <Icon name="graduation" size={22} />
            </div>
            <strong>EduTrack</strong>
          </div>
          <h2>{title}</h2>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
