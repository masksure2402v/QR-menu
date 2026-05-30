import React from 'react';
import { ChefHat, ArrowLeft, RefreshCw, Trash2, LogOut } from 'lucide-react';

export default function OwnerHeader({ onRefresh, onClearHistory, orderCount, restaurantName, restaurantId, onLogout, showLogout }) {
  const backUrl = restaurantId ? `#/r/${restaurantId}` : '#/';
  return (
    <header className="owner-header">
      <div className="owner-header-left">
        <a href={backUrl} className="owner-back-link" aria-label="Back to menu">
          <ArrowLeft />
        </a>
        <div className="owner-brand">
          <span className="restaurant-logo">{restaurantName || "Gusto d'Oro"}</span>
          <span className="owner-subtitle">
            <ChefHat style={{ width: 14, height: 14 }} />
            Kitchen Dashboard
          </span>
        </div>
      </div>

      <div className="owner-header-right">
        <span className="owner-order-count-pill">
          {orderCount} order{orderCount !== 1 ? 's' : ''}
        </span>
        <button className="owner-icon-btn" onClick={onRefresh} aria-label="Refresh orders" title="Refresh">
          <RefreshCw />
        </button>
        <button className="owner-icon-btn danger" onClick={onClearHistory} aria-label="Clear all orders" title="Clear history">
          <Trash2 />
        </button>
        {showLogout && (
          <button className="owner-icon-btn" style={{ marginLeft: 6 }} onClick={onLogout} aria-label="Logout" title="Sign out of kitchen">
            <LogOut />
          </button>
        )}
      </div>
    </header>
  );
}
