import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SidebarLayout({ 
  sidebar,
  children,
  sidebarPosition = 'left'
}) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="flex h-full">
      {/* Mobile toggle */}
      <div className="md:hidden fixed top-4 left-4 z-40">
        <Button
          size="icon"
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{
          width: isOpen ? 280 : 0,
          opacity: isOpen ? 1 : 0
        }}
        transition={{ duration: 0.3 }}
        className={`${
          sidebarPosition === 'left' ? 'md:order-1' : 'md:order-2'
        } hidden md:block bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-hidden`}
      >
        {isOpen && sidebar}
      </motion.div>

      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      <motion.div
        className={`md:hidden fixed top-16 left-0 w-72 h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto z-30 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ duration: 0.3 }}
      >
        {sidebar}
      </motion.div>

      {/* Main content */}
      <div className={`flex-1 ${sidebarPosition === 'right' ? 'md:order-1' : 'md:order-2'} overflow-auto`}>
        {children}
      </div>
    </div>
  );
}