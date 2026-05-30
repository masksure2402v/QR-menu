import React, { useState, useEffect, useCallback } from 'react';
import { Flame } from 'lucide-react';
import { getAllOrders, clearAllOrders, getRestaurantDetails } from '../../data/orderStore';
import OwnerHeader from './OwnerHeader';
import StatsCards from './StatsCards';
import OrderCard from './OrderCard';
import OrderHistoryTable from './OrderHistoryTable';

export default function OwnerDashboard({ restaurantId = 'gusto-doro' }) {
  const [orders, setOrders] = useState([]);
  const [restaurantName, setRestaurantName] = useState("Gusto d'Oro");

  const refresh = useCallback(async () => {
    const data = await getAllOrders(restaurantId);
    setOrders(data);
  }, [restaurantId]);

  // Initial load + poll every 3 seconds for new orders from customer tab
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Load restaurant metadata
  useEffect(() => {
    async function loadDetails() {
      const details = await getRestaurantDetails(restaurantId);
      if (details) {
        setRestaurantName(details.name);
        if (details.themeColor) {
          document.documentElement.style.setProperty('--gold-primary', details.themeColor);
          document.title = `${details.name} | Kitchen Dashboard`;
        }
      }
    }
    loadDetails();
  }, [restaurantId]);

  const handleClearHistory = async () => {
    if (window.confirm('Clear ALL order history? This cannot be undone.')) {
      await clearAllOrders(restaurantId);
      refresh();
    }
  };

  // Split orders into active and served
  const activeOrders = orders.filter(o => o.status !== 'served');
  const hasActive    = activeOrders.length > 0;

  return (
    <div className="owner-dashboard">
      <OwnerHeader
        onRefresh={refresh}
        onClearHistory={handleClearHistory}
        orderCount={orders.length}
        restaurantName={restaurantName}
        restaurantId={restaurantId}
      />

      <main className="owner-content">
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
      </main>
    </div>
  );
}
