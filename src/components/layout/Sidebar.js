'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { calculateLevel } from '@/lib/utils';

const NAV_ITEMS = [
  { section: 'Overview' },
  { href: '/', label: 'Dashboard' },
  { section: 'Productivity' },
  { href: '/tasks', label: 'Daily Tasks' },
  { href: '/goals', label: 'Goals' },
  { href: '/weekly', label: 'Weekly Planner' },
  { href: '/timer', label: 'Time Tracker' },
  { section: 'Progress' },
  { href: '/milestones', label: 'Milestones' },
  { href: '/achievements', label: 'Achievements' },
  { href: '/analytics', label: 'Analytics' },
  { section: 'System' },
  { href: '/settings', label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [stats, setStats] = useState({ totalXP: 0, level: 1 });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) { /* ignore */ }
  }

  const levelInfo = calculateLevel(stats.totalXP);
  const xpPercent = levelInfo.nextLevelXP > 0 
    ? (levelInfo.currentXP / levelInfo.nextLevelXP) * 100 
    : 0;

  return (
    <>
      {/* Mobile hamburger */}
      <button 
        className="sidebar-mobile-toggle" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
        style={{
          position: 'fixed',
          top: '14px',
          left: '14px',
          zIndex: 200,
          display: 'none',
          width: '40px',
          height: '40px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-primary)',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.2rem',
        }}
      >
        {isOpen ? '✕' : '☰'}
      </button>
      
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 99,
            display: 'none',
          }}
          className="sidebar-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">T</div>
          <div>
            <div className="sidebar-logo-text">TrackMe</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item, i) => {
            if (item.section) {
              return (
                <div key={i} className="sidebar-section-label">
                  {item.section}
                </div>
              );
            }
            const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-level">
            <div className="sidebar-level-badge">{levelInfo.level}</div>
            <div className="sidebar-level-info">
              <div className="sidebar-level-text">
                Level {levelInfo.level} — {levelInfo.currentXP}/{levelInfo.nextLevelXP} XP
              </div>
              <div className="sidebar-xp-bar">
                <div 
                  className="sidebar-xp-fill" 
                  style={{ width: `${Math.min(xpPercent, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      <style jsx global>{`
        @media (max-width: 968px) {
          .sidebar-mobile-toggle { display: flex !important; }
          .sidebar-overlay { display: block !important; }
        }
      `}</style>
    </>
  );
}
