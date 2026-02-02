import React from 'react';
import { motion } from 'framer-motion';
import { Home, FileText, BarChart3, Settings, MoreHorizontal } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { icon: Home, href: '/Dashboard', label: 'Dashboard' },
  { icon: FileText, href: '/Nebenkostenabrechnung', label: 'NK' },
  { icon: BarChart3, href: '/Reports', label: 'Reports' },
  { icon: Settings, href: '/Settings', label: 'Settings' },
  { icon: MoreHorizontal, href: '#', label: 'More' }
];

export default function MobileBottomNav() {
  const location = useLocation();

  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-2 py-2 flex justify-around"
    >
      {NAV_ITEMS.map(item => (
        <Link key={item.href} to={item.href}>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
              location.pathname === item.href
                ? 'text-purple-600 dark:text-purple-400'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-xs mt-1">{item.label}</span>
          </motion.div>
        </Link>
      ))}
    </motion.nav>
  );
}