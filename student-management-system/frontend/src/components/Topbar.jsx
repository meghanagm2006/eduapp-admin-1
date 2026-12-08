import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import Avatar from './Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Topbar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/students?search=${encodeURIComponent(q)}` : '/students');
    setQuery('');
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
        <Icon name="menu" />
      </button>

      <form className="topbar-search" onSubmit={handleSearch} role="search">
        <Icon name="search" size={18} />
        <input
          type="search"
          placeholder="Search students by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search students"
        />
      </form>

      <div className="topbar-right">
        <span className="topbar-date">{today}</span>
        <Link to="/students/new" className="btn btn-primary btn-sm hide-mobile">
          <Icon name="plus" size={16} />
          New student
        </Link>
        <Avatar name={user?.name || 'User'} size={36} />
      </div>
    </header>
  );
}
