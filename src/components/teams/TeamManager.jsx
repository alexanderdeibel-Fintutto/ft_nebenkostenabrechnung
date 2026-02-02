import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, Trash2, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function TeamManager({ teamId }) {
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');

  useEffect(() => {
    loadTeam();
  }, [teamId]);

  const loadTeam = async () => {
    try {
      const teams = await base44.entities.Team.filter({ id: teamId });
      if (teams.length) setTeam(teams[0]);
    } catch (err) {
      toast.error('Fehler beim Laden des Teams');
    } finally {
      setLoading(false);
    }
  };

  const inviteMember = async () => {
    if (!inviteEmail.trim()) {
      toast.error('E-Mail erforderlich');
      return;
    }

    try {
      const response = await base44.functions.invoke('inviteTeamMember', {
        teamId,
        email: inviteEmail,
        role: inviteRole
      });

      if (response.data.success) {
        toast.success('✅ Einladung gesendet');
        setInviteEmail('');
        setShowInvite(false);
        loadTeam();
      }
    } catch (err) {
      toast.error('Fehler beim Einladen');
    }
  };

  const removeMember = async (email) => {
    if (!confirm('Diesen Nutzer wirklich entfernen?')) return;

    try {
      const updated = team.members.filter(m => m.email !== email);
      await base44.entities.Team.update(teamId, { members: updated });
      toast.success('✅ Nutzer entfernt');
      loadTeam();
    } catch (err) {
      toast.error('Fehler beim Entfernen');
    }
  };

  if (loading || !team) return <div className="text-center py-8">⏳ Lädt...</div>;

  const roleColors = {
    owner: 'bg-purple-100 text-purple-800',
    admin: 'bg-blue-100 text-blue-800',
    member: 'bg-green-100 text-green-800',
    viewer: 'bg-gray-100 text-gray-800'
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-6 h-6 text-indigo-600" />
          {team.name}
        </h2>
        <Button
          onClick={() => setShowInvite(!showInvite)}
          className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Mitglied einladen
        </Button>
      </div>

      {showInvite && (
        <Card className="glass">
          <CardContent className="p-6 space-y-4">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
            >
              <option value="viewer">Viewer (Nur Ansicht)</option>
              <option value="member">Member (Bearbeiten)</option>
              <option value="admin">Admin (Verwalten)</option>
            </select>
            <div className="flex gap-2">
              <Button
                onClick={inviteMember}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Einladen
              </Button>
              <Button
                onClick={() => setShowInvite(false)}
                variant="outline"
                className="flex-1"
              >
                Abbrechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Mitglieder ({team.members.length})
        </h3>
        {team.members.map((member) => (
          <Card key={member.email} className="glass hover:shadow-lg transition-all">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{member.email}</p>
                <Badge className={roleColors[member.role]}>{member.role}</Badge>
              </div>
              {member.role !== 'owner' && (
                <Button
                  onClick={() => removeMember(member.email)}
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}