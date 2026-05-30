import React, { useState, useEffect } from 'react';
import { ShoppingBag } from 'lucide-react';
import { MENU_DATA } from './data/menuData';
import { saveOrder, getRestaurantDetails } from './data/orderStore';
import Header from './components/Header';
import NotificationToast from './components/NotificationToast';
import MenuGrid from './components/MenuGrid';
import CustomizerModal from './components/CustomizerModal';
import CartDrawer from './components/CartDrawer';
import OrderStatusModal from './components/OrderStatusModal';
import OwnerDashboard from './components/owner/OwnerDashboard';
import SuperAdminDashboard from './components/admin/SuperAdminDashboard';

export default function App() {
  // 0. HASH-BASED ROUTING WITH SEGMENT PARSING
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const getRouteInfo = () => {
    if (route === '#/admin') {
      return { type: 'admin' };
    }
    const parts = route.split('/'); // e.g. ["#", "r", "gusto-doro"] or ["#", "r", "gusto-doro", "owner"]
    if (parts[1] === 'r' && parts[2]) {
      return {
        type: parts[3] === 'owner' ? 'owner' : 'menu',
        slug: parts[2]
      };
    }
    if (route === '#/owner') {
      return { type: 'owner', slug: 'gusto-doro' };
    }
    return { type: 'menu', slug: 'gusto-doro' };
  };

  const routeInfo = getRouteInfo();

  // Active Restaurant Metadata State
  const [restaurantInfo, setRestaurantInfo] = useState(null);

  // Fetch restaurant details on load or slug change
  useEffect(() => {
    if (routeInfo.type !== 'admin' && routeInfo.slug) {
      async function loadRestaurant() {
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

  // Render Super Admin Portal
  if (routeInfo.type === 'admin') {
    return <SuperAdminDashboard />;
  }

  // Render Owner Dashboard
  if (routeInfo.type === 'owner') {
    return <OwnerDashboard restaurantId={routeInfo.slug} />;
  }
  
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
    const orderNumber = 'GDO-' + Math.floor(1000 + Math.random() * 9000);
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
      timestamp: `Today, ${strTime}`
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
      
      {/* 3.1 Luxury Navigation Header */}
      <Header onCallWaiter={handleCallWaiter} restaurant={restaurantInfo} />

      {/* 3.2 Main Content Viewport */}
      <main className="app-content">
        
        {/* Welcome Section */}
        <section className="hero-section">
          <h1>Experience Artisanal Dining</h1>
          <p>Curated recipes crafted with organic ingredients. Select any item to customize its contents and place your order.</p>
        </section>

        {/* Menu Filtering Search Grid */}
        <MenuGrid
          items={MENU_DATA}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onCustomize={handleCustomizeItem}
        />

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
            ${grandTotalCartAmount.toFixed(2)}
          </span>
        </div>
      </button>

      {/* 3.4 Ingredient Customizer bottom sheet Modal */}
      {customizerItem && (
        <CustomizerModal 
          item={customizerItem}
          onClose={handleCloseCustomizer}
          onAdd={handleAddCustomizedToCart}
        />
      )}

      {/* 3.5 Basket Slide-in Panel Drawer Overlay */}
      {isCartOpen && (
        <CartDrawer
          cart={cart}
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
          onClose={handleCloseReceiptModal}
        />
      )}

      {/* 3.7 Waiter summons overlay notifications toast */}
      <NotificationToast show={waiterCall} />

    </div>
  );
}
