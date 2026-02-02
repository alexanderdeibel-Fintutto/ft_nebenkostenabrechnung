// Centralized Icon Set Management
import {
  Home, FileText, BarChart3, Settings, LogOut, Menu, X,
  ChevronRight, Plus, Search, Bell, User, Edit3, Trash2,
  CheckCircle, AlertCircle, Clock, Loader, Send, MessageCircle,
  Heart, Share2, Download, Upload, Copy, Zap, TrendingUp,
  Eye, EyeOff, Lock, Unlock, Filter, MoreHorizontal, ArrowLeft,
  ArrowRight, ChevronUp, ChevronDown, Calendar, MapPin, Phone,
  Mail, Smartphone, Laptop, Moon, Sun, Globe, Code, Briefcase
} from 'lucide-react';

export const ICON_SET = {
  // Navigation
  home: Home,
  menu: Menu,
  close: X,
  chevronRight: ChevronRight,
  chevronUp: ChevronUp,
  chevronDown: ChevronDown,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  back: ArrowLeft,

  // Documents
  document: FileText,
  file: FileText,

  // Data
  chart: BarChart3,
  analytics: BarChart3,
  trending: TrendingUp,

  // Actions
  add: Plus,
  edit: Edit3,
  delete: Trash2,
  search: Search,
  filter: Filter,
  copy: Copy,
  download: Download,
  upload: Upload,
  share: Share2,
  send: Send,

  // Notifications
  bell: Bell,
  message: MessageCircle,

  // Status
  success: CheckCircle,
  error: AlertCircle,
  loading: Loader,
  clock: Clock,

  // User
  user: User,
  logout: LogOut,
  settings: Settings,

  // Interaction
  heart: Heart,
  like: Heart,
  zap: Zap,

  // Visibility
  eye: Eye,
  eyeOff: EyeOff,

  // Security
  lock: Lock,
  unlock: Unlock,

  // UI
  more: MoreHorizontal,

  // Time
  calendar: Calendar,

  // Location
  mapPin: MapPin,

  // Contact
  phone: Phone,
  mail: Mail,

  // Devices
  smartphone: Smartphone,
  laptop: Laptop,

  // Theme
  moon: Moon,
  sun: Sun,

  // Web
  globe: Globe,
  code: Code,

  // Work
  briefcase: Briefcase
};

export function getIcon(name) {
  return ICON_SET[name] || ICON_SET.briefcase;
}

export function renderIcon(name, size = 4, className = '') {
  const Icon = getIcon(name);
  return <Icon className={`w-${size} h-${size} ${className}`} />;
}