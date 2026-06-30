'use client';

import { useState, useEffect } from 'react';
import { getGreeting } from '@/lib/utils';
import { format } from 'date-fns';

export default function TopBar() {
  const [theme, setTheme] = useState('dark');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('trackme-theme') || 'dark';
    setTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);

    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchStreak();
  }, []);

  async function fetchStreak() {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStreak(data.currentStreak || 0);
      }
    } catch (e) { /* ignore */ }
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('trackme-theme', next);
    document.documentElement.setAttribute('data-theme', next);
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div>
          <div className="topbar-greeting">{getGreeting()}</div>
          <div className="topbar-date">
            {format(currentTime, 'EEEE, MMMM d, yyyy')}
          </div>
        </div>
      </div>

      <div className="topbar-right">
        {streak > 0 && (
          <div className="topbar-streak">
            {streak} day streak
          </div>
        )}
        
        <button 
          className="topbar-btn" 
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
    </header>
  );
}
