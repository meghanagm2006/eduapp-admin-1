/** Formatting & grading helpers used across pages. */

export const PASS_MARK = 40;

export function gradeFor(percentage) {
  if (percentage === null || percentage === undefined || Number.isNaN(percentage)) return 'N/A';
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

/** CSS modifier for a grade badge. */
export function gradeTone(grade) {
  if (grade === 'A+' || grade === 'A') return 'excellent';
  if (grade === 'B+' || grade === 'B') return 'good';
  if (grade === 'C' || grade === 'D') return 'average';
  if (grade === 'F') return 'poor';
  return 'none';
}

export function summarise(subjects = []) {
  const valid = subjects.filter((s) => s.marks !== '' && s.marks !== null && !Number.isNaN(Number(s.marks)));
  if (!valid.length) return { total: 0, max: 0, percentage: null, grade: 'N/A', result: 'N/A' };
  const total = valid.reduce((sum, s) => sum + Number(s.marks), 0);
  const percentage = Math.round((total / valid.length) * 100) / 100;
  return {
    total,
    max: valid.length * 100,
    percentage,
    grade: gradeFor(percentage),
    result: valid.every((s) => Number(s.marks) >= PASS_MARK) ? 'Pass' : 'Fail',
  };
}

export function formatDate(value, opts = { day: '2-digit', month: 'short', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', opts);
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPercent(value) {
  return value === null || value === undefined ? '—' : `${Number(value).toFixed(1)}%`;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/** Stable avatar hue from a string. */
export function avatarHue(text = '') {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = text.charCodeAt(i) + ((hash << 5) - hash);
  return 150 + (Math.abs(hash) % 90); // teal → blue range
}
