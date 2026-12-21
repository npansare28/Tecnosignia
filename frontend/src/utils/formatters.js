export const DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Business Administration',
  'Biotechnology',
  'Design & Architecture',
];

export const STUDENT_STATUSES = ['Active', 'Inactive', 'Probation', 'Graduated'];

export const GENDERS = ['Male', 'Female', 'Non-Binary', 'Prefer not to say'];

export const ACADEMIC_YEARS = [
  { value: 1, label: '1st Year' },
  { value: 2, label: '2nd Year' },
  { value: 3, label: '3rd Year' },
  { value: 4, label: '4th Year' },
];

export function formatYearLabel(year) {
  const match = ACADEMIC_YEARS.find((item) => item.value === Number(year));
  return match ? match.label : `Year ${year}`;
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-950/80 dark:text-violet-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
];

export function getAvatarTone(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export function getGreeting(adminName = 'Administrator') {
  return `Good Morning, ${adminName}`;
}
