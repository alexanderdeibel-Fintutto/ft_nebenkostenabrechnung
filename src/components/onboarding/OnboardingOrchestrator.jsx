import React, { useState, useEffect } from 'react';
import UserTypeSelection from './UserTypeSelection';
import GuidedTour from './GuidedTour';
import { base44 } from '@/api/base44Client';

export default function OnboardingOrchestrator() {
  const [step, setStep] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const user = await base44.auth.me();
      if (!user) {
        setStep('completed');
        setLoading(false);
        return;
      }

      // Check if user has completed onboarding or has already created statements
      const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      const statements = await base44.entities.OperatingCostStatement.list();
      
      // If already has statements or onboarding completed, skip
      if (statements.length > 0 || (prefs.length > 0 && prefs[0].onboarding_completed)) {
        setStep('completed');
      } else {
        // Show onboarding only on first login (when user_type is not set)
        if (prefs.length === 0 || !prefs[0].user_type) {
          setStep('type_selection');
        } else {
          setUserType(prefs[0].user_type);
          setStep('tour');
        }
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setStep('completed');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeSelected = async (selectedType) => {
    setUserType(selectedType);
    try {
      const user = await base44.auth.me();
      const prefs = await base44.entities.UserPreferences.filter({ user_email: user.email });
      if (prefs.length > 0) {
        await base44.entities.UserPreferences.update(prefs[0].id, { user_type: selectedType });
      } else {
        await base44.entities.UserPreferences.create({ user_email: user.email, user_type: selectedType });
      }
    } catch (error) {
      console.error('Error saving user type:', error);
    }
    setStep('tour');
  };

  const handleTourComplete = () => {
    setStep('completed');
  };

  if (loading || step === 'completed') return null;

  return (
    <>
      {step === 'type_selection' && (
        <UserTypeSelection onComplete={handleTypeSelected} />
      )}
      {step === 'tour' && (
        <GuidedTour onComplete={handleTourComplete} />
      )}
    </>
  );
}