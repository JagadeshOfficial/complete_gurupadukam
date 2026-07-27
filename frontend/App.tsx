import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { OnboardingFlow } from './components/OnboardingFlow';
import { Home } from './pages/Home';
import { Cart } from './pages/Cart';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { PasswordReset } from './pages/PasswordReset';
import { TrackOrder } from './pages/TrackOrder';
import { AdminDashboard } from './pages/AdminDashboard';
import { About } from './pages/About';
import { Invoice } from './pages/Invoice';
import { Profile } from './pages/Profile';
import { Support } from './pages/Support';
import { ShippingPolicy } from './pages/ShippingPolicy';
import { FAQ } from './pages/FAQ';

// Vedic Pages
import { BookPriest } from './pages/BookPriest';
import { Satsang } from './pages/Satsang';
import { PurohitDashboard } from './pages/PurohitDashboard';
import { CottageDashboard } from './pages/CottageDashboard';
import { PriestProfile } from './pages/PriestProfile';
import { Marketplace } from './pages/Marketplace';
import { PadukaAI } from './pages/PadukaAI';
import { StoreMenu } from './pages/StoreMenu';

const AppContent: React.FC = () => {
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    return !sessionStorage.getItem('onboarding_completed');
  });

  const handleOnboardingComplete = () => {
    sessionStorage.setItem('onboarding_completed', 'true');
    setShowOnboarding(false);
  };

  return (
    <>
      {showOnboarding && <OnboardingFlow onComplete={handleOnboardingComplete} />}
      
      <Routes>
        {/* Standalone routes without standard layout */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/invoice" element={<Invoice />} />
        
        {/* Routes with standard layout */}
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/reset-password" element={<PasswordReset />} />
              <Route path="/track-order" element={<TrackOrder />} />
              <Route path="/about" element={<About />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/support" element={<Support />} />
              <Route path="/shipping-policy" element={<ShippingPolicy />} />
              <Route path="/faq" element={<FAQ />} />
              
              {/* Vedic routes */}
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/store/:id" element={<StoreMenu />} />
              <Route path="/paduka-ai" element={<PadukaAI />} />
              <Route path="/book-priest" element={<BookPriest />} />
              <Route path="/vaidika-purohita-peetham" element={<BookPriest />} />
              <Route path="/vaidika-purohita-peetam" element={<BookPriest />} />
              <Route path="/vaidika-acharya-peetham" element={<BookPriest />} />
              <Route path="/vaidika-acharya-peetam" element={<BookPriest />} />
              <Route path="/acharya/:id" element={<PriestProfile />} />
              <Route path="/purohita/:id" element={<PriestProfile />} />
              <Route path="/satsang" element={<Satsang />} />
              <Route path="/priest" element={<PurohitDashboard />} />
              <Route path="/cottage" element={<CottageDashboard />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
};

export default App;
