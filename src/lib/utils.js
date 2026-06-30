import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday, startOfWeek, endOfWeek, eachDayOfInterval, addDays, subDays, differenceInDays, parseISO } from 'date-fns';

export function formatDate(date) {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d, yyyy');
}

export function formatTimeAgo(date) {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function getWeekDays(date = new Date()) {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function getDaysUntil(date) {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  return differenceInDays(d, new Date());
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return 'Good Night';
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  if (hour < 21) return 'Good Evening';
  return 'Good Night';
}

export function formatDuration(seconds) {
  if (!seconds || seconds < 0) return '0m';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatTimerDisplay(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function calculateLevel(xp) {
  // Each level requires progressively more XP
  // Level 1: 0 XP, Level 2: 100 XP, Level 3: 250 XP, etc.
  let level = 1;
  let requiredXP = 0;
  while (requiredXP <= xp) {
    level++;
    requiredXP += level * 50;
  }
  return {
    level: level - 1,
    currentXP: xp - (requiredXP - level * 50),
    nextLevelXP: level * 50,
    totalXP: xp,
  };
}

export const CATEGORIES = [
  { id: 'work', label: 'Work', color: '#6c5ce7' },
  { id: 'personal', label: 'Personal', color: '#a29bfe' },
  { id: 'health', label: 'Health', color: '#00d2d3' },
  { id: 'learning', label: 'Learning', color: '#feca57' },
  { id: 'finance', label: 'Finance', color: '#54a0ff' },
  { id: 'creative', label: 'Creative', color: '#ff6b6b' },
  { id: 'social', label: 'Social', color: '#5f27cd' },
  { id: 'general', label: 'General', color: '#8888a8' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low', color: '#00d2d3' },
  { id: 'medium', label: 'Medium', color: '#feca57' },
  { id: 'high', label: 'High', color: '#ff9f43' },
  { id: 'urgent', label: 'Urgent', color: '#ff6b6b' },
];

export const QUOTES = [
  "The secret of getting ahead is getting started. — Mark Twain",
  "It does not matter how slowly you go as long as you do not stop. — Confucius",
  "The only way to do great work is to love what you do. — Steve Jobs",
  "Don't watch the clock; do what it does. Keep going. — Sam Levenson",
  "Success is the sum of small efforts repeated day in and day out. — Robert Collier",
  "The future depends on what you do today. — Mahatma Gandhi",
  "Productivity is never an accident. It is the result of commitment to excellence. — Paul J. Meyer",
  "Focus on being productive instead of busy. — Tim Ferriss",
  "You don't have to be great to start, but you have to start to be great. — Zig Ziglar",
  "Action is the foundational key to all success. — Pablo Picasso",
  "The way to get started is to quit talking and begin doing. — Walt Disney",
  "Small daily improvements are the key to staggering long-term results. — Unknown",
];

export function getDailyQuote() {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
}

export function getCategoryById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function getPriorityById(id) {
  return PRIORITIES.find(p => p.id === id) || PRIORITIES[1];
}

export { addDays, subDays, startOfWeek, endOfWeek, format, parseISO, differenceInDays };
