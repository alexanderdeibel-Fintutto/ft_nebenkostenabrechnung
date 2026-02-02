import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Crown } from 'lucide-react';
import { useSubscription } from './hooks';
import UpgradeModal from './UpgradeModal';

export default function UpgradeButton({ 
  appId, 
  variant = "default", 
  size = "default", 
  className = "", 
  children,
  highlightTier = null 
}) {
  const [showModal, setShowModal] = useState(false);
  const { hasBundle, loading } = useSubscription();

  if (loading) {
    return null;
  }

  if (hasBundle) {
    return null;
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setShowModal(true)}
        className={className || `bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white`}
      >
        <Crown className="w-4 h-4 mr-2" />
        {children || 'Upgrade'}
      </Button>

      <UpgradeModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        appId={appId}
        highlightTier={highlightTier}
      />
    </>
  );
}