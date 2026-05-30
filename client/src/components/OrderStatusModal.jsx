import React, { useState, useEffect } from 'react';
import { 
  ChefHat, UtensilsCrossed, Flame, Sparkles, BellRing, Check, Receipt 
} from 'lucide-react';

export default function OrderStatusModal({ receipt, onClose }) {
  if (!receipt) return null;

  // 1. LOCAL STATE FOR SIMULATING KITCHEN TIMELINE
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    // Increment progress percent over ~15 seconds
    const interval = setInterval(() => {
      setPercent(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 150);

    // Prevent background scrolling
    document.body.style.overflow = 'hidden';

    return () => {
      clearInterval(interval);
      document.body.style.overflow = '';
    };
  }, [receipt]);

  // 2. TIMELINE STAGES SPECIFICS
  let currentIcon = <ChefHat className="cooking-pulse" />;
  let headingText = "Kitchen has received your order!";
  let subheadingText = "Our executive chefs are reviewing details for Table 04.";
  
  if (percent >= 25 && percent < 60) {
    currentIcon = <UtensilsCrossed className="cooking-pulse" />;
    headingText = "Chef is preparing your delicacies!";
    subheadingText = "Truffles are being shaved, ingredients are portioned to perfection.";
  } else if (percent >= 60 && percent < 90) {
    currentIcon = <Flame className="cooking-pulse" />;
    headingText = "Cooking on the stove & oven!";
    subheadingText = "Your gourmet choice is cooking on high-flame wood stoves.";
  } else if (percent >= 90 && percent < 100) {
    currentIcon = <Sparkles className="cooking-pulse" />;
    headingText = "Plating and tray arrangement...";
    subheadingText = "Adding microgreens garnish and final aromatic touches.";
  } else if (percent === 100) {
    currentIcon = <BellRing style={{ color: '#D4AF37' }} />;
    headingText = "Delivered to Table 04!";
    subheadingText = "Enjoy your exquisite meal crafted by Gusto d'Oro chefs.";
  }

  // Circular gauge loader calculations (stroke circumference = 283)
  const strokeOffset = 283 - (percent / 100) * 283;

  return (
    <div className="fullscreen-backdrop" role="dialog" aria-modal="true">
      <div className="status-panel">
        
        {/* Status Top Logo */}
        <div className="status-header">
          <span className="restaurant-logo">Gusto d'Oro</span>
          <span className="status-order-id">Order #{receipt.orderNumber}</span>
        </div>

        <div className="status-body">
          
          {/* Animated SVG Ring gauge loader */}
          <div className="status-animation-container">
            <div className="circle-loader-wrapper">
              <svg className="progress-svg" viewBox="0 0 100 100">
                <circle className="bg-circle" cx="50" cy="50" r="45"></circle>
                <circle 
                  className="fg-circle" 
                  cx="50" 
                  cy="50" 
                  r="45"
                  style={{ strokeDashoffset: strokeOffset }}
                ></circle>
              </svg>
              <div className="status-icon-center">
                {currentIcon}
              </div>
            </div>
            <h2>{headingText}</h2>
            <p>{subheadingText}</p>
          </div>

          {/* Timeline steps horizontal */}
          <div className="timeline-container">
            <div className="timeline-track">
              <div 
                className="timeline-progress" 
                style={{ width: `${percent}%` }}
              ></div>
            </div>
            
            {/* Step 1: Received */}
            <div className={`timeline-step ${percent >= 25 ? 'completed' : 'active'}`}>
              <div className="step-marker">
                <Check />
              </div>
              <span className="step-label">Order Received</span>
            </div>

            {/* Step 2: Preparing */}
            <div className={`timeline-step ${percent >= 60 ? 'completed' : percent >= 25 ? 'active' : ''}`}>
              <div className="step-marker">
                {percent >= 60 ? <Check /> : '2'}
              </div>
              <span className="step-label">Chef Preparing</span>
            </div>

            {/* Step 3: Oven */}
            <div className={`timeline-step ${percent >= 90 ? 'completed' : percent >= 60 ? 'active' : ''}`}>
              <div className="step-marker">
                {percent >= 90 ? <Check /> : '3'}
              </div>
              <span className="step-label">In the Oven</span>
            </div>

            {/* Step 4: Served */}
            <div className={`timeline-step ${percent === 100 ? 'completed' : percent >= 90 ? 'active' : ''}`}>
              <div className="step-marker">
                <Sparkles />
              </div>
              <span className="step-label">Serving at Table</span>
            </div>
          </div>

          {/* Digital Gastronomy printed ticket Receipt */}
          <div className="digital-receipt-card">
            <div className="receipt-title">
              <Receipt /> Dining Ticket Summary
            </div>
            <div className="receipt-table-info">
              <span>Table Number: <strong>Table 04</strong></span>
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
                      ${(item.unitPrice * item.quantity).toFixed(2)}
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
                <span>${receipt.grandTotal.toFixed(2)}</span>
              </div>
            </div>
            
            {/* Visual Decorative QR Code split bill */}
            <div className="receipt-qr-section">
              <div className="qr-placeholder">
                <div className="fake-qr-pixels"></div>
              </div>
              <p className="qr-instruction">Scan to track your meal on another device or request split payments.</p>
            </div>
          </div>

        </div>

        {/* Done / Return to Menu Button */}
        <div className="status-footer">
          <button className="secondary-btn" onClick={onClose}>
            Order More Delicacies
          </button>
        </div>

      </div>
    </div>
  );
}
