import React, { useState, useEffect } from 'react';
import { 
  Building, DollarSign, ShoppingBag, Activity, 
  Plus, ExternalLink, Mail, Phone, MapPin, 
  Sparkles, Globe, Key, AlertCircle, RefreshCw,
  LogOut, ShieldAlert, Lock, UserPlus
} from 'lucide-react';
import { supabase } from '../../utils/supabase';
import { getAllRestaurants, registerRestaurant } from '../../data/orderStore';
import { createClient } from '@supabase/supabase-js';

export default function SuperAdminDashboard() {
  const [session, setSession] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Authentication State
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Restaurant Form State
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [logo, setLogo] = useState('');
  const [themeColor, setThemeColor] = useState('#d4af37'); // Default gold
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Auto-calculated slug preview
  const slugPreview = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  // 1. Session Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfiles();
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfiles();
      else {
        setRestaurants([]);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfiles = async () => {
    setRefreshing(true);
    const data = await getAllRestaurants();
    setRestaurants(data);
    setLoading(false);
    setRefreshing(false);
  };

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
        const { error, data } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword
        });
        if (error) throw error;
        
        // Show success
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
    setLoading(true);
    await supabase.auth.signOut();
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name.trim()) {
      setFormError('Restaurant name is required.');
      return;
    }

    if (!ownerEmail.trim() || !ownerPassword.trim()) {
      setFormError('Owner Email and Password are required to create their login account.');
      return;
    }

    try {
      // 1. Create the owner auth account in Supabase using a non-persisted client
      // so it doesn't hijack or overwrite the active Super Admin session in the browser!
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const tempClient = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false }
      });

      const { error: signUpError } = await tempClient.auth.signUp({
        email: ownerEmail,
        password: ownerPassword
      });

      if (signUpError) {
        throw new Error(`Auth Account Error: ${signUpError.message}`);
      }

      // 2. Persist the restaurant profile in the database
      const payload = {
        name,
        tagline,
        logo,
        themeColor,
        address,
        phone,
        email,
        currency,
        ownerEmail
      };

      const result = await registerRestaurant(payload);

      if (result && !result.error) {
        setFormSuccess(`Successfully registered ${result.name} and created their owner account!`);
        // Reset form
        setName('');
        setTagline('');
        setLogo('');
        setThemeColor('#d4af37');
        setAddress('');
        setPhone('');
        setEmail('');
        setCurrency('USD');
        setOwnerEmail('');
        setOwnerPassword('');
        // Refresh list
        fetchProfiles();
      } else {
        throw new Error(result?.error || 'Failed to register restaurant.');
      }
    } catch (error) {
      setFormError(error.message);
    }
  };

  // Platform Analytics Calculations
  const totalRevenue = restaurants.reduce((sum, r) => sum + (r.stats?.totalRevenue || 0), 0);
  const totalOrders = restaurants.reduce((sum, r) => sum + (r.stats?.totalOrders || 0), 0);
  const activeOrders = restaurants.reduce((sum, r) => sum + (r.stats?.activeOrders || 0), 0);

  // A. Loading Screen
  if (loading) {
    return (
      <div className="admin-loading-screen">
        <div className="loading-spinner"></div>
        <p>Connecting to secure auth gateway...</p>
      </div>
    );
  }

  // B. Auth Gate Screen
  if (!session) {
    return (
      <div className="super-admin-layout auth-portal-layout">
        <div className="auth-portal-card">
          
          <div className="auth-portal-header">
            <div className="platform-badge">
              <Sparkles style={{ width: 12, height: 12 }} />
              Security Gateway
            </div>
            <h2>SaaS Operator Portal</h2>
            <p>Please authenticate to access the SaaS node console.</p>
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
              <label htmlFor="auth-email">Operator Email Address</label>
              <div className="auth-input-wrapper">
                <Mail className="auth-input-icon" />
                <input 
                  type="email" 
                  id="auth-email"
                  placeholder="admin@gustodoro.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Console Password</label>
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
                  <span>Authenticate Session</span>
                </>
              ) : (
                <>
                  <UserPlus style={{ width: 18, height: 18 }} />
                  <span>Register Operator Node</span>
                </>
              )}
            </button>

            <div className="auth-toggle-prompt">
              {authMode === 'login' ? (
                <p>
                  Deploying a new node?{' '}
                  <button type="button" className="toggle-auth-btn" onClick={() => { setAuthMode('register'); setAuthError(''); }}>
                    Register Operator Account
                  </button>
                </p>
              ) : (
                <p>
                  Already registered?{' '}
                  <button type="button" className="toggle-auth-btn" onClick={() => { setAuthMode('login'); setAuthError(''); }}>
                    Authenticate Session
                  </button>
                </p>
              )}
            </div>

          </form>

        </div>
      </div>
    );
  }

  // C. Console Screen (Logged In)
  return (
    <div className="super-admin-layout">
      
      {/* Premium Header */}
      <header className="super-admin-header">
        <div className="header-brand-container">
          <div className="platform-badge">
            <Sparkles style={{ width: 12, height: 12 }} />
            SaaS Platform Console
          </div>
          <h1>Gusto d'Oro Operator Console</h1>
          <p className="platform-subtitle">Logged in as {session.user?.email}</p>
        </div>

        <div className="admin-header-actions">
          <button 
            className={`refresh-btn ${refreshing ? 'spinning' : ''}`}
            onClick={fetchProfiles}
            aria-label="Refresh Data"
            title="Refresh statistics"
          >
            <RefreshCw style={{ width: 16, height: 16 }} />
          </button>
          <button 
            className="refresh-btn danger-logout"
            onClick={handleLogout}
            aria-label="Sign Out"
            title="Sign out of console"
          >
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        </div>
      </header>

      <main className="super-admin-content">
        
        {/* Real-time Analytics Cards */}
        <section className="admin-metrics-grid">
          
          <div className="admin-metric-card metric-gold">
            <div className="metric-icon-circle">
              <Building style={{ width: 22, height: 22 }} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{restaurants.length}</span>
              <span className="metric-label">Active Tenants</span>
            </div>
          </div>

          <div className="admin-metric-card metric-emerald">
            <div className="metric-icon-circle">
              <DollarSign style={{ width: 22, height: 22 }} />
            </div>
            <div className="metric-details">
              <span className="metric-value">${totalRevenue.toFixed(2)}</span>
              <span className="metric-label">Lifetime Revenue</span>
            </div>
          </div>

          <div className="admin-metric-card metric-blue">
            <div className="metric-icon-circle">
              <ShoppingBag style={{ width: 22, height: 22 }} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{totalOrders}</span>
              <span className="metric-label">Orders Processed</span>
            </div>
          </div>

          <div className="admin-metric-card metric-amber">
            <div className="metric-icon-circle">
              <Activity style={{ width: 22, height: 22 }} />
            </div>
            <div className="metric-details">
              <span className="metric-value">{activeOrders}</span>
              <span className="metric-label">Active Orders</span>
            </div>
          </div>

        </section>

        {/* Setup Wizard Prompt (If database is empty) */}
        {restaurants.length === 0 && (
          <section className="first-time-setup-banner">
            <div className="setup-banner-icon-ring">
              <Sparkles style={{ width: 24, height: 24 }} />
            </div>
            <div className="setup-banner-details">
              <h3>Let's configure your SaaS Node!</h3>
              <p>Your database contains zero active restaurant profiles. Create your first profile in the registration workspace below to unlock dine-in QR menus and order tracking dashboards for your first restaurant client.</p>
            </div>
          </section>
        )}

        {/* 2-Column Split Workspace */}
        <div className="admin-workspace-split">
          
          {/* Creator Form Column */}
          <section className="form-workspace-card">
            <h2 className="workspace-heading">
              <Plus style={{ width: 18, height: 18 }} />
              Register New Restaurant
            </h2>
            <p className="form-helper-text">Create an isolated dynamic sub-profile for a new restaurant client.</p>

            <form onSubmit={handleCreateRestaurant} className="creator-form">
              
              {formError && (
                <div className="form-notification error-notification">
                  <AlertCircle style={{ width: 16, height: 16 }} />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="form-notification success-notification">
                  <Sparkles style={{ width: 16, height: 16 }} />
                  <span>{formSuccess}</span>
                </div>
              )}

              <div className="form-group-row">
                <div className="form-group">
                  <label htmlFor="restaurant-name">Restaurant Name *</label>
                  <input 
                    type="text" 
                    id="restaurant-name"
                    placeholder="e.g. Pizza Paradise"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="restaurant-tagline">Tagline</label>
                  <input 
                    type="text" 
                    id="restaurant-tagline"
                    placeholder="e.g. Traditional Neapolitan Pizza"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                  />
                </div>
              </div>

              {name && (
                <div className="slug-preview-container">
                  <Globe style={{ width: 13, height: 13 }} />
                  <span>Live Dine-in URL: </span>
                  <span className="preview-url">http://localhost:5173/#/r/{slugPreview}</span>
                </div>
              )}

              <div className="form-group-row">
                <div className="form-group">
                  <label htmlFor="restaurant-email">Contact Email</label>
                  <input 
                    type="email" 
                    id="restaurant-email"
                    placeholder="contact@restaurant.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="restaurant-phone">Contact Phone</label>
                  <input 
                    type="text" 
                    id="restaurant-phone"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="restaurant-address">Address *</label>
                <input 
                  type="text" 
                  id="restaurant-address"
                  placeholder="Street Address, City, State"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label htmlFor="restaurant-owner-email">Owner Login Email *</label>
                  <input 
                    type="email" 
                    id="restaurant-owner-email"
                    placeholder="owner@restaurant.com"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="restaurant-owner-password">Owner Login Password *</label>
                  <input 
                    type="password" 
                    id="restaurant-owner-password"
                    placeholder="••••••••"
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="restaurant-logo">Logo Image URL</label>
                <input 
                  type="url" 
                  id="restaurant-logo"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                />
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label htmlFor="restaurant-color">Brand Primary Color</label>
                  <div className="color-picker-wrapper">
                    <input 
                      type="color" 
                      id="restaurant-color"
                      value={themeColor}
                      onChange={(e) => setThemeColor(e.target.value)}
                    />
                    <span className="color-hex-label">{themeColor}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="restaurant-currency">Currency</label>
                  <select 
                    id="restaurant-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="submit-register-btn">
                <Plus style={{ width: 18, height: 18 }} />
                <span>Create Restaurant Profile</span>
              </button>

            </form>
          </section>

          {/* Restaurants Directory Column */}
          <section className="directory-workspace">
            <h2 className="workspace-heading">
              <Building style={{ width: 18, height: 18 }} />
              Registered Restaurant Directory
            </h2>
            <p className="form-helper-text">Launch menus or view live kitchen orders for active tenants.</p>

            <div className="restaurant-directory-list">
              {restaurants.map((rest) => {
                const accentColor = rest.themeColor || '#d4af37';
                
                return (
                  <div key={rest.id} className="directory-tenant-card" style={{ borderLeft: `4px solid ${accentColor}` }}>
                    
                    {/* Header Details */}
                    <div className="tenant-card-header">
                      {rest.logo ? (
                        <img className="tenant-card-logo" src={rest.logo} alt={rest.name} />
                      ) : (
                        <div className="tenant-logo-initial" style={{ backgroundColor: `${accentColor}1A`, color: accentColor }}>
                          {rest.name.charAt(0)}
                        </div>
                      )}
                      <div className="tenant-card-identity">
                        <h3>{rest.name}</h3>
                        <p className="tenant-tagline">{rest.tagline || 'Menu & Ordering Service'}</p>
                      </div>
                    </div>

                    {/* Stats summary row */}
                    <div className="tenant-metrics-summary">
                      <div className="tenant-mini-stat">
                        <span className="mini-stat-val">{rest.stats?.totalOrders || 0}</span>
                        <span className="mini-stat-lbl">Orders</span>
                      </div>
                      <div className="tenant-metrics-summary">
                        <div className="tenant-mini-stat">
                          <span className="mini-stat-val">${(rest.stats?.totalRevenue || 0).toFixed(2)}</span>
                          <span className="mini-stat-lbl">Revenue</span>
                        </div>
                      </div>
                      <div className="tenant-mini-stat">
                        <span className="mini-stat-val" style={{ color: rest.stats?.activeOrders > 0 ? '#10b981' : '#888' }}>
                          {rest.stats?.activeOrders || 0}
                        </span>
                        <span className="mini-stat-lbl">Active</span>
                      </div>
                    </div>

                    {/* Contact metadata */}
                    <div className="tenant-contact-metadata">
                      {rest.phone && (
                        <span className="meta-tag"><Phone style={{ width: 11, height: 11 }} /> {rest.phone}</span>
                      )}
                      {rest.email && (
                        <span className="meta-tag"><Mail style={{ width: 11, height: 11 }} /> {rest.email}</span>
                      )}
                      {rest.address && (
                        <span className="meta-tag"><MapPin style={{ width: 11, height: 11 }} /> {rest.address}</span>
                      )}
                      {rest.ownerEmail && (
                        <span className="meta-tag" style={{ border: '1px dashed var(--gold-primary)', color: 'var(--gold-primary)', fontWeight: 500 }}>
                          <Key style={{ width: 10, height: 10, marginRight: 2 }} /> Owner: {rest.ownerEmail}
                        </span>
                      )}
                    </div>

                    {/* Action launcher buttons */}
                    <div className="tenant-action-launchers">
                      <a 
                        href={`#/r/${rest.id}`} 
                        className="launch-btn client-launch"
                        title="Open diner dining QR menu page"
                      >
                        <ExternalLink style={{ width: 13, height: 13 }} />
                        <span>Dine-in Menu</span>
                      </a>
                      <a 
                        href={`#/r/${rest.id}/owner`} 
                        className="launch-btn owner-launch"
                        title="Open kitchen orders dashboard panel"
                      >
                        <ExternalLink style={{ width: 13, height: 13 }} />
                        <span>Kitchen Dashboard</span>
                      </a>
                    </div>

                  </div>
                );
              })}

              {restaurants.length === 0 && (
                <div className="empty-directory">
                  <Activity style={{ width: 32, height: 32, opacity: 0.3 }} />
                  <p>No restaurants registered on the platform yet.</p>
                </div>
              )}
            </div>

          </section>

        </div>

      </main>
    </div>
  );
}
