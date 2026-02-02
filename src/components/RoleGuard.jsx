import React from 'react';
import { Lock } from 'lucide-react';
import useAuth from './useAuth';

const ROLE_PERMISSIONS = {
  admin: {
    can_create_scenarios: true,
    can_edit_scenarios: true,
    can_delete_scenarios: true,
    can_export: true,
    can_access_premium: true,
    can_manage_users: true,
    can_view_analytics: true
  },
  standard: {
    can_create_scenarios: true,
    can_edit_scenarios: true,
    can_delete_scenarios: true,
    can_export: true,
    can_access_premium: false,
    can_manage_users: false,
    can_view_analytics: false
  },
  readonly: {
    can_create_scenarios: false,
    can_edit_scenarios: false,
    can_delete_scenarios: false,
    can_export: false,
    can_access_premium: false,
    can_manage_users: false,
    can_view_analytics: false
  }
};

export function useRole() {
  const { user } = useAuth();
  
  const role = user?.user_role || user?.role === 'admin' ? 'admin' : 'standard';
  const permissions = user?.permissions || ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.standard;

  const hasPermission = (permission) => {
    return permissions[permission] === true || ROLE_PERMISSIONS[role]?.[permission] === true;
  };

  const isAdmin = role === 'admin';
  const isStandard = role === 'standard';
  const isReadOnly = role === 'readonly';

  return {
    role,
    permissions,
    hasPermission,
    isAdmin,
    isStandard,
    isReadOnly,
    user
  };
}

export default function RoleGuard({ 
  children, 
  permission, 
  fallback = null,
  showMessage = false 
}) {
  const { hasPermission } = useRole();

  if (!hasPermission(permission)) {
    if (showMessage) {
      return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            Diese Funktion ist für deine Rolle nicht verfügbar
          </p>
        </div>
      );
    }
    return fallback;
  }

  return <>{children}</>;
}