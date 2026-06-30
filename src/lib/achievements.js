export const ACHIEVEMENT_DEFS = [
  // Task achievements
  { key: 'first_task', title: 'First Step', description: 'Complete your first task', icon: 'TASK', xp: 10, condition: (stats) => stats.totalTasksDone >= 1 },
  { key: 'task_10', title: 'Getting Started', description: 'Complete 10 tasks', icon: 'TASK', xp: 25, condition: (stats) => stats.totalTasksDone >= 10 },
  { key: 'task_50', title: 'Task Warrior', description: 'Complete 50 tasks', icon: 'TASK', xp: 50, condition: (stats) => stats.totalTasksDone >= 50 },
  { key: 'task_100', title: 'Centurion', description: 'Complete 100 tasks', icon: 'TASK', xp: 100, condition: (stats) => stats.totalTasksDone >= 100 },
  { key: 'task_500', title: 'Legendary Grinder', description: 'Complete 500 tasks', icon: 'TASK', xp: 250, condition: (stats) => stats.totalTasksDone >= 500 },

  // Streak achievements
  { key: 'streak_3', title: 'On a Roll', description: 'Maintain a 3-day streak', icon: 'STREAK', xp: 15, condition: (stats) => stats.longestStreak >= 3 },
  { key: 'streak_7', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: 'STREAK', xp: 50, condition: (stats) => stats.longestStreak >= 7 },
  { key: 'streak_30', title: 'Streak Master', description: 'Maintain a 30-day streak', icon: 'STREAK', xp: 150, condition: (stats) => stats.longestStreak >= 30 },
  { key: 'streak_100', title: 'Unstoppable Force', description: 'Maintain a 100-day streak', icon: 'STREAK', xp: 500, condition: (stats) => stats.longestStreak >= 100 },

  // Time tracking achievements
  { key: 'time_1h', title: 'Time Keeper', description: 'Track 1 hour of time', icon: 'TIME', xp: 10, condition: (stats) => stats.totalTimeTracked >= 3600 },
  { key: 'time_10h', title: 'Focused Mind', description: 'Track 10 hours of time', icon: 'TIME', xp: 50, condition: (stats) => stats.totalTimeTracked >= 36000 },
  { key: 'time_100h', title: 'Time Lord', description: 'Track 100 hours of time', icon: 'TIME', xp: 200, condition: (stats) => stats.totalTimeTracked >= 360000 },

  // Goal achievements
  { key: 'first_goal', title: 'Goal Setter', description: 'Create your first goal', icon: 'GOAL', xp: 10, condition: (stats) => stats.goalsCreated >= 1 },
  { key: 'goal_complete', title: 'Goal Getter', description: 'Complete your first goal', icon: 'GOAL', xp: 50, condition: (stats) => stats.goalsCompleted >= 1 },
  { key: 'goal_5_complete', title: 'Achiever', description: 'Complete 5 goals', icon: 'GOAL', xp: 150, condition: (stats) => stats.goalsCompleted >= 5 },

  // Milestone achievements
  { key: 'first_milestone', title: 'Milestone Maker', description: 'Complete your first milestone', icon: 'MILESTONE', xp: 20, condition: (stats) => stats.milestonesCompleted >= 1 },
  { key: 'milestone_5', title: 'Milestone Crusher', description: 'Complete 5 milestones', icon: 'MILESTONE', xp: 75, condition: (stats) => stats.milestonesCompleted >= 5 },

  // Level achievements
  { key: 'level_5', title: 'Rising Star', description: 'Reach level 5', icon: 'LEVEL', xp: 0, condition: (stats) => stats.level >= 5 },
  { key: 'level_10', title: 'Elite', description: 'Reach level 10', icon: 'LEVEL', xp: 0, condition: (stats) => stats.level >= 10 },
  { key: 'level_25', title: 'Grandmaster', description: 'Reach level 25', icon: 'LEVEL', xp: 0, condition: (stats) => stats.level >= 25 },
];

export function checkAchievements(stats, unlockedKeys = []) {
  const newAchievements = [];
  for (const achievement of ACHIEVEMENT_DEFS) {
    if (!unlockedKeys.includes(achievement.key) && achievement.condition(stats)) {
      newAchievements.push(achievement);
    }
  }
  return newAchievements;
}

export function getAchievementByKey(key) {
  return ACHIEVEMENT_DEFS.find(a => a.key === key);
}

export function getTotalAchievements() {
  return ACHIEVEMENT_DEFS.length;
}
