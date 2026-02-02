import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export default function useAuth() {
    const [user, setUser] = useState(null);
    const [supabaseUserId, setSupabaseUserId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        initAuth();
    }, []);

    const initAuth = async () => {
        try {
            const isAuthenticated = await base44.auth.isAuthenticated();
            
            if (isAuthenticated) {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
                
                // Sync mit Supabase wenn noch nicht geschehen
                if (!currentUser.supabase_user_id) {
                    const syncResponse = await base44.functions.invoke('syncUserWithSupabase');
                    if (syncResponse.data?.success && syncResponse.data.supabase_user_id) {
                        setSupabaseUserId(syncResponse.data.supabase_user_id);
                        // User Objekt aktualisieren
                        const updatedUser = await base44.auth.me();
                        setUser(updatedUser);
                    }
                } else {
                    setSupabaseUserId(currentUser.supabase_user_id);
                }
            }
        } catch (error) {
            console.error('Auth initialization failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await base44.auth.logout();
            setUser(null);
            setSupabaseUserId(null);
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const refreshProfile = async () => {
        await initAuth();
    };

    const isOnboardingComplete = user?.is_onboarding_complete === true;
    const selectedPlan = user?.selected_plan || null;

    return {
        user,
        supabaseUserId,
        loading,
        logout,
        refreshProfile,
        isAuthenticated: !!user,
        isOnboardingComplete,
        selectedPlan
    };
}