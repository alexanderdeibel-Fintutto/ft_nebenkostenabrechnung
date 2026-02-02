import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRole } from '../components/RoleGuard';
import { 
  Users, Shield, ShieldCheck, Eye, Edit2, Trash2, 
  Search, Plus, Mail, Building, Calendar, X
} from 'lucide-react';
import { motion } from 'framer-motion';

const ROLE_CONFIG = {
  admin: {
    label: 'Administrator',
    color: 'bg-red-100 text-red-800',
    icon: Shield,
    description: 'Vollzugriff auf alle Funktionen und Benutzerverwaltung'
  },
  standard: {
    label: 'Standard Benutzer',
    color: 'bg-blue-100 text-blue-800',
    icon: ShieldCheck,
    description: 'Kann Szenarien erstellen, bearbeiten und exportieren'
  },
  readonly: {
    label: 'Nur Ansicht',
    color: 'bg-gray-100 text-gray-800',
    icon: Eye,
    description: 'Kann nur Szenarien und Berichte ansehen'
  }
};

export default function UserManagement() {
  const { isAdmin } = useRole();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('standard');
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    }
  }, [isAdmin]);

  const loadUsers = async () => {
    try {
      const usersList = await base44.entities.User.list();
      setUsers(usersList);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await base44.entities.User.update(userId, { user_role: newRole });
      await loadUsers();
      alert('✅ Benutzerrolle aktualisiert');
    } catch (error) {
      alert('Fehler beim Aktualisieren der Rolle');
    }
  };

  const handleInviteUser = async () => {
    if (!inviteEmail) return;
    
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole === 'admin' ? 'admin' : 'user');
      
      // Set user_role after invite (requires backend function)
      alert('✅ Einladung gesendet an ' + inviteEmail);
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('standard');
    } catch (error) {
      alert('Fehler beim Senden der Einladung');
    }
  };

  const filteredUsers = users.filter(user =>
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Zugriff verweigert
          </h2>
          <p className="text-gray-600">
            Du benötigst Administrator-Rechte für diese Seite
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Benutzerverwaltung</h1>
                <p className="text-sm text-gray-600">{users.length} Benutzer insgesamt</p>
              </div>
            </div>
            <Button
              onClick={() => setShowInviteModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Benutzer einladen
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Benutzer suchen..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Role Legend */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Rollen-Übersicht</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {Object.entries(ROLE_CONFIG).map(([roleId, config]) => {
              const Icon = config.icon;
              return (
                <div key={roleId} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <Icon className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm text-gray-900">{config.label}</p>
                    <p className="text-xs text-gray-600 mt-1">{config.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">Lade Benutzer...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase">
                      Benutzer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase">
                      Rolle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase">
                      Organisation
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase">
                      Letzter Login
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-900 uppercase">
                      Aktionen
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map(user => {
                    const userRole = user.user_role || (user.role === 'admin' ? 'admin' : 'standard');
                    const roleConfig = ROLE_CONFIG[userRole];
                    const RoleIcon = roleConfig.icon;

                    return (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-semibold text-indigo-600">
                                {user.full_name?.charAt(0) || user.email?.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{user.full_name || 'Unbekannt'}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <select
                              value={userRole}
                              onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                              className="px-3 py-1 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="admin">Administrator</option>
                              <option value="standard">Standard</option>
                              <option value="readonly">Nur Ansicht</option>
                            </select>
                            <RoleIcon className="w-4 h-4 text-gray-400" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600">{user.organization || '-'}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600">
                            {user.last_login 
                              ? new Date(user.last_login).toLocaleDateString('de-DE')
                              : 'Nie'
                            }
                          </p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button variant="ghost" size="sm">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Invite Modal */}
        {showInviteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowInviteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Benutzer einladen</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    E-Mail-Adresse
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="benutzer@firma.de"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rolle zuweisen
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="standard">Standard Benutzer</option>
                    <option value="readonly">Nur Ansicht</option>
                    <option value="admin">Administrator</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {ROLE_CONFIG[inviteRole]?.description}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  onClick={() => setShowInviteModal(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Abbrechen
                </Button>
                <Button
                  onClick={handleInviteUser}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  disabled={!inviteEmail}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Einladen
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}