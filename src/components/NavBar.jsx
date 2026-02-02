import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X, LogOut, Settings, FileText } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import CommandPalette from './navigation/CommandPalette';
import WhatsNew from './help/WhatsNew';

export default function NavBar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            🏠 FinTuttO
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <CommandPalette />
            <WhatsNew />
            <Link to="/Dashboard" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Dashboard
            </Link>
            <Link to="/Nebenkostenabrechnung" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              NK-Abrechnung
            </Link>
            <Link to="/Properties" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              🏠 Objekte
            </Link>
            <Link to="/Tasks" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              ✓ Aufgaben
            </Link>
            <Link to="/Messaging" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              💬 Nachrichten
            </Link>
            <Link to="/Reports" className="text-gray-600 hover:text-gray-900 font-medium transition-colors flex items-center gap-2">
              📊 Reports
            </Link>
            <Link to="/IntegrityCheckPage" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              🔍 Integrität
            </Link>
            <Link to="/AISettings" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              🤖 KI
            </Link>
            <Link to="/AIWorkflowManagement" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              ⚙️ Workflows
            </Link>
            <button
              onClick={() => navigate('/Settings')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link to="/Dashboard" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              Dashboard
            </Link>
            <Link to="/Nebenkostenabrechnung" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              NK-Abrechnung
            </Link>
            <Link to="/Properties" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              🏠 Objekte
            </Link>
            <Link to="/Tasks" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              ✓ Aufgaben
            </Link>
            <Link to="/Messaging" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              💬 Nachrichten
            </Link>
            <Link to="/Reports" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2">
              📊 Reports
            </Link>
            <Link to="/IntegrityCheckPage" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              🔍 Integrität
            </Link>
            <Link to="/Billing" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              💳 Billing
            </Link>
            <Link to="/AISettings" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              🤖 KI-Einstellungen
            </Link>
            <Link to="/AIWorkflowManagement" className="block px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              ⚙️ KI-Workflows
            </Link>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}