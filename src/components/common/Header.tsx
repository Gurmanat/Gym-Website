import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  User,
  LogOut,
  QrCode,
  ShoppingCart,
  Menu,
  X,
  Sparkles,
  Shield,
  LayoutDashboard,
  Bell
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole, NotificationItem } from '../../types';
import { getUserNotifications } from '../../services/firestore';

interface HeaderProps {
  onOpenAuth: (mode?: 'login' | 'signup') => void;
  onOpenQR: () => void;
  onOpenCart: () => void;
  activeSection: string;
  setActiveSection: (sec: string) => void;
  cartCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  onOpenQR,
  onOpenCart,
  activeSection,
  setActiveSection,
  cartCount
}) => {
  const { userProfile, role, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (userProfile && role !== 'guest') {
      getUserNotifications(userProfile.uid).then(notifs => {
        setUnreadCount(notifs.filter(n => !n.read).length);
      }).catch(console.error);
    }
  }, [userProfile, role]);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'plans', label: 'Memberships' },
    { id: 'classes', label: 'Classes' },
    { id: 'trainers', label: 'Trainers' },
    { id: 'store', label: 'Store' },
    { id: 'bmi', label: 'BMI Calculator' },
    { id: 'blog', label: 'Blog' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    if (id !== 'dashboard') {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const getRoleBadgeColor = (r: UserRole) => {
    switch (r) {
      case 'admin':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'trainer':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'receptionist':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'member':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      default:
        return 'bg-slate-700/50 text-slate-300 border-slate-600';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80 transition-all">
      {/* Top Banner for Announcement */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 text-amber-300 text-[11px] font-medium py-1.5 px-4 text-center border-b border-amber-900/40 flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>⭐ Ozmo Gym & Spa Jagraon - Rated 4.6★ on Google Reviews! Memberships starting at ₹1,499/month.</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-800 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10 group-hover:scale-105 transition">
            <span className="font-black text-lg font-serif">OZ</span>
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-white flex items-center gap-1">
              OZMO <span className="text-amber-400 font-light">GYM & SPA</span>
            </span>
            <span className="text-[10px] text-slate-400 block -mt-1 tracking-wider uppercase font-medium">
              Jagraon
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/60 p-1 rounded-full border border-slate-800/80">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                activeSection === link.id
                  ? 'bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {link.label}
            </button>
          ))}
          {role !== 'guest' && (
            <button
              onClick={() => handleNavClick('dashboard')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                activeSection === 'dashboard'
                  ? 'bg-gradient-to-r from-amber-500 to-blue-600 text-slate-950 shadow-sm'
                  : 'text-amber-400 bg-amber-950/40 hover:bg-amber-900/40 border border-amber-500/30'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
            </button>
          )}
        </nav>

        {/* Actions & User State */}
        <div className="flex items-center gap-2.5">
          {/* Notifications Icon (For authenticated users) */}
          {userProfile && role !== 'guest' && (
            <button
              onClick={() => handleNavClick('dashboard')} // Later we can expand this into a popover modal
              className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center text-[9px] font-bold text-slate-950">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          {/* Cart Icon */}
          <button
            onClick={onOpenCart}
            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Shopping Cart"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </button>

          {/* Member QR Pass Shortcut */}
          {role === 'member' && (
            <button
              onClick={onOpenQR}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold hover:bg-emerald-500/20 transition"
            >
              <QrCode className="w-3.5 h-3.5" /> QR Pass
            </button>
          )}

          {/* User Role Badge if authenticated */}
          {userProfile && role !== 'guest' && (
            <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold capitalize ${getRoleBadgeColor(role)}`}>
              <Shield className="w-3.5 h-3.5" />
              <span>{userProfile.displayName || role}</span>
            </div>
          )}

          {/* Auth / Logout Button */}
          {userProfile && role !== 'guest' ? (
            <button
              onClick={() => logout()}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-950/30 hover:border-rose-900/50 transition"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth('login')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs hover:bg-slate-700 transition"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-blue-500 text-slate-950 font-bold text-xs hover:from-amber-300 hover:to-blue-400 transition shadow-md shadow-amber-500/20"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                activeSection === link.id
                  ? 'bg-amber-500/10 text-amber-400 font-bold border border-amber-500/30'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              {link.label}
            </button>
          ))}
          {role !== 'guest' && (
            <button
              onClick={() => handleNavClick('dashboard')}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-amber-400 bg-amber-950/40 border border-amber-500/30 flex items-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" /> Go to Dashboard ({role})
            </button>
          )}
        </div>
      )}
    </header>
  );
};
