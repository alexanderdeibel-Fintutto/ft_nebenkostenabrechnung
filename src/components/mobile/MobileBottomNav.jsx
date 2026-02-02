import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, FileText, Bell, User, Menu } from 'lucide-react';

export default function MobileBottomNav({ currentPage }) {
  const navItems = [
    { name: 'Home', icon: Home, page: 'Home' },
    { name: 'Dokumente', icon: FileText, page: 'MyDocuments' },
    { name: 'Mehr', icon: Menu, page: 'Dashboard' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50 safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.page;
          
          return (
            <Link
              key={item.name}
              to={createPageUrl(item.page)}
              className={`flex flex-col items-center justify-center flex-1 h-full touch-manipulation ${
                isActive
                  ? 'text-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-purple-600' : ''}`} />
              <span className="text-xs mt-1 font-medium">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}