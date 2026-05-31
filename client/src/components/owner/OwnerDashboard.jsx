import React, { useState, useEffect, useCallback } from 'react';
import { Flame, Key, Lock, Mail, AlertCircle, Sparkles, LogOut, ShieldAlert } from 'lucide-react';
import { getAllOrders, clearAllOrders, getRestaurantDetails } from '../../data/orderStore';
import { supabase } from '../../utils/supabase';
import OwnerHeader from './OwnerHeader';
import StatsCards from './StatsCards';
import OrderCard from './OrderCard';
import OrderHistoryTable from './OrderHistoryTable';
import MenuManagement from './MenuManagement';

export default function OwnerDashboard({ restaurantId = 'gusto-doro' }) {
  const [orders, setOrders] = useState([]);
  const [restaurantName, setRestaurantName] = useState("Gusto d'Oro");
  const [restaurantDetails, setRestaurantDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'menu'

  // Authentication State
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // 1. Session Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingSession(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoadingSession(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    // Only refresh orders if user is authenticated and authorized
    const ownerEmailAddress = restaurantDetails?.owneremail || restaurantDetails?.ownerEmail || '';
    const userEmail = session?.user?.email?.toLowerCase() || '';
    const hasAccess = !ownerEmailAddress || userEmail === ownerEmailAddress.toLowerCase();
    
    if (session && hasAccess) {
      const data = await getAllOrders(restaurantId);
      setOrders(data);
    }
  }, [restaurantId, restaurantDetails, session]);

  // Initial load + poll every 3 seconds for new orders from customer tab
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Load restaurant metadata
  useEffect(() => {
    async function loadDetails() {
      setDetailsLoading(true);
      const details = await getRestaurantDetails(restaurantId);
      if (details) {
        setRestaurantDetails(details);
        setRestaurantName(details.name);
        if (details.themeColor) {
          document.documentElement.style.setProperty('--gold-primary', details.themeColor);
          document.title = `${details.name} | Kitchen Dashboard`;
        }
      }
      setDetailsLoading(false);
    }
    loadDetails();
  }, [restaurantId]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);

    try {
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword
        });
        if (error) throw error;
        setAuthSuccess('Registration successful! You can now log in using your credentials.');
        setAuthMode('login');
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleClearHistory = async () => {
    if (window.confirm('Clear ALL order history? This cannot be undone.')) {
      await clearAllOrders(restaurantId);
      refresh();
    }
  };

  const ownerEmailAddress = restaurantDetails?.owneremail || restaurantDetails?.ownerEmail || '';
  const isAuthorized = session && (
    !ownerEmailAddress || 
    session.user?.email?.toLowerCase() === ownerEmailAddress.toLowerCase()
  );

  // A. Connecting / Fetching state
  if (loadingSession || (session && detailsLoading)) {
    return (
      <div className="admin-loading-screen">
        <div className="loading-spinner"></div>
        <p>Verifying kitchen dashboard credentials...</p>
      </div>
    );
  }

  // B. Auth Gate Screen (Not Logged In)
  if (!session) {
    return (
      <div className="super-admin-layout auth-portal-layout">
        <div className="auth-portal-card" style={{ borderTop: '4px solid var(--gold-primary)' }}>
          
          <div className="auth-portal-header">
            <div className="platform-badge" style={{ color: 'var(--gold-primary)', background: 'rgba(212, 175, 55, 0.1)' }}>
              <Flame style={{ width: 12, height: 12, marginRight: 4 }} />
              Kitchen Console
            </div>
            <h2>{restaurantName} Kitchen</h2>
            <p>Please authenticate to access the live order dashboard.</p>
          </div>

          <form onSubmit={handleAuthSubmit} className="creator-form auth-form">
            
            {authError && (
              <div className="form-notification error-notification">
                <AlertCircle style={{ width: 16, height: 16 }} />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="form-notification success-notification">
                <Sparkles style={{ width: 16, height: 16 }} />
                <span>{authSuccess}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">Kitchen Owner Email</label>
              <div className="auth-input-wrapper">
                <Mail className="auth-input-icon" />
                <input 
                  type="email" 
                  id="auth-email"
                  placeholder="owner@restaurant.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Kitchen Password</label>
              <div className="auth-input-wrapper">
                <Lock className="auth-input-icon" />
                <input 
                  type="password" 
                  id="auth-password"
                  placeholder="••••••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="submit-register-btn auth-submit-btn" disabled={authLoading}>
              {authLoading ? (
                <div className="loading-spinner mini-spinner"></div>
              ) : authMode === 'login' ? (
                <>
                  <Key style={{ width: 18, height: 18 }} />
                  <span>Open Kitchen Dashboard</span>
                </>
              ) : (
                <>
                  <Sparkles style={{ width: 18, height: 18 }} />
                  <span>Register Owner Account</span>
                </>
              )}
            </button>

            <div className="auth-toggle-prompt">
              {authMode === 'login' ? (
                <p>
                  Need an owner account?{' '}
                  <button type="button" className="toggle-auth-btn" onClick={() => { setAuthMode('register'); setAuthError(''); }}>
                    Register Account
                  </button>
                </p>
              ) : (
                <p>
                  Already registered?{' '}
                  <button type="button" className="toggle-auth-btn" onClick={() => { setAuthMode('login'); setAuthError(''); }}>
                    Log In
                  </button>
                </p>
              )}
            </div>

          </form>

        </div>
      </div>
    );
  }

  // C. Access Denied Screen (Logged in but unauthorized)
  if (!isAuthorized) {
    return (
      <div className="super-admin-layout auth-portal-layout">
        <div className="auth-portal-card" style={{ maxWidth: 480, textAlign: 'center', borderTop: '4px solid #ef4444' }}>
          <div className="setup-banner-icon-ring" style={{ margin: '0 auto 1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <ShieldAlert style={{ width: 24, height: 24 }} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Access Denied
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
            You are logged in as <strong>{session.user?.email}</strong>. This account does not have access permissions for the kitchen dashboard of <strong>{restaurantName}</strong>.
          </p>
          <div className="first-time-setup-banner" style={{ textAlign: 'left', margin: '0 0 1.5rem 0', padding: '1.2rem', background: 'rgba(255,255,255,0.02)' }}>
            <div className="setup-banner-details">
              <h3 style={{ fontSize: '0.95rem', color: 'var(--gold-primary)' }}>Authorization Required</h3>
              <p style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                Please log out and authenticate with the owner email address configured for this restaurant profile (<strong>{ownerEmailAddress}</strong>).
              </p>
            </div>
          </div>
          <button onClick={handleLogout} className="submit-register-btn" style={{ margin: '0 auto', background: '#ef4444' }}>
            <LogOut style={{ width: 16, height: 16 }} />
            <span>Sign Out & Switch Account</span>
          </button>
        </div>
      </div>
    );
  }

  // Split orders into active and served
  const activeOrders = orders.filter(o => o.status !== 'served');
  const hasActive    = activeOrders.length > 0;

  // D. Full Kitchen Dashboard Screen (Authorized)
  return (
    <div className="owner-dashboard">
      <OwnerHeader
        onRefresh={refresh}
        onClearHistory={handleClearHistory}
        orderCount={orders.length}
        restaurantName={restaurantName}
        restaurantId={restaurantId}
        onLogout={handleLogout}
        showLogout={true}
      />

      <main className="owner-content">
        {/* Dashboard Tabs Switcher */}
        <div className="owner-dashboard-tabs">
          <button 
            className={`dashboard-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders Dashboard
          </button>
          <button 
            className={`dashboard-tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            Manage Menu Items
          </button>
        </div>

        {activeTab === 'orders' ? (
          <>
            {/* Stats */}
            <StatsCards orders={orders} />

            {/* Active / Live Orders */}
            <section className="active-orders-section">
              <h2 className="section-heading">
                <Flame style={{ width: 20, height: 20 }} />
                Live Orders
                {hasActive && <span className="live-pulse-dot" />}
              </h2>

              {hasActive ? (
                <div className="orders-feed">
                  {activeOrders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onStatusChange={refresh}
                    />
                  ))}
                </div>
              ) : (
                <div className="no-active-orders">
                  <div className="no-orders-icon-ring">
                    <Flame />
                  </div>
                  <h3>All caught up!</h3>
                  <p>No active orders right now. New orders from diners will appear here in real-time.</p>
                </div>
              )}
            </section>

            {/* Served / History */}
            <OrderHistoryTable orders={orders} />
          </>
        ) : (
          <MenuManagement restaurantId={restaurantId} />
        )}
      </main>
    </div>
  );
}
