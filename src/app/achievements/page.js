'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/Toast';
import { ACHIEVEMENT_DEFS, checkAchievements } from '@/lib/achievements';
import { calculateLevel } from '@/lib/utils';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1 } };

export default function AchievementsPage() {
  const [unlocked, setUnlocked] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [achieveRes, statsRes, goalsRes, milestonesRes] = await Promise.all([
        fetch('/api/achievements').then(r => r.json()),
        fetch('/api/stats').then(r => r.json()),
        fetch('/api/goals').then(r => r.json()),
        fetch('/api/milestones').then(r => r.json()),
      ]);
      setUnlocked(achieveRes);
      
      const fullStats = {
        ...statsRes,
        goalsCreated: goalsRes.length,
        goalsCompleted: goalsRes.filter(g => g.status === 'completed').length,
        milestonesCompleted: milestonesRes.filter(m => m.status === 'completed').length,
        level: calculateLevel(statsRes.totalXP || 0).level,
      };
      setStats(fullStats);

      const unlockedKeys = achieveRes.map(a => a.key);
      const newAchievements = checkAchievements(fullStats, unlockedKeys);
      
      for (const achievement of newAchievements) {
        await fetch('/api/achievements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: achievement.key, xp: achievement.xp }),
        });
        addToast({
          type: 'achievement',
          title: `Achievement Unlocked: ${achievement.title}`,
          message: `${achievement.description} — +${achievement.xp} XP`,
          duration: 6000,
        });
      }

      if (newAchievements.length > 0) {
        const updatedAchieve = await fetch('/api/achievements').then(r => r.json());
        setUnlocked(updatedAchieve);
      }
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, [addToast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const unlockedKeys = unlocked.map(a => a.key);
  const unlockedCount = unlockedKeys.length;
  const totalCount = ACHIEVEMENT_DEFS.length;
  const percent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  const totalXPEarned = ACHIEVEMENT_DEFS.filter(a => unlockedKeys.includes(a.key)).reduce((sum, a) => sum + a.xp, 0);

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header">
          <h1 className="page-title">Achievements</h1>
          <p className="page-subtitle">{unlockedCount}/{totalCount} unlocked • {totalXPEarned} XP earned from badges</p>
        </motion.div>

        {/* Progress */}
        <motion.div variants={item} style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="progress-label">
            <span className="progress-label-text">Achievement Progress</span>
            <span className="progress-label-value">{percent}%</span>
          </div>
          <div className="progress-bar progress-bar-lg">
            <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
          </div>
        </motion.div>

        {loading ? (
          <div className="empty-state"><div className="empty-state-icon animate-float">...</div></div>
        ) : (
          <motion.div className="badges-grid" variants={container}>
            {ACHIEVEMENT_DEFS.map(achievement => {
              const isUnlocked = unlockedKeys.includes(achievement.key);
              const unlockData = unlocked.find(a => a.key === achievement.key);
              return (
                <motion.div
                  key={achievement.key}
                  className={`badge-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                  variants={item}
                  whileHover={isUnlocked ? { scale: 1.03 } : {}}
                >
                  <span className="badge-icon" style={{ fontSize: 'var(--text-base)', letterSpacing: '0.1em', color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                    {achievement.icon}
                  </span>
                  <div className="badge-title" style={{ marginTop: 'var(--space-sm)' }}>{achievement.title}</div>
                  <div className="badge-desc">{achievement.description}</div>
                  <div className="badge-xp" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>{achievement.xp} XP</div>
                  {isUnlocked && unlockData && (
                    <div style={{ marginTop: 'var(--space-sm)', fontSize: 'var(--text-xs)', color: 'var(--success)' }}>
                      Unlocked
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
