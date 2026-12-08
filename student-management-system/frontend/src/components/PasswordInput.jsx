import { useState } from 'react';
import Icon from './Icon.jsx';

export default function PasswordInput({ value, onChange, placeholder = '••••••••', autoComplete = 'current-password', id }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="input-with-icon">
      <Icon name="lock" size={18} />
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="input-action"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
      </button>
    </div>
  );
}
