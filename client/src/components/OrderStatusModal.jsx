import React, { useEffect } from 'react';
import { ChefHat, Receipt } from 'lucide-react';

export default function OrderStatusModal({ receipt, restaurantName = "Gusto d'Oro", onClose }) {
  if (!receipt) return null;

  const tableNumberStr = receipt.tableNo || "N/A";

  useEffect(() => {
    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const currentIcon = <ChefHat className="cooking-pulse" style={{ color: 'var(--gold-primary)' }} />;
  const headingText = "Preparing Your Food...";
  const subheadingText = "Our chefs are crafting your selection to perfection. Your meal will be served shortly.";

  return (
    <div className="fullscreen-backdrop" role="dialog" aria-modal="true">
      <div className="status-panel">
        
        {/* Status Top Logo */}
        <div className="status-header">
          <span className="restaurant-logo">{restaurantName}</span>
          <span className="status-order-id">Order #{receipt.orderNumber}</span>
        </div>

        <div className="status-body">
          
          {/* Animated SVG Ring gauge loader */}
          <div className="status-animation-container">
            <div className="circle-loader-wrapper">
              <svg className="progress-svg infinite-spinner" viewBox="0 0 100 100">
                <circle className="bg-circle" cx="50" cy="50" r="45"></circle>
                <circle 
                  className="fg-circle" 
                  cx="50" 
                  cy="50" 
                  r="45"
                  style={{ strokeDashoffset: 80, strokeDasharray: 283, transition: 'none' }}
                ></circle>
              </svg>
              <div className="status-icon-center">
                {currentIcon}
              </div>
            </div>
            <h2>{headingText}</h2>
            <p>{subheadingText}</p>
          </div>

          {/* Digital Gastronomy printed ticket Receipt */}
          <div className="digital-receipt-card">
            <div className="receipt-title">
              <Receipt /> Dining Ticket Summary
            </div>
            <div className="receipt-table-info">
              <span>Table Number: <strong>{tableNumberStr}</strong></span>
              <span>{receipt.timestamp}</span>
            </div>
            
            <div className="receipt-items-list">
              {receipt.items.map((item, idx) => {
                // Short descriptive listing labels
                let configs = [];
                if (item.preference) configs.push(item.preference);
                if (item.excludedContents.length > 0) configs.push(`Excl. ${item.excludedContents.length} items`);
                if (item.selectedExtras.length > 0) configs.push(`+ ${item.selectedExtras.map(e => e.name.split(' ')[0]).join(', ')}`);
                
                return (
                  <div key={idx} className="receipt-item-row">
                    <div className="receipt-item-name-group">
                      <span className="receipt-item-title">
                        {item.quantity}x {item.name}
                      </span>
                      {configs.length > 0 && (
                        <span className="receipt-item-opts">{configs.join(' | ')}</span>
                      )}
                    </div>
                    <span className="receipt-item-price">
                      ₹{(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <hr className="receipt-divider" />
            
            <div className="receipt-totals">
              <div className="receipt-total-row">
                <span>Payment Mode</span>
                <span>Wait Staff Checkout / Post-Meal</span>
              </div>
              <div className="receipt-total-row grand-total-row">
                <span>Total Bill (Incl. Tax)</span>
                <span>₹{receipt.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Done / Return to Menu Button */}
        <div className="status-footer">
          <button className="secondary-btn" onClick={onClose}>
            Order More
          </button>
        </div>

      </div>
    </div>
  );
}
