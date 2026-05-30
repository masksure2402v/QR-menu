import React from 'react';
import { MapPin, Bell } from 'lucide-react';

export default function Header({ onCallWaiter, restaurant }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <span className="restaurant-logo">{restaurant?.name || "Gusto d'Oro"}</span>
        <span className="table-badge">
          <MapPin /> Table 04
        </span>
      </div>
      <div className="header-right">
        <button 
          id="waiter-call-btn" 
          className="header-action-btn" 
          aria-label="Call Waiter"
          onClick={onCallWaiter}
        >
          <Bell />
          <span className="btn-text">Call Waiter</span>
        </button>
      </div>
    </header>
  );
}
