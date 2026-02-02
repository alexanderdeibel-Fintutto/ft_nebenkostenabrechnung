import React from 'react';
import { motion } from 'framer-motion';
import AppSidebar from '@/components/navigation/AppSidebar';
import MobileBottomNav from '@/components/navigation/MobileBottomNav';
import { ThemeProvider } from '@/components/design-system/ThemeProvider';

export default function MainLayout({ children }) {
  return (
    <ThemeProvider>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
        {/* Sidebar */}
        <AppSidebar />

        {/* Main Content */}
        <main className="flex-1 lg:ml-80 mb-20 lg:mb-0 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 lg:p-8 max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </main>

        {/* Mobile Bottom Nav */}
        <MobileBottomNav />
      </div>
    </ThemeProvider>
  );
}