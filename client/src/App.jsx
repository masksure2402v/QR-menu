import React, { useState, useEffect } from 'react';
import { ShoppingBag, Sparkles, Key, UtensilsCrossed, BellRing } from 'lucide-react';
import { saveOrder, getRestaurantDetails, getAllRestaurants, getMenuItems, getCategories } from './data/orderStore';

import NotificationToast from './components/NotificationToast';
import MenuGrid from './components/MenuGrid';
import CustomizerModal from './components/CustomizerModal';
import CartDrawer from './components/CartDrawer';
import OrderStatusModal from './components/OrderStatusModal';
import OwnerDashboard from './components/owner/OwnerDashboard';
import SuperAdminDashboard from './components/admin/SuperAdminDashboard';

export default function App() {
  // 0. PATHNAME-BASED ROUTING WITH SEGMENT PARSING & SPA LINK INTERCEPTOR
  const [route, setRoute] = useState(window.location.pathname);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuLoading, setMenuItemsLoading] = useState(true);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPopState);

    // Global listener to intercept internal standard links and routing them as a SPA pushState
    const handleLinkClick = (e) => {
      const anchor = e.target.closest('a');
      if (anchor && anchor.href && anchor.target !== '_blank') {
        const url = new URL(anchor.href);
        if (url.origin === window.location.origin) {
          e.preventDefault();
          window.history.pushState(null, '', url.pathname);
          setRoute(url.pathname);
        }
      }
    };
    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  const getRouteInfo = () => {
    if (route === '/admin') {
      return { type: 'admin' };
    }
    const parts = route.split('/').filter(Boolean); // e.g. ["vegan-cafe"] or ["vegan-cafe", "owner"]
    if (parts.length > 0) {
      const slug = parts[0];
      if (parts[1] === 'owner') {
        return { type: 'owner', slug };
      }
      return { type: 'menu', slug };
    }
    return { type: 'menu', slug: 'gusto-doro' };
  };

  const routeInfo = getRouteInfo();

  // Active Restaurant Metadata State
  const [restaurantInfo, setRestaurantInfo] = useState(null);
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [platformsLoading, setPlatformsLoading] = useState(true);

  // 1. STATE BINDINGS
  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem('gdo_cart_react');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  
  const [tableNo, setTableNo] = useState('Table 04');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [customizerItem, setCustomizerItem] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [waiterCall, setWaiterCall] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [cartBounce, setCartBounce] = useState(false);

  // Sync cart list to LocalStorage
  useEffect(() => {
    localStorage.setItem('gdo_cart_react', JSON.stringify(cart));
  }, [cart]);

  // 0.1 Fetch all profiles on mount to determine platform initialization
  useEffect(() => {
    async function checkRestaurants() {
      const list = await getAllRestaurants();
      setAllRestaurants(list);
      setPlatformsLoading(false);
    }
    checkRestaurants();
  }, [route]);

  // 0.2 Auto redirect root `/` or empty route to the first active restaurant profile
  useEffect(() => {
    if (!platformsLoading && allRestaurants.length > 0 && (route === '' || route === '/')) {
      const firstSlug = allRestaurants[0].id;
      window.history.replaceState(null, '', `/${firstSlug}`);
      setRoute(`/${firstSlug}`);
    }
  }, [platformsLoading, allRestaurants, route]);

  // Fetch restaurant details and dynamic menu items on load or slug change
  useEffect(() => {
    if (routeInfo.type !== 'admin' && routeInfo.slug) {
      async function loadRestaurant() {
        setMenuItemsLoading(true);
        const details = await getRestaurantDetails(routeInfo.slug);
        if (details) {
          setRestaurantInfo(details);
        } else {
          // Reset to default fallback if not found
          setRestaurantInfo({
            id: 'gusto-doro',
            name: "Gusto d'Oro",
            tagline: "Fine Italian Dining & Artisanal Cocktails",
            themeColor: '#d4af37'
          });
        }

        // Fetch delicacies dynamically from database
        const dbItems = await getMenuItems(routeInfo.slug);
        setMenuItems(dbItems || []);

        // Fetch custom categories dynamically from database
        const dbCats = await getCategories(routeInfo.slug);
        setCategories(dbCats || []);

        setMenuItemsLoading(false);
      }
      loadRestaurant();
    }
  }, [routeInfo.slug, routeInfo.type]);

  // Apply Brand primary theme color and update document title dynamically!
  useEffect(() => {
    if (routeInfo.type === 'admin') {
      document.documentElement.style.setProperty('--gold-primary', '#d4af37');
      document.title = "Platform Console | Gusto d'Oro";
    } else if (restaurantInfo) {
      const color = restaurantInfo.themeColor || '#d4af37';
      document.documentElement.style.setProperty('--gold-primary', color);
      document.title = `${restaurantInfo.name} | Dine-in Menu`;
    }
  }, [restaurantInfo, routeInfo.type]);

  // A. Platform Loading Screen
  if (platformsLoading) {
    return (
      <div className="admin-loading-screen">
        <div className="loading-spinner"></div>
        <p>Initializing Sabor Hub Platform...</p>
      </div>
    );
  }

  // B. Platform Setup Wizard (Database contains 0 restaurants)
  if (allRestaurants.length === 0 && routeInfo.type !== 'admin') {
    return (
      <div className="super-admin-layout auth-portal-layout">
        <div className="auth-portal-card" style={{ maxWidth: 480, textAlign: 'center' }}>
          <div className="setup-banner-icon-ring" style={{ margin: '0 auto 1rem' }}>
            <Sparkles style={{ width: 24, height: 24 }} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Platform Node Offline
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
            Welcome to your QR-Menu SaaS platform! No active restaurant profiles are registered on this database node yet.
          </p>
          <div className="first-time-setup-banner" style={{ textAlign: 'left', margin: '0 0 1.5rem 0', padding: '1.2rem' }}>
            <div className="setup-banner-details">
              <h3 style={{ fontSize: '0.95rem' }}>Console Configuration Required</h3>
              <p style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                Please access the platform operator portal to authenticate, register your master operator account, and publish your first restaurant profile to bring the menus online.
              </p>
            </div>
          </div>
          <a href="/admin" className="submit-register-btn" style={{ textDecoration: 'none', margin: '0 auto' }}>
            <Key style={{ width: 16, height: 16 }} />
            <span>Launch Operator Console</span>
          </a>
        </div>
      </div>
    );
  }

  // Render Super Admin Portal
  if (routeInfo.type === 'admin') {
    return <SuperAdminDashboard />;
  }

  // Render Owner Dashboard
  if (routeInfo.type === 'owner') {
    return <OwnerDashboard restaurantId={routeInfo.slug} />;
  }

  // 2. STATE HANDLERS
  const handleCallWaiter = () => {
    setWaiterCall(true);
    setTimeout(() => {
      setWaiterCall(false);
    }, 4000);
  };

  const handleCustomizeItem = (item) => {
    setCustomizerItem(item);
  };

  const handleCloseCustomizer = () => {
    setCustomizerItem(null);
  };

  const handleAddCustomizedToCart = (customized) => {
    // Generate unique key hash representing this exact configuration
    const exclStr = customized.excludedContents.sort().join(',');
    const extStr = customized.selectedExtras.map(e => e.id).sort().join(',');
    const configHash = `${customized.menuItemId}_excl[${exclStr}]_ext[${extStr}]_pref[${customized.preference}]`;

    setCart(prevCart => {
      const matchIndex = prevCart.findIndex(
        item => item.configHash === configHash && item.specialNotes === customized.specialNotes
      );

      if (matchIndex > -1) {
        // Increment count
        const newCart = [...prevCart];
        newCart[matchIndex].quantity += customized.quantity;
        return newCart;
      } else {
        // Append brand new entry
        return [
          {
            id: `cart-item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            configHash,
            ...customized
          },
          ...prevCart
        ];
      }
    });

    // Close Customizer Modal
    setCustomizerItem(null);

    // Trigger Cart Button scale bounce glow
    setCartBounce(true);
    setTimeout(() => {
      setCartBounce(false);
    }, 800);
  };

  const handleAdjustCartQty = (cartItemId, amount) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.id === cartItemId) {
            return { ...item, quantity: item.quantity + amount };
          }
          return item;
        })
        .filter(item => item.quantity > 0);
    });
  };

  const handleRemoveFromCart = (cartItemId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== cartItemId));
  };

  const handleClearAllCart = () => {
    setCart([]);
  };

  const handleCheckoutOrder = async () => {
    if (cart.length === 0) return;

    // Build unique ticket summary specifics
    const orderNumber = `${tableNo} | GDO-` + Math.floor(1000 + Math.random() * 9000);
    const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const grandTotal = subtotal + (subtotal * 0.10) + (subtotal * 0.05);

    // Date Timestamp
    const date = new Date();
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    const strTime = `${hours}:${minutes} ${ampm}`;

    const receipt = {
      orderNumber,
      items: [...cart],
      grandTotal,
      timestamp: `Today, ${strTime}`,
      tableNo
    };

    // Persist order to backend DB
    const saved = await saveOrder(receipt, routeInfo.slug);

    // Close Cart Panel Drawer
    setIsCartOpen(false);
    
    // Set active Receipt state (triggers visual Order Timeline Modal)
    setPlacedOrder(saved || receipt);

    // Reset Basket basket completely
    setCart([]);
  };

  const handleCloseReceiptModal = () => {
    setPlacedOrder(null);
  };

  // 3. CART CALCULATION BADGES
  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartSubtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const grandTotalCartAmount = totalCartSubtotal + (totalCartSubtotal * 0.10) + (totalCartSubtotal * 0.05);

  return (
    <div className="app-container">
      
      {/* 3.1 Luxury Brand Header */}
      <header className="app-header">
        <div className="header-left">
          <span className="restaurant-logo">{restaurantInfo?.name || "Gusto d'Oro"}</span>
        </div>
      </header>

      {/* 3.2 Main Content Viewport */}
      <main className="app-content">
        
        {/* Welcome Section */}
        <section className="hero-section">
          <h1>{restaurantInfo?.name || "Vegan cafe"}</h1>
        </section>

        {/* Dynamic Menu Filtering Search Grid */}
        {menuLoading ? (
          <div className="loading-spinner" style={{ margin: '4rem auto' }}></div>
        ) : (
          <MenuGrid
            items={menuItems}
            categories={categories}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onCustomize={handleCustomizeItem}
          />
        )}

      </main>

      {/* 3.3 Dynamic Floating Basket CTA button */}
      <button 
        id="floating-cart-btn" 
        className={`floating-cart-btn ${totalCartQty > 0 ? '' : 'hidden'} ${cartBounce ? 'pulse-glow' : ''}`}
        aria-label="View Shopping Cart"
        onClick={() => setIsCartOpen(true)}
      >
        <div className="cart-btn-content">
          <span className="cart-icon-wrapper">
            <ShoppingBag />
            <span id="cart-count-badge" className="cart-count-badge">
              {totalCartQty}
            </span>
          </span>
          <span className="cart-btn-price-label">View Order</span>
          <span id="cart-total-badge" className="cart-total-badge">
            ₹{grandTotalCartAmount.toFixed(2)}
          </span>
        </div>
      </button>

      {/* 3.4 Ingredient Customizer bottom sheet Modal */}
      {customizerItem && (
        <CustomizerModal 
          item={customizerItem}
          onClose={handleCloseCustomizer}
          onAdd={handleAddCustomizedToCart}
          tableNo={tableNo}
          setTableNo={setTableNo}
        />
      )}

      {/* 3.5 Basket Slide-in Panel Drawer Overlay */}
      {isCartOpen && (
        <CartDrawer
          cart={cart}
          menuItems={menuItems}
          onClose={() => setIsCartOpen(false)}
          onAdjustQty={handleAdjustCartQty}
          onRemove={handleRemoveFromCart}
          onClearAll={handleClearAllCart}
          onCheckout={handleCheckoutOrder}
        />
      )}

      {/* 3.6 Full-screen timeline cooking simulated Receipt */}
      {placedOrder && (
        <OrderStatusModal
          receipt={placedOrder}
          restaurantName={restaurantInfo?.name || "Gusto d'Oro"}
          onClose={handleCloseReceiptModal}
        />
      )}

      {/* 3.7 Waiter summons overlay notifications toast */}
      <NotificationToast show={waiterCall} tableNo={tableNo} />

    </div>
  );
}
