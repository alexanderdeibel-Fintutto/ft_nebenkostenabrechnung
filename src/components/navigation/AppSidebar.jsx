import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, Home, FileText, BarChart3, Settings, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: Home, href: '/Dashboard', badge: null },
  { label: 'NK-Abrechnung', icon: FileText, href: '/Nebenkostenabrechnung', badge: 'NEW' },
  { label: 'Reports', icon: BarChart3, href: '/Reports', badge: null },
  { label: 'Settings', icon: Settings, href: '/Settings', badge: null }
];

export default function AppSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  const isActive = (href) => location.pathname === href;

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ width: 280 }}
        animate={{ width: isCollapsed ? 80 : 280 }}
        className="hidden lg:flex flex-col fixed left-0 top-0 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-40"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          {!isCollapsed && <div className="font-bold text-lg bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent">FinTuttO</div>}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="ml-auto"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-4 space-y-2">
          {NAV_ITEMS.map(item => (
            <Link key={item.href} to={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive(item.href)
                    ? 'bg-gradient-to-r from-purple-100 to-orange-100 text-purple-700 dark:from-purple-900 dark:to-orange-900 dark:text-purple-100'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-sm font-medium">{item.label}</span>
                    {item.badge && <span className="text-xs bg-red-500 text-white px-2 py-1 rounded">NEW</span>}
                  </>
                )}
              </motion.div>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <Button variant="outline" size="sm" className="w-full" onClick={() => {}}>
            <LogOut className="w-4 h-4 mr-2" />
            {!isCollapsed && 'Logout'}
          </Button>
        </div>
      </motion.aside>

      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed bottom-24 right-4 z-40">
        <Button
          size="lg"
          className="rounded-full shadow-lg bg-gradient-to-r from-purple-600 to-orange-500 text-white"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            className="fixed inset-0 z-30 lg:hidden"
          >
            <div className="flex h-full">
              <div className="flex-1 bg-black/20" onClick={() => setIsMobileOpen(false)} />
              <div className="w-64 bg-white dark:bg-gray-900 p-4 space-y-2">
                {NAV_ITEMS.map(item => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setIsMobileOpen(false)}
                  >
                    <div className={`flex items-center gap-3 px-3 py-2 rounded-lg ${isActive(item.href) ? 'bg-purple-100 dark:bg-purple-900' : ''}`}>
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}