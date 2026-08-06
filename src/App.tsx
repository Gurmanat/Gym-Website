import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { QRCodeModal } from './components/common/QRCodeModal';
import { InvoiceModal } from './components/common/InvoiceModal';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { AuthModal } from './components/auth/AuthModal';

// Landing page sections
import { HeroSection } from './components/landing/HeroSection';
import { AboutSection } from './components/landing/AboutSection';
import { FeaturesSection } from './components/landing/FeaturesSection';
import { MembershipPlans } from './components/landing/MembershipPlans';
import { ClassesSection } from './components/landing/ClassesSection';
import { TrainersSection } from './components/landing/TrainersSection';
import { GallerySection } from './components/landing/GallerySection';
import { BMICalculator } from './components/landing/BMICalculator';
import { TestimonialsSection } from './components/landing/TestimonialsSection';
import { BlogSection } from './components/landing/BlogSection';
import { FAQSection } from './components/landing/FAQSection';
import { ContactSection } from './components/landing/ContactSection';

// Dashboards & Modules
import { MemberDashboard } from './components/dashboards/MemberDashboard';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { TrainerDashboard } from './components/dashboards/TrainerDashboard';
import { ReceptionistDashboard } from './components/dashboards/ReceptionistDashboard';
import { StaffDashboard } from './components/dashboards/StaffDashboard';
import { StoreModule } from './components/modules/StoreModule';

import { OrderItem, PaymentRecord } from './types';

const MainAppContent: React.FC = () => {
  const { currentUser, role } = useAuth();

  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'store'>('landing');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [isQROpen, setIsQROpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<PaymentRecord | null>(null);

  // Store Cart state
  const [cart, setCart] = useState<OrderItem[]>([]);

  const [activeSection, setActiveSection] = useState<string>('home');

  const openLogin = () => {
    setAuthInitialMode('login');
    setIsAuthOpen(true);
  };

  const openSignup = () => {
    setAuthInitialMode('signup');
    setIsAuthOpen(true);
  };

  const handleOpenAuth = (mode?: 'login' | 'signup') => {
    if (mode === 'signup') {
      openSignup();
    } else {
      openLogin();
    }
  };

  const handleSetActiveSection = (sec: string) => {
    setActiveSection(sec);
    if (sec === 'store') {
      setCurrentView('store');
    } else if (sec === 'dashboard') {
      if (!currentUser) {
        openLogin();
      } else {
        setCurrentView('dashboard');
      }
    } else {
      setCurrentView('landing');
      setTimeout(() => {
        const el = document.getElementById(sec);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 50);
    }
  };

  const handlePlanSelect = () => {
    if (!currentUser) {
      openSignup();
    } else {
      setCurrentView('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Main Header */}
      <Header
        onOpenAuth={handleOpenAuth}
        onOpenQR={() => setIsQROpen(true)}
        onOpenCart={() => setCurrentView('store')}
        activeSection={currentView === 'landing' ? activeSection : currentView}
        setActiveSection={handleSetActiveSection}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
      />

      {/* Main Page Body */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <>
            <HeroSection
              onOpenAuth={openSignup}
              onExplorePlans={() => {
                const el = document.getElementById('plans');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />
            <AboutSection />
            <FeaturesSection />
            <MembershipPlans
              onOpenAuth={openSignup}
              onOpenQR={() => setIsQROpen(true)}
              onSelectPlan={handlePlanSelect}
            />
            <ClassesSection onOpenAuth={openLogin} />
            <TrainersSection onOpenAuth={openLogin} />
            <GallerySection />
            <BMICalculator />
            <TestimonialsSection />
            <BlogSection />
            <FAQSection />
            <ContactSection />
          </>
        )}

        {currentView === 'store' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <StoreModule
              cart={cart}
              setCart={setCart}
              onOpenInvoice={(payment) => setActiveInvoice(payment)}
            />
          </div>
        )}

        {currentView === 'dashboard' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {role === 'member' && (
              <MemberDashboard
                onOpenQR={() => setIsQROpen(true)}
                onOpenInvoice={(payment) => setActiveInvoice(payment)}
              />
            )}

            {role === 'admin' && <AdminDashboard />}

            {(role === 'trainer' || role === 'receptionist') && (
              <StaffDashboard
                onOpenInvoice={(payment) => setActiveInvoice(payment)}
                onOpenQR={() => setIsQROpen(true)}
              />
            )}

            {(role === 'guest' || !currentUser) && (
              <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-4 max-w-lg mx-auto">
                <h3 className="text-xl font-bold text-white">Sign In Required</h3>
                <p className="text-xs text-slate-400">
                  Please log in to your Ozmo Gym & Spa Jagraon account to access your role-specific portal.
                </p>
                <button
                  onClick={openLogin}
                  className="py-2.5 px-6 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
                >
                  Sign In Now
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Floating Tools */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} initialMode={authInitialMode} />

      <QRCodeModal isOpen={isQROpen} onClose={() => setIsQROpen(false)} />

      <InvoiceModal payment={activeInvoice} onClose={() => setActiveInvoice(null)} />

      <WhatsAppButton />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

export default App;
