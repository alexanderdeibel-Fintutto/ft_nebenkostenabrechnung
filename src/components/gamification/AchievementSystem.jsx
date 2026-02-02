import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap, Target, Flame } from 'lucide-react';

const ACHIEVEMENTS = {
  first_statement: {
    icon: Trophy,
    title: 'Erste Abrechnung',
    description: 'Erstellen Sie Ihre erste NK-Abrechnung',
    points: 50
  },
  ten_statements: {
    icon: Star,
    title: 'Zehn Abrechnungen',
    description: 'Erstellen Sie 10 NK-Abrechnungen',
    points: 200
  },
  quick_completion: {
    icon: Zap,
    title: 'Blitzschnell',
    description: 'Abrechnung in unter 5 Minuten erstellen',
    points: 100
  },
  perfect_accuracy: {
    icon: Target,
    title: 'Präzision',
    description: 'Null Fehler bei Validierung',
    points: 150
  },
  daily_streak: {
    icon: Flame,
    title: 'Streak',
    description: '7 Tage hintereinander',
    points: 300
  }
};

export default function AchievementSystem({ unlockedAchievements = [] }) {
  const [showNotification, setShowNotification] = useState(null);

  useEffect(() => {
    if (unlockedAchievements.length > 0) {
      const latest = unlockedAchievements[unlockedAchievements.length - 1];
      setShowNotification(latest);
      const timer = setTimeout(() => setShowNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [unlockedAchievements]);

  return (
    <AnimatePresence>
      {showNotification && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.8 }}
          className="fixed top-24 right-4 z-50 pointer-events-none"
        >
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl p-4 max-w-xs border border-yellow-300 dark:border-yellow-700">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <motion.div
                  animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {React.createElement(ACHIEVEMENTS[showNotification].icon, {
                    className: 'w-8 h-8 text-yellow-500'
                  })}
                </motion.div>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm">🏆 Achievement!</h3>
                <p className="text-xs text-gray-700 dark:text-gray-300">{ACHIEVEMENTS[showNotification].title}</p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400 font-semibold">
                  +{ACHIEVEMENTS[showNotification].points} Punkte
                </p>
              </div>
            </div>

            {/* Confetti */}
            <motion.div className="absolute inset-0 pointer-events-none">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    x: Math.random() * 200 - 100,
                    y: -20,
                    opacity: 1,
                    rotate: Math.random() * 360
                  }}
                  animate={{
                    x: Math.random() * 100 - 50,
                    y: 300,
                    opacity: 0,
                    rotate: Math.random() * 360 + 360
                  }}
                  transition={{ duration: 2.5, ease: 'easeIn' }}
                  className="absolute w-2 h-2 rounded-full"
                  style={{
                    background: ['#fbbf24', '#fcd34d', '#fef08a'][Math.floor(Math.random() * 3)]
                  }}
                />
              ))}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}