import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Lock, Shield, Clock, Wifi, Download } from 'lucide-react';

export default function AdvancedPermissionsManager({ share, onUpdate }) {
  const [permissions, setPermissions] = useState(share?.permissions || {
    can_view: true,
    can_download: true,
    can_edit: false,
    can_share: false,
    can_delete: false
  });

  const [restrictions, setRestrictions] = useState(share?.restrictions || {
    ip_whitelist: [],
    time_based_access: false,
    access_from_time: '09:00',
    access_until_time: '17:00',
    allowed_days: [1, 2, 3, 4, 5],
    max_downloads: null,
    daily_download_limit: null
  });

  const [newIP, setNewIP] = useState('');
  const [level, setLevel] = useState(share?.permission_level || 'view');

  const presets = {
    view: { can_view: true, can_download: false, can_edit: false, can_share: false },
    edit: { can_view: true, can_download: true, can_edit: true, can_share: false },
    admin: { can_view: true, can_download: true, can_edit: true, can_share: true }
  };

  const applyPreset = (preset) => {
    setLevel(preset);
    setPermissions(presets[preset]);
  };

  const handleSave = () => {
    onUpdate({
      permission_level: level,
      can_view: permissions.can_view,
      can_download: permissions.can_download,
      can_edit: permissions.can_edit,
      can_share: permissions.can_share,
      can_delete: permissions.can_delete,
      restrictions
    });
  };

  const togglePermission = (key) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const addIPToWhitelist = () => {
    if (newIP && !restrictions.ip_whitelist.includes(newIP)) {
      setRestrictions(prev => ({
        ...prev,
        ip_whitelist: [...prev.ip_whitelist, newIP]
      }));
      setNewIP('');
    }
  };

  const removeIPFromWhitelist = (ip) => {
    setRestrictions(prev => ({
      ...prev,
      ip_whitelist: prev.ip_whitelist.filter(x => x !== ip)
    }));
  };

  const toggleDay = (day) => {
    setRestrictions(prev => ({
      ...prev,
      allowed_days: prev.allowed_days.includes(day)
        ? prev.allowed_days.filter(d => d !== day)
        : [...prev.allowed_days, day].sort()
    }));
  };

  const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  return (
    <div className="space-y-4">
      {/* Permission Level Presets */}
      <div className="space-y-2">
        <p className="text-xs font-medium">Berechtigungsvorlage</p>
        <div className="grid grid-cols-3 gap-2">
          {['view', 'edit', 'admin'].map(preset => (
            <Button
              key={preset}
              variant={level === preset ? 'default' : 'outline'}
              onClick={() => applyPreset(preset)}
              className="text-xs h-8"
            >
              {preset === 'view' && '👁️ Ansehen'}
              {preset === 'edit' && '✏️ Bearbeiten'}
              {preset === 'admin' && '🔑 Admin'}
            </Button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="permissions">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="permissions" className="text-xs">Berechtigungen</TabsTrigger>
          <TabsTrigger value="restrictions" className="text-xs">Einschränkungen</TabsTrigger>
        </TabsList>

        {/* Permissions */}
        <TabsContent value="permissions" className="space-y-2">
          <Card>
            <CardContent className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={permissions.can_view}
                  onCheckedChange={() => togglePermission('can_view')}
                />
                <label className="text-xs cursor-pointer flex-1">
                  Dokument ansehen
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  checked={permissions.can_download}
                  onCheckedChange={() => togglePermission('can_download')}
                />
                <label className="text-xs cursor-pointer flex-1">
                  Herunterladen
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  checked={permissions.can_edit}
                  onCheckedChange={() => togglePermission('can_edit')}
                />
                <label className="text-xs cursor-pointer flex-1">
                  Bearbeiten
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  checked={permissions.can_share}
                  onCheckedChange={() => togglePermission('can_share')}
                />
                <label className="text-xs cursor-pointer flex-1">
                  Mit anderen teilen
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  checked={permissions.can_delete}
                  onCheckedChange={() => togglePermission('can_delete')}
                />
                <label className="text-xs cursor-pointer flex-1">
                  Löschen
                </label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Restrictions */}
        <TabsContent value="restrictions" className="space-y-3">
          {/* IP Whitelist */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs flex items-center gap-1">
                <Wifi className="h-3 w-3" />
                IP-Whitelist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex gap-1">
                <input
                  type="text"
                  value={newIP}
                  onChange={(e) => setNewIP(e.target.value)}
                  placeholder="z.B. 192.168.1.1"
                  className="flex-1 px-2 py-1 border rounded text-xs"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addIPToWhitelist();
                  }}
                />
                <Button size="sm" onClick={addIPToWhitelist} className="h-7">
                  +
                </Button>
              </div>

              <div className="flex flex-wrap gap-1">
                {restrictions.ip_whitelist.map(ip => (
                  <Badge key={ip} variant="secondary" className="text-xs">
                    {ip}
                    <button
                      onClick={() => removeIPFromWhitelist(ip)}
                      className="ml-1 hover:text-red-600"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Time-based Access */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Zeitbasierter Zugriff
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={restrictions.time_based_access}
                  onCheckedChange={() => setRestrictions(prev => ({
                    ...prev,
                    time_based_access: !prev.time_based_access
                  }))}
                />
                <label className="cursor-pointer">Aktivieren</label>
              </div>

              {restrictions.time_based_access && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Von</label>
                      <input
                        type="time"
                        value={restrictions.access_from_time}
                        onChange={(e) => setRestrictions(prev => ({
                          ...prev,
                          access_from_time: e.target.value
                        }))}
                        className="w-full px-2 py-1 border rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Bis</label>
                      <input
                        type="time"
                        value={restrictions.access_until_time}
                        onChange={(e) => setRestrictions(prev => ({
                          ...prev,
                          access_until_time: e.target.value
                        }))}
                        className="w-full px-2 py-1 border rounded text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Erlaubte Tage</label>
                    <div className="flex gap-1">
                      {dayNames.map((name, i) => (
                        <button
                          key={i}
                          onClick={() => toggleDay(i)}
                          className={`flex-1 py-1 text-xs rounded border ${
                            restrictions.allowed_days.includes(i)
                              ? 'bg-purple-100 border-purple-400 font-medium'
                              : 'bg-gray-50'
                          }`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Download Limits */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs flex items-center gap-1">
                <Download className="h-3 w-3" />
                Download-Limits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Max Downloads (gesamt)
                </label>
                <input
                  type="number"
                  value={restrictions.max_downloads || ''}
                  onChange={(e) => setRestrictions(prev => ({
                    ...prev,
                    max_downloads: e.target.value ? parseInt(e.target.value) : null
                  }))}
                  placeholder="Unbegrenzt"
                  className="w-full px-2 py-1 border rounded text-xs"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Max Downloads pro Tag
                </label>
                <input
                  type="number"
                  value={restrictions.daily_download_limit || ''}
                  onChange={(e) => setRestrictions(prev => ({
                    ...prev,
                    daily_download_limit: e.target.value ? parseInt(e.target.value) : null
                  }))}
                  placeholder="Unbegrenzt"
                  className="w-full px-2 py-1 border rounded text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <Button onClick={handleSave} className="w-full">
        Berechtigungen speichern
      </Button>
    </div>
  );
}