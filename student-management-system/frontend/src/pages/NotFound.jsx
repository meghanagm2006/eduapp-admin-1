import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <div className="notfound">
      <span className="notfound-code">404</span>
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or has been moved.</p>
      <Link to="/" className="btn btn-primary">
        <Icon name="dashboard" size={18} />
        Go to dashboard
      </Link>
    </div>
  );
}
