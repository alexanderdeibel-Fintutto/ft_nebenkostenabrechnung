import React from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineIndicator from './components/OfflineIndicator';
import { Toaster } from '@/components/ui/sonner';
import { CrossSellProvider } from './components/crossSell';
import { ComparisonProvider } from './components/comparison/ComparisonContext';
import NotificationBell from './components/collaboration/NotificationBell';
import NotificationBellCrossApp from './components/messaging/NotificationBellCrossApp';
import { SubscriptionProvider, UpgradeButton, SubscriptionBadge } from './components/integrations/stripe';
import { I18nProvider } from './components/hooks/useI18n';
import { base44 } from '@/api/base44Client';
import NotificationBadge from './components/NotificationBadge';
import NavBar from './components/NavBar';
import AppPromoBar from './components/crossSell/AppPromoBar';
import { initSentry } from './components/analytics/SentryInit';
import { useGoogleAnalytics } from './components/analytics/GoogleAnalyticsInit';
import FeatureDiscovery from './components/onboarding/FeatureDiscovery';
import GuidedTour from './components/onboarding/GuidedTour';
import ContextualHelp from './components/help/ContextualHelp';
import OnboardingOrchestrator from './components/onboarding/OnboardingOrchestrator';
import AIBudgetWarningBanner from './components/ai/AIBudgetWarningBanner';
      import ProgressTracker from './components/gamification/ProgressTracker';
      import ProactiveTips from './components/help/ProactiveTips';
      import FeedbackWidget from './components/help/FeedbackWidget';
      import { TooltipProvider } from '@/components/ui/tooltip';
      import APP_CONFIG from './components/config/appConfig';
      import AIAssistantWidget from './components/ai/AIAssistantWidget';
      import GlobalSearch from './components/search/GlobalSearch';
      import PWAInstallPrompt from './components/pwa/PWAInstallPrompt';
      import AccessibilityPanel from './components/accessibility/AccessibilityPanel';
      import AchievementSystem from './components/gamification/AchievementSystem';
      import AutoSaveIndicator from './components/feedback/AutoSaveIndicator';
      import { ColorThemeProvider } from './components/design-system/ColorThemeManager';

// Initialize Sentry on app load
initSentry();

export default function Layout({ children, currentPageName }) {
    const [user, setUser] = React.useState(null);
    const [authLoading, setAuthLoading] = React.useState(true);
    
    // Initialize Google Analytics
    useGoogleAnalytics();

    React.useEffect(() => {
        // Service Worker registration disabled for now
        if ('serviceWorker' in navigator) {
            // navigator.serviceWorker.register('/api/apps/initializeServiceWorker')
            //     .then(reg => console.log('✅ Service Worker registered'))
            //     .catch(err => console.error('Service Worker registration failed:', err));
        }

        // Register PWA manifest
        if (!document.querySelector('link[rel="manifest"]')) {
            const link = document.createElement('link');
            link.rel = 'manifest';
            link.href = '/manifest.json';
            document.head.appendChild(link);
        }

        const initAuth = async () => {
            try {
                const user = await base44.auth.me();
                setUser(user || null);
            } catch (err) {
                console.warn('Auth not available:', err?.message);
                setUser(null);
            } finally {
                setAuthLoading(false);
            }
        };
        initAuth();
    }, []);

    if (authLoading) {
        return null;
    }

    return (
                <ErrorBoundary>
                            <I18nProvider>
                                <ColorThemeProvider>
                                    <SubscriptionProvider userEmail={user?.email} currentAppId={APP_CONFIG.id}>
                                                    <CrossSellProvider appSource={APP_CONFIG.id}>
                                                        <ComparisonProvider>
                                                            <TooltipProvider>
                                                    {user && <NavBar />}
                                                    {user && <AIBudgetWarningBanner />}
                                                    <AutoSaveIndicator status="saved" />
                                                    <AppPromoBar />
                                                    {user && (
                                                        <div className="fixed top-20 right-4 z-50 flex items-center gap-2">
                                                            <GlobalSearch />
                                                            <AccessibilityPanel />
                                                            <NotificationBadge />
                                                            <SubscriptionBadge />
                                                            <NotificationBellCrossApp />
                                                            <NotificationBell />
                                                        </div>
                                                    )}
                                                    <OfflineIndicator />
                                                    <main className="min-h-screen w-full">{children}</main>
                                                    <Toaster />
                                                    <OnboardingOrchestrator />
                                                    <ProgressTracker />
                                                    <ProactiveTips />
                                                    <FeedbackWidget />
                                                    <ContextualHelp context={currentPageName} />
                                                    <AIAssistantWidget />
                                                    <PWAInstallPrompt />
                                                    <AchievementSystem />
                                                </TooltipProvider>
                                                </ComparisonProvider>
                                                </CrossSellProvider>
                                                </SubscriptionProvider>
                                                </ColorThemeProvider>
                                                </I18nProvider>
                                                </ErrorBoundary>
    );
}