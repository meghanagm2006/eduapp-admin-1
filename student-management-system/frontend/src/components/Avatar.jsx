import { avatarHue, initials } from '../utils/format';

export default function Avatar({ name = '', size = 40 }) {
  const hue = avatarHue(name);
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, hsl(${hue} 70% 42%), hsl(${hue + 25} 65% 30%))`,
      }}
      aria-hidden="true"
    >
      {initials(name) || '?'}
    </span>
  );
}
