import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Signup from './pages/Signup';           // existing business onboarding wizard
import SignupAuth from './pages/SignupAuth';    // new user account creation
import Login from './pages/Login';             // new login page
import Dashboard from './pages/Dashboard';
import { api } from './services/api';

function App() {
  const [user, setUser] = useState(api.getCurrentUser());
  const [business, setBusiness] = useState(api.getCurrentBusiness());

  useEffect(() => {
    setUser(api.getCurrentUser());
    setBusiness(api.getCurrentBusiness());
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleSignupAuthSuccess = (userData) => {
    setUser(userData);
  };

  const handleOnboardingSuccess = (businessData) => {
    setBusiness(businessData);
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setBusiness(null);
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar business={business} onLogout={handleLogout} />

        <main className="flex-1 flex flex-col">
          <Routes>
            {/* ── Auth routes (always accessible) ─────────────────────── */}
            <Route
              path="/login"
              element={
                user ? (
                  <Navigate to={business ? '/dashboard' : '/'} replace />
                ) : (
                  <Login onLoginSuccess={handleLoginSuccess} />
                )
              }
            />
            <Route
              path="/signup"
              element={
                user ? (
                  <Navigate to={business ? '/dashboard' : '/'} replace />
                ) : (
                  <SignupAuth onSignupSuccess={handleSignupAuthSuccess} />
                )
              }
            />

            {/* ── Onboarding wizard (requires user auth, no business yet) ─ */}
            <Route
              path="/"
              element={
                !user ? (
                  <Navigate to="/login" replace />
                ) : business ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Signup onSignupSuccess={handleOnboardingSuccess} />
                )
              }
            />

            {/* ── Dashboard (requires user auth + business) ─────────────── */}
            <Route
              path="/dashboard"
              element={
                !user ? (
                  <Navigate to="/login" replace />
                ) : business ? (
                  <Dashboard initialBusiness={business} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />

            {/* ── Catch-all ─────────────────────────────────────────────── */}
            <Route path="*" element={<Navigate to={user ? (business ? '/dashboard' : '/') : '/login'} replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
