/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AGB from './pages/AGB';
import AIAssistant from './pages/AIAssistant';
import AISettings from './pages/AISettings';
import AIUsageReports from './pages/AIUsageReports';
import AIWorkflowManagement from './pages/AIWorkflowManagement';
import AdminDashboard from './pages/AdminDashboard';
import AdminDashboardPersonalized from './pages/AdminDashboardPersonalized';
import AdminPanel from './pages/AdminPanel';
import AdminSubscriptions from './pages/AdminSubscriptions';
import Analytics from './pages/Analytics';
import ApiDocs from './pages/ApiDocs';
import ApiKeyManager from './pages/ApiKeyManager';
import Billing from './pages/Billing';
import BillingHistory from './pages/BillingHistory';
import BillingSuccess from './pages/BillingSuccess';
import CrossSellAnalytics from './pages/CrossSellAnalytics';
import Dashboard from './pages/Dashboard';
import DashboardNew from './pages/DashboardNew';
import DataIntegration from './pages/DataIntegration';
import Datenschutz from './pages/Datenschutz';
import DocumentManager from './pages/DocumentManager';
import DocumentSharingHub from './pages/DocumentSharingHub';
import DocumentTemplates from './pages/DocumentTemplates';
import GoLiveChecklist from './pages/GoLiveChecklist';
import HelpCenter from './pages/HelpCenter';
import Home from './pages/Home';
import Impressum from './pages/Impressum';
import IntegrationManager from './pages/IntegrationManager';
import IntegrityCheckPage from './pages/IntegrityCheckPage';
import Messaging from './pages/Messaging';
import MyDocuments from './pages/MyDocuments';
import NKPricing from './pages/NKPricing';
import Nebenkostenabrechnung from './pages/Nebenkostenabrechnung';
import Onboarding from './pages/Onboarding';
import OperatingCostReporting from './pages/OperatingCostReporting';
import PaymentManagement from './pages/PaymentManagement';
import Pricing from './pages/Pricing';
import ProductionChecklist from './pages/ProductionChecklist';
import Profile from './pages/Profile';
import Properties from './pages/Properties';
import PropertyDocuments from './pages/PropertyDocuments';
import Register from './pages/Register';
import Reports from './pages/Reports';
import RevenueAnalytics from './pages/RevenueAnalytics';
import Settings from './pages/Settings';
import SharedDocumentsCrossApp from './pages/SharedDocumentsCrossApp';
import Tasks from './pages/Tasks';
import TemplateManager from './pages/TemplateManager';
import TenantPortal from './pages/TenantPortal';
import UpgradeSuccess from './pages/UpgradeSuccess';
import UserManagement from './pages/UserManagement';
import UserSettings from './pages/UserSettings';
import Verify from './pages/Verify';
import VerifyEmail from './pages/VerifyEmail';
import ViewStatement from './pages/ViewStatement';
import WebhookTestingDashboard from './pages/WebhookTestingDashboard';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AGB": AGB,
    "AIAssistant": AIAssistant,
    "AISettings": AISettings,
    "AIUsageReports": AIUsageReports,
    "AIWorkflowManagement": AIWorkflowManagement,
    "AdminDashboard": AdminDashboard,
    "AdminDashboardPersonalized": AdminDashboardPersonalized,
    "AdminPanel": AdminPanel,
    "AdminSubscriptions": AdminSubscriptions,
    "Analytics": Analytics,
    "ApiDocs": ApiDocs,
    "ApiKeyManager": ApiKeyManager,
    "Billing": Billing,
    "BillingHistory": BillingHistory,
    "BillingSuccess": BillingSuccess,
    "CrossSellAnalytics": CrossSellAnalytics,
    "Dashboard": Dashboard,
    "DashboardNew": DashboardNew,
    "DataIntegration": DataIntegration,
    "Datenschutz": Datenschutz,
    "DocumentManager": DocumentManager,
    "DocumentSharingHub": DocumentSharingHub,
    "DocumentTemplates": DocumentTemplates,
    "GoLiveChecklist": GoLiveChecklist,
    "HelpCenter": HelpCenter,
    "Home": Home,
    "Impressum": Impressum,
    "IntegrationManager": IntegrationManager,
    "IntegrityCheckPage": IntegrityCheckPage,
    "Messaging": Messaging,
    "MyDocuments": MyDocuments,
    "NKPricing": NKPricing,
    "Nebenkostenabrechnung": Nebenkostenabrechnung,
    "Onboarding": Onboarding,
    "OperatingCostReporting": OperatingCostReporting,
    "PaymentManagement": PaymentManagement,
    "Pricing": Pricing,
    "ProductionChecklist": ProductionChecklist,
    "Profile": Profile,
    "Properties": Properties,
    "PropertyDocuments": PropertyDocuments,
    "Register": Register,
    "Reports": Reports,
    "RevenueAnalytics": RevenueAnalytics,
    "Settings": Settings,
    "SharedDocumentsCrossApp": SharedDocumentsCrossApp,
    "Tasks": Tasks,
    "TemplateManager": TemplateManager,
    "TenantPortal": TenantPortal,
    "UpgradeSuccess": UpgradeSuccess,
    "UserManagement": UserManagement,
    "UserSettings": UserSettings,
    "Verify": Verify,
    "VerifyEmail": VerifyEmail,
    "ViewStatement": ViewStatement,
    "WebhookTestingDashboard": WebhookTestingDashboard,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};