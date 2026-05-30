import React, { useEffect } from 'react';
import { ArrowLeft, ChefHat, Trash2, Minus, Plus, MessageSquare } from 'lucide-react';
import { MENU_DATA } from '../data/menuData';

export default function CartDrawer({ 
  cart, 
  onClose, 
  onAdjustQty, 
  onRemove, 
  onClearAll, 
  onCheckout 
}) {
  
  // 1. BILLING BREAKDOWN
  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const taxValue = subtotal * 0.10; // 10% Local VAT
  const serviceValue = subtotal * 0.05; // 5% Standard Service
  const grandTotal = subtotal + taxValue + serviceValue;

  // Prevent background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="drawer-backdrop" onClick={(e) => e.target.className === 'drawer-backdrop' && onClose()}>
      <div className="drawer-panel">
        
        {/* Drawer Header */}
        <header className="drawer-header">
          <button className="drawer-close-btn" onClick={onClose} aria-label="Close cart">
            <ArrowLeft />
          </button>
          <h2>My Culinary Selection</h2>
          {cart.length > 0 && (
            <button className="clear-all-btn" onClick={onClearAll}>
              Clear
            </button>
          )}
        </header>

        {/* Drawer Body Scroll */}
        <div className="drawer-body-scroll">
          {cart.length === 0 ? (
            /* EMPTY BASKET SCREEN */
            <div className="empty-cart-container">
              <div className="empty-cart-graphic">
                <ChefHat />
              </div>
              <h3>Your table basket is empty</h3>
              <p>Browse our chef-curated selections above to customize and begin your tasting journey.</p>
              <button className="back-to-menu-cta" onClick={onClose}>
                Browse Delicacies
              </button>
            </div>
          ) : (
            /* CART LISTINGS */
            cart.map(item => {
              // Look up original item configuration to fetch default ingredient names
              const originalItem = MENU_DATA.find(i => i.id === item.menuItemId);

              return (
                <div key={item.id} className="cart-item-card">
                  <img className="cart-item-img" src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <div className="cart-item-title-row">
                      <h4>{item.name}</h4>
                      <span className="cart-item-price">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    {/* Rendering Custom Options details */}
                    <div className="cart-item-customizations">
                      {/* Preference options */}
                      {item.preference && (
                        <div>• Preference: {item.preference}</div>
                      )}
                      
                      {/* Toggled off default contents */}
                      {originalItem && item.excludedContents.map(exclId => {
                        const ing = originalItem.contents.find(c => c.id === exclId);
                        return ing ? (
                          <div key={exclId}>
                            • <span style={{ color: '#EF4444' }}>No {ing.name}</span>
                          </div>
                        ) : null;
                      })}

                      {/* Selected extras */}
                      {item.selectedExtras.map(extra => (
                        <div key={extra.id}>
                          • <span style={{ color: '#D4AF37' }}>+ {extra.name}</span> (+${extra.price.toFixed(2)})
                        </div>
                      ))}

                      {/* Special Notes */}
                      {item.specialNotes && (
                        <p className="cart-item-instructions">
                          <MessageSquare style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} /> 
                          "{item.specialNotes}"
                        </p>
                      )}
                    </div>

                    {/* Quantity Controls */}
                    <div className="cart-item-controls">
                      <div className="cart-item-qty">
                        <button 
                          className="cart-item-qty-btn" 
                          onClick={() => onAdjustQty(item.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus />
                        </button>
                        <span className="cart-item-qty-val">{item.quantity}</span>
                        <button 
                          className="cart-item-qty-btn" 
                          onClick={() => onAdjustQty(item.id, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus />
                        </button>
                      </div>
                      <button 
                        className="cart-item-remove-btn" 
                        onClick={() => onRemove(item.id)}
                        aria-label="Remove item"
                      >
                        <Trash2 />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Sticky Footer Totals */}
        {cart.length > 0 && (
          <footer className="drawer-footer">
            <div className="price-breakdown">
              <div className="breakdown-row">
                <span>Items Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="breakdown-row">
                <span>Local Taxes & VAT (10%)</span>
                <span>${taxValue.toFixed(2)}</span>
              </div>
              <div className="breakdown-row">
                <span>Standard Service Charge (5%)</span>
                <span>${serviceValue.toFixed(2)}</span>
              </div>
              <hr className="breakdown-divider" />
              <div className="breakdown-row total-row">
                <span>Grand Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>
            <button className="place-order-btn" onClick={onCheckout}>
              <span>Send to Kitchen</span>
              <ChefHat />
            </button>
          </footer>
        )}

      </div>
    </div>
  );
}
