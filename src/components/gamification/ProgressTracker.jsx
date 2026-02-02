import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Target, TrendingUp, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import confetti from 'canvas-confetti';

const ACHIEVEMENTS = [
  { id: 'first_calculation', icon: '🎯', title: 'Erste Berechnung', description: 'Erste Immobilie analysiert', points: 10 },
  { id: 'five_calculations', icon: '📊', title: 'Analyst', description: '5 Berechnungen durchgeführt', points: 25 },
  { id: 'first_save', icon: '💾', title: 'Organisiert', description: 'Erste Berechnung gespeichert', points: 10 },
  { id: 'first_comparison', icon: '⚖️', title: 'Vergleicher', description: 'Ersten Vergleich erstellt', points: 15 },
  { id: 'first_template', icon: '📋', title: 'Vorlagenkünstler', description: 'Erste Vorlage erstellt', points: 20 },
  { id: 'watchlist_add', icon: '👀', title: 'Beobachter', description: 'Immobilie zur Watchlist hinzugefügt', points: 15 },
  { id: 'pdf_export', icon: '📄', title: 'Dokumentator', description: 'Erstes PDF exportiert', points: 10 },
  { id: 'automation_setup', icon: '🤖', title: 'Automatisierer', description: 'Erste Automatisierung eingerichtet', points: 30 },
  { id: 'power_user', icon: '⚡', title: 'Power User', description: '10 verschiedene Features genutzt', points: 50 },
  { id: 'portfolio_master', icon: '🏆', title: 'Portfolio Master', description: '20+ Berechnungen gespeichert', points: 100 }
];

export default function ProgressTracker() {
  const [progress, setProgress] = useState({ achievements: [], points: 0, level: 1 });
  const [newAchievement, setNewAchievement] = useState(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const user = await base44.auth.me();
      const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      
      if (prefs.length > 0 && prefs[0].gamification_progress) {
        setProgress(prefs[0].gamification_progress);
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  };

  const unlockAchievement = async (achievementId) => {
    if (progress.achievements.includes(achievementId)) return;

    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (!achievement) return;

    const newPoints = progress.points + achievement.points;
    const newLevel = Math.floor(newPoints / 100) + 1;
    const newProgress = {
      achievements: [...progress.achievements, achievementId],
      points: newPoints,
      level: newLevel
    };

    setProgress(newProgress);
    setNewAchievement(achievement);
    setShow(true);

    // Confetti!
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Save to backend
    try {
      const user = await base44.auth.me();
      const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      
      if (prefs.length > 0) {
        await base44.entities.UserPreferences.update(prefs[0].id, {
          gamification_progress: newProgress
        });
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    }

    setTimeout(() => setShow(false), 5000);
  };

  // Expose unlock function globally
  useEffect(() => {
    window.unlockAchievement = unlockAchievement;
    return () => delete window.unlockAchievement;
  }, [progress]);

  const progressPercent = (progress.points % 100);
  const nextLevelPoints = 100 - progressPercent;

  return (
    <>
      {/* Progress Badge in Navbar */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 glass rounded-full px-4 py-2 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-600" />
          <span className="font-semibold text-sm">Level {progress.level}</span>
        </div>
        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="text-xs text-gray-600">{nextLevelPoints} XP</span>
      </div>

      {/* Achievement Notification */}
      <AnimatePresence>
        {show && newAchievement && (
          <motion.div
            initial={{ opacity: 0, y: -100, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -100, x: '-50%' }}
            className="fixed top-24 left-1/2 z-50 w-96"
          >
            <div className="glass rounded-2xl p-6 shadow-2xl border-2 border-yellow-400">
              <button
                onClick={() => setShow(false)}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start gap-4">
                <div className="text-5xl">{newAchievement.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-medium text-yellow-600 uppercase">
                      Achievement freigeschaltet!
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {newAchievement.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {newAchievement.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-semibold text-green-600">
                      +{newAchievement.points} XP
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}